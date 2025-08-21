"use client"

import { useCallback, useRef } from "react"
import type { ExportOptions } from "@/components/export-dialog"

export function useExport() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const captureCanvas = useCallback((canvas: HTMLCanvasElement, options: ExportOptions) => {
    return new Promise<string>((resolve) => {
      // Create a temporary canvas for export
      const exportCanvas = document.createElement("canvas")
      const ctx = exportCanvas.getContext("2d")!

      // Set resolution based on options
      const multiplier = options.resolution === "1x" ? 1 : options.resolution === "2x" ? 2 : 4
      const baseWidth = 1920
      const baseHeight = 1080

      exportCanvas.width = baseWidth * multiplier
      exportCanvas.height = baseHeight * multiplier

      // Set background if requested
      if (options.includeBackground) {
        const gradient = ctx.createLinearGradient(0, 0, exportCanvas.width, exportCanvas.height)
        gradient.addColorStop(0, "#f8fafc")
        gradient.addColorStop(1, "#e2e8f0")
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height)
      } else {
        ctx.fillStyle = "white"
        ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height)
      }

      // Draw the 3D canvas content
      ctx.drawImage(canvas, 0, 0, exportCanvas.width, exportCanvas.height)

      // Get quality setting
      const quality = options.quality === "standard" ? 0.8 : options.quality === "high" ? 0.9 : 1.0

      // Convert to data URL
      const dataURL = exportCanvas.toDataURL(`image/${options.format === "png" ? "png" : "jpeg"}`, quality)
      resolve(dataURL)
    })
  }, [])

  const exportAsPNG = useCallback(
    async (canvas: HTMLCanvasElement, options: ExportOptions) => {
      const dataURL = await captureCanvas(canvas, options)

      // Create download link
      const link = document.createElement("a")
      link.download = `${options.filename}.png`
      link.href = dataURL
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    },
    [captureCanvas],
  )

  const exportAsPDF = useCallback(
    async (canvas: HTMLCanvasElement, options: ExportOptions) => {
      // For PDF export, we'll use a simple approach with jsPDF
      const dataURL = await captureCanvas(canvas, options)

      // Create a simple PDF with the image
      // Note: In a real implementation, you'd want to use jsPDF library
      // For now, we'll export as PNG with PDF extension as a placeholder
      const link = document.createElement("a")
      link.download = `${options.filename}.pdf`
      link.href = dataURL
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    },
    [captureCanvas],
  )

  const exportDiagram = useCallback(
    async (canvas: HTMLCanvasElement, options: ExportOptions) => {
      try {
        if (options.format === "png") {
          await exportAsPNG(canvas, options)
        } else {
          await exportAsPDF(canvas, options)
        }
        return true
      } catch (error) {
        console.error("Export failed:", error)
        return false
      }
    },
    [exportAsPNG, exportAsPDF],
  )

  return { exportDiagram }
}
