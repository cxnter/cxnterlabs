# Repository Guidelines

## Product and Cross-Project Context

This repository and `../cxnterlabs-backend/` form one cxnterlabs product. Bobbie is
the assistant identity; `bobbie-frontend` is not a separate directory here. Follow
`../AGENTS.md` and retain separate Git histories, dependencies, and deployment
lifecycles. Inspect Git status independently in each affected repository and
preserve unrelated changes. Do not commit, push, or create branches unless asked.

Read `../docs/architecture.md`, `../docs/api-contracts.md`, and
`../docs/integration.md` for source-backed architecture, contracts, environment,
commands, and known gaps. Keep them current when those behaviors change. Root docs
are outside both repositories in this checkout and need separate review.

## Planning Before Implementation

Before implementing any feature or fix, inspect the relevant code and share a concise plan covering the scope, implementation steps, and validation. Complete this planning step before editing implementation files, even for small changes. Update the plan if the scope changes.

For API/UI integration, inspect the backend route, validation schema, events, and
tool behavior first. Backend implementation is authoritative. Never invent
endpoints or response properties. Identify both-project changes before editing;
implement missing backend behavior only when required by the authorized scope.

## Project Structure & Module Organization

This is a React 19 and TypeScript application built with Vite, TanStack Router, Tailwind CSS, and Three.js.

- `src/routes/`: file-based routes and the root layout; `src/router.tsx` configures routing.
- `src/components/`: feature components in `Home/`, `Brain/`, and `NotFound/`; shared UI primitives in `ui/`.
- `src/components/Chat/` and `src/components/Agent/`: active conversational UI and tool activity; `/chat` renders `ChatPanel` using `useAgent`.
- `src/api/agent.api.ts`, `src/hooks/use-agent.ts`, and `src/types/agent.types.ts`: active backend stream client, local state, and duplicated event contracts.
- `src/api/chat.api.ts`, `src/hooks/use-chat.ts`, and `src/config/chat.config.ts`: separate direct-Ollama path, currently unused by routes.
- `src/hooks/`, `src/lib/`, `src/utils/`, and `src/types/`: hooks, shared helpers, utilities, and types.
- `src/styles.css`: global styles and theme tokens. Particle textures are generated in `src/utils/create-particle-texture.ts`.
- Tests live beside their implementation, such as `src/utils/generate-brain-points.test.ts`.
- `src/routeTree.gen.ts` is generated; regenerate it instead of editing it. `dist/` contains build output.

`index.html` loads `src/main.tsx`, which mounts React/Router/Tooltip providers into
`#app`. `/` is the decorative home/brain scene; `/chat` is the agent view. This is
a client-rendered Vite app; TanStack Start/server-function examples in the README
do not describe implemented backend functionality. The home online label is
static and its brain state is not connected to agent status.

## Build, Test, and Development Commands

Use Bun, matching the README and `bun.lock`:

- `bun install`: install dependencies.
- `bun --bun run dev`: start the development server on port 3000.
- `bun --bun run build`: produce a production build.
- `bun --bun run preview`: serve the production build locally.
- `bun --bun run generate-routes`: regenerate the route tree.
- `bun --bun run lint`: run ESLint with the TanStack configuration.
- `bun --bun run typecheck`: run TypeScript without emitting files.
- `bun run test`: run all `src/**/*.test.ts` files with Node.js 24 or later and the `tsx` loader.
- `bun --bun run check`: check Prettier formatting.
- `bun --bun run format`: apply formatting and ESLint fixes; review the resulting diff.
- `bun run validate`: check formatting, lint, types, and tests; does not generate routes or build.

CI pins Bun 1.4.5 and Node 24, performs a frozen install, regenerates routes and
checks their diff, runs checks/tests, then builds. Tests cover brain geometry,
mocked stream/desktop transports, and approval hook/UI interactions in JSDOM;
do not treat them as live chat integration coverage. For local integrated
development, run Ollama, the backend, and Vite as separate processes.

## Coding Style & Naming Conventions

Use strict TypeScript, two-space indentation, single quotes, no semicolons, and trailing commas, following Prettier. Use PascalCase for feature component files, kebab-case for utilities and shared UI files, and `use-*.ts` for hooks. Prefer the existing `#/` source import alias and reuse shared UI components.

