import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useReveal } from "@/hooks/use-reveal";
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
} from "lucide-react";

const features = [
  { icon: Users, title: "Customer Ledger", desc: "Track every customer, their loans and purchase history in one place." },
  { icon: Coins, title: "Gold & Silver Loans", desc: "Issue loans against jewelry with live LTV, interest and tenure preview." },
  { icon: Package, title: "Inventory & Pledges", desc: "See pledged items, weights and purity with date filters." },
  { icon: TrendingUp, title: "Daily Rate Engine", desc: "Editable 24K / 22K / 18K / silver rates plus custom karats." },
  { icon: Activity, title: "Operations & P&L", desc: "Daily, monthly, yearly profit, overdue alerts and unrealized gains." },
  { icon: ShieldCheck, title: "LTV Safety Flags", desc: "Auto safe / moderate / risky badges to protect your capital." },
];

const benefits = [
  "Replace paper notebooks with a clean digital ledger",
  "Know your real profit — interest, resale, making charges",
  "Spot overdue loans before they become losses",
  "Built for small Indian gold & pawn shops",
];

export default function Landing() {
  useReveal();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Nav */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-background/70 border-b border-border/60">
        <div className="max-w-6xl xl:max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 animate-fade-in">
            <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center shadow-sm">
              <span className="text-primary-foreground font-heading text-base">D</span>
            </div>
            <span className="font-heading text-xl tracking-wide text-primary">DHANMITRA</span>
          </div>
          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors duration-200 relative after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-primary after:transition-all hover:after:w-full">Features</a>
            <a href="#why" className="hover:text-foreground transition-colors duration-200 relative after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-primary after:transition-all hover:after:w-full">Why DhanMitra</a>
            <a href="#pricing" className="hover:text-foreground transition-colors duration-200 relative after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-primary after:transition-all hover:after:w-full">Pricing</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild size="sm" className="group">
              <Link to="/signup">
                Get started
                <ArrowRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative max-w-6xl xl:max-w-7xl mx-auto px-6 lg:px-8 pt-24 pb-28 text-center">
        {/* decorative blobs */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-10 left-1/4 h-72 w-72 rounded-full bg-primary/10 blur-3xl animate-blob" />
          <div className="absolute top-32 right-1/4 h-80 w-80 rounded-full bg-[hsl(38_70%_55%)]/15 blur-3xl animate-blob [animation-delay:-4s]" />
          <div className="absolute inset-0 bg-grid bg-grid-fade opacity-40" />
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border/60 bg-background/60 backdrop-blur text-foreground/80 text-xs font-medium mb-6 animate-fade-in-up">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Built for India's small gold & pawn shops
        </div>
        <h1 className="font-heading text-5xl md:text-7xl leading-[1.05] tracking-tight max-w-4xl mx-auto animate-fade-in-up [animation-delay:80ms]">
          The simplest way to run your{" "}
          <span className="text-gradient-primary">gold loan & pawn shop</span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto animate-fade-in-up [animation-delay:200ms]">
          Manage customers, issue loans against gold and silver, track inventory and watch your real profit grow — all on one screen.
        </p>
        <div className="mt-10 flex items-center justify-center gap-3 animate-fade-in-up [animation-delay:320ms]">
          <Button asChild size="lg" className="px-8 group btn-shimmer">
            <Link to="/signup">
              Start free <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="hover-glow">
            <Link to="/login">I already have an account</Link>
          </Button>
        </div>
        <p className="mt-4 text-xs text-muted-foreground animate-fade-in-up [animation-delay:420ms]">
          No credit card required · Demo data included
        </p>

        {/* Floating preview card */}
        <div className="mt-16 relative max-w-4xl mx-auto animate-scale-in [animation-delay:500ms]">
          <div className="absolute -inset-4 bg-gradient-to-tr from-primary/20 via-transparent to-[hsl(38_70%_55%)]/20 blur-2xl rounded-3xl" />
          <Card className="relative overflow-hidden p-0 shadow-2xl border-border/60">
            <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border/60 bg-secondary/40">
              <span className="h-2.5 w-2.5 rounded-full bg-destructive/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-success/60" />
              <span className="ml-3 text-[11px] text-muted-foreground">dhanmitra.app/dashboard</span>
            </div>
            <div className="grid grid-cols-4 gap-3 p-5 bg-card">
              <MiniStat label="Net Profit" value="₹1,24,500" tone="success" />
              <MiniStat label="Active Loans" value="48" tone="primary" />
              <MiniStat label="Inventory" value="₹38.6L" tone="muted" />
              <MiniStat label="Overdue" value="2" tone="warn" />
            </div>
            <div className="px-5 pb-5 grid grid-cols-3 gap-3">
              <div className="col-span-2 h-32 rounded-lg bg-gradient-to-br from-primary/10 to-secondary/40 border border-border/60 flex items-end p-3 gap-1.5">
                {[40, 65, 50, 80, 55, 90, 70, 95, 60, 85, 75, 100].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-sm bg-primary/70 animate-fade-in-up"
                    style={{ height: `${h}%`, animationDelay: `${600 + i * 50}ms` }}
                  />
                ))}
              </div>
              <div className="h-32 rounded-lg border border-border/60 bg-secondary/30 p-3 flex flex-col justify-between">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">22K Gold</span>
                <span className="font-heading text-2xl text-primary">₹6,820</span>
                <span className="text-[10px] text-success">▲ 0.4% today</span>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl xl:max-w-7xl mx-auto px-6 lg:px-8 py-20">
        <div className="text-center mb-14 reveal" data-reveal>
          <h2 className="font-heading text-3xl md:text-5xl tracking-tight">Everything your shop needs</h2>
          <p className="mt-3 text-muted-foreground">From the front counter to year-end P&amp;L.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <Card
              key={f.title}
              data-reveal
              className="reveal p-6 hover-glow border-border/60 bg-card group cursor-default"
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110 group-hover:rotate-3">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-heading text-xl mb-1.5">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Why */}
      <section id="why" className="relative bg-secondary/40 border-y border-border/60 overflow-hidden">
        <div aria-hidden className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="max-w-6xl xl:max-w-7xl mx-auto px-6 lg:px-8 py-24 grid md:grid-cols-2 gap-12 items-center relative">
          <div className="reveal" data-reveal>
            <h2 className="font-heading text-3xl md:text-5xl tracking-tight">Made for the way you actually work</h2>
            <p className="mt-4 text-muted-foreground">
              No accounting jargon. No complex setup. Just a fast, focused tool that respects how a real pawn shop runs.
            </p>
            <ul className="mt-6 space-y-3">
              {benefits.map((b, i) => (
                <li
                  key={b}
                  className="reveal flex items-start gap-3 text-sm"
                  data-reveal
                  style={{ transitionDelay: `${i * 80}ms` }}
                >
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <Button asChild className="mt-8 group btn-shimmer">
              <Link to="/signup">
                Try it now
                <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>

          <Card className="reveal p-6 shadow-xl border-border/60 hover-glow animate-float" data-reveal>
            <div className="flex items-center justify-between mb-5">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Today's Snapshot</span>
              <span className="text-xs text-success font-medium flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
                </span>
                Live
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Stat label="Net Profit (Mo.)" value="₹1,24,500" trend="+12%" />
              <Stat label="Active Loans" value="48" trend="3 new" />
              <Stat label="Inventory Value" value="₹38.6L" trend="+₹42K" />
              <Stat label="Overdue" value="2" trend="Action needed" warn />
            </div>
            <div className="mt-6 pt-5 border-t border-border/60 text-xs text-muted-foreground">
              22K Gold today: <span className="text-foreground font-medium">₹6,820/g</span> · Silver: <span className="text-foreground font-medium">₹92/g</span>
            </div>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section id="pricing" className="relative max-w-3xl mx-auto px-6 py-28 text-center reveal" data-reveal>
        <div aria-hidden className="absolute inset-x-0 top-1/2 -z-10 h-64 -translate-y-1/2 bg-gradient-to-r from-transparent via-primary/10 to-transparent blur-3xl" />
        <h2 className="font-heading text-3xl md:text-5xl tracking-tight">Ready to ditch the notebook?</h2>
        <p className="mt-3 text-muted-foreground">Sign up in seconds. Your shop, your data, on every device.</p>
        <Button asChild size="lg" className="mt-8 px-10 group btn-shimmer">
          <Link to="/signup">
            Create your shop account
            <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Button>
      </section>

      <footer className="border-t border-border/60">
        <div className="max-w-6xl xl:max-w-7xl mx-auto px-6 lg:px-8 py-6 text-xs text-muted-foreground flex items-center justify-between">
          <span>© {new Date().getFullYear()} DhanMitra</span>
          <span>Made for India's gold & pawn shops</span>
        </div>
      </footer>
    </div>
  );
}

function Stat({ label, value, trend, warn }: { label: string; value: string; trend: string; warn?: boolean }) {
  return (
    <div className="rounded-lg border border-border/60 bg-card p-4 transition-all hover:border-primary/40 hover:-translate-y-0.5">
      <div className="text-[11px] text-muted-foreground uppercase tracking-wide">{label}</div>
      <div className="mt-1.5 text-xl font-heading">{value}</div>
      <div className={`mt-1 text-[11px] ${warn ? "text-destructive" : "text-success"}`}>{trend}</div>
    </div>
  );
}

function MiniStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "success" | "primary" | "muted" | "warn";
}) {
  const toneClass =
    tone === "success"
      ? "text-success"
      : tone === "warn"
      ? "text-destructive"
      : tone === "primary"
      ? "text-primary"
      : "text-foreground";
  return (
    <div className="rounded-lg border border-border/60 bg-secondary/30 p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`mt-1 font-heading text-lg ${toneClass}`}>{value}</div>
    </div>
  );
}
