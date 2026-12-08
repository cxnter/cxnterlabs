import { motion, useReducedMotion } from 'motion/react'

import type { BrainState } from '#/types/brain-state'
import { lazy, Suspense, useState } from 'react'
import { BrainIcon, SparklesIcon } from 'lucide-react'
import { FloatingDock } from '#/components/Home/FloatingDock'

const BrainCanvas = lazy(() => import('#/components/Brain/BrainCanvas'))

const STATUS: Record<BrainState, string> = {
  idle: 'Neural core active',
  listening: 'Listening to you',
  thinking: 'Processing thoughts',
  speaking: 'Generating response',
  memory: 'Recalling memories',
}

export function HomePage() {
  const [state] = useState<BrainState>('idle')

  const reducedMotion = useReducedMotion() ?? false

  return (
    <main className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-[#03050c] text-white">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20"
      >
        <div className="absolute top-1/2 left-1/2 size-150 max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/10 blur-[120px]" />

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#03050c_90%)]" />
      </div>

      {/* 3D visualization */}
      <motion.div
        initial={
          reducedMotion
            ? false
            : {
                opacity: 0,
                scale: 0.85,
              }
        }
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reducedMotion ? 0 : 1.5 }}
        className="absolute inset-0 -z-10"
        aria-hidden="true"
      >
        <Suspense
          fallback={
            <div className="flex h-full items-center justify-center">
              <BrainIcon className="size-16 animate-pulse text-cyan-400 motion-reduce:animate-none" />
            </div>
          }
        >
          <BrainCanvas state={state} reducedMotion={reducedMotion} />
        </Suspense>
      </motion.div>

      {/* Header */}
      <header className="flex items-center justify-between p-6 md:px-10">
        <div className="flex items-center gap-3">
          <BrainIcon className="size-6 text-cyan-400" aria-hidden="true" />

          <span className="text-sm font-medium tracking-[0.2em] uppercase">
            cxnterlabs
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
          </span>

          <span className="text-xs tracking-widest text-emerald-400 uppercase">
            online
          </span>
        </div>
      </header>

      {/* Foreground content */}
      <section className="pointer-events-none flex flex-1 flex-col items-center justify-end px-6 pb-36 md:pb-40">
        {/* AI status */}
        <motion.div
          key={state}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-5 flex items-center gap-2"
          role="status"
        >
          <SparklesIcon className="size-3 text-cyan-400" aria-hidden="true" />

          <span className="text-xs tracking-[0.3em] text-cyan-400 uppercase">
            {STATUS[state]}
          </span>
        </motion.div>

        {/* Typography */}
        {/* <motion.div
          initial={
            reducedMotion
              ? false
              : {
                  opacity: 0,
                  y: 15,
                }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.8,
            delay: reducedMotion ? 0 : 0.3,
          }}
          className="text-center"
        >
          <h1 className="bg-linear-to-b from-white to-white/40 bg-clip-text text-4xl font-light tracking-tight text-transparent md:text-6xl">
            Your second brain.
          </h1>

          <p className="mt-4 text-sm text-slate-400 md:text-base">
            Think beyond your mind.
          </p>
        </motion.div> */}
      </section>
      <FloatingDock />
    </main>
  )
}
