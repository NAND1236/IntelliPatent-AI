"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Sparkles, ArrowRight, Check, History, Copy, RefreshCw, AlertCircle } from "lucide-react"
import { refinePatentClaims } from "@/ai/flows/claim-refinement-suggestions-flow"
import { Progress } from "@/components/ui/progress"

export default function ClaimSuggestionsPage() {
  const [claims, setClaims] = useState("1. A method for transmitting data in a network comprising: providing a plurality of nodes; establishing a connection between a first node and a second node; and transmitting a data packet from the first node to the second node via the connection.")
  const [isRefining, setIsRefining] = useState(false)
  const [suggestions, setSuggestions] = useState<any | null>(null)

  const handleRefine = async () => {
    if (!claims) return
    setIsRefining(true)
    try {
      const result = await refinePatentClaims({ claims })
      setSuggestions(result)
    } catch (err) {
      console.error(err)
    } finally {
      setIsRefining(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">AI Claim Refinement</h1>
          <p className="text-muted-foreground mt-1">Optimize claim language for maximum scope and legal enforceability.</p>
        </div>
        <Button variant="outline">
          <History className="mr-2 h-4 w-4" /> History
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card className="h-full border-2 focus-within:border-primary transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Draft Claims</CardTitle>
              <Badge variant="outline">Claim 1 (Independent)</Badge>
            </CardHeader>
            <CardContent>
              <Textarea 
                value={claims}
                onChange={(e) => setClaims(e.target.value)}
                className="min-h-[400px] text-base leading-relaxed resize-none border-none p-0 focus-visible:ring-0"
                placeholder="Paste your claim text here..."
              />
              <div className="mt-4 pt-4 border-t flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{claims.split(' ').length} words</span>
                <Button 
                  onClick={handleRefine} 
                  disabled={isRefining || !claims}
                  className="bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  {isRefining ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                  {isRefining ? "Analyzing..." : "Analyze & Refine"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {!suggestions && !isRefining ? (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center bg-muted/20 border-2 border-dashed rounded-xl border-muted-foreground/20">
              <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center mb-4 text-primary">
                <Sparkles className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">Awaiting Input</h3>
              <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto">
                Paste your claims and click analyze to receive AI suggestions for broadening scope and improving clarity.
              </p>
            </div>
          ) : isRefining ? (
            <Card className="h-full border-dashed animate-pulse">
              <CardContent className="p-12 text-center space-y-6">
                <RefreshCw className="h-12 w-12 text-accent animate-spin mx-auto" />
                <div>
                  <h3 className="text-xl font-bold">AI Attorney is thinking...</h3>
                  <p className="text-sm text-muted-foreground">Scrutinizing claim terminology and scope density.</p>
                </div>
                <Progress value={45} className="h-2" />
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
              <Card className="bg-emerald-50 border-emerald-100">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg text-emerald-900">Analysis Summary</CardTitle>
                    <div className="text-sm font-bold bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full">
                      Clarity Score: {suggestions.clarityScore}/10
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-emerald-800 leading-relaxed">
                    {suggestions.scopeAnalysis}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Improved Wording</CardTitle>
                  <CardDescription>Direct edits to increase claim robustness.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {suggestions.improvedWording.map((text: string, i: number) => (
                    <div key={i} className="flex gap-3 p-3 rounded-lg bg-muted/50 border group">
                      <div className="mt-1">
                        <ArrowRight className="h-4 w-4 text-primary" />
                      </div>
                      <p className="text-sm">{text}</p>
                      <Button variant="ghost" size="icon" className="h-8 w-8 ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Alternative Phrasing</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {suggestions.alternativePhrasing.map((text: string, i: number) => (
                    <div key={i} className="flex items-center gap-3 text-sm">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span className="font-medium text-muted-foreground">{text}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="flex gap-2">
                <Button className="flex-1 bg-primary">Apply All Suggestions</Button>
                <Button variant="outline" className="flex-1">Export Suggestions PDF</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}