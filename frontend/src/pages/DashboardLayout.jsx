import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, Users, ShoppingCart, Truck, BarChart3, UserCog, LogOut, Tag } from "lucide-react";
import { useAuth } from "@/lib/auth.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { cn } from "@/lib/utils.js";

const nav = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Overview", end: true },
  { to: "/dashboard/products", icon: Package, label: "Products" },
  { to: "/dashboard/categories", icon: Tag, label: "Categories" },
  { to: "/dashboard/customers", icon: Users, label: "Customers" },
  { to: "/dashboard/sales", icon: ShoppingCart, label: "Sales" },
  { to: "/dashboard/purchases", icon: Truck, label: "Purchases" },
  { to: "/dashboard/employees", icon: UserCog, label: "Employees", adminOnly: true },
  { to: "/dashboard/reports", icon: BarChart3, label: "Reports" },
];

export default function DashboardLayout() {
  const { user, roles, signOut } = useAuth();
  const navigate = useNavigate();
  const isAdmin = roles.includes("administrator");

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="hidden w-64 flex-col bg-sidebar text-sidebar-foreground md:flex">
        <Link to="/dashboard" className="flex items-center gap-2 px-6 py-6">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-accent shadow-glow">
            <span className="font-display text-lg font-bold text-accent-foreground">D</span>
          </div>
          <div>
            <div className="font-display text-sm font-bold">DAB Enterprise</div>
            <div className="text-xs text-sidebar-foreground/60">Management System</div>
          </div>
        </Link>
        <nav className="flex-1 px-3 py-4">
          {nav.filter((n) => !n.adminOnly || isAdmin).map((n) => (
            <NavLink
              key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => cn(
                "mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
              )}
            >
              <n.icon className="h-4 w-4" /> {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-sidebar-border p-4">
          <div className="mb-3 text-xs">
            <div className="truncate font-medium text-sidebar-foreground">{user?.email}</div>
            <div className="mt-1 flex flex-wrap gap-1">
              {roles.map((r) => (
                <span key={r} className="rounded bg-sidebar-accent px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-sidebar-accent-foreground">
                  {r.replace("_", " ")}
                </span>
              ))}
            </div>
          </div>
          <Button variant="outline" size="sm" className="w-full border-sidebar-border bg-transparent text-sidebar-foreground hover:bg-sidebar-accent" onClick={() => { signOut(); navigate("/"); }}>
            <LogOut className="mr-2 h-4 w-4" /> Sign out
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
}
