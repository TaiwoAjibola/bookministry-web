'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface Library3DProps {
  revealProgress?: number
  bookCount?: number
}

interface ShelfBook {
  position: [number, number, number]
  color: string
  height: number
  width: number
}

const BOOK_COLORS = [
  '#2a1d0e', '#3d2a10', '#1a1a2e', '#2d1b4e', '#1c2a3c',
  '#4a2c10', '#2d3b1d', '#3c1d2e', '#1e3a2e', '#2e2e1d',
  '#4d2e1e', '#1d2e4d', '#3e1d1d', '#2d4d3d', '#1d1d3d',
]

function Book({ position, color, height, width }: ShelfBook) {
  const ref = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5 + position[0] * 2) * 0.002
    }
  })

  return (
    <mesh ref={ref} position={position} castShadow>
      <boxGeometry args={[width, height, 0.18]} />
      <meshStandardMaterial
        color={color}
        roughness={0.6}
        metalness={0.05}
        emissive={color}
        emissiveIntensity={0.02}
      />
    </mesh>
  )
}

function Shelf({ position, books }: { position: [number, number, number]; books: ShelfBook[] }) {
  return (
    <group position={position}>
      {/* Shelf board */}
      <mesh position={[0, -0.06, -0.12]} receiveShadow castShadow>
        <boxGeometry args={[4, 0.05, 0.3]} />
        <meshStandardMaterial color="#2d1f10" roughness={0.7} metalness={0.05} />
      </mesh>
      {/* Backboard */}
      <mesh position={[0, 0.85, -0.22]} receiveShadow>
        <boxGeometry args={[4, 1.8, 0.03]} />
        <meshStandardMaterial color="#1a1208" roughness={0.8} metalness={0} />
      </mesh>
      {/* Books */}
      {books.map((book, i) => (
        <Book key={i} {...book} />
      ))}
    </group>
  )
}

export default function Library3D({ revealProgress = 0, bookCount = 40 }: Library3DProps) {
  const groupRef = useRef<THREE.Group>(null)

  const shelves = useMemo(() => {
    const shelfRows = 4
    const shelvesArr: { position: [number, number, number]; books: ShelfBook[] }[] = []

    for (let row = 0; row < shelfRows; row++) {
      const books: ShelfBook[] = []
      const booksPerShelf = Math.floor(bookCount / shelfRows)
      let xCursor = -1.95

      for (let b = 0; b < booksPerShelf; b++) {
        const w = 0.08 + Math.random() * 0.06
        const h = 0.5 + Math.random() * 0.4
        if (xCursor + w > 1.95) break

        books.push({
          position: [xCursor + w / 2, h / 2 + 0.02, 0],
          color: BOOK_COLORS[Math.floor(Math.random() * BOOK_COLORS.length)],
          height: h,
          width: w,
        })
        xCursor += w + 0.005

        if (Math.random() > 0.8) {
          xCursor += 0.02
        }
      }

      shelvesArr.push({
        position: [0, row * 1.05 - 1.6, -0.5 + row * 0.02] as [number, number, number],
        books,
      })
    }

    return shelvesArr
  }, [bookCount])

  useFrame((state) => {
    if (groupRef.current) {
      const targetY = -(revealProgress * 0.5)
      const targetZ = (1 - revealProgress) * 3
      groupRef.current.position.y = targetY
      groupRef.current.position.z = targetZ
      groupRef.current.rotation.x = -0.02
    }
  })

  return (
    <group ref={groupRef}>
      {/* Left shelf wall */}
      {shelves.map((shelf, i) => (
        <Shelf key={i} position={shelf.position} books={shelf.books} />
      ))}
      {/* Right shelf wall (mirrored) */}
      <group position={[5, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        {shelves.map((shelf, i) => (
          <Shelf key={`r-${i}`} position={shelf.position} books={shelf.books} />
        ))}
      </group>
      <group position={[-5, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        {shelves.map((shelf, i) => (
          <Shelf key={`l-${i}`} position={shelf.position} books={shelf.books} />
        ))}
      </group>

      {/* Ambient floor */}
      <mesh position={[0, -2.2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#1a1308" roughness={0.85} metalness={0.03} />
      </mesh>
    </group>
  )
}