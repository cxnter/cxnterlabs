import assert from 'node:assert/strict'
import { test } from 'node:test'
import { streamAgent } from './agent.api.ts'
import type { AgentEvent } from '../types/agent.types.ts'

for (const abort of [false, true]) {
  test(`desktop transport streams through native HTTP${abort ? ' and cancels on abort' : ''}`, async () => {
    const approval = {
      name: 'macos_open_application',
      args: { name: 'Safari' },
    }
    const messages = [{ role: 'user' as const, content: 'Open Safari' }]
    const events: AgentEvent[] = []
    const commands: string[] = []
    const controller = new AbortController()
    const bytes = new TextEncoder().encode(
      '{"type":"message.delta","content":"សួស្តី"}\n{"type":"agent.completed"}\n',
    )
    const chunks = [bytes.slice(0, 38), bytes.slice(38)]
    let finishRead: ((value: number[]) => void) | undefined
    const descriptors = ['window', 'isTauri', 'fetch'].map(
      (key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)] as const,
    )
    Object.assign(globalThis, {
      isTauri: true,
      fetch: () => assert.fail('Desktop must not use browser fetch'),
      window: {
        __TAURI_INTERNALS__: {
          async invoke(
            command: string,
            payload: unknown,
            options?: { headers: Record<string, string> },
          ) {
            commands.push(command)
            switch (command) {
              case 'plugin:http|fetch': {
                assert.deepEqual(
                  JSON.parse(new TextDecoder().decode(payload as Uint8Array)),
                  { messages, approvals: [approval] },
                )
                const config = JSON.parse(
                  decodeURIComponent(options!.headers['client-config']),
                )
                assert.equal(config.url, 'http://127.0.0.1:3001/api/agent/chat')
                assert.equal(config.method, 'POST')
                return 1
              }
              case 'plugin:http|fetch_send':
                return {
                  status: 200,
                  statusText: 'OK',
                  url: 'http://127.0.0.1:3001/api/agent/chat',
                  headers: {},
                  rid: 2,
                }
              case 'plugin:http|fetch_read_body': {
                if (abort)
                  return new Promise<number[]>((resolve) => {
                    finishRead = resolve
                    controller.abort()
                  })
                const chunk = chunks.shift()
                return chunk ? [...chunk, 0] : [1]
              }
              case 'plugin:http|fetch_cancel_body':
                finishRead?.([1])
                return
              default:
                assert.fail(`Unexpected native command: ${command}`)
            }
          },
        },
      },
    })
    try {
      const result = streamAgent({
        messages,
        approvals: [approval],
        signal: controller.signal,
        onEvent: (event) => events.push(event),
      })
      if (abort) {
        await assert.rejects(result)
        assert.ok(commands.includes('plugin:http|fetch_cancel_body'))
        assert.deepEqual(events, [])
      } else {
        await result
        assert.deepEqual(events, [
          { type: 'message.delta', content: 'សួស្តី' },
          { type: 'agent.completed' },
        ])
      }
      assert.equal(
        commands.filter((command) => command === 'plugin:http|fetch').length,
        1,
      )
    } finally {
      for (const [key, descriptor] of descriptors) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor)
        else Reflect.deleteProperty(globalThis, key)
      }
    }
  })
}
