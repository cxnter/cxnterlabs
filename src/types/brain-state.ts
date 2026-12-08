export type BrainState =
  'idle' | 'listening' | 'thinking' | 'speaking' | 'memory'

export const BRAIN_COLORS: Record<BrainState, string> = {
  idle: '#22d3ee',
  listening: '#34d399',
  thinking: '#818cf8',
  speaking: '#38bdf8',
  memory: '#c084fc',
}

export const BRAIN_SPEEDS: Record<BrainState, number> = {
  idle: 0.12,
  listening: 0.18,
  thinking: 0.45,
  speaking: 0.25,
  memory: 0.2,
}

export const NEURAL_SIGNAL_CONFIG: Record<
  BrainState,
  {
    count: number
    speed: number
    size: number
  }
> = {
  idle: {
    count: 60,
    speed: 0.6,
    size: 55,
  },
  listening: {
    count: 100,
    speed: 1.2,
    size: 65,
  },
  thinking: {
    count: 250,
    speed: 2.5,
    size: 80,
  },
  speaking: {
    count: 150,
    speed: 1.5,
    size: 70,
  },
  memory: {
    count: 180,
    speed: 0.9,
    size: 75,
  },
}
