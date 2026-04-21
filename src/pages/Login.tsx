import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { login } from "@/lib/auth";
import { toast } from "sonner";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/dashboard";

  const [email, setEmail] = useState("ravi@dhanmitra.in");
  const [password, setPassword] = useState("demo1234");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }
    login(email);
    toast.success("Welcome back!");
    navigate(from, { replace: true });
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to continue running your shop.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@shop.in" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <Button type="submit" className="w-full">Log in</Button>
      </form>
      <p className="mt-6 text-sm text-center text-muted-foreground">
        New here?{" "}
        <Link to="/signup" className="text-primary font-medium hover:underline">Create an account</Link>
      </p>
      <p className="mt-2 text-xs text-center text-muted-foreground">Demo mode — any email/password works.</p>
    </AuthShell>
  );
}

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-primary/[0.05] blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-accent/40 blur-3xl pointer-events-none" />

      <header className="px-6 h-16 flex items-center relative z-10">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center transition-transform group-hover:scale-105">
            <span className="text-primary-foreground font-heading text-sm">D</span>
          </div>
          <span className="font-heading text-lg tracking-wide text-primary">DhanMitra</span>
        </Link>
      </header>
      <main className="flex-1 flex items-center justify-center px-6 py-10 relative z-10">
        <div className="w-full max-w-md animate-fade-up">
          <Card className="p-8 md:p-10 shadow-[0_30px_80px_-30px_hsl(var(--primary)/0.25)] border-border/60 backdrop-blur-sm bg-card/80">
            <h1 className="font-heading text-3xl md:text-4xl tracking-tight">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground mb-8">{subtitle}</p>
            {children}
          </Card>
        </div>
      </main>
    </div>
  );
}