## Testing Guidelines

Tests use `node:test` and `node:assert/strict`. Run `bun run test` with Node.js 24 or later, or run a single file with `node --import tsx --test src/hooks/use-agent.test.ts`. There is no coverage threshold configured. Name tests `*.test.ts`, describe expected behavior, and cover boundary cases. For visual changes, verify responsiveness, reduced-motion behavior, and the 3D fallback locally.

## Commit & Pull Request Guidelines

The short Git history includes `feat:` and `fix:` prefixes; follow that style with concise, imperative subjects. PRs should explain the change, link relevant issues, and report validation commands and results. Include screenshots for UI changes. Keep unrelated edits out of the PR.

## API, State, and Streaming Rules

- The active client posts `{ messages, approvals? }` to relative `/api/agent/chat`
  in browsers and through Tauri's HTTP plugin to the scoped loopback URL
  `http://127.0.0.1:3001/api/agent/chat` on desktop. Events are
  NDJSON, not SSE. Preserve UTF-8 decoding, partial-line buffering, explicit
  completion detection, errors, reader cleanup, and AbortSignal handling.
- Keep frontend events aligned with backend `src/agents/agent.types.ts` and event
  production. JSON objects are currently cast, not runtime-validated. Typecheck
  alone cannot establish compatibility between the two repositories.
- The frontend handles `tool.approval_required` and sends `approvals` after
  explicit confirmation of the displayed tool name/arguments. Stop, clear,
  decline, failure, and unmount invalidate pending consent.
  Never autoapprove, interpret conversational yes as approval, or automatically
  retry an approved action. Approvals authorize one invocation in a new request.
- `useAgent` stores messages only in memory and resends nonempty user/assistant
  history. Backend limits are 50 messages, 10,000 characters each, and 256 KiB
  total body. There is no conversation persistence or implemented history cap.
- Stop/clear/unmount abort model requests; an already-running backend tool can
  still finish. Preserve stale-callback guards and concurrent-send prevention.
- Tool names/results come from the backend. `AgentActivity` labels only four base
  tools and falls back to raw names. A `tool.completed` result may contain
  `success: false`; do not assume completion guarantees logical success.

## Environment and Deployment

`VITE_OLLAMA_BASE_URL` (fallback `/ollama`) and `VITE_OLLAMA_MODEL` (fallback
`qwen3:8b`) configure the alternate direct client; the model also appears in
`ChatInput`. They do not control backend agent inference. The chat footer has a
separate hardcoded model label. Backend `OLLAMA_MODEL` is authoritative for the
active agent. Browser `VITE_*` settings are public; never put secrets in them.

`vite.config.ts` hardcodes development proxies for `/api/agent` to
`http://127.0.0.1:3001` and `/ollama` to `http://127.0.0.1:11434` with the latter
prefix stripped. `/health` is not proxied. There is no configurable agent base
URL or production reverse-proxy config. Production hosting must forward the API
and preserve streaming, and serve SPA routes such as `/chat`. Coordinate backend
host/port changes with the proxy; do not assume Vite dev behavior applies to a
static deployment.

Desktop commands are `bunx tauri dev` and `bunx tauri build`. Tauri packages
`dist/`; Rust 1.94 or later is required. Backend and Ollama run separately and
are not bundled. The native HTTP capability permits only the loopback chat URL;
coordinate any backend host/port change with both this scope and the client.
Prettier excludes generated `src-tauri/target/` and `src-tauri/gen/` artifacts.

## Integration Validation and Reporting

Validate frontend checks and affected backend checks independently. For stream
changes, verify text chunks, tool success/failure, malformed/premature streams,
stop/clear/unmount, stale callbacks, and explicit approval behavior as applicable.
For visual changes retain responsiveness, accessibility, reduced motion, and
WebGL fallback. Do not claim live integration passed based on mocked/unit tests.

Report backend changes (or unchanged), frontend changes, API contract changes,
executed validation, breaking changes, assumptions, and unresolved issues. State
explicitly which checks or live flows were not performed.
