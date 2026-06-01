import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { toast } from "sonner";
import api from "@/lib/api.js";
import { Card } from "@/components/ui/Card.jsx";
import { fmtMoney } from "@/lib/utils.js";

export default function Reports() {
  const [daily, setDaily] = useState([]);
  const [stock, setStock] = useState([]);
  const [totalRev, setTotalRev] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const [d, p] = await Promise.all([api.get("/reports/daily-revenue"), api.get("/products")]);
        setDaily(d.data.map((r) => ({ day: r.day.slice(5), total: r.total })));
        setTotalRev(d.data.reduce((s, r) => s + Number(r.total), 0));
        setStock(p.data);
      } catch (e) { toast.error(e.message); }
    })();
  }, []);

  return (
    <div className="p-8">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground">Daily sales, stock status and key metrics.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="bg-gradient-hero p-6 text-primary-foreground">
          <p className="text-xs uppercase tracking-wide text-primary-foreground/70">30-day revenue</p>
          <p className="mt-2 font-display text-3xl font-bold">{fmtMoney(totalRev)}</p>
        </Card>
        <Card className="p-6">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Sales days</p>
          <p className="mt-2 font-display text-3xl font-bold">{daily.length}</p>
        </Card>
        <Card className="p-6">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Products in stock</p>
          <p className="mt-2 font-display text-3xl font-bold">{stock.filter((s) => s.stockQuantity > 0).length}</p>
        </Card>
      </div>

      <Card className="mt-6 p-6">
        <h2 className="mb-4 font-display text-lg font-semibold">Sales — last 30 days</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={12} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
              <Bar dataKey="total" fill="var(--accent)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="mt-6 p-6">
        <h2 className="mb-4 font-display text-lg font-semibold">Stock report</h2>
        <div className="space-y-2">
          {stock.map((p) => {
            const low = p.stockQuantity <= p.reorderLevel;
            return (
              <div key={p._id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <span className="font-medium">{p.name}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${low ? "bg-destructive/15 text-destructive" : "bg-accent/15 text-accent"}`}>{p.stockQuantity} in stock</span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
