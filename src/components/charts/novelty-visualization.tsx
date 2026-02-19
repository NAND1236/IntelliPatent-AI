"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ExternalLink, FileText, Calendar } from "lucide-react"

interface VisualizationData {
  x: number
  y: number
  noveltyScore: number
  patent: {
    id: string
    title: string
    date: string
    similarity: number
  }
}

interface NoveltyVisualizationProps {
  data: VisualizationData[]
  isLoading?: boolean
  onPatentClick?: (patentId: string) => void
}

export default function NoveltyVisualization({ data, isLoading, onPatentClick }: NoveltyVisualizationProps) {
  const getScatterPointColor = (score: number) => {
    if (score >= 80) return "fill-emerald-500 stroke-emerald-600"
    if (score >= 60) return "fill-yellow-500 stroke-yellow-600"
    if (score >= 40) return "fill-orange-500 stroke-orange-600"
    return "fill-red-500 stroke-red-600"
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Patent Landscape Visualization</CardTitle>
          <CardDescription>2D scatter plot showing patent positioning by novelty and similarity</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96 bg-muted rounded-lg animate-pulse flex items-center justify-center">
            <p className="text-muted-foreground">Loading visualization...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Patent Landscape Visualization</CardTitle>
        <CardDescription>Interactive 2D visualization showing your patent's position relative to prior art</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* SVG Scatter Plot */}
          <svg viewBox="0 0 400 300" className="w-full h-80 border rounded-lg bg-gradient-to-br from-slate-50 to-slate-100">
            {/* Grid lines */}
            <defs>
              <pattern id="grid" width="40" height="30" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 30" fill="none" stroke="#f1f5f9" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
            
            {/* Axes */}
            <line x1="40" y1="260" x2="360" y2="260" stroke="#64748b" strokeWidth="2" />
            <line x1="40" y1="260" x2="40" y2="40" stroke="#64748b" strokeWidth="2" />
            
            {/* Axis labels */}
            <text x="200" y="285" textAnchor="middle" className="fill-slate-600 text-xs font-medium">
              Similarity Score →
            </text>
            <text x="20" y="150" textAnchor="middle" className="fill-slate-600 text-xs font-medium" transform="rotate(-90, 20, 150)">
              Novelty Score →
            </text>
            
            {/* Data points */}
            {data.map((point, index) => (
              <g key={index}>
                <circle
                  cx={40 + (point.x * 3.2)}
                  cy={260 - (point.y * 2.2)}
                  r="6"
                  className={`${getScatterPointColor(point.noveltyScore)} stroke-2 hover:r-8 cursor-pointer transition-all`}
                  onClick={() => onPatentClick?.(point.patent.id)}
                />
                <text
                  x={40 + (point.x * 3.2)}
                  y={275 - (point.y * 2.2)}
                  textAnchor="middle"
                  className="fill-slate-600 text-xs font-bold pointer-events-none"
                >
                  {point.patent.id}
                </text>
              </g>
            ))}
            
            {/* Quadrant labels */}
            <text x="120" y="70" textAnchor="middle" className="fill-emerald-600 text-xs font-bold">
              High Novelty
              <tspan x="120" dy="12">Low Similarity</tspan>
            </text>
            <text x="280" y="70" textAnchor="middle" className="fill-orange-600 text-xs font-bold">
              High Novelty
              <tspan x="280" dy="12">High Similarity</tspan>
            </text>
            <text x="120" y="230" textAnchor="middle" className="fill-yellow-600 text-xs font-bold">
              Low Novelty
              <tspan x="120" dy="12">Low Similarity</tspan>
            </text>
            <text x="280" y="230" textAnchor="middle" className="fill-red-600 text-xs font-bold">
              Low Novelty
              <tspan x="280" dy="12">High Similarity</tspan>
            </text>
          </svg>
          
          {/* Legend */}
          <div className="mt-4 flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span>High Novelty (80-100%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span>Medium Novelty (60-79%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
              <span>Low Novelty (40-59%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span>Very Low Novelty (&lt;40%)</span>
            </div>
          </div>
        </div>
        
        {/* Patent Details Panel */}
        <div className="mt-6 space-y-3">
          <h4 className="font-medium text-sm">Referenced Patents</h4>
          <div className="grid gap-3 max-h-48 overflow-y-auto">
            {data.slice(0, 5).map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-sm">{item.patent.title}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {item.patent.date}
                      <Badge variant="outline" className="text-xs">
                        {item.patent.similarity}% similar
                      </Badge>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onPatentClick?.(item.patent.id)}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}