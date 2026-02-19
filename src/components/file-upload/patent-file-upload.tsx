"use client"

import { useState, useRef, DragEvent } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Upload, 
  FileText, 
  X, 
  CheckCircle2, 
  AlertCircle,
  File
} from "lucide-react"

interface FileUploadProps {
  onFileUpload?: (files: File[]) => void
  maxFiles?: number
  maxSize?: number // in MB
  acceptedTypes?: string[]
  isUploading?: boolean
  uploadProgress?: number
  className?: string
}

export default function PatentFileUpload({ 
  onFileUpload,
  maxFiles = 5,
  maxSize = 50,
  acceptedTypes = ['.pdf', '.docx', '.txt'],
  isUploading = false,
  uploadProgress = 0,
  className 
}: FileUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [isDragActive, setIsDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const validateFiles = (files: FileList | File[]) => {
    const validFiles: File[] = []
    const newErrors: string[] = []
    
    Array.from(files).forEach((file) => {
      // Check file size
      if (file.size > maxSize * 1024 * 1024) {
        newErrors.push(`${file.name}: File size exceeds ${maxSize}MB limit`)
        return
      }
      
      // Check file type
      const extension = '.' + file.name.split('.').pop()?.toLowerCase()
      if (!acceptedTypes.includes(extension)) {
        newErrors.push(`${file.name}: File type not supported`)
        return
      }
      
      validFiles.push(file)
    })
    
    return { validFiles, errors: newErrors }
  }

  const handleFiles = (files: FileList | File[]) => {
    setErrors([])
    
    const { validFiles, errors: validationErrors } = validateFiles(files)
    
    if (validationErrors.length > 0) {
      setErrors(validationErrors)
    }
    
    if (validFiles.length > 0) {
      const newFiles = [...uploadedFiles, ...validFiles].slice(0, maxFiles)
      setUploadedFiles(newFiles)
      onFileUpload?.(newFiles)
    }
  }

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault()
    setIsDragActive(true)
  }

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault()
    setIsDragActive(false)
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    setIsDragActive(false)
    
    if (isUploading) return
    
    const files = e.dataTransfer.files
    handleFiles(files)
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files)
    }
  }

  const removeFile = (index: number) => {
    const newFiles = uploadedFiles.filter((_, i) => i !== index)
    setUploadedFiles(newFiles)
    onFileUpload?.(newFiles)
  }

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase()
    if (extension === 'pdf') return <FileText className="h-5 w-5 text-red-500" />
    if (extension === 'docx') return <FileText className="h-5 w-5 text-blue-500" />
    if (extension === 'txt') return <File className="h-5 w-5 text-gray-500" />
    return <File className="h-5 w-5 text-gray-500" />
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Patent Document Upload
        </CardTitle>
        <CardDescription>
          Upload your patent documents for AI-powered analysis and similarity search
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive 
                ? 'border-primary bg-primary/5' 
                : 'border-muted-foreground/25 hover:border-primary/50'
            } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input 
              ref={fileInputRef}
              type="file"
              multiple
              accept={acceptedTypes.join(',')}
              onChange={handleFileInput}
              className="hidden"
              disabled={isUploading}
            />
            <div className="space-y-4">
              <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto">
                <Upload className={`h-6 w-6 ${isDragActive ? 'text-primary' : 'text-muted-foreground'}`} />
              </div>
              <div>
                <p className="text-sm font-medium">
                  {isDragActive 
                    ? 'Drop your patent documents here' 
                    : 'Drag & drop patent documents, or click to browse'
                  }
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Supports PDF, DOCX, TXT • Max {maxSize}MB per file • Up to {maxFiles} files
                </p>
              </div>
              {!isUploading && (
                <Button variant="outline" size="sm" className="mt-4">
                  Browse Files
                </Button>
              )}
            </div>
          </div>
          
          {/* Errors */}
          {errors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <ul className="list-disc list-inside space-y-1">
                  {errors.map((error, index) => (
                    <li key={index} className="text-sm">{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}
          
          {/* Upload Progress */}
          {isUploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Uploading documents...</span>
                <span className="text-sm text-muted-foreground">{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="w-full" />
            </div>
          )}
          
          {/* Uploaded Files List */}
          {uploadedFiles.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-medium">Uploaded Documents ({uploadedFiles.length})</h4>
              <div className="space-y-2">
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {getFileIcon(file.name)}
                      <div>
                        <p className="text-sm font-medium">{file.name}</p>
                        <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      {!isUploading && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                          className="h-8 w-8 p-0"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Upload Summary */}
          {uploadedFiles.length > 0 && !isUploading && (
            <div className="pt-4 border-t">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {uploadedFiles.length} of {maxFiles} files selected
                </span>
                <span className="text-muted-foreground">
                  Total size: {formatFileSize(uploadedFiles.reduce((sum, file) => sum + file.size, 0))}
                </span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}