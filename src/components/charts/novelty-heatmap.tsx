"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

interface NoveltyData {
  claim: string
  noveltyScore: number
  overlapScore: number
  patentId: string
  similarClaims: number
}

interface NoveltyHeatmapProps {
  data: NoveltyData[]
  isLoading?: boolean
}

export default function NoveltyHeatmap({ data, isLoading }: NoveltyHeatmapProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-emerald-500"
    if (score >= 60) return "bg-yellow-500"
    if (score >= 40) return "bg-orange-500"
    return "bg-red-500"
  }

  const getScoreTextColor = (score: number) => {
    if (score >= 80) return "text-emerald-700"
    if (score >= 60) return "text-yellow-700"
    if (score >= 40) return "text-orange-700"
    return "text-red-700"
  }

  const getTrendIcon = (score: number) => {
    if (score >= 70) return <TrendingUp className="h-3 w-3 text-emerald-600" />
    if (score >= 40) return <Minus className="h-3 w-3 text-yellow-600" />
    return <TrendingDown className="h-3 w-3 text-red-600" />
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Novelty vs Overlap Analysis</CardTitle>
          <CardDescription>Interactive heatmap showing claim novelty scores</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-16 bg-muted rounded-lg"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Novelty vs Overlap Analysis</CardTitle>
        <CardDescription>Interactive heatmap showing claim novelty scores and potential overlaps</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.map((item, index) => (
            <div key={index} className="p-4 border rounded-lg hover:border-primary/50 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 mr-4">
                  <h4 className="font-medium text-sm mb-1">Claim {index + 1}</h4>
                  <p className="text-xs text-muted-foreground line-clamp-2">{item.claim}</p>
                </div>
                <div className="flex items-center gap-2">
                  {getTrendIcon(item.noveltyScore)}
                  <Badge variant="outline" className="text-xs">
                    {item.patentId}
                  </Badge>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium">Novelty Score</span>
                    <span className={`text-xs font-bold ${getScoreTextColor(item.noveltyScore)}`}>
                      {item.noveltyScore}%
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getScoreColor(item.noveltyScore)}`}
                      style={{ width: `${item.noveltyScore}%` }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium">Overlap Risk</span>
                    <span className={`text-xs font-bold ${getScoreTextColor(100 - item.overlapScore)}`}>
                      {item.overlapScore}%
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getScoreColor(100 - item.overlapScore)}`}
                      style={{ width: `${item.overlapScore}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              
              {item.similarClaims > 0 && (
                <div className="mt-3 pt-3 border-t">
                  <span className="text-xs text-muted-foreground">
                    {item.similarClaims} similar claims found in prior art
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}