import { SidebarNav } from "@/components/navigation/sidebar-nav"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <SidebarNav />
        <SidebarInset className="flex flex-col bg-background">
          <header className="h-16 flex items-center gap-4 border-b bg-card/50 backdrop-blur px-6 sticky top-0 z-10">
            <SidebarTrigger className="md:hidden" />
            <div className="flex-1">
              <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Dashboard</h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold">Dr. Sarah Chen</p>
                <p className="text-xs text-muted-foreground">Senior Patent Analyst</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold">
                SC
              </div>
            </div>
          </header>
          <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}