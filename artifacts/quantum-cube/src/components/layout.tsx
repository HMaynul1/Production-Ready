import { Link, useLocation } from "wouter";
import { Activity, Calculator, FileText, Shield, Users, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLogout } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();
  const logoutMutation = useLogout();
  const queryClient = useQueryClient();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear();
        setLocation("/");
      }
    });
  };

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: Activity },
    { href: "/estimator", label: "Estimator", icon: Calculator },
    { href: "/vouchers", label: "Vouchers", icon: FileText },
    ...(user?.role === "creator" ? [{ href: "/creator", label: "Creator", icon: Shield }] : []),
  ];

  return (
    <div className="min-h-[100dvh] w-full bg-background text-foreground flex flex-col relative max-w-md mx-auto border-x border-border shadow-2xl">
      <div className="scanlines"></div>
      
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-md border-b border-border p-4 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="font-mono text-xs text-primary font-bold tracking-widest uppercase">Quantum_Cube</span>
          <span className="text-xs text-muted-foreground font-mono">v3.0.0 // {user?.displayName}</span>
        </div>
        <Button variant="ghost" size="icon" onClick={handleLogout} className="text-muted-foreground hover:text-destructive">
          <LogOut className="h-4 w-4" />
        </Button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 pb-24 z-10 relative">
        {children}
      </main>

      <nav className="fixed bottom-0 w-full max-w-md bg-card/95 backdrop-blur-md border-t border-border z-40 px-2 pb-safe">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || location.startsWith(item.href + "/");
            return (
              <Link key={item.href} href={item.href} className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                <Icon className={`h-5 w-5 ${isActive ? 'drop-shadow-[0_0_8px_rgba(99,102,241,0.8)]' : ''}`} />
                <span className="text-[10px] font-medium uppercase tracking-wider">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}