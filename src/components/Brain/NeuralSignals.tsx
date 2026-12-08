import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { BufferAttribute, BufferGeometry } from 'three'
import { AdditiveBlending } from 'three'

type NeuralSignalsProps = {
  connections: Float32Array
  count?: number
  speed?: number
  size?: number
  reducedMotion?: boolean
}

const vertexShader = /* glsl */ `
  attribute float aOpacity;

  uniform float uSize;

  varying float vOpacity;

  void main() {
    vOpacity = aOpacity;

    vec4 mvPosition = modelViewMatrix
      * vec4(position, 1.0);

    gl_Position = projectionMatrix * mvPosition;

    gl_PointSize = uSize / max(-mvPosition.z, 0.1);
  }
`

const fragmentShader = /* glsl */ `
  varying float vOpacity;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);

    float distanceToCenter = length(uv);

    if (distanceToCenter > 0.5) {
      discard;
    }

    float core = 1.0 - smoothstep(
      0.0,
      0.15,
      distanceToCenter
    );

    float glow = exp(-distanceToCenter * 9.0);

    float edge = 1.0 - smoothstep(
      0.35,
      0.5,
      distanceToCenter
    );

    vec3 color = mix(
      vec3(0.3, 0.75, 1.0),
      vec3(1.0),
      core
    );

    float alpha = max(core, glow)
      * edge
      * vOpacity;

    gl_FragColor = vec4(color * 1.8, alpha);
  }
`

function createSignal(edgeCount: number) {
  return {
    edge: Math.floor(Math.random() * edgeCount),
    progress: -Math.random() * 2,
    velocity: 0.4 + Math.random() * 0.8,
    reversed: Math.random() > 0.5,
  }
}

export function NeuralSignals({
  connections,
  count = 100,
  speed = 1,
  size = 65,
  reducedMotion = false,
}: Readonly<NeuralSignalsProps>) {
  const geometryRef = useRef<BufferGeometry>(null)

  const edgeCount = Math.floor(connections.length / 6)

  const { positions, opacities, signals } = useMemo(
    () => ({
      positions: new Float32Array(count * 3),
      opacities: new Float32Array(count),
      signals: Array.from({ length: count }, () => createSignal(edgeCount)),
    }),
    [count, edgeCount, connections],
  )

  const uniforms = useMemo(
    () => ({
      uSize: { value: size },
    }),
    [size],
  )

  useFrame((_, delta) => {
    const geometry = geometryRef.current

    if (!geometry || edgeCount === 0) return

    const positionAttribute = geometry.getAttribute(
      'position',
    ) as BufferAttribute

    const opacityAttribute = geometry.getAttribute(
      'aOpacity',
    ) as BufferAttribute

    const dt = Math.min(delta, 0.05)

    for (let i = 0; i < signals.length; i++) {
      const signal = signals[i]

      if (reducedMotion) {
        opacities[i] = 0
        continue
      }

      signal.progress += dt * signal.velocity * speed

      // Waiting before the next signal.
      if (signal.progress < 0) {
        opacities[i] = 0
        continue
      }

      // Reset after reaching the destination.
      if (signal.progress >= 1) {
        Object.assign(signal, createSignal(edgeCount))

        opacities[i] = 0
        continue
      }

      const offset = signal.edge * 6

      const progress = signal.reversed ? 1 - signal.progress : signal.progress

      const startX = connections[offset]
      const startY = connections[offset + 1]
      const startZ = connections[offset + 2]

      const endX = connections[offset + 3]
      const endY = connections[offset + 4]
      const endZ = connections[offset + 5]

      const index = i * 3

      // Interpolate between two neural nodes.
      positions[index] = startX + (endX - startX) * progress

      positions[index + 1] = startY + (endY - startY) * progress

      positions[index + 2] = startZ + (endZ - startZ) * progress

      // Fade in, glow, then fade out.
      opacities[i] = Math.pow(Math.sin(Math.PI * signal.progress), 0.65)
    }

    positionAttribute.needsUpdate = true
    opacityAttribute.needsUpdate = true
  })

  if (edgeCount === 0) return null

  return (
    <points frustumCulled={false} renderOrder={2}>
      <bufferGeometry ref={geometryRef}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />

        <bufferAttribute attach="attributes-aOpacity" args={[opacities, 1]} />
      </bufferGeometry>

      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        blending={AdditiveBlending}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  )
}
