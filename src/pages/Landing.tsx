import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  ArrowUpRight,
  Coins,
  ShieldCheck,
  TrendingUp,
  Users,
  Package,
  Activity,
  Sparkles,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: EASE },
};

const features = [
  { icon: Users, title: "Customer ledger", desc: "Every customer, every loan, every purchase — searchable in one place." },
  { icon: Coins, title: "Gold & silver loans", desc: "Issue loans with live LTV, interest preview and tenure breakdown." },
  { icon: Package, title: "Pledged inventory", desc: "Track items, weights and purity. Filter by date, customer or karat." },
  { icon: TrendingUp, title: "Daily rate engine", desc: "Editable 24K, 22K, 18K, silver — plus any custom karat you need." },
  { icon: Activity, title: "Real P&L", desc: "Daily, monthly, yearly profit with overdue alerts and unrealized gains." },
  { icon: ShieldCheck, title: "LTV safety flags", desc: "Auto safe / moderate / risky badges to protect your capital." },
];

export default function Landing() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.3]);

  return (
    <div className="min-h-screen bg-background text-foreground antialiased selection:bg-primary/15 selection:text-primary">
      {/* Nav */}
      <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-md bg-background/70 border-b border-border/40">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center transition-transform group-hover:scale-105">
              <span className="text-primary-foreground font-heading text-sm">D</span>
            </div>
            <span className="font-heading text-lg tracking-wide text-primary">DhanMitra</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how" className="hover:text-foreground transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          </nav>
          <div className="flex items-center gap-1.5">
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Log in</Link>
            </Button>
            <Button asChild size="sm" className="rounded-full px-4">
              <Link to="/signup">
                Get started <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section ref={heroRef} className="relative pt-40 pb-32 overflow-hidden">
        {/* Ambient background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-primary/[0.04] blur-3xl" />
          <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-accent/40 blur-3xl" />
        </div>

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="max-w-5xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border/60 bg-background/60 backdrop-blur text-xs text-muted-foreground mb-8"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
            </span>
            Built for India's gold & pawn shops
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            className="font-heading text-[2.75rem] md:text-7xl leading-[1.05] tracking-tight"
          >
            Run your shop with
            <br />
            <span className="italic text-primary">elegant precision.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="mt-7 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
          >
            Customers, loans, inventory and real profit — on one beautifully simple screen.
            No more notebooks. No more guesswork.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-10 flex items-center justify-center gap-3"
          >
            <Button asChild size="lg" className="rounded-full px-7 h-12 text-base shadow-[0_8px_30px_-8px_hsl(var(--primary)/0.5)] hover:shadow-[0_12px_40px_-8px_hsl(var(--primary)/0.6)] transition-shadow">
              <Link to="/signup">
                Start free <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="rounded-full px-6 h-12 text-base">
              <Link to="/login">Live demo →</Link>
            </Button>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mt-5 text-xs text-muted-foreground"
          >
            No credit card · 2-minute setup · Demo data included
          </motion.p>
        </motion.div>

        {/* Floating preview card */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-20 max-w-5xl mx-auto px-6"
        >
          <div className="relative rounded-2xl border border-border/60 bg-card shadow-[0_30px_80px_-20px_hsl(var(--primary)/0.25)] overflow-hidden">
            <div className="h-9 border-b border-border/60 bg-secondary/40 flex items-center gap-1.5 px-4">
              <span className="h-2.5 w-2.5 rounded-full bg-destructive/40" />
              <span className="h-2.5 w-2.5 rounded-full bg-warning/50" />
              <span className="h-2.5 w-2.5 rounded-full bg-success/50" />
              <span className="ml-3 text-[11px] text-muted-foreground font-medium">dhanmitra.app — dashboard</span>
            </div>
            <div className="p-6 md:p-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Net Profit", value: "₹1,24,500", trend: "+12%" },
                { label: "Active Loans", value: "48", trend: "3 new" },
                { label: "Inventory", value: "₹38.6L", trend: "+₹42K" },
                { label: "Overdue", value: "2", trend: "Action needed", warn: true },
              ].map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 + i * 0.08, duration: 0.5 }}
                  className="rounded-xl border border-border/50 bg-background p-4"
                >
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</div>
                  <div className="mt-1.5 font-heading text-2xl">{s.value}</div>
                  <div className={`mt-1 text-[11px] ${s.warn ? "text-destructive" : "text-success"}`}>{s.trend}</div>
                </motion.div>
              ))}
            </div>
            <div className="px-6 md:px-8 pb-6 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {[
                ["22K Gold", "₹6,820/g"],
                ["24K Gold", "₹7,440/g"],
                ["Silver", "₹92/g"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between rounded-lg bg-secondary/40 px-4 py-2.5">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="font-medium">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-border/40 py-8 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Trusted by independent shops across Hyderabad, Pune, Coimbatore, Indore, Surat, Madurai</span>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-32">
        <motion.div {...fadeUp} className="max-w-2xl mb-16">
          <div className="text-xs uppercase tracking-[0.2em] text-primary mb-4">Features</div>
          <h2 className="font-heading text-4xl md:text-5xl tracking-tight leading-[1.1]">
            Everything your shop needs.
            <br />
            <span className="text-muted-foreground">Nothing it doesn't.</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border/40 rounded-2xl overflow-hidden border border-border/40">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="group bg-card p-8 hover:bg-secondary/30 transition-colors duration-500"
            >
              <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-500">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-heading text-xl mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-secondary/30 border-y border-border/40">
        <div className="max-w-6xl mx-auto px-6 py-32">
          <motion.div {...fadeUp} className="max-w-2xl mb-16">
            <div className="text-xs uppercase tracking-[0.2em] text-primary mb-4">How it works</div>
            <h2 className="font-heading text-4xl md:text-5xl tracking-tight leading-[1.1]">
              From counter to closing
              <br />
              <span className="italic text-primary">in three quiet steps.</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-px bg-border/40 rounded-2xl overflow-hidden border border-border/40">
            {[
              { n: "01", t: "Add the customer", d: "Quick KYC, photo, contact. Reuse anytime they return." },
              { n: "02", t: "Issue loan or buy", d: "Live rates, LTV preview, instant receipt printout." },
              { n: "03", t: "Watch profit grow", d: "Real-time P&L, overdue alerts, unrealized gains tracker." },
            ].map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="bg-card p-10"
              >
                <div className="font-heading text-5xl text-primary/30">{s.n}</div>
                <h3 className="font-heading text-2xl mt-6 mb-2">{s.t}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Quote / Why */}
      <section className="max-w-4xl mx-auto px-6 py-32 text-center">
        <motion.div {...fadeUp}>
          <div className="text-xs uppercase tracking-[0.2em] text-primary mb-6">Why DhanMitra</div>
          <p className="font-heading text-3xl md:text-5xl leading-[1.2] tracking-tight">
            "We built this with shopkeepers, not for them.
            <span className="text-muted-foreground"> Every screen earned its place at the counter."</span>
          </p>
        </motion.div>
      </section>

      {/* CTA */}
      <section id="pricing" className="px-6 pb-32">
        <motion.div
          {...fadeUp}
          className="relative max-w-5xl mx-auto rounded-3xl bg-primary text-primary-foreground p-12 md:p-20 overflow-hidden"
        >
          <div className="absolute inset-0 opacity-[0.07]" style={{
            backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }} />
          <div className="relative">
            <h2 className="font-heading text-4xl md:text-6xl leading-[1.05] tracking-tight max-w-3xl">
              Ready to put the notebook down?
            </h2>
            <p className="mt-5 text-base md:text-lg text-primary-foreground/70 max-w-xl">
              Sign up in seconds. Your shop, your data, on every device — for free while in beta.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" variant="secondary" className="rounded-full px-7 h-12 text-base bg-background text-primary hover:bg-background/90">
                <Link to="/signup">
                  Create your shop account <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="rounded-full px-6 h-12 text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                <Link to="/login">Try the demo</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </section>

      <footer className="border-t border-border/40">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-heading text-[10px]">D</span>
            </div>
            <span>© {new Date().getFullYear()} DhanMitra. Made in India.</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
