"use client"

import { Canvas, useThree } from "@react-three/fiber"
import { OrbitControls, Environment, Grid, Html } from "@react-three/drei"
import { Suspense, useState, useCallback, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"
import {
  Layers,
  Download,
  Save,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Server,
  Database,
  Cloud,
  Search,
  Trash2,
  Copy,
  Link,
  ArrowRight,
  Zap,
  RefreshCw,
  DatabaseIcon,
  Sparkles,
} from "lucide-react"
import {
  ServerIcon,
  DatabaseIcon as DB3DIcon,
  CloudIcon,
  APIIcon,
  LoadBalancerIcon,
  MicroserviceIcon,
  MessageQueueIcon,
  CacheIcon,
} from "@/components/3d-icons"
import { DraggableComponent } from "@/components/draggable-component"
import { ConnectionLine } from "@/components/connection-line"
import { ExportDialog, type ExportOptions } from "@/components/export-dialog"
import { useExport } from "@/hooks/use-export"

interface PlacedComponent {
  id: string
  type: string
  position: [number, number, number]
  color: string
}

interface Connection {
  id: string
  fromId: string
  toId: string
  type: "data" | "api" | "sync" | "async"
  label?: string
}

function CanvasCapture({ onCanvasReady }: { onCanvasReady: (canvas: HTMLCanvasElement) => void }) {
  const { gl } = useThree()

  useEffect(() => {
    onCanvasReady(gl.domElement)
  }, [gl.domElement, onCanvasReady])

  return null
}

function Scene({
  placedComponents,
  connections,
  onComponentPositionChange,
  selectedComponentId,
  onComponentSelect,
  selectedConnectionId,
  onConnectionSelect,
  connectingMode,
  connectingFrom,
  onComponentConnect,
}: {
  placedComponents: PlacedComponent[]
  connections: Connection[]
  onComponentPositionChange: (id: string, position: [number, number, number]) => void
  selectedComponentId: string | null
  onComponentSelect: (id: string | null) => void
  selectedConnectionId: string | null
  onConnectionSelect: (id: string | null) => void
  connectingMode: boolean
  connectingFrom: string | null
  onComponentConnect: (fromId: string, toId: string) => void
}) {
  const getComponentByType = (type: string, props: any) => {
    switch (type) {
      case "Server":
        return <ServerIcon {...props} />
      case "Database":
        return <DB3DIcon {...props} />
      case "Cloud":
        return <CloudIcon {...props} />
      case "API Gateway":
        return <APIIcon {...props} />
      case "Load Balancer":
        return <LoadBalancerIcon {...props} />
      case "Microservice":
        return <MicroserviceIcon {...props} />
      case "Message Queue":
        return <MessageQueueIcon {...props} />
      case "Cache":
        return <CacheIcon {...props} />
      default:
        return <ServerIcon {...props} />
    }
  }

  const handleComponentClick = (id: string) => {
    if (connectingMode && connectingFrom && connectingFrom !== id) {
      onComponentConnect(connectingFrom, id)
    } else {
      onComponentSelect(id)
    }
  }

  return (
    <>
      {/* Environment and lighting */}
      <Environment preset="studio" />
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={1} />

      {/* Grid for reference */}
      <Grid
        args={[20, 20]}
        position={[0, -0.01, 0]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#6b7280"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#374151"
        fadeDistance={25}
        fadeStrength={1}
      />

      {/* Click handler for deselecting components */}
      <mesh
        position={[0, -0.5, 0]}
        onClick={() => {
          onComponentSelect(null)
          onConnectionSelect(null)
        }}
        visible={false}
      >
        <planeGeometry args={[100, 100]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {connections.map((connection) => {
        const fromComponent = placedComponents.find((c) => c.id === connection.fromId)
        const toComponent = placedComponents.find((c) => c.id === connection.toId)

        if (!fromComponent || !toComponent) return null

        return (
          <ConnectionLine
            key={connection.id}
            start={fromComponent.position}
            end={toComponent.position}
            type={connection.type}
            label={connection.label}
            isSelected={selectedConnectionId === connection.id}
            onClick={() => onConnectionSelect(connection.id)}
          />
        )
      })}

      {placedComponents.map((component) => (
        <DraggableComponent
          key={component.id}
          id={component.id}
          position={component.position}
          isSelected={selectedComponentId === component.id}
          onSelect={handleComponentClick}
          onPositionChange={(position) => onComponentPositionChange(component.id, position)}
        >
          {getComponentByType(component.type, { color: component.color })}

          {connectingMode && (
            <>
              <mesh position={[0, 0.8, 0]}>
                <sphereGeometry args={[0.1]} />
                <meshStandardMaterial
                  color={connectingFrom === component.id ? "#ef4444" : "#3b82f6"}
                  emissive={connectingFrom === component.id ? "#ef4444" : "#3b82f6"}
                  emissiveIntensity={0.3}
                />
              </mesh>
            </>
          )}

          <Html position={[0, 1.5, 0]} center>
            <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 shadow-xl border border-white/20">
              {component.type}
            </div>
          </Html>
        </DraggableComponent>
      ))}
    </>
  )
}

function LoadingFallback() {
  return (
    <Html center>
      <div className="flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-sm text-slate-600">Loading 3D Environment...</span>
      </div>
    </Html>
  )
}

function Toolbar({
  connectingMode,
  onToggleConnecting,
  onClearConnections,
  onExport,
  onSave,
}: {
  connectingMode: boolean
  onToggleConnecting: () => void
  onClearConnections: () => void
  onExport: () => void
  onSave: () => void
}) {
  const [zoomLevel, setZoomLevel] = useState(100)

  const handleZoomIn = useCallback(() => {
    setZoomLevel((prev) => Math.min(prev + 10, 200))
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoomLevel((prev) => Math.max(prev - 10, 50))
  }, [])

  return (
    <div className="absolute top-6 left-6 z-10">
      <Card className="p-3 bg-white/95 backdrop-blur-md border-0 shadow-2xl shadow-slate-900/10">
        <div className="flex flex-col gap-3">
          {/* History Controls */}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="h-9 w-9 p-0 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <Undo className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-9 w-9 p-0 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <Redo className="h-4 w-4" />
            </Button>
          </div>

          {/* View Controls */}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleZoomIn}
              className="h-9 w-9 p-0 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleZoomOut}
              className="h-9 w-9 p-0 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
          </div>

          {/* Connection Controls */}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={connectingMode ? "default" : "ghost"}
              onClick={onToggleConnecting}
              title="Connect components"
              className={`h-9 w-9 p-0 transition-all ${
                connectingMode
                  ? "bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
                  : "hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Link className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onClearConnections}
              title="Clear all connections"
              className="h-9 w-9 p-0 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>

          {/* File Controls */}
          <div className="flex gap-2 pt-2 border-t border-slate-200">
            <Button
              size="sm"
              variant="ghost"
              onClick={onSave}
              title="Save diagram"
              className="h-9 w-9 p-0 hover:bg-green-50 hover:text-green-600 transition-colors"
            >
              <Save className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onExport}
              title="Export diagram"
              className="h-9 w-9 p-0 hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

function ComponentLibrary({ onAddComponent }: { onAddComponent: (type: string, color: string) => void }) {
  const [searchTerm, setSearchTerm] = useState("")
  const [activeCategory, setActiveCategory] = useState("all")
  const [draggedComponent, setDraggedComponent] = useState<string | null>(null)

  const componentCategories = {
    all: [
      { name: "Server", icon: Server, color: "#3b82f6", description: "Physical or virtual server" },
      { name: "Database", icon: Database, color: "#10b981", description: "Data storage system" },
      { name: "Cloud", icon: Cloud, color: "#f59e0b", description: "Cloud service" },
      { name: "API Gateway", icon: Server, color: "#8b5cf6", description: "API management" },
      { name: "Load Balancer", icon: Server, color: "#ef4444", description: "Traffic distribution" },
      { name: "Microservice", icon: Server, color: "#06b6d4", description: "Independent service" },
      { name: "Message Queue", icon: Server, color: "#f97316", description: "Async messaging" },
      { name: "Cache", icon: Database, color: "#84cc16", description: "Fast data access" },
    ],
    compute: [
      { name: "Server", icon: Server, color: "#3b82f6", description: "Physical or virtual server" },
      { name: "Load Balancer", icon: Server, color: "#ef4444", description: "Traffic distribution" },
      { name: "Microservice", icon: Server, color: "#06b6d4", description: "Independent service" },
    ],
    storage: [
      { name: "Database", icon: Database, color: "#10b981", description: "Data storage system" },
      { name: "Cache", icon: Database, color: "#84cc16", description: "Fast data access" },
    ],
    network: [
      { name: "API Gateway", icon: Server, color: "#8b5cf6", description: "API management" },
      { name: "Message Queue", icon: Server, color: "#f97316", description: "Async messaging" },
    ],
    cloud: [{ name: "Cloud", icon: Cloud, color: "#f59e0b", description: "Cloud service" }],
  }

  const filteredComponents = componentCategories[activeCategory].filter((component) =>
    component.name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleDragStart = (componentName: string) => {
    setDraggedComponent(componentName)
  }

  const handleDragEnd = () => {
    setDraggedComponent(null)
  }

  return (
    <div className="absolute top-6 right-6 z-10">
      <Card className="p-5 w-84 bg-white/95 backdrop-blur-md border-0 shadow-2xl shadow-slate-900/10">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <Layers className="h-4 w-4" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-base text-slate-900">Component Library</h3>
            <p className="text-xs text-slate-500">Drag or click to add components</p>
          </div>
          <Badge variant="secondary" className="bg-slate-100 text-slate-700 font-medium">
            {filteredComponents.length}
          </Badge>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search components..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-10 border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 bg-white/80"
          />
        </div>

        {/* Categories */}
        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="mb-4">
          <TabsList className="grid w-full grid-cols-3 h-9 bg-slate-100/80">
            <TabsTrigger
              value="all"
              className="text-xs font-medium data-[state=active]:bg-white data-[state=active]:text-slate-900"
            >
              All
            </TabsTrigger>
            <TabsTrigger
              value="compute"
              className="text-xs font-medium data-[state=active]:bg-white data-[state=active]:text-slate-900"
            >
              Compute
            </TabsTrigger>
            <TabsTrigger
              value="storage"
              className="text-xs font-medium data-[state=active]:bg-white data-[state=active]:text-slate-900"
            >
              Storage
            </TabsTrigger>
          </TabsList>
          <TabsList className="grid w-full grid-cols-2 h-9 mt-2 bg-slate-100/80">
            <TabsTrigger
              value="network"
              className="text-xs font-medium data-[state=active]:bg-white data-[state=active]:text-slate-900"
            >
              Network
            </TabsTrigger>
            <TabsTrigger
              value="cloud"
              className="text-xs font-medium data-[state=active]:bg-white data-[state=active]:text-slate-900"
            >
              Cloud
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Component Grid */}
        <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
          {filteredComponents.map((component, index) => (
            <Button
              key={index}
              size="sm"
              variant="outline"
              className={`h-18 flex-col gap-2 bg-white/80 hover:bg-white hover:shadow-md border-slate-200 hover:border-slate-300 p-3 transition-all duration-200 ${
                draggedComponent === component.name ? "scale-95 opacity-50" : "hover:scale-105"
              }`}
              title={component.description}
              draggable
              onDragStart={() => handleDragStart(component.name)}
              onDragEnd={handleDragEnd}
              onClick={() => onAddComponent(component.name, component.color)}
            >
              <div
                className="flex items-center justify-center w-8 h-8 rounded-lg"
                style={{ backgroundColor: `${component.color}15` }}
              >
                <component.icon className="h-4 w-4" style={{ color: component.color }} />
              </div>
              <span className="text-xs font-medium text-slate-700">{component.name}</span>
            </Button>
          ))}
        </div>

        {filteredComponents.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            <Search className="h-8 w-8 mx-auto mb-3 opacity-40" />
            <p className="text-sm font-medium">No components found</p>
            <p className="text-xs mt-1">Try adjusting your search or category</p>
          </div>
        )}
      </Card>
    </div>
  )
}

function PropertiesPanel({
  selectedComponent,
  selectedConnection,
  onDeleteComponent,
  onDuplicateComponent,
  onDeleteConnection,
  onUpdateConnection,
}: {
  selectedComponent: PlacedComponent | null
  selectedConnection: Connection | null
  onDeleteComponent: (id: string) => void
  onDuplicateComponent: (id: string) => void
  onDeleteConnection: (id: string) => void
  onUpdateConnection: (id: string, updates: Partial<Connection>) => void
}) {
  if (!selectedComponent && !selectedConnection) return null

  return (
    <div className="absolute bottom-24 right-6 z-10">
      <Card className="p-5 w-72 bg-white/95 backdrop-blur-md border-0 shadow-2xl shadow-slate-900/10">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-slate-500 to-slate-600 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <h3 className="font-semibold text-base text-slate-900">Properties</h3>
        </div>

        {selectedComponent && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50/80 rounded-lg">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Component Type</label>
              <p className="text-sm font-medium text-slate-900 mt-1">{selectedComponent.type}</p>
            </div>
            <div className="p-3 bg-slate-50/80 rounded-lg">
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Position</label>
              <p className="text-sm font-mono text-slate-900 mt-1">
                X: {selectedComponent.position[0].toFixed(1)}, Z: {selectedComponent.position[2].toFixed(1)}
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => onDuplicateComponent(selectedComponent.id)}
                className="flex-1 bg-white hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 transition-colors"
              >
                <Copy className="h-3 w-3 mr-2" />
                Duplicate
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onDeleteComponent(selectedComponent.id)}
                className="bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-300 transition-colors"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}

        {selectedConnection && (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2 block">
                Connection Type
              </label>
              <Select
                value={selectedConnection.type}
                onValueChange={(value: "data" | "api" | "sync" | "async") =>
                  onUpdateConnection(selectedConnection.id, { type: value })
                }
              >
                <SelectTrigger className="h-10 bg-white border-slate-200 focus:border-blue-500 focus:ring-blue-500/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="data">
                    <div className="flex items-center gap-2">
                      <ArrowRight className="h-3 w-3 text-blue-500" />
                      Data Flow
                    </div>
                  </SelectItem>
                  <SelectItem value="api">
                    <div className="flex items-center gap-2">
                      <Zap className="h-3 w-3 text-purple-500" />
                      API Call
                    </div>
                  </SelectItem>
                  <SelectItem value="sync">
                    <div className="flex items-center gap-2">
                      <RefreshCw className="h-3 w-3 text-green-500" />
                      Synchronous
                    </div>
                  </SelectItem>
                  <SelectItem value="async">
                    <div className="flex items-center gap-2">
                      <DatabaseIcon className="h-3 w-3 text-orange-500" />
                      Asynchronous
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2 block">Label</label>
              <Input
                value={selectedConnection.label || ""}
                onChange={(e) => onUpdateConnection(selectedConnection.id, { label: e.target.value })}
                placeholder="Connection label..."
                className="h-10 bg-white border-slate-200 focus:border-blue-500 focus:ring-blue-500/20"
              />
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onDeleteConnection(selectedConnection.id)}
              className="w-full bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-300 transition-colors"
            >
              <Trash2 className="h-3 w-3 mr-2" />
              Delete Connection
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}

function StatusBar({ componentCount, connectionCount }: { componentCount: number; connectionCount: number }) {
  return (
    <div className="absolute bottom-6 left-6 right-6 z-10">
      <Card className="p-4 bg-white/95 backdrop-blur-md border-0 shadow-2xl shadow-slate-900/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm font-medium text-slate-700">Objects: {componentCount}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="text-sm font-medium text-slate-700">Connections: {connectionCount}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium text-slate-700">Zoom: 100%</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-slate-700">Ready</span>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default function DiagramTool() {
  const [placedComponents, setPlacedComponents] = useState<PlacedComponent[]>([])
  const [connections, setConnections] = useState<Connection[]>([])
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null)
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null)
  const [connectingMode, setConnectingMode] = useState(false)
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null)
  const [exportDialogOpen, setExportDialogOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const componentIdCounter = useRef(0)
  const connectionIdCounter = useRef(0)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { exportDiagram } = useExport()

  const addComponent = useCallback((type: string, color: string) => {
    const newComponent: PlacedComponent = {
      id: `component-${componentIdCounter.current++}`,
      type,
      position: [Math.random() * 6 - 3, 0, Math.random() * 6 - 3],
      color,
    }
    setPlacedComponents((prev) => [...prev, newComponent])
    setSelectedComponentId(newComponent.id)
  }, [])

  const updateComponentPosition = useCallback((id: string, position: [number, number, number]) => {
    setPlacedComponents((prev) => prev.map((comp) => (comp.id === id ? { ...comp, position } : comp)))
  }, [])

  const deleteComponent = useCallback((id: string) => {
    setPlacedComponents((prev) => prev.filter((comp) => comp.id !== id))
    setConnections((prev) => prev.filter((conn) => conn.fromId !== id && conn.toId !== id))
    setSelectedComponentId(null)
  }, [])

  const duplicateComponent = useCallback(
    (id: string) => {
      const component = placedComponents.find((comp) => comp.id === id)
      if (component) {
        const newComponent: PlacedComponent = {
          ...component,
          id: `component-${componentIdCounter.current++}`,
          position: [component.position[0] + 1, component.position[1], component.position[2] + 1],
        }
        setPlacedComponents((prev) => [...prev, newComponent])
        setSelectedComponentId(newComponent.id)
      }
    },
    [placedComponents],
  )

  const createConnection = useCallback((fromId: string, toId: string) => {
    const newConnection: Connection = {
      id: `connection-${connectionIdCounter.current++}`,
      fromId,
      toId,
      type: "data",
      label: "",
    }
    setConnections((prev) => [...prev, newConnection])
    setConnectingMode(false)
    setConnectingFrom(null)
    setSelectedConnectionId(newConnection.id)
  }, [])

  const deleteConnection = useCallback((id: string) => {
    setConnections((prev) => prev.filter((conn) => conn.id !== id))
    setSelectedConnectionId(null)
  }, [])

  const updateConnection = useCallback((id: string, updates: Partial<Connection>) => {
    setConnections((prev) => prev.map((conn) => (conn.id === id ? { ...conn, ...updates } : conn)))
  }, [])

  const toggleConnectingMode = useCallback(() => {
    setConnectingMode(!connectingMode)
    setConnectingFrom(null)
    setSelectedComponentId(null)
    setSelectedConnectionId(null)
  }, [connectingMode])

  const clearAllConnections = useCallback(() => {
    setConnections([])
    setSelectedConnectionId(null)
  }, [])

  const handleComponentConnect = useCallback(
    (fromId: string, toId: string) => {
      if (connectingFrom === null) {
        setConnectingFrom(fromId)
      } else {
        createConnection(fromId, toId)
      }
    },
    [connectingFrom, createConnection],
  )

  const handleExport = useCallback(
    async (options: ExportOptions) => {
      if (!canvasRef.current) {
        toast({
          title: "Export Error",
          description: "Canvas not ready for export",
          variant: "destructive",
        })
        return
      }

      setIsExporting(true)
      try {
        const success = await exportDiagram(canvasRef.current, options)
        if (success) {
          toast({
            title: "Export Successful",
            description: `Diagram exported as ${options.filename}.${options.format}`,
          })
          setExportDialogOpen(false)
        } else {
          toast({
            title: "Export Failed",
            description: "Failed to export diagram",
            variant: "destructive",
          })
        }
      } catch (error) {
        toast({
          title: "Export Error",
          description: "An error occurred during export",
          variant: "destructive",
        })
      } finally {
        setIsExporting(false)
      }
    },
    [exportDiagram],
  )

  const handleSave = useCallback(() => {
    const diagramData = {
      components: placedComponents,
      connections: connections,
      timestamp: new Date().toISOString(),
    }

    const dataStr = JSON.stringify(diagramData, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)

    const link = document.createElement("a")
    link.href = url
    link.download = "architecture-diagram.json"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast({
      title: "Diagram Saved",
      description: "Diagram data saved as JSON file",
    })
  }, [placedComponents, connections])

  const selectedComponent = placedComponents.find((comp) => comp.id === selectedComponentId) || null
  const selectedConnection = connections.find((conn) => conn.id === selectedConnectionId) || null

  return (
    <div className="w-full h-screen relative bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      <Canvas
        camera={{
          position: [8, 6, 8],
          fov: 60,
          near: 0.1,
          far: 1000,
        }}
        shadows
        className="w-full h-full"
      >
        <CanvasCapture
          onCanvasReady={(canvas) => {
            canvasRef.current = canvas
          }}
        />
        <Suspense fallback={<LoadingFallback />}>
          <Scene
            placedComponents={placedComponents}
            connections={connections}
            onComponentPositionChange={updateComponentPosition}
            selectedComponentId={selectedComponentId}
            onComponentSelect={setSelectedComponentId}
            selectedConnectionId={selectedConnectionId}
            onConnectionSelect={setSelectedConnectionId}
            connectingMode={connectingMode}
            connectingFrom={connectingFrom}
            onComponentConnect={handleComponentConnect}
          />
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={3}
            maxDistance={50}
            maxPolarAngle={Math.PI / 2.2}
          />
        </Suspense>
      </Canvas>

      <Toolbar
        connectingMode={connectingMode}
        onToggleConnecting={toggleConnectingMode}
        onClearConnections={clearAllConnections}
        onExport={() => setExportDialogOpen(true)}
        onSave={handleSave}
      />
      <ComponentLibrary onAddComponent={addComponent} />
      <PropertiesPanel
        selectedComponent={selectedComponent}
        selectedConnection={selectedConnection}
        onDeleteComponent={deleteComponent}
        onDuplicateComponent={duplicateComponent}
        onDeleteConnection={deleteConnection}
        onUpdateConnection={updateConnection}
      />
      <StatusBar componentCount={placedComponents.length} connectionCount={connections.length} />

      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-10">
        <Card className="px-6 py-3 bg-white/95 backdrop-blur-md border-0 shadow-2xl shadow-slate-900/10">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 text-white">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-slate-900">SysMap 3D</h1>
              <p className="text-xs text-slate-500">Professional system design visualization</p>
            </div>
          </div>
        </Card>
      </div>

      {connectingMode && (
        <div className="absolute top-24 left-1/2 transform -translate-x-1/2 z-10">
          <Card className="px-4 py-3 bg-gradient-to-r from-blue-50 to-blue-100/80 backdrop-blur-md border border-blue-200/50 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <p className="text-sm font-medium text-blue-800">
                {connectingFrom ? "Click target component to connect" : "Click source component to start"}
              </p>
            </div>
          </Card>
        </div>
      )}

      <ExportDialog
        isOpen={exportDialogOpen}
        onClose={() => setExportDialogOpen(false)}
        onExport={handleExport}
        isExporting={isExporting}
      />
    </div>
  )
}
