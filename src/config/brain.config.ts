export const BRAIN_STATES = {
  idle: {
    color: '#64748b',
    rotationSpeed: 0.1,
    pulseSpeed: 0.5,
    particleSpeed: 0.2,
  },

  thinking: {
    color: '#a78bfa',
    rotationSpeed: 0.3,
    pulseSpeed: 2,
    particleSpeed: 1.5,
  },

  executing: {
    color: '#22d3ee',
    rotationSpeed: 0.5,
    pulseSpeed: 3,
    particleSpeed: 2.5,
  },

  responding: {
    color: '#34d399',
    rotationSpeed: 0.2,
    pulseSpeed: 1.5,
    particleSpeed: 1,
  },

  completed: {
    color: '#60a5fa',
    rotationSpeed: 0.1,
    pulseSpeed: 0.5,
    particleSpeed: 0.2,
  },

  error: {
    color: '#fb7185',
    rotationSpeed: 0.05,
    pulseSpeed: 1,
    particleSpeed: 0,
  },
} as const
