import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button.jsx";
import { Package, Users, ShoppingCart, BarChart3, Shield, Zap, ArrowRight, CheckCircle2 } from "lucide-react";
import heroImg from "@/assets/hero.jpg";
import electronicsImg from "@/assets/electronics.jpg";
import officeImg from "@/assets/office.jpg";
import homeImg from "@/assets/home.jpg";

const features = [
  { icon: Package, title: "Product Management", text: "Track stock, set reorder levels, and organize by category." },
  { icon: ShoppingCart, title: "Sales & Invoicing", text: "Record sales, auto-calculate totals, generate invoices instantly." },
  { icon: Users, title: "Customer Records", text: "Register customers and view full purchase history." },
  { icon: BarChart3, title: "Smart Reports", text: "Daily and monthly sales, stock, and customer reports." },
  { icon: Shield, title: "Role-Based Access", text: "Admin, Sales Manager and Store Keeper — each with proper permissions." },
  { icon: Zap, title: "Real-Time Stock", text: "Stock updates automatically on every sale and purchase." },
];

const categories = [
  { img: electronicsImg, title: "Electronics", desc: "Laptops, phones, accessories" },
  { img: officeImg, title: "Office Supplies", desc: "Stationery, equipment, tools" },
  { img: homeImg, title: "Home Equipment", desc: "Appliances, fixtures, decor" },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="absolute top-0 z-20 w-full">
        <nav className="container mx-auto flex items-center justify-between px-6 py-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-accent shadow-glow">
              <span className="font-display text-lg font-bold text-accent-foreground">D</span>
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-primary-foreground">DAB Enterprise</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/auth"><Button variant="ghost" className="text-primary-foreground hover:bg-white/10">Sign in</Button></Link>
            <Link to="/auth"><Button variant="gradient">Get started <ArrowRight className="ml-1 h-4 w-4" /></Button></Link>
          </div>
        </nav>
      </header>

      <section className="relative overflow-hidden bg-gradient-hero pt-32 pb-24">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-accent/40 blur-3xl" />
          <div className="absolute right-0 top-40 h-96 w-96 rounded-full bg-gold/30 blur-3xl" />
        </div>
        <div className="container relative mx-auto grid gap-12 px-6 lg:grid-cols-2 lg:items-center">
          <div className="text-primary-foreground">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-medium backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
              Enterprise Management System
            </div>
            <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl lg:text-7xl">
              Run <span className="bg-gradient-gold bg-clip-text text-transparent">DAB Enterprise</span><br />
              like clockwork.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-primary-foreground/80">
              One platform for products, customers, sales, purchases, employees and reports —
              built for electronics, office supplies and home equipment retailers.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/auth"><Button size="lg" variant="gradient">Launch dashboard <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
              <Link to="/auth"><Button size="lg" variant="outline" className="border-white/30 bg-white/5 text-primary-foreground backdrop-blur hover:bg-white/10">Create account</Button></Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-6 text-sm text-primary-foreground/70">
              {["Secure & encrypted", "Multi-user", "Real-time stock"].map((t) => (
                <div key={t} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-accent" /> {t}</div>
              ))}
            </div>
          </div>
          <div className="relative">
            <img src={heroImg} alt="DAB Enterprise dashboard preview" className="rounded-2xl shadow-elegant ring-1 ring-white/10" />
          </div>
        </div>
      </section>

      <section className="container mx-auto px-6 py-24">
        <div className="mb-12 max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent">Built for your catalog</p>
          <h2 className="font-display text-4xl font-bold tracking-tight">Manage every product, in every category.</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {categories.map((c) => (
            <article key={c.title} className="group overflow-hidden rounded-2xl bg-card shadow-soft transition-all hover:shadow-elegant">
              <div className="aspect-[4/3] overflow-hidden">
                <img src={c.img} alt={c.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="p-6">
                <h3 className="font-display text-xl font-semibold">{c.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-secondary/60 py-24">
        <div className="container mx-auto px-6">
          <div className="mb-12 max-w-2xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent">Everything you need</p>
            <h2 className="font-display text-4xl font-bold tracking-tight">Six modules. One source of truth.</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="group rounded-2xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elegant">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-accent text-accent-foreground shadow-glow">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-6 py-24">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-hero p-12 text-center shadow-elegant md:p-20">
          <div className="absolute -top-20 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-accent/30 blur-3xl" />
          <div className="relative">
            <h2 className="font-display text-4xl font-bold tracking-tight text-primary-foreground md:text-5xl">Ready to take control?</h2>
            <p className="mx-auto mt-4 max-w-xl text-primary-foreground/80">Sign in to start managing your business — the first account becomes administrator.</p>
            <div className="mt-8">
              <Link to="/auth"><Button size="lg" className="bg-gradient-gold border-0 text-gold-foreground shadow-glow hover:opacity-90">Open the system <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} DAB Enterprise Ltd. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
