"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Filter, ShieldCheck, ExternalLink, Sparkles } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { patentSimilaritySearch } from "@/ai/flows/patent-similarity-search-flow"
import { Badge } from "@/components/ui/badge"

const mockSimilarPatents = [
  { 
    id: "US-1234567-B2", 
    title: "Distributed Ledger for Resource Tracking", 
    score: 0.92, 
    date: "2022-04-12",
    company: "ChainLink Systems",
    summary: "A method and apparatus for utilizing a distributed ledger to track resources in a mesh network..."
  },
  { 
    id: "EP-3948576-A1", 
    title: "Decentralized Mesh Protocol", 
    score: 0.84, 
    date: "2021-11-05",
    company: "Global Net Tech",
    summary: "A protocol for dynamic routing in decentralized networks using cryptographic proofs..."
  },
  { 
    id: "US-2020/019283-A1", 
    title: "Secure Messaging in P2P Topologies", 
    score: 0.76, 
    date: "2020-08-19",
    company: "TrustNet Corp",
    summary: "System for ensuring end-to-end security in peer-to-peer messaging systems..."
  },
]

export default function SimilaritySearchPage() {
  const [query, setQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [results, setResults] = useState(mockSimilarPatents)

  const handleSearch = async () => {
    if (!query) return
    setIsSearching(true)
    // In a real app, we'd call the GenAI flow with file contents or URI
    // For the UI demo, we simulate a delay
    setTimeout(() => {
      setIsSearching(false)
    }, 1500)
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Similarity Search</h1>
          <p className="text-muted-foreground">Find existing patents and prior art similar to your inventions.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" /> Filter Results
          </Button>
          <Button variant="outline" size="sm">
            <ExternalLink className="mr-2 h-4 w-4" /> Export All
          </Button>
        </div>
      </div>

      <Card className="bg-primary border-none shadow-xl">
        <CardContent className="pt-8 pb-8 px-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter patent ID, title, or keywords to search prior art..." 
                className="pl-10 h-12 bg-white text-black text-lg focus:ring-accent border-none"
              />
            </div>
            <Button 
              onClick={handleSearch}
              className="h-12 px-8 bg-accent text-accent-foreground hover:bg-accent/90 font-bold"
              disabled={isSearching}
            >
              {isSearching ? "Searching..." : "Start AI Search"}
            </Button>
          </div>
          <p className="text-primary-foreground/70 text-sm mt-4 flex items-center gap-2">
            <Sparkles className="h-4 w-4" /> Tip: You can also drag a patent PDF here to analyze similarity.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            AI-Ranked Matches <Badge variant="secondary">{results.length} results</Badge>
          </h3>
          <div className="text-sm text-muted-foreground">
            Sort by: <span className="text-primary font-medium cursor-pointer">Similarity Score</span>
          </div>
        </div>

        {results.map((patent) => (
          <Card key={patent.id} className="group hover:border-primary/50 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="md:w-32 flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg border">
                  <span className="text-xs font-bold text-muted-foreground uppercase">Similarity</span>
                  <div className="text-3xl font-black text-primary mt-1">{(patent.score * 100).toFixed(0)}%</div>
                  <Progress value={patent.score * 100} className="h-1.5 mt-2" />
                </div>
                
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-xl font-bold group-hover:text-primary transition-colors">{patent.title}</h4>
                      <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        {patent.id} • {patent.company} • {patent.date}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed italic">
                    "{patent.summary}"
                  </p>
                  <div className="pt-4 flex flex-wrap gap-2">
                    <Badge variant="outline" className="bg-sky-50 text-sky-700 border-sky-200">Distributed Ledger</Badge>
                    <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">Mesh Networking</Badge>
                    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Routing Protocols</Badge>
                  </div>
                </div>

                <div className="md:w-48 flex flex-col gap-2">
                  <Button className="w-full bg-primary/10 text-primary hover:bg-primary/20 border-primary/20" variant="outline">
                    View Full Patent
                  </Button>
                  <Button className="w-full bg-accent/10 text-accent-foreground hover:bg-accent/20 border-accent/20" variant="outline">
                    Compare Claims
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}