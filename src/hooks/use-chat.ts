/* eslint-disable no-shadow */
import { useCallback, useEffect, useRef, useState } from 'react'

import type { ChatMessage, ChatRole, OllamaMessage } from '../types/chat.types'

import { CHAT_CONFIG } from '#/config/chat.config'
import { streamChat } from '#/api/chat.api'

function createMessage(role: ChatRole, content: string): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    createdAt: Date.now(),
  }
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const messagesRef = useRef<ChatMessage[]>([])
  const controllerRef = useRef<AbortController | null>(null)

  const updateMessages = useCallback((next: ChatMessage[]) => {
    messagesRef.current = next
    setMessages(next)
  }, [])

  const stop = useCallback(() => {
    controllerRef.current?.abort()
  }, [])

  const clear = useCallback(() => {
    controllerRef.current?.abort()
    controllerRef.current = null

    updateMessages([])
    setError(null)
    setIsGenerating(false)
  }, [updateMessages])

  const sendMessage = useCallback(
    async (content: string) => {
      const text = content.trim()

      if (!text || controllerRef.current) return

      const controller = new AbortController()

      controllerRef.current = controller

      setIsGenerating(true)
      setError(null)

      const userMessage = createMessage('user', text)
      const assistantMessage = createMessage('assistant', '')

      const history = [...messagesRef.current, userMessage]

      updateMessages([...history, assistantMessage])

      const requestMessages: OllamaMessage[] = [
        {
          role: 'system',
          content: CHAT_CONFIG.systemPrompt,
        },
        ...history
          .filter((message) => message.content.trim())
          .map(({ role, content }) => ({
            role,
            content,
          })),
      ]

      try {
        await streamChat({
          messages: requestMessages,
          signal: controller.signal,

          onChunk: (chunk) => {
            if (
              controller.signal.aborted ||
              controllerRef.current !== controller
            ) {
              return
            }

            updateMessages(
              messagesRef.current.map((message) =>
                message.id === assistantMessage.id
                  ? {
                      ...message,
                      content: message.content + chunk,
                    }
                  : message,
              ),
            )
          },
        })
      } catch (cause) {
        if (
          controllerRef.current === controller &&
          !controller.signal.aborted
        ) {
          setError(
            cause instanceof Error ? cause.message : 'Something went wrong.',
          )
        }
      } finally {
        if (controllerRef.current === controller) {
          controllerRef.current = null

          updateMessages(
            messagesRef.current.filter(
              (message) =>
                message.id !== assistantMessage.id ||
                message.content.length > 0,
            ),
          )

          setIsGenerating(false)
        }
      }
    },
    [updateMessages],
  )

  useEffect(() => {
    return () => {
      controllerRef.current?.abort()
      controllerRef.current = null
    }
  }, [])

  return {
    messages,
    isGenerating,
    error,
    sendMessage,
    stop,
    clear,
  }
}
