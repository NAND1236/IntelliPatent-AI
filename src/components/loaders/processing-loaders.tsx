"use client"

import { Loader2, FileText, Search, Zap, TrendingUp } from "lucide-react"

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg"
  text?: string
  className?: string
}

export function LoadingSpinner({ size = "md", text, className }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6", 
    lg: "h-8 w-8"
  }

  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      <Loader2 className={`animate-spin ${sizeClasses[size]}`} />
      {text && <span className="text-sm text-muted-foreground">{text}</span>}
    </div>
  )
}

interface ProcessingStepperProps {
  currentStep: number
  steps: string[]
}

export function ProcessingStepper({ currentStep, steps }: ProcessingStepperProps) {
  return (
    <div className="space-y-4">
      {steps.map((step, index) => (
        <div key={index} className="flex items-center gap-3">
          <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
            index < currentStep ? 'bg-emerald-500 text-white' :
            index === currentStep ? 'bg-primary text-primary-foreground animate-pulse' :
            'bg-muted text-muted-foreground'
          }`}>
            {index < currentStep ? '✓' : index + 1}
          </div>
          <span className={`text-sm ${
            index <= currentStep ? 'text-foreground' : 'text-muted-foreground'
          }`}>
            {step}
          </span>
          {index === currentStep && (
            <LoadingSpinner size="sm" />
          )}
        </div>
      ))}
    </div>
  )
}

export function PatentAnalysisProgress() {
  const steps = [
    "Extracting patent text and claims",
    "Analyzing technical features",
    "Searching prior art database",
    "Computing similarity scores",
    "Generating novelty assessment",
    "Creating visual insights"
  ]

  return (
    <div className="max-w-md mx-auto p-6 bg-card rounded-lg border">
      <div className="text-center mb-6">
        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
          <Zap className="h-6 w-6 text-primary animate-pulse" />
        </div>
        <h3 className="font-semibold mb-1">Analyzing Your Patent</h3>
        <p className="text-sm text-muted-foreground">
          Powered by advanced AI - this may take a few minutes
        </p>
      </div>
      
      <ProcessingStepper currentStep={2} steps={steps} />
      
      <div className="mt-6 pt-4 border-t">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Estimated time remaining</span>
          <span>~3 minutes</span>
        </div>
        <div className="w-full bg-muted rounded-full h-2 mt-2">
          <div className="bg-primary h-2 rounded-full w-1/2 transition-all duration-500"></div>
        </div>
      </div>
    </div>
  )
}

interface IconLoader {
  icon: React.ComponentType<any>
  label: string
  isActive?: boolean
}

export function IconLoader({ icon: Icon, label, isActive = false }: IconLoader) {
  return (
    <div className={`flex flex-col items-center gap-2 p-4 rounded-lg transition-all ${
      isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground'
    }`}>
      <Icon className={`h-8 w-8 ${isActive ? 'animate-pulse' : ''}`} />
      <span className="text-xs font-medium">{label}</span>
      {isActive && <LoadingSpinner size="sm" />}
    </div>
  )
}

export function FeatureLoadingGrid() {
  const features = [
    { icon: FileText, label: "Document Processing", isActive: true },
    { icon: Search, label: "Prior Art Search", isActive: false },
    { icon: TrendingUp, label: "Novelty Analysis", isActive: false },
    { icon: Zap, label: "Report Generation", isActive: false },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {features.map((feature, index) => (
        <IconLoader 
          key={index}
          icon={feature.icon}
          label={feature.label}
          isActive={feature.isActive}
        />
      ))}
    </div>
  )
}