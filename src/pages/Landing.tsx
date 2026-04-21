import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Coins,
  ShieldCheck,
  TrendingUp,
  Users,
  Package,
  Activity,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Star,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

const features = [
  { icon: Users, title: "Customer Ledger", desc: "Every customer, every loan, every purchase — searchable in one click." },
  { icon: Coins, title: "Gold & Silver Loans", desc: "Issue loans against jewelry with live LTV, interest and tenure preview." },
  { icon: Package, title: "Inventory & Pledges", desc: "See pledged items, weights and purity with sharp date filters." },
  { icon: TrendingUp, title: "Daily Rate Engine", desc: "Editable 24K / 22K / 18K / silver rates plus any custom karat." },
  { icon: Activity, title: "Operations & P&L", desc: "Daily, monthly, yearly profit with overdue alerts and unrealized gains." },
  { icon: ShieldCheck, title: "LTV Safety Flags", desc: "Auto safe / moderate / risky badges to protect your capital." },
];

const benefits = [
  "Replace paper notebooks with a clean digital ledger",
  "Know your real profit — interest, resale, making charges",
  "Spot overdue loans before they become losses",
  "Built for small Indian gold & pawn shops",
];

const stats = [
  { value: "2.4 cr+", label: "Loans tracked" },
  { value: "98%", label: "Recovery rate" },
  { value: "12 sec", label: "New loan entry" },
  { value: "24/7", label: "On every device" },
];

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && (setShown(true), obs.disconnect()),
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, shown };
}

