import assert from 'node:assert/strict'
import { test } from 'node:test'
import { streamAgent } from './agent.api.ts'
import type { AgentEvent } from '../types/agent.types.ts'

test('sends exact approval once and handles fragmented approval events', async () => {
  const approval = { name: 'macos_open_application', args: { name: 'Safari' } }
  const pending: AgentEvent = {
    type: 'tool.approval_required',
    id: '1',
    ...approval,
  }
  const events: AgentEvent[] = []
  const requests: unknown[] = []
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (_input, init) => {
    requests.push(JSON.parse(String(init?.body)))
    const bytes = new TextEncoder().encode(
      `${JSON.stringify(pending)}\n{"type":"agent.completed"}\n`,
    )
    return new Response(
      new ReadableStream({
        start(controller) {
          controller.enqueue(bytes.slice(0, 27))
          controller.enqueue(bytes.slice(27))
          controller.close()
        },
      }),
    )
  }
  try {
    const messages = [{ role: 'user' as const, content: 'Open Safari' }]
    await streamAgent({ messages, onEvent: (event) => events.push(event) })
    await streamAgent({ messages, approvals: [approval], onEvent: () => {} })
    assert.deepEqual(requests, [
      { messages },
      { messages, approvals: [approval] },
    ])
    assert.deepEqual(events, [pending, { type: 'agent.completed' }])
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('does not retry an approved request after an error or premature end', async () => {
  const originalFetch = globalThis.fetch
  let requests = 0
  try {
    for (const body of [
      '{"type":"agent.error","message":"Unavailable"}\n',
      '{"type":"agent.thinking","iteration":1}\n',
      'invalid\n',
    ]) {
      globalThis.fetch = async () => {
        requests++
        return new Response(body)
      }
      await assert.rejects(
        streamAgent({
          messages: [{ role: 'user', content: 'Open Safari' }],
          approvals: [
            { name: 'macos_open_application', args: { name: 'Safari' } },
          ],
          onEvent: () => {},
        }),
      )
    }
    assert.equal(requests, 3)
  } finally {
    globalThis.fetch = originalFetch
  }
})
