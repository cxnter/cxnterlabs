import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'

type BrainOrbitProps = {
  reducedMotion?: boolean
}

export function BrainOrbit({
  reducedMotion = false,
}: Readonly<BrainOrbitProps>) {
  const ref = useRef<Group>(null)

  useFrame((_, delta) => {
    if (!ref.current || reducedMotion) return

    ref.current.rotation.z += delta * 0.08
    ref.current.rotation.y += delta * 0.04
  })

  return (
    <group ref={ref}>
      {[1.6, 1.85, 2.1].map((radius, index) => (
        <mesh
          key={radius}
          rotation={[Math.PI / 2 + index * 0.2, index * 0.4, 0]} // NOSONAR: Valid React Three Fiber mesh prop, not a DOM attribute.
        >
          <torusGeometry
            args={[radius, 0.003, 8, 128]} // NOSONAR: Valid React Three Fiber mesh prop, not a DOM attribute.
          />

          <meshBasicMaterial
            color={index % 2 === 0 ? '#22d3ee' : '#8b5cf6'}
            transparent // NOSONAR: Valid React Three Fiber mesh prop, not a DOM attribute.
            opacity={0.2}
            depthWrite={false} // NOSONAR: Valid React Three Fiber mesh prop, not a DOM attribute.
            toneMapped={false} // NOSONAR: Valid React Three Fiber mesh prop, not a DOM attribute.
          />
        </mesh>
      ))}
    </group>
  )
}
