export interface ToolApproval {
  name: string
  args: Record<string, unknown>
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export type AgentStatus =
  'idle' | 'thinking' | 'executing' | 'responding' | 'completed' | 'error'

export type AgentEvent =
  | {
      type: 'agent.thinking'
      iteration: number
    }
  | {
      type: 'tool.started'
      id: string
      name: string
      args: Record<string, unknown>
    }
  | {
      type: 'tool.approval_required'
      id: string
      name: string
      args: Record<string, unknown>
    }
  | {
      type: 'tool.completed'
      id: string
      name: string
      result: unknown
      durationMs: number
    }
  | {
      type: 'tool.failed'
      id: string
      name: string
      error: string
    }
  | {
      type: 'message.delta'
      content: string
    }
  | {
      type: 'agent.completed'
    }
  | {
      type: 'agent.error'
      message: string
    }
