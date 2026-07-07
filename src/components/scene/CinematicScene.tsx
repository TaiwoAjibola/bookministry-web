'use client'

import { useRef, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import Book3D from './Book3D'
import ParticleField from './ParticleField'
import Library3D from './Library3D'

interface SceneProps {
  scrollProgress: number
  prefersReducedMotion: boolean
}

function CameraController({ scrollProgress }: { scrollProgress: number }) {
  const { camera } = useThree()

  useFrame(() => {
    const t = scrollProgress

    // Phase 0 (0.0-0.08): Close up on book in darkness
    // Phase 1 (0.08-0.20): Pull back slightly, book opens
    // Phase 2 (0.20-0.40): Pages float, particles gather
    // Phase 3 (0.40-0.60): Library emerges
    // Phase 4 (0.60-0.80): Camera moves through library
    // Phase 5 (0.80-1.0): Arrive at reading desk

    let z = 5
    let y = 0
    let x = 0

    if (t < 0.08) {
      z = 3.5
    } else if (t < 0.20) {
      const lt = (t - 0.08) / 0.12
      z = 3.5 + lt * 1.0
    } else if (t < 0.40) {
      const lt = (t - 0.20) / 0.20
      z = 4.5 + lt * 1.0
      y = lt * 0.3
    } else if (t < 0.60) {
      const lt = (t - 0.40) / 0.20
      z = 5.5 + lt * 2.0
      y = 0.3 + lt * 1.0
    } else if (t < 0.80) {
      const lt = (t - 0.60) / 0.20
      z = 7.5
      y = 1.3
      x = lt * 2.0
    } else {
      const lt = (t - 0.80) / 0.20
      z = 4.0 - lt * 0.5
      y = 0.5
      x = 2.0
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, x, 0.1)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, y, 0.1)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, z, 0.1)
    camera.lookAt(0, 0, 0)
  })

  return null
}

export default function CinematicScene({ scrollProgress = 0, prefersReducedMotion = false }: SceneProps) {
  const t = scrollProgress

  let bookOpen = 0
  if (t > 0.08) bookOpen = Math.min((t - 0.08) / 0.15, 1)

  let bookFloat = 0
  if (t > 0.20) bookFloat = Math.min((t - 0.20) / 0.10, 1)
  if (t > 0.40) bookFloat = 3 + Math.min((t - 0.40) / 0.10, 2)

  let particleGather = 0
  if (t > 0.25) particleGather = Math.min((t - 0.25) / 0.20, 1)
  if (t > 0.50) particleGather = 1 + Math.min((t - 0.50) / 0.20, 1)

  let libraryReveal = 0
  if (t > 0.40) libraryReveal = Math.min((t - 0.40) / 0.25, 1)

  let bookVisibility = 1
  if (t > 0.45) bookVisibility = Math.max(1 - (t - 0.45) / 0.15, 0)

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 3.5], fov: 45, near: 0.1, far: 100 }}
    >
      {/* Darkness veil */}
      <color attach="background" args={[t < 0.05 ? '#000000' : '#050302']} />

      {/* Lighting */}
      <ambientLight intensity={0.12 + t * 0.15} color="#f5f0e8" />
      <directionalLight
        position={[2, 3, 3]}
        intensity={0.4 + t * 0.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <pointLight
        position={[0, 2.5, 2 + t * 5]}
        intensity={2 + t * 2}
        distance={6 + t * 20}
        color="#CA8A04"
      />
      <pointLight
        position={[-3, 0, 2]}
        intensity={t * 1.5}
        distance={8}
        color="#7C3AED"
      />
      <spotLight
        position={[0, 0, 3]}
        angle={0.6}
        penumbra={0.6}
        intensity={3 - t * 1.5}
        color="#FFEFCB"
      />

      {/* The Book */}
      {bookVisibility > 0 && (
        <group>
          <Book3D openProgress={bookOpen} floatProgress={bookFloat} size={t < 0.08 ? 0.85 : 1} />
        </group>
      )}

      {/* Particles */}
      <ParticleField
        count={2000}
        gatherProgress={particleGather}
        color="#CA8A04"
        spread={10}
      />

      {/* Library */}
      <group visible={libraryReveal > 0}>
        <Library3D revealProgress={libraryReveal} bookCount={48} />
      </group>

      {/* Fog for depth */}
      <fog attach="fog" args={['#050302', 4, 15 + t * 20]} />

      {/* Camera animation */}
      <CameraController scrollProgress={t} />
    </Canvas>
  )
}