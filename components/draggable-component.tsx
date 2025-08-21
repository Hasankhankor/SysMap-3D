"use client"

import type React from "react"

import { useRef, useState } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { useDrag } from "@use-gesture/react"
import * as THREE from "three"

interface DraggableComponentProps {
  children: React.ReactNode
  position: [number, number, number]
  onPositionChange?: (position: [number, number, number]) => void
  id: string
  isSelected?: boolean
  onSelect?: (id: string) => void
}

export function DraggableComponent({
  children,
  position,
  onPositionChange,
  id,
  isSelected = false,
  onSelect,
}: DraggableComponentProps) {
  const meshRef = useRef<THREE.Group>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [hovered, setHovered] = useState(false)
  const { camera, gl, raycaster, pointer } = useThree()

  const bind = useDrag(
    ({ active, movement: [x, y], event, memo = position }) => {
      if (event && typeof event.preventDefault === "function") {
        event.preventDefault()
      }

      if (active && meshRef.current) {
        setIsDragging(true)

        // Convert screen movement to world coordinates
        const vector = new THREE.Vector3()
        const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)

        // Calculate new pointer position based on movement
        const rect = gl.domElement.getBoundingClientRect()
        const newPointerX = ((event?.clientX || 0) / rect.width) * 2 - 1
        const newPointerY = -((event?.clientY || 0) / rect.height) * 2 + 1

        // Update raycaster
        raycaster.setFromCamera({ x: newPointerX, y: newPointerY }, camera)
        const intersection = new THREE.Vector3()
        raycaster.ray.intersectPlane(plane, intersection)

        if (intersection) {
          const newPosition: [number, number, number] = [intersection.x, 0, intersection.z]
          meshRef.current.position.set(...newPosition)
          onPositionChange?.(newPosition)
        }
      } else {
        setIsDragging(false)
      }

      return memo
    },
    {
      pointer: { touch: true },
    },
  )

  useFrame(() => {
    if (meshRef.current && !isDragging) {
      // Smooth animation to target position
      meshRef.current.position.lerp(new THREE.Vector3(...position), 0.1)

      // Selection highlight effect
      if (isSelected) {
        meshRef.current.scale.setScalar(1.1 + Math.sin(Date.now() * 0.005) * 0.05)
      } else if (hovered) {
        meshRef.current.scale.setScalar(1.05)
      } else {
        meshRef.current.scale.setScalar(1)
      }
    }
  })

  return (
    <group
      ref={meshRef}
      position={position}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation()
        onSelect?.(id)
      }}
      {...bind()}
      style={{ cursor: isDragging ? "grabbing" : hovered ? "grab" : "auto" }}
    >
      {children}

      {/* Selection indicator */}
      {isSelected && (
        <mesh position={[0, -0.1, 0]}>
          <ringGeometry args={[1.2, 1.4, 32]} />
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.6} />
        </mesh>
      )}

      {/* Hover indicator */}
      {hovered && !isSelected && (
        <mesh position={[0, -0.1, 0]}>
          <ringGeometry args={[1.1, 1.3, 32]} />
          <meshBasicMaterial color="#6b7280" transparent opacity={0.3} />
        </mesh>
      )}
    </group>
  )
}
