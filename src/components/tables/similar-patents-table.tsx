"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Download, Search, Filter, SortAsc } from "lucide-react"

interface SimilarPatent {
  id: string
  title: string
  assignee: string
  filingDate: string
  similarityScore: number
  matchingClaims: string[]
  status: string
  jurisdiction: string
}

interface SimilarPatentsTableProps {
  patents: SimilarPatent[]
  isLoading?: boolean
  onPatentSelect?: (selectedPatents: string[]) => void
  onExportResults?: () => void
}

export default function SimilarPatentsTable({ 
  patents, 
  isLoading, 
  onPatentSelect,
  onExportResults 
}: SimilarPatentsTableProps) {
  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "granted":
        return <Badge className="bg-emerald-100 text-emerald-800 text-xs">Granted</Badge>
      case "published":
        return <Badge variant="secondary" className="text-xs">Published</Badge>
      case "pending":
        return <Badge className="bg-blue-100 text-blue-800 text-xs">Pending</Badge>
      case "expired":
        return <Badge variant="outline" className="text-xs text-muted-foreground">Expired</Badge>
      default:
        return <Badge variant="outline" className="text-xs">Unknown</Badge>
    }
  }

  const getSimilarityColor = (score: number) => {
    if (score >= 85) return "text-red-600 bg-red-50"
    if (score >= 70) return "text-orange-600 bg-orange-50"
    if (score >= 55) return "text-yellow-600 bg-yellow-50"
    return "text-emerald-600 bg-emerald-50"
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Similar Patents Search Results</CardTitle>
          <CardDescription>Patents with similar claims and technologies</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-20 bg-muted rounded-lg"></div>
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
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Similar Patents Found
            </CardTitle>
            <CardDescription>
              {patents.length} patents found with similar claims and technical features
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Button variant="outline" size="sm">
              <SortAsc className="h-4 w-4 mr-2" />
              Sort
            </Button>
            <Button variant="outline" size="sm" onClick={onExportResults}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox />
                </TableHead>
                <TableHead>Patent Information</TableHead>
                <TableHead className="text-center">Similarity</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Jurisdiction</TableHead>
                <TableHead>Matching Claims</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {patents.map((patent) => (
                <TableRow key={patent.id} className="hover:bg-muted/50">
                  <TableCell>
                    <Checkbox />
                  </TableCell>
                  
                  <TableCell className="max-w-md">
                    <div className="space-y-2">
                      <div>
                        <p className="font-medium text-sm leading-tight line-clamp-2">
                          {patent.title}
                        </p>
                        <p className="text-xs text-muted-foreground">{patent.assignee}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{patent.id}</Badge>
                        <span className="text-xs text-muted-foreground">
                          Filed: {patent.filingDate}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell className="text-center">
                    <div className={`inline-flex items-center justify-center w-16 h-8 rounded-full font-bold text-sm ${getSimilarityColor(patent.similarityScore)}`}>
                      {patent.similarityScore}%
                    </div>
                  </TableCell>
                  
                  <TableCell className="text-center">
                    {getStatusBadge(patent.status)}
                  </TableCell>
                  
                  <TableCell className="text-center">
                    <Badge variant="outline" className="text-xs">
                      {patent.jurisdiction}
                    </Badge>
                  </TableCell>
                  
                  <TableCell>
                    <div className="max-w-xs">
                      {patent.matchingClaims.slice(0, 2).map((claim, idx) => (
                        <p key={idx} className="text-xs text-muted-foreground line-clamp-1 mb-1">
                          • {claim}
                        </p>
                      ))}
                      {patent.matchingClaims.length > 2 && (
                        <p className="text-xs text-muted-foreground font-medium">
                          +{patent.matchingClaims.length - 2} more claims
                        </p>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        <div className="mt-6 flex items-center justify-between text-sm text-muted-foreground">
          <div>
            Showing {patents.length} results
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-xs">High similarity (85%+)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
              <span className="text-xs">Medium similarity (70-84%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span className="text-xs">Moderate similarity (55-69%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-xs">Low similarity (&lt;55%)</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}