import { useState } from 'react'
import { ArrowUp, Cpu, Square } from 'lucide-react'

import { CHAT_CONFIG } from '#/config/chat.config'

interface ChatInputProps {
  isGenerating: boolean
  onSend: (message: string) => void
  onStop: () => void
}

export function ChatInput({
  isGenerating,
  onSend,
  onStop,
}: Readonly<ChatInputProps>) {
  const [value, setValue] = useState('')

  function submit() {
    const content = value.trim()

    if (!content || isGenerating) return

    onSend(content)
    setValue('')
  }

  return (
    <form
      className="rounded-2xl border border-zinc-800 bg-zinc-900 p-3"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <textarea
        value={value}
        aria-label="Chat message"
        placeholder="Ask Bobbie anything..."
        rows={2}
        onChange={(event) => {
          setValue(event.target.value)
        }}
        onKeyDown={(event) => {
          if (
            event.key === 'Enter' &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault()
            submit()
          }
        }}
        className="w-full resize-none bg-transparent p-2 text-sm outline-none placeholder:text-zinc-500"
      />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 px-2 text-xs text-zinc-500">
          <Cpu className="size-3.5" />
          {CHAT_CONFIG.model}
        </div>

        {isGenerating ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Stop generating"
            className="flex size-9 items-center justify-center rounded-full bg-white text-black"
          >
            <Square className="size-4 fill-current" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim()}
            aria-label="Send message"
            className="flex size-9 items-center justify-center rounded-full bg-white text-black transition-opacity disabled:opacity-30"
          >
            <ArrowUp className="size-5" />
          </button>
        )}
      </div>
    </form>
  )
}
