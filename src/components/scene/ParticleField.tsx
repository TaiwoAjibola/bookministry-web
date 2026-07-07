'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface ParticleFieldProps {
  count?: number
  gatherProgress?: number
  color?: string
  spread?: number
}

export default function ParticleField({
  count = 2000,
  gatherProgress = 0,
  color = '#CA8A04',
  spread = 8,
}: ParticleFieldProps) {
  const pointsRef = useRef<THREE.Points>(null)
  const materialRef = useRef<THREE.PointsMaterial>(null)

  const { positions, targetPositions } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const targetPositions = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      // Scattered start positions
      positions[i3] = (Math.random() - 0.5) * spread * 2
      positions[i3 + 1] = (Math.random() - 0.5) * spread * 2
      positions[i3 + 2] = (Math.random() - 0.5) * spread * 2

      // Target: form a book-like shape
      const shapeType = Math.random()
      if (shapeType < 0.4) {
        // Book pages
        targetPositions[i3] = (Math.random() - 0.5) * 1.2
        targetPositions[i3 + 1] = (Math.random() - 0.5) * 1.0
        targetPositions[i3 + 2] = (Math.random() - 0.5) * 0.25
      } else if (shapeType < 0.7) {
        // Shelves (horizontal lines)
        const shelfY = Math.floor(Math.random() * 4) * 0.8 - 1.2
        targetPositions[i3] = (Math.random() - 0.5) * 3.0
        targetPositions[i3 + 1] = shelfY
        targetPositions[i3 + 2] = (Math.random() - 0.5) * 0.3
      } else {
        // Ambient floating
        targetPositions[i3] = (Math.random() - 0.5) * spread
        targetPositions[i3 + 1] = (Math.random() - 0.5) * spread * 0.6
        targetPositions[i3 + 2] = (Math.random() - 0.5) * spread * 0.5
      }
    }

    return { positions, targetPositions }
  }, [count, spread])

  useFrame((state) => {
    if (!pointsRef.current) return

    const geometry = pointsRef.current.geometry
    const posAttr = geometry.attributes.position as THREE.BufferAttribute
    const arr = posAttr.array as Float32Array

    const time = state.clock.elapsedTime
    const g = gatherProgress

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const sx = positions[i3]
      const sy = positions[i3 + 1]
      const sz = positions[i3 + 2]
      const tx = targetPositions[i3]
      const ty = targetPositions[i3 + 1]
      const tz = targetPositions[i3 + 2]

      const drift = Math.sin(time * 0.5 + i * 0.01) * 0.15

      arr[i3] = sx + (tx - sx) * g + drift * (1 - g)
      arr[i3 + 1] = sy + (ty - sy) * g + Math.cos(time * 0.4 + i * 0.02) * 0.1 * (1 - g)
      arr[i3 + 2] = sz + (tz - sz) * g + drift * 0.5 * (1 - g)
    }

    posAttr.needsUpdate = true

    if (materialRef.current) {
      materialRef.current.opacity = 0.3 + g * 0.4
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={count}
        />
      </bufferGeometry>
      <pointsMaterial
        ref={materialRef}
        color={color}
        size={0.035}
        transparent
        opacity={0.3}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}