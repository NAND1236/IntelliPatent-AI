import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Shield, Zap, Search, LayoutDashboard } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="h-16 flex items-center justify-between px-6 md:px-12 border-b bg-white/50 backdrop-blur fixed w-full z-50">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-primary">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <span className="text-primary font-black">P</span>
          </div>
          <span>PatentSight AI</span>
        </div>
        <nav className="hidden md:flex items-center gap-8">
          <Link href="#features" className="text-sm font-medium hover:text-primary transition-colors">Features</Link>
          <Link href="#security" className="text-sm font-medium hover:text-primary transition-colors">Security</Link>
          <Link href="/auth/login" className="text-sm font-medium hover:text-primary transition-colors">Login</Link>
          <Button asChild className="bg-primary hover:bg-primary/90">
            <Link href="/dashboard">Get Started</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="py-20 px-6 md:px-12 text-center max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 text-sky-700 text-xs font-bold animate-bounce uppercase">
            <Zap className="h-3 w-3" /> Powered by Gemini 1.5 Flash
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-primary leading-tight">
            The Intelligent Future of <span className="text-accent underline decoration-sky-300">Patent Analytics</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Upload patents, identify similarity, and discover innovation white spaces with the world's most advanced AI-powered intellectual property platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="h-14 px-10 text-lg font-bold bg-primary hover:bg-primary/90 w-full sm:w-auto" asChild>
              <Link href="/dashboard">
                Go to Dashboard <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-10 text-lg font-bold w-full sm:w-auto border-2">
              Book a Demo
            </Button>
          </div>
        </section>

        {/* Feature Grid */}
        <section id="features" className="py-20 bg-white px-6 md:px-12">
          <div className="max-w-7xl mx-auto space-y-16">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold text-primary">Core Intelligence Modules</h2>
              <p className="text-muted-foreground">Specialized AI tools designed for patent attorneys and innovation leaders.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { title: "Similarity Search", icon: Search, color: "text-blue-600", desc: "Instantly cross-reference millions of patents to identify potential prior art with deep semantic analysis." },
                { title: "Novelty Mapping", icon: LayoutDashboard, color: "text-indigo-600", desc: "Interactive visualizations that highlight technological saturation and unexplored white spaces." },
                { title: "Claim Refinement", icon: Zap, color: "text-amber-600", desc: "AI-driven linguistic suggestions to broaden scope and improve the legal enforceability of your claims." },
              ].map((feature, i) => (
                <div key={i} className="p-8 rounded-2xl bg-slate-50 border hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  <div className={`w-12 h-12 rounded-xl bg-white flex items-center justify-center mb-6 shadow-sm`}>
                    <feature.icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Security Section */}
        <section id="security" className="py-20 px-6 md:px-12 bg-primary text-primary-foreground">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <Shield className="h-16 w-16 mx-auto text-accent" />
            <h2 className="text-4xl font-bold">Enterprise-Grade Security</h2>
            <p className="text-xl opacity-80 leading-relaxed">
              We understand that your IP is your most valuable asset. That's why PatentSight AI uses end-to-end encryption and private AI instances that never train on your data.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8">
              <div className="p-4 rounded-lg bg-white/10 border border-white/20">SOC2 Type II</div>
              <div className="p-4 rounded-lg bg-white/10 border border-white/20">AES-256 Bit</div>
              <div className="p-4 rounded-lg bg-white/10 border border-white/20">ISO 27001</div>
              <div className="p-4 rounded-lg bg-white/10 border border-white/20">GDPR Compliant</div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 border-t px-6 md:px-12 bg-slate-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-primary">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
              <span className="text-primary font-black">P</span>
            </div>
            <span>PatentSight AI</span>
          </div>
          <div className="flex gap-8 text-sm font-medium text-muted-foreground">
            <Link href="#" className="hover:text-primary">Privacy Policy</Link>
            <Link href="#" className="hover:text-primary">Terms of Service</Link>
            <Link href="#" className="hover:text-primary">Contact Sales</Link>
          </div>
          <p className="text-sm text-muted-foreground">© 2024 PatentSight AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}