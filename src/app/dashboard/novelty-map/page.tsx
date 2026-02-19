"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  ZAxis, 
  Tooltip, 
  ResponsiveContainer,
  CartesianGrid,
  Cell
} from 'recharts'
import { Badge } from "@/components/ui/badge"
import { Download, Info, Layers, Maximize2, Share2 } from "lucide-react"

const data = [
  { x: 20, y: 30, z: 200, name: 'Core Mesh Tech', color: '#2D3B85' },
  { x: 45, y: 55, z: 120, name: 'Packet Routing', color: '#2D3B85' },
  { x: 10, y: 15, z: 260, name: 'Encryption Layer', color: '#2D3B85' },
  { x: 80, y: 90, z: 150, name: 'White Space A', color: '#4AC0ED' },
  { x: 75, y: 20, z: 180, name: 'White Space B', color: '#4AC0ED' },
  { x: 40, y: 10, z: 100, name: 'Hardware Interface', color: '#2D3B85' },
  { x: 90, y: 40, z: 200, name: 'White Space C', color: '#4AC0ED' },
]

export default function NoveltyMapPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">Innovation Novelty Map</h1>
          <p className="text-muted-foreground mt-1">Visualize technological saturation and identify market white spaces.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Download className="mr-2 h-4 w-4" /> SVG</Button>
          <Button variant="outline" size="sm"><Share2 className="mr-2 h-4 w-4" /> Share Map</Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Global Patent Density Map</CardTitle>
              <CardDescription>X: Technology Maturity | Y: Market Competition | Size: Patent Count</CardDescription>
            </div>
            <Button variant="ghost" size="icon"><Maximize2 className="h-4 w-4" /></Button>
          </CardHeader>
          <CardContent>
            <div className="h-[500px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis type="number" dataKey="x" name="Maturity" unit="%" stroke="#888888" fontSize={12} />
                  <YAxis type="number" dataKey="y" name="Competition" unit="%" stroke="#888888" fontSize={12} />
                  <ZAxis type="number" dataKey="z" range={[50, 400]} name="Density" />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }} 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Scatter name="Technologies" data={data}>
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Legend</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-primary" />
                <span className="text-sm font-medium">Saturated Market</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-accent" />
                <span className="text-sm font-medium">Potential Innovation White Space</span>
              </div>
              <div className="pt-4 border-t mt-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  White spaces indicate areas with low patent density and high potential for novel intellectual property.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-sky-50 border-sky-100">
            <CardHeader className="pb-2 flex flex-row items-center gap-2 space-y-0">
              <Layers className="h-4 w-4 text-sky-600" />
              <CardTitle className="text-base text-sky-900">Analysis Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-3 bg-white rounded-md shadow-sm border border-sky-100">
                  <p className="text-xs font-bold text-sky-700 uppercase mb-1">Top Opportunity</p>
                  <p className="text-sm font-semibold">Decentralized Storage</p>
                  <p className="text-xs text-muted-foreground mt-1">High maturity but surprisingly low competition score.</p>
                </div>
                <div className="p-3 bg-white rounded-md shadow-sm border border-sky-100">
                  <p className="text-xs font-bold text-sky-700 uppercase mb-1">Risk Area</p>
                  <p className="text-sm font-semibold">Core Mesh Networking</p>
                  <p className="text-xs text-muted-foreground mt-1">Heavy crowding detected (142+ relevant patents).</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}