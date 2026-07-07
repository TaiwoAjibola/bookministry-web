'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface Book3DProps {
  openProgress?: number
  floatProgress?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
  coverColor?: string
  pageColor?: string
  size?: number
}

export default function Book3D({
  openProgress = 0,
  floatProgress = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  coverColor = '#2a1d0e',
  pageColor = '#f5f0e8',
  size = 1,
}: Book3DProps) {
  const groupRef = useRef<THREE.Group>(null)
  const pagesRef = useRef<THREE.Group>(null)

  const w = 1.4 * size
  const h = 2.0 * size
  const d = 0.28 * size

  const pageMeshes = useMemo(() => {
    const count = 8
    return Array.from({ length: count }, (_, i) => i / (count - 1))
  }, [])

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.6) * 0.05 + floatProgress * 0.5
      groupRef.current.rotation.y = rotation[1] + Math.sin(state.clock.elapsedTime * 0.3) * 0.03
      groupRef.current.rotation.x = rotation[0]
      groupRef.current.rotation.z = rotation[2] + Math.sin(state.clock.elapsedTime * 0.4) * 0.01
    }

    if (pagesRef.current) {
      pagesRef.current.rotation.y = -openProgress * Math.PI * 0.65
    }
  })

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      {/* Front cover (static) */}
      <mesh position={[-w / 2 - d / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[d * 0.9, h, w]} />
        <meshStandardMaterial
          color={coverColor}
          roughness={0.65}
          metalness={0.05}
          emissive="#1a1208"
          emissiveIntensity={0.1}
        />
      </mesh>

      {/* Spine */}
      <mesh position={[-w / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[d * 0.45, d * 0.45, h, 16, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color={coverColor} roughness={0.6} metalness={0.05} />
      </mesh>

      {/* Back cover (static) */}
      <mesh position={[w / 2 - d / 2, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[d * 0.9, h, w]} />
        <meshStandardMaterial
          color={coverColor}
          roughness={0.65}
          metalness={0.05}
          emissive="#1a1208"
          emissiveIntensity={0.1}
        />
      </mesh>

      {/* Page block (static inner pages) */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[w - d * 0.2, h * 0.97, w * 0.95]} />
        <meshStandardMaterial color={pageColor} roughness={0.85} metalness={0} />
      </mesh>

      {/* Animated cover that opens */}
      <group ref={pagesRef} position={[-w / 2, 0, 0]}>
        {/* Front cover (opening side) */}
        <mesh position={[w / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[d * 0.9, h, w]} />
          <meshStandardMaterial
            color={coverColor}
            roughness={0.65}
            metalness={0.05}
          />
        </mesh>

        {/* Turning pages */}
        {pageMeshes.map((t, i) => (
          <mesh
            key={i}
            position={[w / 2 + t * 0.02, 0, 0]}
            rotation={[0, -t * openProgress * Math.PI * 0.5, 0]}
          >
            <planeGeometry args={[w * 0.92, h * 0.95]} />
            <meshStandardMaterial
              color={pageColor}
              roughness={0.95}
              metalness={0}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {/* Gold foil spine emblem */}
      <mesh position={[-w / 2 - d / 2 - 0.001, h * 0.25, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[w * 0.15, h * 0.04]} />
        <meshStandardMaterial
          color="#CA8A04"
          roughness={0.3}
          metalness={0.7}
          emissive="#CA8A04"
          emissiveIntensity={0.2}
        />
      </mesh>
      <mesh position={[-w / 2 - d / 2 - 0.001, -h * 0.25, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[w * 0.15, h * 0.04]} />
        <meshStandardMaterial
          color="#CA8A04"
          roughness={0.3}
          metalness={0.7}
          emissive="#CA8A04"
          emissiveIntensity={0.2}
        />
      </mesh>
    </group>
  )
}