import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="border-b border-border/60">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-heading text-base">D</span>
            </div>
            <span className="font-heading text-xl tracking-wide text-primary">DHANMITRA</span>
          </div>
          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition">Features</a>
            <a href="#why" className="hover:text-foreground transition">Why DhanMitra</a>
            <a href="#pricing" className="hover:text-foreground transition">Pricing</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/signup">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-medium mb-6">
          <Sparkles className="h-3.5 w-3.5" />
          Built for India's small gold & pawn shops
        </div>
        <h1 className="font-heading text-5xl md:text-6xl leading-tight tracking-tight max-w-4xl mx-auto">
          The simplest way to run your <span className="text-primary">gold loan & pawn shop</span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
          Manage customers, issue loans against gold and silver, track inventory and watch your real profit grow — all on one screen.
        </p>
        <div className="mt-10 flex items-center justify-center gap-3">
          <Button asChild size="lg" className="px-8">
            <Link to="/signup">
              Start free <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/login">I already have an account</Link>
          </Button>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">No credit card required · Demo data included</p>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="font-heading text-3xl md:text-4xl">Everything your shop needs</h2>
          <p className="mt-3 text-muted-foreground">From the front counter to year-end P&amp;L.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <Card key={f.title} className="p-6 hover:shadow-md transition-shadow">
              <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-heading text-xl mb-1.5">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Why */}
      <section id="why" className="bg-secondary/40 border-y border-border/60">
        <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-heading text-3xl md:text-4xl">Made for the way you actually work</h2>
            <p className="mt-4 text-muted-foreground">
              No accounting jargon. No complex setup. Just a fast, focused tool that respects how a real pawn shop runs.
            </p>
            <ul className="mt-6 space-y-3">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-3 text-sm">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <Button asChild className="mt-8">
              <Link to="/signup">Try it now</Link>
            </Button>
          </div>
          <Card className="p-6 shadow-lg">
            <div className="flex items-center justify-between mb-5">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Today's Snapshot</span>
              <span className="text-xs text-success font-medium">● Live</span>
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
      <section id="pricing" className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h2 className="font-heading text-3xl md:text-4xl">Ready to ditch the notebook?</h2>
        <p className="mt-3 text-muted-foreground">Sign up in seconds. Your shop, your data, on every device.</p>
        <Button asChild size="lg" className="mt-8 px-10">
          <Link to="/signup">Create your shop account</Link>
        </Button>
      </section>

      <footer className="border-t border-border/60">
        <div className="max-w-6xl mx-auto px-6 py-6 text-xs text-muted-foreground flex items-center justify-between">
          <span>© {new Date().getFullYear()} DhanMitra</span>
          <span>Made for India's gold & pawn shops</span>
        </div>
      </footer>
    </div>
  );
}

function Stat({ label, value, trend, warn }: { label: string; value: string; trend: string; warn?: boolean }) {
  return (
    <div className="rounded-lg border border-border/60 bg-card p-4">
      <div className="text-[11px] text-muted-foreground uppercase tracking-wide">{label}</div>
      <div className="mt-1.5 text-xl font-heading">{value}</div>
      <div className={`mt-1 text-[11px] ${warn ? "text-destructive" : "text-success"}`}>{trend}</div>
    </div>
  );
}
