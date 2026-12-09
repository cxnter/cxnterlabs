/* eslint-disable no-shadow */
import { useEffect, useRef, useState } from 'react'

import { streamAgent } from '#/api/agent.api'

import type {
  AgentEvent,
  AgentStatus,
  ChatMessage,
  ToolApproval,
} from '../types/agent.types'

interface UIMessage extends ChatMessage {
  id: string
}

interface ToolExecution {
  id: string
  name: string
  status: 'running' | 'completed' | 'failed' | 'approval_required' | 'declined'
  args?: Record<string, unknown>
  durationMs?: number
  error?: string
}

export function useAgent() {
  const [messages, setMessages] = useState<UIMessage[]>([])

  const [status, setStatus] = useState<AgentStatus>('idle')

  const [tools, setTools] = useState<ToolExecution[]>([])

  const [error, setError] = useState<string | null>(null)

  const historyRef = useRef<UIMessage[]>([])

  const controllerRef = useRef<AbortController | null>(null)
  const pendingApprovalRef = useRef<(ToolApproval & { id: string }) | null>(
    null,
  )

  function updateMessages(next: UIMessage[]) {
    historyRef.current = next
    setMessages(next)
  }

  function stop() {
    pendingApprovalRef.current = null
    controllerRef.current?.abort()
    setTools((previous) =>
      previous.map((tool) =>
        tool.status === 'approval_required'
          ? { ...tool, status: 'failed', error: 'Request cancelled.' }
          : tool,
      ),
    )
  }

  function clear() {
    stop()

    controllerRef.current = null

    updateMessages([])
    setTools([])
    setError(null)
    setStatus('idle')
  }

  async function send(content: string, approval?: ToolApproval) {
    const text = content.trim()

    if (!text || controllerRef.current) return

    pendingApprovalRef.current = null
    const controller = new AbortController()

    controllerRef.current = controller

    const userMessage: UIMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
    }

    const assistantMessage: UIMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
    }

    const history = [...historyRef.current, userMessage]

    updateMessages([...history, assistantMessage])

    setError(null)
    setTools([])
    setStatus('thinking')

    let hasToolActivity = false

    function handleEvent(event: AgentEvent) {
      if (controller.signal.aborted || controllerRef.current !== controller) {
        return
      }

      switch (event.type) {
        case 'agent.thinking':
          setStatus('thinking')
          break

        case 'tool.started':
          hasToolActivity = true
          setStatus('executing')

          setTools((previous) => [
            ...previous,
            {
              id: event.id,
              name: event.name,
              status: 'running',
            },
          ])

          break

        case 'tool.approval_required':
          pendingApprovalRef.current = event
          setTools((previous) =>
            previous.map((tool) =>
              tool.id === event.id
                ? { ...tool, status: 'approval_required', args: event.args }
                : tool,
            ),
          )
          break

        case 'tool.completed':
          setTools((previous) =>
            previous.map((tool) =>
              tool.id === event.id
                ? {
                    ...tool,
                    status: 'completed',
                    durationMs: event.durationMs,
                  }
                : tool,
            ),
          )

          break

        case 'tool.failed':
          setTools((previous) =>
            previous.map((tool) =>
              tool.id === event.id
                ? {
                    ...tool,
                    status: 'failed',
                    error: event.error,
                  }
                : tool,
            ),
          )

          break

        case 'message.delta':
          setStatus('responding')

          updateMessages(
            historyRef.current.map((message) =>
              message.id === assistantMessage.id
                ? {
                    ...message,
                    content: message.content + event.content,
                  }
                : message,
            ),
          )

          break

        case 'agent.completed':
          setStatus('completed')
          break

        case 'agent.error':
          setError(event.message)
          setStatus('error')
          break
      }
    }

    try {
      await streamAgent({
        approvals: approval ? [approval] : undefined,
        messages: history
          .filter((message) => message.content.trim())
          .map(({ role, content }) => ({
            role,
            content,
          })),

        signal: controller.signal,
        onEvent: handleEvent,
      })
    } catch (cause) {
      if (controllerRef.current === controller && !controller.signal.aborted) {
        pendingApprovalRef.current = null
        setTools((previous) =>
          previous.map((tool) =>
            tool.status === 'approval_required'
              ? { ...tool, status: 'failed', error: 'Agent request failed.' }
              : tool,
          ),
        )
        setError(
          cause instanceof Error ? cause.message : 'Agent request failed.',
        )

        setStatus('error')
      }
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null

        updateMessages(
          historyRef.current.filter(
            (message) =>
              message.id !== assistantMessage.id ||
              message.content.length > 0 ||
              hasToolActivity,
          ),
        )

        if (controller.signal.aborted) {
          setStatus('idle')

          setTools((previous) =>
            previous.map((tool) =>
              tool.status === 'running' || tool.status === 'approval_required'
                ? {
                    ...tool,
                    status: 'failed',
                    error: 'Request cancelled.',
                  }
                : tool,
            ),
          )
        }
      }
    }
  }

  function approve(id: string) {
    if (controllerRef.current) return
    const tool = pendingApprovalRef.current
    if (tool?.id !== id) return
    void send(`Approve ${tool.name}`, {
      name: tool.name,
      args: tool.args,
    })
  }

  function decline(id: string) {
    if (controllerRef.current) return
    if (pendingApprovalRef.current?.id !== id) return
    pendingApprovalRef.current = null
    setTools((previous) =>
      previous.map((tool) =>
        tool.id === id && tool.status === 'approval_required'
          ? { ...tool, status: 'declined' }
          : tool,
      ),
    )
  }

  useEffect(() => {
    return () => {
      pendingApprovalRef.current = null
      controllerRef.current?.abort()
      controllerRef.current = null
    }
  }, [])

  const isGenerating =
    status === 'thinking' || status === 'executing' || status === 'responding'

  return {
    messages,
    status,
    tools,
    error,
    isGenerating,
    send,
    approve,
    decline,
    stop,
    clear,
  }
}
