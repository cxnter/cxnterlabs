/* eslint-disable no-shadow */
import { useEffect, useRef, useState } from 'react'

import { streamAgent } from '#/api/agent.api'

import type { AgentEvent, AgentStatus, ChatMessage } from '../types/agent.types'

interface UIMessage extends ChatMessage {
  id: string
}

interface ToolExecution {
  id: string
  name: string
  status: 'running' | 'completed' | 'failed'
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

  function updateMessages(next: UIMessage[]) {
    historyRef.current = next
    setMessages(next)
  }

  function stop() {
    controllerRef.current?.abort()
  }

  function clear() {
    stop()

    controllerRef.current = null

    updateMessages([])
    setTools([])
    setError(null)
    setStatus('idle')
  }

  async function send(content: string) {
    const text = content.trim()

    if (!text || controllerRef.current) return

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

    function handleEvent(event: AgentEvent) {
      if (controller.signal.aborted || controllerRef.current !== controller) {
        return
      }

      switch (event.type) {
        case 'agent.thinking':
          setStatus('thinking')
          break

        case 'tool.started':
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
              message.id !== assistantMessage.id || message.content.length > 0,
          ),
        )

        if (controller.signal.aborted) {
          setStatus('idle')

          setTools((previous) =>
            previous.map((tool) =>
              tool.status === 'running'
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

  useEffect(() => {
    return () => {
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
    stop,
    clear,
  }
}
