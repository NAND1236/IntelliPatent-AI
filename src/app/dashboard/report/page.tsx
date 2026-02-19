"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { FileText, Download, Mail, ExternalLink, Printer, Settings2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function ReportPage() {
  const reports = [
    { id: 'R-001', name: 'Comprehensive Portfolio Audit', date: 'Oct 14, 2023', status: 'Ready' },
    { id: 'R-002', name: 'Competitor Landscape - Q4', date: 'Oct 10, 2023', status: 'Archived' },
  ]

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-primary">Report Generation</h1>
        <p className="text-muted-foreground mt-1">Compile your patent analysis into professional reports for stakeholders.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customize New Report</CardTitle>
              <CardDescription>Select analysis modules to include in your executive summary.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { id: 'similarity', label: 'Similarity Matrix', desc: 'Detailed prior art comparisons' },
                  { id: 'novelty', label: 'Innovation Map', desc: 'Visual landscape analysis' },
                  { id: 'claims', label: 'Claim Refinement', desc: 'AI-driven scope optimizations' },
                  { id: 'competitor', label: 'Competitor Ranking', desc: 'Top relevant assignees' },
                  { id: 'legal', label: 'Enforceability Score', desc: 'Risk & litigation assessment' },
                  { id: 'market', label: 'Market White Spaces', desc: 'Future opportunity identification' },
                ].map((item) => (
                  <div key={item.id} className="flex items-start space-x-3 p-4 rounded-lg border bg-muted/5 hover:bg-muted/10 transition-colors">
                    <Checkbox id={item.id} className="mt-1" defaultChecked />
                    <div className="space-y-1">
                      <Label htmlFor={item.id} className="font-bold leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        {item.label}
                      </Label>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between border-t p-6">
              <Button variant="outline"><Settings2 className="mr-2 h-4 w-4" /> Template Settings</Button>
              <div className="flex gap-2">
                <Button variant="outline"><Printer className="h-4 w-4" /></Button>
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90">Generate Report</Button>
              </div>
            </CardFooter>
          </Card>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Recent Reports</h3>
            {reports.map((report) => (
              <Card key={report.id} className="hover:border-primary/50 transition-colors">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded bg-indigo-50 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-semibold">{report.name}</p>
                      <p className="text-xs text-muted-foreground">{report.id} • {report.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={report.status === 'Ready' ? 'default' : 'outline'}>{report.status}</Badge>
                    <Button variant="ghost" size="icon"><Download className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon"><Mail className="h-4 w-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <Card className="bg-primary text-primary-foreground border-none">
            <CardHeader>
              <CardTitle className="text-lg">One-Click Portfolio PDF</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm opacity-90 leading-relaxed mb-6">
                Download a complete summary of all 24 patents in your current portfolio. Optimized for board presentations.
              </p>
              <Button className="w-full bg-white text-primary hover:bg-sky-50 font-bold border-none h-12">
                <Download className="mr-2 h-5 w-5" /> Download Portfolio
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Report Formats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm border-b pb-2">
                <span className="flex items-center gap-2"><FileText className="h-4 w-4 text-blue-600" /> Professional PDF</span>
                <span className="text-muted-foreground">Standard</span>
              </div>
              <div className="flex items-center justify-between text-sm border-b pb-2">
                <span className="flex items-center gap-2"><ExternalLink className="h-4 w-4 text-amber-600" /> Interactive HTML</span>
                <span className="text-muted-foreground">Premium</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2"><Layers className="h-4 w-4 text-emerald-600" /> Raw Data CSV</span>
                <span className="text-muted-foreground">Analyst</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}