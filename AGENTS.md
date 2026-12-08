# Repository Guidelines

## Planning Before Implementation

Before implementing any feature or fix, inspect the relevant code and share a concise plan covering the scope, implementation steps, and validation. Complete this planning step before editing implementation files, even for small changes. Update the plan if the scope changes.

## Project Structure & Module Organization

This is a React 19 and TypeScript application built with Vite, TanStack Router, Tailwind CSS, and Three.js.

- `src/routes/`: file-based routes and the root layout; `src/router.tsx` configures routing.
- `src/components/`: feature components in `Home/`, `Brain/`, and `NotFound/`; shared UI primitives in `ui/`.
- `src/hooks/`, `src/lib/`, `src/utils/`, and `src/types/`: hooks, shared helpers, utilities, and types.
- `src/styles.css`: global styles and theme tokens. Particle textures are generated in `src/utils/create-particle-texture.ts`.
- Tests live beside their implementation, such as `src/utils/generate-brain-points.test.ts`.
- `src/routeTree.gen.ts` is generated; regenerate it instead of editing it. `dist/` contains build output.

## Build, Test, and Development Commands

Use Bun, matching the README and `bun.lock`:

- `bun install`: install dependencies.
- `bun --bun run dev`: start the development server on port 3000.
- `bun --bun run build`: produce a production build.
- `bun --bun run preview`: serve the production build locally.
- `bun --bun run generate-routes`: regenerate the route tree.
- `bun --bun run lint`: run ESLint with the TanStack configuration.
- `bun --bun run typecheck`: run TypeScript without emitting files.
- `bun run test`: run all `src/**/*.test.ts` files with Node.js 24 or later.
- `bun --bun run check`: check Prettier formatting.
- `bun --bun run format`: apply formatting and ESLint fixes; review the resulting diff.

## Coding Style & Naming Conventions

Use strict TypeScript, two-space indentation, single quotes, no semicolons, and trailing commas, following Prettier. Use PascalCase for feature component files, kebab-case for utilities and shared UI files, and `use-*.ts` for hooks. Prefer the existing `#/` source import alias and reuse shared UI components.

## Testing Guidelines

Tests use `node:test` and `node:assert/strict`. Run `bun run test` with Node.js 24 or later, or run a single file with `node --test src/utils/generate-brain-points.test.ts`. There is no coverage threshold configured. Name tests `*.test.ts`, describe expected behavior, and cover boundary cases. For visual changes, verify responsiveness, reduced-motion behavior, and the 3D fallback locally.

## Commit & Pull Request Guidelines

The short Git history includes `feat:` and `fix:` prefixes; follow that style with concise, imperative subjects. PRs should explain the change, link relevant issues, and report validation commands and results. Include screenshots for UI changes. Keep unrelated edits out of the PR.
