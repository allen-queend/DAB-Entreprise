import { useEffect, useState } from "react";
import { Package, Users, ShoppingCart, TrendingUp, AlertTriangle } from "lucide-react";
import api from "@/lib/api.js";
import { useAuth } from "@/lib/auth.jsx";
import { Card } from "@/components/ui/Card.jsx";
import { fmtMoney } from "@/lib/utils.js";

export default function Overview() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/reports/overview");
        setStats(data);
      } catch { /* ignore */ }
    })();
  }, []);

  const cards = [
    { label: "Today's Revenue", value: fmtMoney(stats?.todayRevenue ?? 0), icon: TrendingUp, accent: true },
    { label: "Total Sales", value: stats?.totalSales ?? 0, icon: ShoppingCart },
    { label: "Products", value: stats?.totalProducts ?? 0, icon: Package },
    { label: "Customers", value: stats?.totalCustomers ?? 0, icon: Users },
  ];

  return (
    <div className="p-8">
      <header className="mb-8">
        <h1 className="font-display text-3xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-muted-foreground">{user?.email} · Here's what's happening in your business today.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className={`p-6 ${c.accent ? "bg-gradient-hero text-primary-foreground" : ""}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className={`text-xs uppercase tracking-wide ${c.accent ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{c.label}</p>
                <p className="mt-2 font-display text-3xl font-bold">{c.value}</p>
              </div>
              <div className={`grid h-10 w-10 place-items-center rounded-lg ${c.accent ? "bg-white/15" : "bg-accent/10 text-accent"}`}>
                <c.icon className="h-5 w-5" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <h2 className="font-display text-lg font-semibold">Low stock alerts</h2>
          </div>
          {!stats?.lowStock || stats.lowStock.length === 0 ? (
            <p className="text-sm text-muted-foreground">All products are well-stocked. 🎉</p>
          ) : (
            <ul className="divide-y divide-border">
              {stats.lowStock.map((p) => (
                <li key={p._id} className="flex items-center justify-between py-3">
                  <span className="text-sm font-medium">{p.name}</span>
                  <span className="rounded-full bg-warning/15 px-2.5 py-0.5 text-xs font-semibold" style={{ color: "var(--warning)" }}>
                    {p.stockQuantity} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-6">
          <h2 className="mb-2 font-display text-lg font-semibold">Total revenue</h2>
          <p className="font-display text-4xl font-bold text-accent">{fmtMoney(stats?.totalRevenue ?? 0)}</p>
          <p className="mt-2 text-sm text-muted-foreground">Across {stats?.totalSales ?? 0} sales transactions.</p>
        </Card>
      </div>
    </div>
  );
}
