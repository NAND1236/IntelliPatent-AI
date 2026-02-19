"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Sparkles } from "lucide-react"

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary text-white mb-4">
            <Shield className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-bold text-primary">PatentSight AI</h1>
          <p className="text-muted-foreground">Request your enterprise analysis workspace</p>
        </div>

        <Card className="border-2 shadow-xl">
          <CardHeader>
            <CardTitle>Register Account</CardTitle>
            <CardDescription>Join the future of IP intelligence</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first-name">First Name</Label>
                <Input id="first-name" placeholder="Sarah" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last-name">Last Name</Label>
                <Input id="last-name" placeholder="Chen" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization">Organization</Label>
              <Input id="organization" placeholder="e.g. Innovate Tech Corp" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Work Email</Label>
              <Input id="email" type="email" placeholder="sarah.chen@innovate.com" />
            </div>
            <Button className="w-full bg-primary h-11" asChild>
              <Link href="/dashboard">Create Account</Link>
            </Button>
          </CardContent>
          <CardFooter className="flex flex-col items-center gap-4 text-center">
            <div className="flex items-center gap-2 text-xs text-sky-700 font-bold bg-sky-50 px-3 py-2 rounded-lg border border-sky-100">
              <Sparkles className="h-4 w-4" /> Professional accounts include a 14-day premium trial
            </div>
            <p className="text-sm text-muted-foreground pt-4">
              Already have an account? <Link href="/auth/login" className="text-primary font-bold hover:underline">Login</Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}