import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { Input, Label } from "@/components/ui/Field.jsx";
import { Card } from "@/components/ui/Card.jsx";
import { Tabs } from "@/components/ui/Tabs.jsx";

const ROLE_OPTIONS = [
  { value: "administrator", label: "Administrator — full access" },
  { value: "sales_manager", label: "Sales Manager — sales & customers" },
  { value: "store_keeper",  label: "Store Keeper — products & stock"  },
];

export default function Auth() {
  const nav = useNavigate();
  const { user, loading, signIn, signUp } = useAuth();
  const [tab, setTab] = useState("signin");
  const [busy, setBusy] = useState(false);

  // sign-in fields
  const [siEmail, setSiEmail] = useState("");
  const [siPassword, setSiPassword] = useState("");

  // sign-up fields
  const [suName, setSuName] = useState("");
  const [suEmail, setSuEmail] = useState("");
  const [suPassword, setSuPassword] = useState("");
  const [suRole, setSuRole] = useState("store_keeper");

  useEffect(() => { if (!loading && user) nav("/dashboard"); }, [user, loading, nav]);

  const handleSignIn = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      await signIn(siEmail, siPassword);
      toast.success("Welcome back!");
      nav("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally { setBusy(false); }
  };

  const handleSignUp = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      await signUp(suName, suEmail, suPassword, suRole);
      toast.success("Account created — please sign in.");
      // Pre-fill sign-in form and switch tab. User MUST log in manually.
      setSiEmail(suEmail);
      setSiPassword("");
      setSuName(""); setSuEmail(""); setSuPassword("");
      setTab("signin");
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-6 py-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-primary-foreground/80 hover:text-primary-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
      </div>
      <div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-4 pb-16">
        <Card className="w-full max-w-md p-8 shadow-elegant">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-xl bg-gradient-accent shadow-glow">
              <span className="font-display text-xl font-bold text-accent-foreground">D</span>
            </div>
            <h1 className="font-display text-2xl font-bold">DAB Enterprise</h1>
            <p className="mt-1 text-sm text-muted-foreground">Sign in to manage your business</p>
          </div>
          <Tabs
            value={tab}
            onValueChange={setTab}
            defaultValue="signin"
            tabs={[
              {
                value: "signin", label: "Sign in",
                content: (
                  <form onSubmit={handleSignIn} className="space-y-4">
                    <div><Label>Email</Label><Input type="email" required value={siEmail} onChange={(e) => setSiEmail(e.target.value)} /></div>
                    <div><Label>Password</Label><Input type="password" required value={siPassword} onChange={(e) => setSiPassword(e.target.value)} /></div>
                    <Button type="submit" disabled={busy} variant="gradient" className="w-full">{busy ? "Signing in…" : "Sign in"}</Button>
                  </form>
                ),
              },
              {
                value: "signup", label: "Sign up",
                content: (
                  <form onSubmit={handleSignUp} className="space-y-4">
                    <div><Label>Full name</Label><Input required value={suName} onChange={(e) => setSuName(e.target.value)} /></div>
                    <div><Label>Email</Label><Input type="email" required value={suEmail} onChange={(e) => setSuEmail(e.target.value)} /></div>
                    <div><Label>Password</Label><Input type="password" required minLength={6} value={suPassword} onChange={(e) => setSuPassword(e.target.value)} /></div>
                    <div>
                      <Label>Role</Label>
                      <select
                        required
                        value={suRole}
                        onChange={(e) => setSuRole(e.target.value)}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {ROLE_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                    </div>
                    <Button type="submit" disabled={busy} variant="gradient" className="w-full">{busy ? "Creating…" : "Create account"}</Button>
                    <p className="text-xs text-muted-foreground">After creating your account you will be asked to sign in.</p>
                  </form>
                ),
              },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
