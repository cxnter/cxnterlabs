import { useEffect, useRef } from 'react'

import {
  BrainCircuit,
  SquarePen,
  AlertCircle,
  LoaderCircleIcon,
} from 'lucide-react'

import { useAgent } from '#/hooks/use-agent'

import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'
import { AgentActivity } from '../Agent/AgentActivity'

const AGENT_STATUS_LABELS = {
  idle: 'Ready to help',
  thinking: 'Analyzing your request...',
  executing: 'Executing tools...',
  responding: 'Generating response...',
  completed: 'Ready to help',
  error: 'Something went wrong',
} as const

const AGENT_STATUS_COLORS = {
  idle: 'bg-zinc-500',
  thinking: 'bg-violet-500 animate-pulse',
  executing: 'bg-cyan-500 animate-pulse',
  responding: 'bg-emerald-500 animate-pulse',
  completed: 'bg-emerald-500',
  error: 'bg-red-500',
} as const

export function ChatPanel() {
  const {
    messages,
    tools,
    status,
    error,
    isGenerating,
    send,
    stop,
    clear,
    approve,
    decline,
  } = useAgent()

  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'instant',
    })
  }, [messages, tools, status, error])

  return (
    <section className="flex h-dvh flex-col bg-zinc-950 text-zinc-100">
      <header className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="relative flex size-10 items-center justify-center rounded-xl bg-zinc-900">
            <BrainCircuit className="size-6" />

            <span
              className={`absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-zinc-950 ${AGENT_STATUS_COLORS[status]}`}
            />
          </div>

          <div>
            <h1 className="font-semibold">Bobbie</h1>

            <p aria-live="polite" className="text-xs text-zinc-500">
              {AGENT_STATUS_LABELS[status]}
            </p>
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

          {messages.map((message, index) => {
            const isLatestAssistant =
              message.role === 'assistant' && index === messages.length - 1

            return (
              <div key={message.id} className="space-y-4">
                {isLatestAssistant && (
                  <AgentActivity
                    tools={tools}
                    disabled={isGenerating}
                    onApprove={approve}
                    onDecline={decline}
                  />
                )}

                {isLatestAssistant && isGenerating && !message.content && (
                  <output className="flex items-center gap-2 text-sm text-zinc-400">
                    <LoaderCircleIcon className="size-4 animate-spin" />

                    {AGENT_STATUS_LABELS[status]}
                  </output>
                )}

                {message.content && (
                  <ChatMessage
                    message={message}
                    isStreaming={isLatestAssistant && status === 'responding'}
                  />
                )}
              </div>
            )
          })}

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
          <ChatInput isGenerating={isGenerating} onSend={send} onStop={stop} />

          <div className="flex items-center justify-center gap-2 text-xs text-zinc-600">
            <span className="size-1.5 rounded-full bg-emerald-500" />

            <span>Local AI Agent</span>

            <span>·</span>

            <span>qwen3:8b</span>

            <span>·</span>

            <span>Private inference</span>
          </div>
        </div>
      </footer>
    </section>
  )
}
