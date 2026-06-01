import { useEffect, useState } from "react";
import { Plus, Search, Trash2, History } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api.js";
import { Card } from "@/components/ui/Card.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { Input, Label, Textarea } from "@/components/ui/Field.jsx";
import { Modal } from "@/components/ui/Modal.jsx";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table.jsx";
import { fmtMoney, fmtDate } from "@/lib/utils.js";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", address: "" });
  const [historyFor, setHistoryFor] = useState(null);
  const [history, setHistory] = useState([]);

  const reload = async () => setCustomers((await api.get("/customers")).data);
  useEffect(() => { reload().catch((e) => toast.error(e.message)); }, []);

  useEffect(() => {
    if (!historyFor) return;
    (async () => {
      try {
        const { data } = await api.get("/sales");
        setHistory(data.filter((s) => s.customer?._id === historyFor._id));
      } catch (e) { toast.error(e.message); }
    })();
  }, [historyFor]);

  const save = async () => {
    try { await api.post("/customers", form); setOpen(false); setForm({ fullName: "", email: "", phone: "", address: "" }); reload(); toast.success("Added"); }
    catch (e) { toast.error(e.message); }
  };
  const del = async (id) => { if (!confirm("Delete?")) return; try { await api.delete(`/customers/${id}`); reload(); } catch (e) { toast.error(e.message); } };

  const filtered = customers.filter((c) =>
    c.fullName.toLowerCase().includes(q.toLowerCase()) || (c.email ?? "").toLowerCase().includes(q.toLowerCase()) || (c.phone ?? "").includes(q)
  );

  return (
    <div className="p-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Customers</h1>
          <p className="text-muted-foreground">Register customers and view their purchase history.</p>
        </div>
        <Button variant="gradient" onClick={() => setOpen(true)}><Plus className="mr-1 h-4 w-4" />Add customer</Button>
      </header>

      <Card>
        <div className="border-b border-border p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="pl-9" />
          </div>
        </div>
        <Table>
          <THead><TR><TH>Name</TH><TH>Email</TH><TH>Phone</TH><TH /></TR></THead>
          <TBody>
            {filtered.length === 0 ? (
              <TR><TD colSpan={4} className="py-12 text-center text-muted-foreground">No customers yet.</TD></TR>
            ) : filtered.map((c) => (
              <TR key={c._id}>
                <TD className="font-medium">{c.fullName}</TD>
                <TD className="text-muted-foreground">{c.email || "—"}</TD>
                <TD className="text-muted-foreground">{c.phone || "—"}</TD>
                <TD className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => setHistoryFor(c)}><History className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => del(c._id)}><Trash2 className="h-4 w-4" /></Button>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="New customer">
        <div className="space-y-3">
          <div><Label>Full name</Label><Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <div><Label>Address</Label><Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="flex justify-end"><Button variant="gradient" disabled={!form.fullName} onClick={save}>Save</Button></div>
        </div>
      </Modal>

      <Modal open={!!historyFor} onClose={() => setHistoryFor(null)} title={`Purchase history — ${historyFor?.fullName ?? ""}`}>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">No purchases yet.</p>
        ) : (
          <Table>
            <THead><TR><TH>Invoice</TH><TH>Date</TH><TH className="text-right">Total</TH></TR></THead>
            <TBody>
              {history.map((s) => (
                <TR key={s._id}>
                  <TD className="font-mono">{s.invoiceNumber}</TD>
                  <TD>{fmtDate(s.createdAt)}</TD>
                  <TD className="text-right">{fmtMoney(s.totalAmount)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Modal>
    </div>
  );
}
