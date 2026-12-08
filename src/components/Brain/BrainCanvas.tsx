import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import type { BrainState } from '#/types/brain-state'
import { BrainModel } from './BrainModel'
import { BrainParticles } from './BrainParticles'

type BrainCanvasProps = {
  state: BrainState
  reducedMotion?: boolean
}

export default function BrainCanvas({
  state,
  reducedMotion = false,
}: Readonly<BrainCanvasProps>) {
  return (
    <Canvas
      // Measure the full layout size during the parent's scale entrance animation.
      resize={{ offsetSize: true }}
      dpr={[1, 1.5]}
      camera={{
        position: [0, 0, 5.5],
        fov: 45,
      }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      fallback={
        <div className="flex h-full items-center justify-center">
          3D visualization is unavailable.
        </div>
      }
    >
      <BrainModel state={state} reducedMotion={reducedMotion} />

      <BrainParticles reducedMotion={reducedMotion} />

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping={!reducedMotion}
        dampingFactor={0.05}
        rotateSpeed={0.4}
      />

      <EffectComposer multisampling={0}>
        <Bloom
          intensity={1.2}
          luminanceThreshold={0.6}
          luminanceSmoothing={0.4}
          mipmapBlur
        />

        <Vignette offset={0.3} darkness={0.6} />
      </EffectComposer>
    </Canvas>
  )
}
