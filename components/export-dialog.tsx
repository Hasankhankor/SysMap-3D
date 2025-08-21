"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Download, FileImage, FileText, X, Settings } from "lucide-react"

interface ExportDialogProps {
  isOpen: boolean
  onClose: () => void
  onExport: (options: ExportOptions) => void
  isExporting: boolean
}

export interface ExportOptions {
  format: "png" | "pdf"
  resolution: "1x" | "2x" | "4x"
  quality: "standard" | "high" | "ultra"
  filename: string
  includeBackground: boolean
  includeLabels: boolean
}

export function ExportDialog({ isOpen, onClose, onExport, isExporting }: ExportDialogProps) {
  const [options, setOptions] = useState<ExportOptions>({
    format: "png",
    resolution: "2x",
    quality: "high",
    filename: "architecture-diagram",
    includeBackground: true,
    includeLabels: true,
  })

  const handleExport = () => {
    onExport(options)
  }

  const getResolutionDetails = (resolution: string) => {
    switch (resolution) {
      case "1x":
        return { width: 1920, height: 1080, label: "Full HD" }
      case "2x":
        return { width: 3840, height: 2160, label: "4K" }
      case "4x":
        return { width: 7680, height: 4320, label: "8K" }
      default:
        return { width: 1920, height: 1080, label: "Full HD" }
    }
  }

  const getQualityDetails = (quality: string) => {
    switch (quality) {
      case "standard":
        return { compression: 0.8, label: "Good for web" }
      case "high":
        return { compression: 0.9, label: "Balanced quality" }
      case "ultra":
        return { compression: 1.0, label: "Maximum quality" }
      default:
        return { compression: 0.9, label: "Balanced quality" }
    }
  }

  if (!isOpen) return null

  const resolutionDetails = getResolutionDetails(options.resolution)
  const qualityDetails = getQualityDetails(options.quality)

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="w-96 p-6 bg-white/95 backdrop-blur-md border-0 shadow-2xl shadow-slate-900/20">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 text-white">
              <Download className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Export Diagram</h2>
              <p className="text-xs text-slate-500">Save your architecture diagram</p>
            </div>
          </div>
          <Button size="sm" variant="ghost" onClick={onClose} className="h-8 w-8 p-0">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-5">
          {/* Format Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-slate-700">Export Format</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={options.format === "png" ? "default" : "outline"}
                size="sm"
                onClick={() => setOptions({ ...options, format: "png" })}
                className={`justify-start h-12 ${
                  options.format === "png"
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-white hover:bg-slate-50 border-slate-200"
                }`}
              >
                <FileImage className="h-4 w-4 mr-2" />
                <div className="text-left">
                  <div className="font-medium">PNG</div>
                  <div className="text-xs opacity-70">High quality</div>
                </div>
              </Button>
              <Button
                variant={options.format === "pdf" ? "default" : "outline"}
                size="sm"
                onClick={() => setOptions({ ...options, format: "pdf" })}
                className={`justify-start h-12 ${
                  options.format === "pdf"
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-white hover:bg-slate-50 border-slate-200"
                }`}
              >
                <FileText className="h-4 w-4 mr-2" />
                <div className="text-left">
                  <div className="font-medium">PDF</div>
                  <div className="text-xs opacity-70">Document</div>
                </div>
              </Button>
            </div>
          </div>

          <Separator className="bg-slate-200" />

          {/* Resolution */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-slate-700">Resolution</Label>
            <Select
              value={options.resolution}
              onValueChange={(value: "1x" | "2x" | "4x") => setOptions({ ...options, resolution: value })}
            >
              <SelectTrigger className="bg-white border-slate-200 focus:border-blue-500 focus:ring-blue-500/20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1x">
                  <div className="flex items-center justify-between w-full">
                    <span>1x - Full HD</span>
                    <Badge variant="secondary" className="ml-2 bg-slate-100 text-slate-700">
                      1920×1080
                    </Badge>
                  </div>
                </SelectItem>
                <SelectItem value="2x">
                  <div className="flex items-center justify-between w-full">
                    <span>2x - 4K</span>
                    <Badge variant="secondary" className="ml-2 bg-slate-100 text-slate-700">
                      3840×2160
                    </Badge>
                  </div>
                </SelectItem>
                <SelectItem value="4x">
                  <div className="flex items-center justify-between w-full">
                    <span>4x - 8K</span>
                    <Badge variant="secondary" className="ml-2 bg-slate-100 text-slate-700">
                      7680×4320
                    </Badge>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-slate-500">
              {resolutionDetails.width} × {resolutionDetails.height} pixels
            </p>
          </div>

          {/* Quality */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-slate-700">Quality</Label>
            <Select
              value={options.quality}
              onValueChange={(value: "standard" | "high" | "ultra") => setOptions({ ...options, quality: value })}
            >
              <SelectTrigger className="bg-white border-slate-200 focus:border-blue-500 focus:ring-blue-500/20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="standard">Standard - Good for web</SelectItem>
                <SelectItem value="high">High - Balanced quality</SelectItem>
                <SelectItem value="ultra">Ultra - Maximum quality</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-slate-500">{qualityDetails.label}</p>
          </div>

          <Separator className="bg-slate-200" />

          {/* Filename */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-slate-700">Filename</Label>
            <Input
              value={options.filename}
              onChange={(e) => setOptions({ ...options, filename: e.target.value })}
              placeholder="Enter filename..."
              className="bg-white border-slate-200 focus:border-blue-500 focus:ring-blue-500/20"
            />
            <p className="text-xs text-slate-500">
              Will be saved as: {options.filename}.{options.format}
            </p>
          </div>

          {/* Options */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Export Options
            </Label>
            <div className="space-y-3 p-3 bg-slate-50/80 rounded-lg">
              <label className="flex items-center space-x-3 text-sm">
                <input
                  type="checkbox"
                  checked={options.includeBackground}
                  onChange={(e) => setOptions({ ...options, includeBackground: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500/20"
                />
                <span className="font-medium text-slate-700">Include background gradient</span>
              </label>
              <label className="flex items-center space-x-3 text-sm">
                <input
                  type="checkbox"
                  checked={options.includeLabels}
                  onChange={(e) => setOptions({ ...options, includeLabels: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500/20"
                />
                <span className="font-medium text-slate-700">Include component labels</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button variant="outline" onClick={onClose} className="flex-1 bg-white hover:bg-slate-50 border-slate-200">
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={isExporting} className="flex-1 bg-blue-600 hover:bg-blue-700">
            {isExporting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Export
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  )
}
