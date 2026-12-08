/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { CHAT_CONFIG } from '#/config/chat.config'
import type {
  OllamaChatChunk,
  OllamaChatRequest,
  StreamChatOptions,
} from '#/types/chat.types'

export async function streamChat({
  messages,
  signal,
  onChunk,
}: Readonly<StreamChatOptions>): Promise<void> {
  const payload: OllamaChatRequest = {
    model: CHAT_CONFIG.model,
    messages,
    stream: true,
    keep_alive: CHAT_CONFIG.keepAlive,
    options: {
      temperature: CHAT_CONFIG.temperature,
      num_ctx: CHAT_CONFIG.contextWindow,
      num_predict: CHAT_CONFIG.maxOutputTokens,
    },
  }

  const response = await fetch(`${CHAT_CONFIG.baseUrl}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  })

  if (!response.ok) {
    const error = await response.text()

    throw new Error(error || `Ollama request failed: ${response.status}`)
  }

  if (!response.body) {
    throw new Error('Response body is unavailable.')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  let buffer = ''
  let completed = false

  function processLine(line: string): void {
    if (!line.trim()) return

    const chunk: OllamaChatChunk = JSON.parse(line)

    if (chunk.error) {
      throw new Error(chunk.error)
    }

    if (chunk.message?.content) {
      onChunk(chunk.message.content)
    }

    if (chunk.done) {
      completed = true
    }
  }

  try {
    while (!completed) {
      const { done, value } = await reader.read()

      if (done) break

      buffer += decoder.decode(value, {
        stream: true,
      })

      const lines = buffer.split('\n')

      buffer = lines.pop() ?? ''

      for (const line of lines) {
        processLine(line)

        if (completed) break
      }
    }

    if (!completed) {
      buffer += decoder.decode()

      if (buffer.trim()) {
        processLine(buffer)
      }
    }

    if (!completed) {
      throw new Error('Chat stream ended unexpectedly.')
    }
  } finally {
    await reader.cancel().catch(() => undefined)
    reader.releaseLock()
  }
}
