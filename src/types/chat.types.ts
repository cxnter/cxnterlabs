export type ChatRole = 'system' | 'user' | 'assistant'

export interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  createdAt: number
}

export interface OllamaMessage {
  role: ChatRole
  content: string
}

export interface OllamaChatRequest {
  model: string
  messages: OllamaMessage[]
  stream: boolean
  keep_alive?: string
  options?: {
    temperature?: number
    num_ctx?: number
    num_predict?: number
  }
}

export interface OllamaChatChunk {
  model?: string
  created_at?: string
  message?: OllamaMessage
  done?: boolean
  done_reason?: string
  error?: string
  total_duration?: number
  eval_count?: number
  eval_duration?: number
}

export interface StreamChatOptions {
  messages: OllamaMessage[]
  signal?: AbortSignal
  onChunk: (content: string) => void
}