function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, shown } = useReveal();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 0.8s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Nav */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border/40">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-6">
              <span className="text-primary-foreground font-heading text-base">D</span>
            </div>
            <span className="font-heading text-xl tracking-wide text-primary">DhanMitra</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1 text-sm">
            {["Features", "Why DhanMitra", "Pricing"].map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase().replace(/\s/g, "-")}`}
                className="px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-all"
              >
                {l}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild size="sm" className="shadow-sm hover:shadow-md transition-shadow">
              <Link to="/signup">
                Get started <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 grid-pattern pointer-events-none" />
        <div className="absolute inset-0 pointer-events-none" style={{ background: "var(--gradient-hero)" }} />
        <div className="relative max-w-6xl mx-auto px-6 pt-24 pb-28 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/80 backdrop-blur border border-border/60 text-xs font-medium mb-7 animate-fade-up">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Built for India's gold &amp; pawn shops</span>
            <span className="h-1 w-1 rounded-full bg-border" />
            <span className="text-muted-foreground">v1.0 live</span>
          </div>

          <h1 className="font-heading text-5xl md:text-7xl leading-[1.05] tracking-tight max-w-5xl mx-auto animate-blur-in">
            Run your gold loan shop
            <br />
            <span className="text-gradient">like it's 2026.</span>
          </h1>

          <p className="mt-7 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-fade-up delay-200">
            Manage customers, issue loans against gold and silver, track inventory and watch your real profit grow — all on one screen.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-up delay-300">
            <Button asChild size="lg" className="px-8 h-12 text-base shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all">
              <Link to="/signup">
                Start free <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 px-8 hover:bg-secondary/60">
              <Link to="/login">I already have an account</Link>
            </Button>
          </div>

          <p className="mt-5 text-xs text-muted-foreground animate-fade-up delay-500">
            No credit card required · Demo data included · 30-second setup
          </p>

          {/* Floating preview */}
          <Reveal delay={400} className="mt-20">
            <div className="relative max-w-4xl mx-auto">
              <div className="absolute -inset-4 bg-gradient-to-tr from-primary/20 via-transparent to-primary/10 blur-3xl rounded-[2rem]" />
              <div className="relative rounded-2xl border border-border/60 bg-card shadow-2xl overflow-hidden hover-lift">
                <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border/60 bg-secondary/40">
                  <div className="h-2.5 w-2.5 rounded-full bg-destructive/70" />
                  <div className="h-2.5 w-2.5 rounded-full bg-warning/80" />
                  <div className="h-2.5 w-2.5 rounded-full bg-success/70" />
                  <span className="ml-3 text-[11px] text-muted-foreground font-mono">app.dhanmitra.in/dashboard</span>
                </div>
                <div className="p-6 md:p-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
                  {[
                    { l: "Net Profit", v: "₹1,24,500", t: "+12%", ok: true },
                    { l: "Active Loans", v: "48", t: "3 new", ok: true },
                    { l: "Inventory", v: "₹38.6L", t: "+₹42K", ok: true },
                    { l: "Overdue", v: "2", t: "Action", ok: false },
                  ].map((s, i) => (
                    <div
                      key={s.l}
                      className="rounded-xl border border-border/60 bg-background p-4 animate-fade-up"
                      style={{ animationDelay: `${600 + i * 100}ms` }}
                    >
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.l}</div>
                      <div className="mt-1.5 font-heading text-2xl">{s.v}</div>
                      <div className={`mt-0.5 text-[11px] ${s.ok ? "text-success" : "text-destructive"}`}>{s.t}</div>
                    </div>
                  ))}
                  <div className="col-span-2 md:col-span-4 mt-2 rounded-xl border border-border/60 bg-background p-5">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-medium">Today's gold rate</span>
                      <span className="text-[11px] text-success">● Live</span>
                    </div>
                    <div className="flex items-end gap-1.5 h-20">
                      {[40, 55, 48, 62, 58, 70, 65, 78, 72, 85, 80, 92].map((h, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t bg-gradient-to-t from-primary/80 to-primary/40 hover:from-primary transition-colors"
                          style={{ height: `${h}%`, animation: `fade-up 0.6s ease-out ${800 + i * 50}ms both` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-y border-border/60 bg-secondary/30">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 80} className="text-center">
              <div className="font-heading text-3xl md:text-4xl text-primary">{s.value}</div>
              <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{s.label}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-24">
        <Reveal className="text-center mb-14">
          <div className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
            Features
          </div>
          <h2 className="font-heading text-4xl md:text-5xl tracking-tight">Everything your shop needs</h2>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">From the front counter to year-end P&amp;L — without the spreadsheet headache.</p>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 80}>
              <div className="group relative h-full p-7 rounded-2xl border border-border/60 bg-card hover-lift cursor-default overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-primary/0 to-primary/[0.04] opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-5 group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110 transition-all duration-300">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-heading text-xl mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Why */}
      <section id="why-dhanmitra" className="bg-secondary/40 border-y border-border/60">
        <div className="max-w-6xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-14 items-center">
          <Reveal>
            <div className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
              Why DhanMitra
            </div>
            <h2 className="font-heading text-4xl md:text-5xl tracking-tight">Made for the way you actually work.</h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">
              No accounting jargon. No complex setup. Just a fast, focused tool that respects how a real pawn shop runs.
            </p>
            <ul className="mt-7 space-y-3.5">
              {benefits.map((b, i) => (
                <li
                  key={b}
                  className="flex items-start gap-3 text-sm animate-fade-up"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="h-5 w-5 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </div>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <Button asChild size="lg" className="mt-9 shadow-md hover:shadow-xl transition-shadow">
              <Link to="/signup">
                Try it now <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </Reveal>

          <Reveal delay={150}>
            <div className="relative">
              <div className="absolute -inset-6 bg-gradient-to-tr from-primary/20 via-transparent to-warning/10 blur-3xl rounded-[2rem]" />
              <div className="relative rounded-2xl border border-border/60 bg-card p-7 shadow-xl hover-lift">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Today's Snapshot</span>
                  <span className="text-xs text-success font-medium flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" /> Live
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Stat label="Net Profit (Mo.)" value="₹1,24,500" trend="+12%" />
                  <Stat label="Active Loans" value="48" trend="3 new" />
                  <Stat label="Inventory Value" value="₹38.6L" trend="+₹42K" />
                  <Stat label="Overdue" value="2" trend="Action needed" warn />
                </div>
                <div className="mt-6 pt-5 border-t border-border/60 text-xs text-muted-foreground flex items-center justify-between">
                  <span>22K Gold: <span className="text-foreground font-medium">₹6,820/g</span></span>
                  <span>Silver: <span className="text-foreground font-medium">₹92/g</span></span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Testimonial */}
      <section className="max-w-4xl mx-auto px-6 py-24 text-center">
        <Reveal>
          <div className="flex justify-center gap-0.5 mb-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-warning text-warning" />
            ))}
          </div>
          <blockquote className="font-heading text-2xl md:text-3xl leading-snug max-w-3xl mx-auto">
            "Closed my notebook the day I started using DhanMitra. I finally see my real monthly profit — and two overdue loans I'd completely forgotten."
          </blockquote>
          <div className="mt-6 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Ramesh Jewellers</span> · Pune
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section id="pricing" className="px-6 pb-24">
        <Reveal>
          <div className="relative max-w-4xl mx-auto rounded-3xl border border-border/60 bg-gradient-to-br from-primary to-primary/80 p-12 md:p-16 text-center overflow-hidden">
            <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(ellipse at top right, hsl(38 70% 60% / 0.4), transparent 60%)" }} />
            <div className="relative">
              <h2 className="font-heading text-4xl md:text-5xl text-primary-foreground tracking-tight">
                Ready to ditch the notebook?
              </h2>
              <p className="mt-4 text-primary-foreground/80 max-w-lg mx-auto">
                Sign up in seconds. Your shop, your data, on every device.
              </p>
              <Button asChild size="lg" variant="secondary" className="mt-8 px-10 h-12 text-base shadow-xl hover:-translate-y-0.5 transition-transform">
                <Link to="/signup">
                  Create your shop account <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-border/60">
        <div className="max-w-6xl mx-auto px-6 py-8 text-xs text-muted-foreground flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} DhanMitra · All rights reserved</span>
          <span>Made with care for India's gold &amp; pawn shops</span>
        </div>
      </footer>
    </div>
  );
}

function Stat({ label, value, trend, warn }: { label: string; value: string; trend: string; warn?: boolean }) {
  return (
    <div className="rounded-xl border border-border/60 bg-background p-4 hover:border-primary/40 transition-colors">
      <div className="text-[11px] text-muted-foreground uppercase tracking-wide">{label}</div>
      <div className="mt-1.5 text-xl font-heading">{value}</div>
      <div className={`mt-1 text-[11px] ${warn ? "text-destructive" : "text-success"}`}>{trend}</div>
    </div>
  );
}
