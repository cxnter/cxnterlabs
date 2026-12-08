/* eslint-disable no-shadow */
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group, LineBasicMaterial, PointsMaterial } from 'three'
import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
} from 'three'
import { BRAIN_COLORS, BRAIN_SPEEDS } from '#/types/brain-state'
import type { BrainState } from '#/types/brain-state'
import { generateBrainPoints } from '#/utils/generate-brain-points'
import { createParticleTexture } from '#/utils/create-particle-texture'
import { NeuralSignals } from './NeuralSignals'

type BrainModelProps = {
  state: BrainState
  reducedMotion?: boolean
}

export function BrainModel({
  state,
  reducedMotion = false,
}: Readonly<BrainModelProps>) {
  const groupRef = useRef<Group>(null)
  const pointMaterialRef = useRef<PointsMaterial>(null)
  const lineMaterialRef = useRef<LineBasicMaterial>(null)

  const targetColor = useMemo(() => new Color(BRAIN_COLORS[state]), [state])

  const { pointGeometry, lineGeometry, connectionPositions } = useMemo(() => {
    const points = generateBrainPoints(3500)

    const pointGeometry = new BufferGeometry().setFromPoints(points)

    const connections: number[] = []

    for (let i = 0; i < points.length; i++) {
      let connected = 0

      for (let j = i + 1; j < points.length; j++) {
        if (connected >= 3) break

        const a = points[i]
        const b = points[j]

        const distance = a.distanceToSquared(b)

        if (distance > 0.002 && distance < 0.015) {
          connections.push(a.x, a.y, a.z, b.x, b.y, b.z)

          connected++
        }
      }
    }

    const connectionPositions = new Float32Array(connections)

    const lineGeometry = new BufferGeometry()

    lineGeometry.setAttribute(
      'position',
      new Float32BufferAttribute(connections, 3),
    )

    return { pointGeometry, lineGeometry, connectionPositions }
  }, [])

  const particleTexture = useMemo(() => createParticleTexture(), [])

  useFrame(({ clock, pointer }, delta) => {
    const group = groupRef.current

    if (!group) return

    const time = clock.getElapsedTime()
    const smoothing = 1 - Math.exp(-4 * delta)

    if (!reducedMotion) {
      group.rotation.y += delta * BRAIN_SPEEDS[state]

      group.rotation.x += (pointer.y * 0.2 - group.rotation.x) * smoothing

      group.rotation.z += (-pointer.x * 0.08 - group.rotation.z) * smoothing

      const pulse = 1 + Math.sin(time * 1.8) * 0.025

      group.scale.setScalar(pulse)
    }

    pointMaterialRef.current?.color.lerp(targetColor, smoothing)

    lineMaterialRef.current?.color.lerp(targetColor, smoothing)
  })

  useEffect(() => {
    return () => particleTexture.dispose()
  }, [particleTexture])

  return (
    <group ref={groupRef}>
      <points geometry={pointGeometry}>
        <pointsMaterial
          ref={pointMaterialRef}
          color={BRAIN_COLORS.idle}
          map={particleTexture}
          size={0.035}
          sizeAttenuation
          transparent
          opacity={0.9}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>

      {/* Neural connections */}
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial
          ref={lineMaterialRef}
          color={BRAIN_COLORS.idle}
          transparent
          opacity={0.16}
          depthWrite={false}
          toneMapped={false}
        />
      </lineSegments>

      {/* Animated neural signals */}
      <NeuralSignals
        connections={connectionPositions}
        count={100}
        speed={1}
        size={65}
        reducedMotion={reducedMotion}
      />
    </group>
  )
}
