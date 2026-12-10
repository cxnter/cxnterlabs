import { CheckCircle2, LoaderCircle, XCircle, Terminal } from 'lucide-react'
import { Button } from '#/components/ui/button'

interface ToolExecution {
  id: string
  name: string
  status: 'running' | 'completed' | 'failed' | 'approval_required' | 'declined'
  args?: Record<string, unknown>
  durationMs?: number
  error?: string
}

interface AgentActivityProps {
  tools: ToolExecution[]
  disabled: boolean
  onApprove: (id: string) => void
  onDecline: (id: string) => void
}

const TOOL_LABELS: Record<string, string> = {
  get_system_info: 'Checking system information',
  get_disk_usage: 'Checking disk usage',
  list_processes: 'Inspecting running processes',
  list_files: 'Exploring local files',
  web_search: 'Searching the web',
}

export function AgentActivity({
  tools,
  disabled,
  onApprove,
  onDecline,
}: Readonly<AgentActivityProps>) {
  if (!tools.length) return null

  return (
    <div className="space-y-3 rounded-xl border p-4">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Terminal className="size-4" />
        Agent activity
      </div>

      {tools.map((tool) => (
        <div key={tool.id} className="flex items-start gap-3">
          {tool.status === 'running' && (
            <LoaderCircle className="mt-0.5 size-4 animate-spin text-blue-500" />
          )}

          {tool.status === 'completed' && (
            <CheckCircle2 className="mt-0.5 size-4 text-emerald-500" />
          )}

          {tool.status === 'failed' && (
            <XCircle className="mt-0.5 size-4 text-red-500" />
          )}

          <div className="min-w-0 flex-1">
            <p className="text-sm">{TOOL_LABELS[tool.name] ?? tool.name}</p>

            <p className="text-xs text-muted-foreground">{tool.name}</p>

            {tool.status === 'approval_required' && (
              <div className="mt-2 space-y-2">
                <p className="text-sm text-amber-400">Approval required</p>
                {tool.name === 'web_search' && (
                  <p className="text-xs text-muted-foreground">
                    Approving sends this query to Tavily.
                  </p>
                )}
                <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-all text-xs">
                  {JSON.stringify(tool.args, null, 2)}
                </pre>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    disabled={disabled}
                    onClick={() => onApprove(tool.id)}
                  >
                    Approve once
                  </Button>
                  <Button
                    variant="outline"
                    type="button"
                    disabled={disabled}
                    onClick={() => onDecline(tool.id)}
                  >
                    Decline
                  </Button>
                </div>
              </div>
            )}
            {tool.status === 'declined' && (
              <p className="mt-1 text-xs text-muted-foreground">
                Declined. No action taken.
              </p>
            )}

            {tool.error && (
              <p className="mt-1 text-xs text-red-500">{tool.error}</p>
            )}
          </div>

          {tool.durationMs !== undefined && (
            <span className="text-xs text-muted-foreground">
              {tool.durationMs}ms
            </span>
          )}
        </div>
      ))}
    </div>
  )
}
