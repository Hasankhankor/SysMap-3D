"use client"

import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import { Line, Html } from "@react-three/drei"
import * as THREE from "three"

interface ConnectionLineProps {
  start: [number, number, number]
  end: [number, number, number]
  type: "data" | "api" | "sync" | "async"
  isSelected?: boolean
  onClick?: () => void
  label?: string
}

export function ConnectionLine({ start, end, type, isSelected = false, onClick, label }: ConnectionLineProps) {
  const lineRef = useRef<THREE.Group>(null)
  const arrowRef = useRef<THREE.Group>(null)

  const { points, midPoint, direction } = useMemo(() => {
    const startVec = new THREE.Vector3(...start)
    const endVec = new THREE.Vector3(...end)
    const midPoint = startVec.clone().lerp(endVec, 0.5)

    // Add curve to the line for better visual appeal
    const controlPoint = midPoint.clone()
    controlPoint.y += Math.max(0.5, startVec.distanceTo(endVec) * 0.1)

    const curve = new THREE.QuadraticBezierCurve3(startVec, controlPoint, endVec)
    const points = curve.getPoints(20)

    const direction = endVec.clone().sub(startVec).normalize()

    return { points, midPoint, direction }
  }, [start, end])

  const getConnectionColor = (type: string) => {
    switch (type) {
      case "data":
        return "#3b82f6"
      case "api":
        return "#8b5cf6"
      case "sync":
        return "#10b981"
      case "async":
        return "#f59e0b"
      default:
        return "#6b7280"
    }
  }

  const getConnectionStyle = (type: string) => {
    switch (type) {
      case "data":
        return { lineWidth: 3, dashed: false }
      case "api":
        return { lineWidth: 2, dashed: true }
      case "sync":
        return { lineWidth: 4, dashed: false }
      case "async":
        return { lineWidth: 2, dashed: true }
      default:
        return { lineWidth: 2, dashed: false }
    }
  }

  useFrame((state) => {
    if (arrowRef.current && type === "async") {
      // Animate async connections
      arrowRef.current.position.x = Math.sin(state.clock.elapsedTime * 2) * 0.1
    }
  })

  const style = getConnectionStyle(type)
  const color = getConnectionColor(type)

  return (
    <group ref={lineRef} onClick={onClick}>
      {/* Connection Line */}
      <Line
        points={points}
        color={isSelected ? "#ef4444" : color}
        lineWidth={isSelected ? style.lineWidth + 1 : style.lineWidth}
        dashed={style.dashed}
        dashScale={0.5}
        dashSize={0.2}
        gapSize={0.1}
      />

      {/* Arrow Head */}
      <group ref={arrowRef} position={[end[0], end[1], end[2]]}>
        <mesh rotation={[0, Math.atan2(direction.x, direction.z), 0]} position={[0, 0.1, 0]}>
          <coneGeometry args={[0.1, 0.3, 8]} />
          <meshStandardMaterial color={isSelected ? "#ef4444" : color} />
        </mesh>
      </group>

      {/* Connection Label */}
      {label && (
        <Html position={[midPoint.x, midPoint.y + 0.3, midPoint.z]} center>
          <div className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-medium text-gray-800 shadow-lg border">
            {label}
          </div>
        </Html>
      )}

      {/* Selection Indicator */}
      {isSelected && <Line points={points} color="#ef4444" lineWidth={style.lineWidth + 3} transparent opacity={0.3} />}
    </group>
  )
}
