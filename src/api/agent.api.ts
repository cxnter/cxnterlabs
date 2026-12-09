/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { isTauri } from '@tauri-apps/api/core'
import type { AgentEvent, ChatMessage, ToolApproval } from '#/types/agent.types'

interface StreamAgentOptions {
  messages: ChatMessage[]
  approvals?: ToolApproval[]
  signal?: AbortSignal
  onEvent: (event: AgentEvent) => void
}

export async function streamAgent({
  messages,
  approvals,
  signal,
  onEvent,
}: Readonly<StreamAgentOptions>): Promise<void> {
  const desktop = isTauri()
  const request = desktop
    ? (await import('@tauri-apps/plugin-http')).fetch
    : fetch
  const response = await request(
    desktop ? 'http://127.0.0.1:3001/api/agent/chat' : '/api/agent/chat',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages, approvals }),
      signal,
    },
  )

  if (!response.ok || !response.body) {
    throw new Error(`Agent request failed: ${response.status}`)
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()

  let buffer = ''
  let completed = false

  function processLine(line: string) {
    if (!line.trim()) return

    const event = JSON.parse(line) as AgentEvent

    onEvent(event)

    if (event.type === 'agent.error') {
      throw new Error(event.message)
    }

    if (event.type === 'agent.completed') {
      completed = true
    }
  }

  try {
    while (!completed) {
      const { done, value } = await reader.read()

      if (done) break

      buffer += value

      const lines = buffer.split('\n')

      buffer = lines.pop() ?? ''

      for (const line of lines) {
        processLine(line)

        if (completed) break
      }
    }

    if (!completed && buffer.trim()) {
      processLine(buffer)
    }

    if (!completed) {
      throw new Error('Agent stream ended unexpectedly.')
    }
  } finally {
    await reader.cancel().catch(() => undefined)
    reader.releaseLock()
  }
}
