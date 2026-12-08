/* eslint-disable no-shadow */
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Points } from 'three'
import { BufferGeometry, Float32BufferAttribute } from 'three'

type BrainParticlesProps = {
  reducedMotion?: boolean
}

export function BrainParticles({
  reducedMotion = false,
}: Readonly<BrainParticlesProps>) {
  const ref = useRef<Points>(null)

  const geometry = useMemo(() => {
    const positions = new Float32Array(600 * 3)

    for (let i = 0; i < positions.length; i++) {
      positions[i] = (Math.random() - 0.5) * 12
    }

    const geometry = new BufferGeometry()

    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))

    return geometry
  }, [])

  useFrame((_, delta) => {
    if (!ref.current || reducedMotion) return

    ref.current.rotation.y += delta * 0.015
    ref.current.rotation.x += delta * 0.005
  })

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        color="#818cf8"
        size={0.012}
        transparent
        opacity={0.4}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}
