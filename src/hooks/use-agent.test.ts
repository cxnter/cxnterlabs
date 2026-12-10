import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { JSDOM } from 'jsdom'
import { act, createElement } from 'react'
import type { AgentEvent } from '../types/agent.types.ts'

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost:3000',
  pretendToBeVisual: true,
})
Object.assign(globalThis, {
  window: dom.window,
  document: dom.window.document,
  HTMLElement: dom.window.HTMLElement,
  Element: dom.window.Element,
  Node: dom.window.Node,
  getComputedStyle: dom.window.getComputedStyle,
  MutationObserver: dom.window.MutationObserver,
  requestAnimationFrame: dom.window.requestAnimationFrame,
  cancelAnimationFrame: dom.window.cancelAnimationFrame,
  IS_REACT_ACT_ENVIRONMENT: true,
})
const { createRoot } = await import('react-dom/client')
const { useAgent } = await import('./use-agent.ts')
const { AgentActivity } = await import('../components/Agent/AgentActivity.tsx')
const originalFetch = globalThis.fetch
const approval = { name: 'macos_open_application', args: { name: 'Safari' } }
const pending: AgentEvent[] = [
  { type: 'tool.started', id: 'tool-1', ...approval },
  { type: 'tool.approval_required', id: 'tool-1', ...approval },
]
const completed: AgentEvent = { type: 'agent.completed' }
let cleanup: (() => Promise<void>) | undefined

afterEach(async () => {
  await cleanup?.()
  cleanup = undefined
  globalThis.fetch = originalFetch
})

async function setup() {
  const requests: { body: { approvals?: unknown }; signal: AbortSignal }[] = []
  const streams: ReadableStreamDefaultController<Uint8Array>[] = []
  globalThis.fetch = async (_input, init) => {
    requests.push({
      body: JSON.parse(String(init?.body)),
      signal: init?.signal as AbortSignal,
    })
    return new Response(
      new ReadableStream<Uint8Array>({
        start(controller) {
          streams.push(controller)
          init?.signal?.addEventListener('abort', () =>
            controller.error(new DOMException('Aborted', 'AbortError')),
          )
        },
      }),
    )
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  let agent!: ReturnType<typeof useAgent>
  let mounted = true
  function Harness() {
    agent = useAgent()
    return createElement(AgentActivity, {
      tools: agent.tools,
      disabled: agent.isGenerating,
      onApprove: agent.approve,
      onDecline: agent.decline,
    })
  }
  async function unmount() {
    if (mounted) {
      await act(async () => root.unmount())
      mounted = false
    }
    container.remove()
  }
  cleanup = unmount
  await act(async () => root.render(createElement(Harness)))
  async function send(message = 'Open Safari') {
    await act(async () => {
      void agent.send(message)
    })
  }
  function queue(events: AgentEvent[], index = streams.length - 1) {
    streams[index].enqueue(
      new TextEncoder().encode(
        events.map((event) => JSON.stringify(event)).join('\n') + '\n',
      ),
    )
  }
  async function emit(events: AgentEvent[], index = streams.length - 1) {
    await act(async () => queue(events, index))
  }
  function button(label: string) {
    const match = [...container.querySelectorAll('button')].find(
      (entry) => entry.textContent === label,
    )
    assert.ok(match, `Missing ${label} button`)
    return match
  }
  return {
    get agent() {
      return agent
    },
    requests,
    container,
    send,
    emit,
    queue,
    button,
    unmount,
  }
}

test('approval card submits displayed name and arguments once, only after a click', async () => {
  const ui = await setup()
  await ui.send()
  await ui.emit(pending)
  assert.equal(ui.button('Approve once').disabled, true)
  assert.equal(ui.button('Decline').disabled, true)
  assert.ok(ui.container.textContent.includes(approval.name))
  assert.equal(
    ui.container.querySelector('pre')?.textContent,
    JSON.stringify(approval.args, null, 2),
  )
  assert.equal(ui.container.querySelector('.animate-spin'), null)
  await act(async () => ui.button('Approve once').click())
  assert.equal(ui.requests.length, 1)
  assert.equal(ui.requests[0].body.approvals, undefined)
  await ui.emit([completed])
  const approveButton = ui.button('Approve once')
  await act(async () => {
    approveButton.click()
    approveButton.click()
  })
  assert.equal(ui.requests.length, 2)
  assert.deepEqual(ui.requests[1].body.approvals, [approval])
  await ui.emit([completed])
  assert.equal(ui.requests.length, 2)
})

test('decline sends nothing and conversational yes grants no approval', async () => {
  const ui = await setup()
  await ui.send()
  await ui.emit([...pending, completed])
  const staleApprove = ui.agent.approve
  await act(async () => ui.button('Decline').click())
  await act(async () => staleApprove('tool-1'))
  assert.equal(ui.requests.length, 1)
  assert.ok(ui.container.textContent.includes('Declined. No action taken.'))
  await act(async () => {
    void ui.agent.send('yes')
  })
  assert.equal(ui.requests.length, 2)
  assert.equal(ui.requests[1].body.approvals, undefined)
  await ui.emit([completed])
})

test('web search approval identifies Tavily and submits the displayed query', async () => {
  const ui = await setup()
  const search = { name: 'web_search', args: { query: 'Bun release notes' } }
  await ui.send('Find the latest Bun release notes')
  await ui.emit([
    { type: 'tool.started', id: 'search-1', ...search },
    { type: 'tool.approval_required', id: 'search-1', ...search },
    completed,
  ])
  assert.ok(
    ui.container.textContent.includes('Approving sends this query to Tavily.'),
  )
  assert.equal(
    ui.container.querySelector('pre')?.textContent,
    JSON.stringify(search.args, null, 2),
  )
  assert.equal(ui.requests.length, 1)
  await act(async () => ui.button('Approve once').click())
  assert.deepEqual(ui.requests[1].body.approvals, [search])
  await ui.emit([completed])
})

for (const action of ['stop', 'clear', 'unmount'] as const) {
  test(`${action} invalidates pending approval and saved callbacks`, async () => {
    const ui = await setup()
    await ui.send()
    await ui.emit([...pending, completed])
    const staleApprove = ui.agent.approve
    if (action === 'unmount') await ui.unmount()
    else await act(async () => ui.agent[action]())
    await act(async () => staleApprove('tool-1'))
    assert.equal(ui.requests.length, 1)
    assert.equal(ui.container.querySelector('button'), null)
  })

  test(`${action} aborts an active request and ignores buffered events`, async () => {
    const ui = await setup()
    await ui.send()
    await act(async () => {
      ui.queue(pending)
      if (action === 'unmount') await ui.unmount()
      else ui.agent[action]()
    })
    assert.equal(ui.requests[0].signal.aborted, true)
    assert.equal(ui.container.querySelector('button'), null)
    if (action !== 'unmount') {
      await ui.send()
      await ui.emit([completed])
      assert.equal(ui.requests.length, 2)
    }
  })
}
