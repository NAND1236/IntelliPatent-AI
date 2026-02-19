"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label" 
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { X, Eye } from "lucide-react"

interface PatentMetadata {
  title: string
  inventorName: string
  assignee: string
  filingDate: string
  applicationNumber: string
  description: string
  technicalField: string
  jurisdiction: string
  priority?: string
  keywords: string[]
}

interface PatentMetadataFormProps {
  onSubmit?: (metadata: PatentMetadata) => void
  initialData?: Partial<PatentMetadata>
  isLoading?: boolean
}

export default function PatentMetadataForm({ 
  onSubmit, 
  initialData, 
  isLoading = false 
}: PatentMetadataFormProps) {
  const [formData, setFormData] = useState<PatentMetadata>({
    title: initialData?.title || "",
    inventorName: initialData?.inventorName || "",
    assignee: initialData?.assignee || "",
    filingDate: initialData?.filingDate || "",
    applicationNumber: initialData?.applicationNumber || "",
    description: initialData?.description || "",
    technicalField: initialData?.technicalField || "",
    jurisdiction: initialData?.jurisdiction || "US",
    priority: initialData?.priority || "",
    keywords: initialData?.keywords || []
  })
  
  const [keywordInput, setKeywordInput] = useState("")
  const [showPreview, setShowPreview] = useState(false)

  const technicalFields = [
    "Computer Science",
    "Electrical Engineering", 
    "Mechanical Engineering",
    "Biotechnology",
    "Chemical Engineering",
    "Telecommunications",
    "Materials Science",
    "Medical Devices",
    "Pharmaceuticals",
    "Energy & Environment",
    "Transportation",
    "Other"
  ]

  const jurisdictions = [
    { value: "US", label: "United States (USPTO)" },
    { value: "EP", label: "European Union (EPO)" },
    { value: "JP", label: "Japan (JPO)" },
    { value: "CN", label: "China (CNIPA)" },
    { value: "KR", label: "South Korea (KIPO)" },
    { value: "CA", label: "Canada (CIPO)" },
    { value: "AU", label: "Australia (IP Australia)" },
    { value: "IN", label: "India (IPO)" },
    { value: "GB", label: "United Kingdom (UKIPO)" },
    { value: "DE", label: "Germany (DPMA)" }
  ]

  const handleInputChange = (field: keyof PatentMetadata, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const addKeyword = () => {
    if (keywordInput.trim() && !formData.keywords.includes(keywordInput.trim())) {
      setFormData(prev => ({
        ...prev,
        keywords: [...prev.keywords, keywordInput.trim()]
      }))
      setKeywordInput("")
    }
  }

  const removeKeyword = (keyword: string) => {
    setFormData(prev => ({
      ...prev,
      keywords: prev.keywords.filter(k => k !== keyword)
    }))
  }

  const handleKeywordKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addKeyword()
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit?.(formData)
  }

  const isFormValid = () => {
    return formData.title && 
           formData.inventorName && 
           formData.filingDate && 
           formData.technicalField &&
           formData.description
  }

  if (showPreview) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Patent Metadata Preview</CardTitle>
            <Button variant="outline" size="sm" onClick={() => setShowPreview(false)}>
              Edit
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-semibold">{formData.title}</h4>
              <p className="text-muted-foreground">by {formData.inventorName}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="font-medium">Assignee:</span> {formData.assignee || "Not specified"}
              </div>
              <div>
                <span className="font-medium">Filing Date:</span> {formData.filingDate}
              </div>
              <div>
                <span className="font-medium">Application Number:</span> {formData.applicationNumber || "Not specified"}
              </div>
              <div>
                <span className="font-medium">Jurisdiction:</span> {jurisdictions.find(j => j.value === formData.jurisdiction)?.label}
              </div>
              <div>
                <span className="font-medium">Technical Field:</span> {formData.technicalField}
              </div>
              {formData.priority && (
                <div>
                  <span className="font-medium">Priority Date:</span> {formData.priority}
                </div>
              )}
            </div>
            
            <div>
              <span className="font-medium">Description:</span>
              <p className="mt-1 text-muted-foreground">{formData.description}</p>
            </div>
            
            {formData.keywords.length > 0 && (
              <div>
                <span className="font-medium">Keywords:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {formData.keywords.map((keyword, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            <div className="pt-4 border-t">
              <Button 
                onClick={handleSubmit} 
                className="w-full" 
                disabled={!isFormValid() || isLoading}
              >
                {isLoading ? "Processing..." : "Submit Patent for Analysis"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Patent Document Metadata</CardTitle>
        <CardDescription>
          Please provide additional information about your patent to improve analysis accuracy
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Patent Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="Enter the patent title"
                required
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="inventor">Inventor Name *</Label>
                <Input
                  id="inventor"
                  value={formData.inventorName}
                  onChange={(e) => handleInputChange("inventorName", e.target.value)}
                  placeholder="Primary inventor name"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="assignee">Assignee</Label>
                <Input
                  id="assignee"
                  value={formData.assignee}
                  onChange={(e) => handleInputChange("assignee", e.target.value)}
                  placeholder="Company or individual"
                />
              </div>
            </div>
          </div>
          
          {/* Filing Information */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="filingDate">Filing Date *</Label>
                <Input
                  id="filingDate"
                  type="date"
                  value={formData.filingDate}
                  onChange={(e) => handleInputChange("filingDate", e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="applicationNumber">Application Number</Label>
                <Input
                  id="applicationNumber"
                  value={formData.applicationNumber}
                  onChange={(e) => handleInputChange("applicationNumber", e.target.value)}
                  placeholder="e.g., 16/123,456"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="jurisdiction">Jurisdiction *</Label>
                <Select 
                  value={formData.jurisdiction} 
                  onValueChange={(value) => handleInputChange("jurisdiction", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {jurisdictions.map((jurisdiction) => (
                      <SelectItem key={jurisdiction.value} value={jurisdiction.value}>
                        {jurisdiction.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="priority">Priority Date</Label>
                <Input
                  id="priority"
                  type="date"
                  value={formData.priority}
                  onChange={(e) => handleInputChange("priority", e.target.value)}
                />
              </div>
            </div>
          </div>
          
          {/* Technical Information */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="technicalField">Technical Field *</Label>
              <Select 
                value={formData.technicalField} 
                onValueChange={(value) => handleInputChange("technicalField", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select technical field" />
                </SelectTrigger>
                <SelectContent>
                  {technicalFields.map((field) => (
                    <SelectItem key={field} value={field}>{field}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Patent Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Brief description of the invention and its key features"
                rows={4}
                required
              />
            </div>
          </div>
          
          {/* Keywords */}
          <div className="space-y-2">
            <Label htmlFor="keywords">Keywords</Label>
            <div className="flex gap-2">
              <Input
                id="keywords"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyPress={handleKeywordKeyPress}
                placeholder="Add relevant keywords"
              />
              <Button type="button" variant="outline" onClick={addKeyword}>
                Add
              </Button>
            </div>
            
            {formData.keywords.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.keywords.map((keyword, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {keyword}
                    <button
                      type="button"
                      onClick={() => removeKeyword(keyword)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
          
          {/* Actions */}
          <div className="flex gap-4 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setShowPreview(true)}
              disabled={!isFormValid()}
              className="flex items-center gap-2"
            >
              <Eye className="h-4 w-4" />
              Preview
            </Button>
            <Button 
              type="submit" 
              className="flex-1"
              disabled={!isFormValid() || isLoading}
            >
              {isLoading ? "Processing..." : "Submit for Analysis"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}