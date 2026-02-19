"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, File, X, Info, CheckCircle2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

export default function UploadPatentPage() {
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const { toast } = useToast()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleUpload = () => {
    if (!file) return
    setIsUploading(true)
    
    // Simulate upload
    setTimeout(() => {
      setIsUploading(false)
      toast({
        title: "Success",
        description: "Patent document uploaded successfully. Analysis starting.",
      })
      setFile(null)
    }, 2000)
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-primary">Upload Patent Document</h1>
        <p className="text-muted-foreground mt-1">Submit your patent draft or granted document for AI-powered analysis.</p>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Secure Upload</CardTitle>
              <CardDescription>Supported formats: PDF, DOCX, TXT (Max 50MB)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6">
                <div className="space-y-2">
                  <Label htmlFor="patent-title">Patent Title (Optional)</Label>
                  <Input id="patent-title" placeholder="e.g. Method for Secure Token Verification" />
                </div>

                {!file ? (
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-xl p-12 text-center bg-muted/5 hover:bg-muted/10 transition-colors cursor-pointer group">
                    <input 
                      type="file" 
                      className="hidden" 
                      id="file-upload" 
                      onChange={handleFileChange}
                      accept=".pdf,.docx,.txt"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                        <Upload className="h-8 w-8 text-primary" />
                      </div>
                      <p className="text-lg font-medium">Click to select or drag and drop</p>
                      <p className="text-sm text-muted-foreground">Select your document to begin similarity and novelty analysis</p>
                    </label>
                  </div>
                ) : (
                  <div className="p-4 border rounded-lg bg-primary/5 border-primary/20 flex items-center justify-between animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded bg-white flex items-center justify-center shadow-sm">
                        <File className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{file.name}</p>
                        <p className="text-xs text-muted-foreground">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setFile(null)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                <Button 
                  disabled={!file || isUploading} 
                  className="w-full h-12 text-lg font-semibold bg-accent text-accent-foreground hover:bg-accent/90"
                  onClick={handleUpload}
                >
                  {isUploading ? (
                    <span className="flex items-center gap-2">
                      <Clock className="h-5 w-5 animate-spin" /> Uploading...
                    </span>
                  ) : (
                    "Begin Analysis"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-sky-100 bg-sky-50/30">
            <CardHeader className="flex flex-row items-center gap-2 space-y-0">
              <Info className="h-5 w-5 text-sky-600" />
              <CardTitle className="text-base text-sky-900">Confidentiality Note</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-sky-800 leading-relaxed">
                All uploaded documents are encrypted and processed in a secure environment. Your data is not used for training public models and remains private to your organization.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">What happens next?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { step: 1, text: "NLP Extraction of key claims" },
                { step: 2, text: "Cross-referencing global databases" },
                { step: 3, text: "Generating novelty heatmap" },
                { step: 4, text: "Suggesting claim optimizations" },
              ].map((item) => (
                <div key={item.step} className="flex gap-3 items-center">
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
                    {item.step}
                  </div>
                  <span className="text-sm text-muted-foreground">{item.text}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-primary text-primary-foreground">
            <CardHeader>
              <CardTitle className="text-lg">Pro Tip</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm opacity-90 leading-relaxed">
                Upload multiple drafts to compare which claim set has the best novelty profile.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Clock(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}