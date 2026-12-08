import { Bot, User } from 'lucide-react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import type { ChatMessage as ChatMessageType } from '#/types/chat.types'

interface ChatMessageProps {
  message: ChatMessageType
  isStreaming?: boolean
}

export function ChatMessage({
  message,
  isStreaming,
}: Readonly<ChatMessageProps>) {
  const isUser = message.role === 'user'

  if (isUser) {
    return (
      <div className="flex justify-end gap-3">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-zinc-800 px-4 py-3 text-white">
          {message.content}
        </div>

        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-zinc-800">
          <User className="size-4" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
        <Bot className="size-5" />
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-sm font-semibold">Bobbie</p>

        <div className="space-y-3 wrap-break-word text-sm leading-7 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-zinc-900 [&_pre]:p-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:underline">
          <Markdown remarkPlugins={[remarkGfm]}>{message.content}</Markdown>

          {isStreaming && (
            <span className="inline-block h-4 w-2 animate-pulse rounded-sm bg-zinc-400" />
          )}
        </div>
      </div>
    </div>
  )
}
