"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ExternalLink, FileText, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react"

interface PatentComparison {
  id: string
  title: string
  assignee: string
  filingDate: string
  publicationDate: string
  similarityScore: number
  keyDifferences: string[]
  riskLevel: "low" | "medium" | "high"
  claims: number
}

interface PatentComparisonTableProps {
  patents: PatentComparison[]
  currentPatent?: {
    title: string
    id: string
  }
  isLoading?: boolean
  onViewDetails?: (patentId: string) => void
}

export default function PatentComparisonTable({ 
  patents, 
  currentPatent, 
  isLoading, 
  onViewDetails 
}: PatentComparisonTableProps) {
  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case "high":
        return <Badge variant="destructive" className="text-xs"><AlertTriangle className="h-3 w-3 mr-1" />High Risk</Badge>
      case "medium":
        return <Badge variant="secondary" className="text-xs text-yellow-700 bg-yellow-100">Medium Risk</Badge>
      case "low":
        return <Badge variant="outline" className="text-xs text-emerald-700">Low Risk</Badge>
      default:
        return <Badge variant="outline" className="text-xs">Unknown</Badge>
    }
  }

  const getSimilarityColor = (score: number) => {
    if (score >= 80) return "text-red-600"
    if (score >= 60) return "text-orange-600"
    if (score >= 40) return "text-yellow-600"
    return "text-emerald-600"
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Patent Comparison Analysis</CardTitle>
          <CardDescription>Detailed comparison with similar patents in the landscape</CardDescription>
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
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Patent Comparison Analysis
        </CardTitle>
        <CardDescription>
          Detailed comparison of {currentPatent?.title || "your patent"} with similar patents found in database
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patent Details</TableHead>
                <TableHead className="text-center">Similarity</TableHead>
                <TableHead className="text-center">Risk Level</TableHead>
                <TableHead className="text-center">Claims</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {patents.map((patent) => (
                <TableRow key={patent.id} className="hover:bg-muted/50">
                  <TableCell className="max-w-sm">
                    <div className="space-y-2">
                      <div>
                        <p className="font-medium text-sm leading-tight">{patent.title}</p>
                        <p className="text-xs text-muted-foreground">{patent.assignee}</p>
                      </div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <p>Filed: {patent.filingDate}</p>
                        <p>Published: {patent.publicationDate}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">{patent.id}</Badge>
                    </div>
                  </TableCell>
                  
                  <TableCell className="text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span className={`font-bold text-lg ${getSimilarityColor(patent.similarityScore)}`}>
                        {patent.similarityScore}%
                      </span>
                      {patent.similarityScore >= 70 ? 
                        <TrendingUp className="h-4 w-4 text-red-500" /> :
                        <TrendingDown className="h-4 w-4 text-emerald-500" />
                      }
                    </div>
                  </TableCell>
                  
                  <TableCell className="text-center">
                    {getRiskBadge(patent.riskLevel)}
                  </TableCell>
                  
                  <TableCell className="text-center">
                    <span className="font-medium">{patent.claims}</span>
                  </TableCell>
                  
                  <TableCell className="text-center">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => onViewDetails?.(patent.id)}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        {/* Key Differences Summary */}
        <div className="mt-6 space-y-4">
          <h4 className="font-medium text-sm">Key Differences Analysis</h4>
          <div className="grid gap-4">
            {patents.slice(0, 3).map((patent) => (
              <div key={patent.id} className="p-4 bg-muted/30 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <h5 className="font-medium text-sm">{patent.id}</h5>
                  <Badge variant="outline" className="text-xs">
                    {patent.similarityScore}% similar
                  </Badge>
                </div>
                <ul className="text-xs text-muted-foreground space-y-1">
                  {patent.keyDifferences.map((difference, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-600">•</span>
                      {difference}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}