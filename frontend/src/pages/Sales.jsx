import { useEffect, useState } from "react";
import { Plus, Trash2, Receipt } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api.js";
import { Card } from "@/components/ui/Card.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { Input, Label, Select } from "@/components/ui/Field.jsx";
import { Modal } from "@/components/ui/Modal.jsx";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table.jsx";
import { fmtMoney } from "@/lib/utils.js";

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [open, setOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [lines, setLines] = useState([{ product: "", quantity: 1, unitPrice: 0 }]);
  const [invoice, setInvoice] = useState(null);
  const [busy, setBusy] = useState(false);

  const reload = async () => {
    const [s, p, c] = await Promise.all([api.get("/sales"), api.get("/products"), api.get("/customers")]);
    setSales(s.data); setProducts(p.data); setCustomers(c.data);
  };
  useEffect(() => { reload().catch((e) => toast.error(e.message)); }, []);

  const total = lines.reduce((s, l) => s + Number(l.quantity) * Number(l.unitPrice), 0);
  const updateLine = (i, patch) => setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));

  const record = async () => {
    const valid = lines.filter((l) => l.product && l.quantity > 0);
    if (valid.length === 0) return toast.error("Add at least one product");
    setBusy(true);
    try {
      const { data } = await api.post("/sales", {
        customer: customerId || undefined,
        paymentMethod,
        items: valid.map((l) => ({ product: l.product, quantity: Number(l.quantity), unitPrice: Number(l.unitPrice) })),
      });
      toast.success(`Sale recorded: ${data.invoiceNumber}`);
      const itemNames = valid.map((l) => {
        const p = products.find((pp) => pp._id === l.product);
        return { name: p?.name ?? "Item", quantity: Number(l.quantity), unitPrice: Number(l.unitPrice) };
      });
      const cust = customers.find((c) => c._id === customerId);
      setInvoice({ invoiceNumber: data.invoiceNumber, total: data.totalAmount, items: itemNames, customer: cust?.fullName });
      setOpen(false); setLines([{ product: "", quantity: 1, unitPrice: 0 }]); setCustomerId("");
      reload();
    } catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="p-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Sales</h1>
          <p className="text-muted-foreground">Record transactions — stock and totals update automatically.</p>
        </div>
        <Button variant="gradient" onClick={() => setOpen(true)}><Plus className="mr-1 h-4 w-4" />New sale</Button>
      </header>

      <Card>
        <Table>
          <THead><TR><TH>Invoice</TH><TH>Customer</TH><TH>Date</TH><TH className="text-right">Total</TH></TR></THead>
          <TBody>
            {sales.length === 0 ? (
              <TR><TD colSpan={4} className="py-12 text-center text-muted-foreground">No sales recorded yet.</TD></TR>
            ) : sales.map((s) => (
              <TR key={s._id}>
                <TD className="font-mono font-medium">{s.invoiceNumber}</TD>
                <TD>{s.customer?.fullName ?? <span className="text-muted-foreground">Walk-in</span>}</TD>
                <TD className="text-muted-foreground">{new Date(s.createdAt).toLocaleString()}</TD>
                <TD className="text-right font-semibold">{fmtMoney(s.totalAmount)}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Record sale" className="max-w-2xl">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Customer (optional)</Label>
              <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">Walk-in</option>
                {customers.map((c) => <option key={c._id} value={c._id}>{c.fullName}</option>)}
              </Select>
            </div>
            <div>
              <Label>Payment method</Label>
              <Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="mobile">Mobile</option>
              </Select>
            </div>
          </div>
          <div>
            <Label>Items</Label>
            <div className="space-y-2">
              {lines.map((l, i) => (
                <div key={i} className="grid grid-cols-12 gap-2">
                  <div className="col-span-6">
                    <Select value={l.product} onChange={(e) => {
                      const p = products.find((pp) => pp._id === e.target.value);
                      updateLine(i, { product: e.target.value, unitPrice: p ? Number(p.sellingPrice) : 0 });
                    }}>
                      <option value="">Select product</option>
                      {products.map((p) => <option key={p._id} value={p._id}>{p.name} (stock: {p.stockQuantity})</option>)}
                    </Select>
                  </div>
                  <Input className="col-span-2" type="number" min={1} value={l.quantity} onChange={(e) => updateLine(i, { quantity: Number(e.target.value) })} />
                  <Input className="col-span-3" type="number" step="0.01" value={l.unitPrice} onChange={(e) => updateLine(i, { unitPrice: Number(e.target.value) })} />
                  <Button variant="ghost" size="icon" className="col-span-1" onClick={() => setLines(lines.filter((_, idx) => idx !== i))}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => setLines([...lines, { product: "", quantity: 1, unitPrice: 0 }])}><Plus className="mr-1 h-4 w-4" />Add line</Button>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-muted p-4">
            <span className="text-sm font-medium">Total</span>
            <span className="font-display text-2xl font-bold text-accent">{fmtMoney(total)}</span>
          </div>
          <div className="flex justify-end"><Button variant="gradient" disabled={busy} onClick={record}>{busy ? "Recording…" : "Record sale"}</Button></div>
        </div>
      </Modal>

      <Modal open={!!invoice} onClose={() => setInvoice(null)} title={
        <span className="flex items-center gap-2"><Receipt className="h-5 w-5 text-accent" /> Invoice {invoice?.invoiceNumber}</span>
      }>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between border-b border-border pb-2"><span className="text-muted-foreground">Customer</span><span>{invoice?.customer ?? "Walk-in"}</span></div>
          <ul className="space-y-1">
            {invoice?.items.map((it, i) => (
              <li key={i} className="flex justify-between"><span>{it.quantity} × {it.name}</span><span>{fmtMoney(it.quantity * it.unitPrice)}</span></li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-border pt-2 font-display text-lg font-bold"><span>Total</span><span className="text-accent">{fmtMoney(invoice?.total ?? 0)}</span></div>
          <div className="flex justify-end"><Button onClick={() => window.print()}>Print</Button></div>
        </div>
      </Modal>
    </div>
  );
}
