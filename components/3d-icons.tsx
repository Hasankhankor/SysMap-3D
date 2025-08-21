// Server Component
export function ServerIcon({ position = [0, 0, 0], color = "#3b82f6", ...props }) {
  return (
    <group position={position} {...props}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.5, 1, 0.3]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* Server details */}
      <mesh position={[0, 0.6, 0.16]}>
        <boxGeometry args={[1.2, 0.1, 0.02]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <mesh position={[0, 0.4, 0.16]}>
        <boxGeometry args={[1.2, 0.1, 0.02]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
    </group>
  )
}

// Database Component
export function DatabaseIcon({ position = [0, 0, 0], color = "#10b981", ...props }) {
  return (
    <group position={position} {...props}>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.1]} />
        <meshStandardMaterial color="#065f46" />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.1]} />
        <meshStandardMaterial color="#065f46" />
      </mesh>
    </group>
  )
}

// Cloud Component
export function CloudIcon({ position = [0, 0, 0], color = "#f59e0b", ...props }) {
  return (
    <group position={position} {...props}>
      <mesh position={[0, 0.5, 0]}>
        <sphereGeometry args={[0.4]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[-0.3, 0.3, 0]}>
        <sphereGeometry args={[0.3]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0.3, 0.3, 0]}>
        <sphereGeometry args={[0.3]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.5]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  )
}

// API Gateway Component
export function APIIcon({ position = [0, 0, 0], color = "#8b5cf6", ...props }) {
  return (
    <group position={position} {...props}>
      <mesh position={[0, 0.5, 0]}>
        <octahedronGeometry args={[0.6]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <torusGeometry args={[0.8, 0.1, 8, 16]} />
        <meshStandardMaterial color="#4c1d95" />
      </mesh>
    </group>
  )
}

// Load Balancer Component
export function LoadBalancerIcon({ position = [0, 0, 0], color = "#ef4444", ...props }) {
  return (
    <group position={position} {...props}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.2, 0.6, 0.3]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* Connection ports */}
      <mesh position={[-0.7, 0.5, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.4]} />
        <meshStandardMaterial color="#7f1d1d" />
      </mesh>
      <mesh position={[0.7, 0.5, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.4]} />
        <meshStandardMaterial color="#7f1d1d" />
      </mesh>
    </group>
  )
}

// Microservice Component
export function MicroserviceIcon({ position = [0, 0, 0], color = "#06b6d4", ...props }) {
  return (
    <group position={position} {...props}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.8, 0.8, 0.8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.5, 0.41]}>
        <planeGeometry args={[0.6, 0.6]} />
        <meshStandardMaterial color="#0e7490" />
      </mesh>
    </group>
  )
}

// Message Queue Component
export function MessageQueueIcon({ position = [0, 0, 0], color = "#f97316", ...props }) {
  return (
    <group position={position} {...props}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 1.2]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.5, 0.1, 8, 16]} />
        <meshStandardMaterial color="#c2410c" />
      </mesh>
    </group>
  )
}

// Cache Component
export function CacheIcon({ position = [0, 0, 0], color = "#84cc16", ...props }) {
  return (
    <group position={position} {...props}>
      <mesh position={[0, 0.5, 0]}>
        <dodecahedronGeometry args={[0.5]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <wireframeGeometry />
        <lineBasicMaterial color="#365314" />
      </mesh>
    </group>
  )
}
