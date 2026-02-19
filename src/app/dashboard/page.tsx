import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  FileText, 
  Search, 
  Zap, 
  TrendingUp, 
  Plus, 
  ArrowUpRight,
  Clock,
  CheckCircle2
} from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const stats = [
    { label: "Active Patents", value: "24", icon: FileText, color: "text-blue-600", bg: "bg-blue-100" },
    { label: "Analyses Run", value: "142", icon: Zap, iconColor: "text-amber-600", bg: "bg-amber-100" },
    { label: "Prior Art Hits", value: "12", icon: Search, iconColor: "text-indigo-600", bg: "bg-indigo-100" },
    { label: "Novelty Score", value: "88%", icon: TrendingUp, iconColor: "text-emerald-600", bg: "bg-emerald-100" },
  ]

  const recentPatents = [
    { id: "P-102", title: "Adaptive Neural Network Controller", date: "2 hours ago", status: "Analysis Complete" },
    { id: "P-101", title: "Edge Computing Resource Allocation", date: "Yesterday", status: "Processing" },
    { id: "P-099", title: "Smart Mesh Networking Protocol", date: "3 days ago", status: "Under Review" },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="text-muted-foreground">Welcome back, Sarah. Here is your patent portfolio status.</p>
        </div>
        <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Link href="/dashboard/upload-patent">
            <Plus className="mr-2 h-4 w-4" /> New Patent
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.iconColor || 'text-muted-foreground'}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">+2.5% from last month</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle>Recent Patent Documents</CardTitle>
            <CardDescription>Documents currently under analysis or recently processed.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentPatents.map((patent) => (
                <div key={patent.id} className="flex items-center justify-between p-4 rounded-lg border bg-card hover:border-primary/50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm group-hover:text-primary transition-colors">{patent.title}</h4>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {patent.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full ${
                      patent.status === 'Analysis Complete' ? 'bg-emerald-100 text-emerald-700' :
                      patent.status === 'Processing' ? 'bg-amber-100 text-amber-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {patent.status}
                    </span>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <ArrowUpRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="link" className="mt-4 p-0 h-auto font-medium" asChild>
              <Link href="/dashboard/upload-patent">View all documents</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Portfolio Performance</CardTitle>
            <CardDescription>Analysis quality and coverage score over time.</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px] flex items-center justify-center bg-muted/30 rounded-md border border-dashed">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 text-muted-foreground/50 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Portfolio metrics chart will appear here</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">Instantly compare claims with our latest AI model.</p>
            <Button variant="outline" className="w-full justify-start text-indigo-700 border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50">
              <Search className="mr-2 h-4 w-4" /> Search Global Database
            </Button>
            <Button variant="outline" className="w-full justify-start text-sky-700 border-sky-200 bg-sky-50/50 hover:bg-sky-50">
              <Zap className="mr-2 h-4 w-4" /> Generate Innovation Map
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">AI Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 items-start p-4 rounded-lg bg-sky-50 border border-sky-100">
              <div className="mt-1">
                <CheckCircle2 className="h-5 w-5 text-sky-600" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-sky-900">Broaden Claims for P-102</p>
                <p className="text-xs text-sky-700 leading-relaxed">
                  Our AI analysis suggests your independent claims in "Adaptive Neural Network Controller" could be broadened by removing specific hardware dependencies in Claim 1.
                </p>
                <Button variant="link" size="sm" className="h-auto p-0 text-sky-800 font-bold" asChild>
                  <Link href="/dashboard/claim-suggestions">Apply suggestion</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}