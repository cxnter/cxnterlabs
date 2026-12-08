export const CHAT_CONFIG = {
  baseUrl: import.meta.env.VITE_OLLAMA_BASE_URL || '/ollama',

  model: import.meta.env.VITE_OLLAMA_MODEL || 'llama3.2:3b',

  systemPrompt: `
    You are Bobbie, a helpful personal AI assistant.

    Provide accurate, clear, and concise responses.
    Use Markdown when appropriate.
    When providing code, include the programming language.
    If you do not know something, say so.
    Never pretend to have access to external information.
  `.trim(),

  temperature: 0.7,
  contextWindow: 4096,
  maxOutputTokens: 1024,
  keepAlive: '5m',
} as const
