import { useEffect, useRef } from 'react'

import { BrainCircuit, SquarePen, AlertCircle } from 'lucide-react'

import { useChat } from '#/hooks/use-chat'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'

export function ChatPanel() {
  const { messages, isGenerating, error, sendMessage, stop, clear } = useChat()

  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'instant',
    })
  }, [messages])

  return (
    <section className="flex h-dvh flex-col bg-zinc-950 text-zinc-100">
      <header className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-zinc-900">
            <BrainCircuit className="size-6" />
          </div>

          <div>
            <h1 className="font-semibold">Bobbie</h1>

            <p className="text-xs text-zinc-500">Llama 3.2 · Local AI</p>
          </div>
        </div>

        <button
          type="button"
          onClick={clear}
          aria-label="New conversation"
          title="New conversation"
          className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
        >
          <SquarePen className="size-5" />
        </button>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-3xl flex-col gap-8 px-6 py-8">
          {messages.length === 0 && (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
              <BrainCircuit className="size-14 text-zinc-500" />

              <h2 className="text-2xl font-semibold">How can I help you?</h2>

              <p className="max-w-sm text-sm text-zinc-500">
                Your personal AI assistant, running locally on your device.
              </p>
            </div>
          )}

          {messages.map((message, index) => (
            <ChatMessage
              key={message.id}
              message={message}
              isStreaming={
                isGenerating &&
                message.role === 'assistant' &&
                index === messages.length - 1
              }
            />
          ))}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-900/50 bg-red-950/30 p-4 text-sm text-red-400"
            >
              <AlertCircle className="size-4 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </main>

      <footer className="px-6 pb-5 pt-2">
        <div className="mx-auto max-w-3xl space-y-3">
          <ChatInput
            isGenerating={isGenerating}
            onSend={sendMessage}
            onStop={stop}
          />

          <p className="text-center text-xs text-zinc-600">
            Local AI · Private inference
          </p>
        </div>
      </footer>
    </section>
  )
}
