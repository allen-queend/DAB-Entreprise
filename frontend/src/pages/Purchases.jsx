import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api.js";
import { Card } from "@/components/ui/Card.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { Input, Label, Select } from "@/components/ui/Field.jsx";
import { Modal } from "@/components/ui/Modal.jsx";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table.jsx";
import { fmtMoney } from "@/lib/utils.js";

export default function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [supplierName, setSupplierName] = useState("");
  const [lines, setLines] = useState([{ product: "", quantity: 1, unitCost: 0 }]);
  const [busy, setBusy] = useState(false);

  const reload = async () => {
    const [p, prods] = await Promise.all([api.get("/purchases"), api.get("/products")]);
    setPurchases(p.data); setProducts(prods.data);
  };
  useEffect(() => { reload().catch((e) => toast.error(e.message)); }, []);

  const total = lines.reduce((s, l) => s + Number(l.quantity) * Number(l.unitCost), 0);
  const updateLine = (i, patch) => setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));

  const record = async () => {
    const valid = lines.filter((l) => l.product && l.quantity > 0);
    if (valid.length === 0) return toast.error("Add at least one item");
    if (!supplierName) return toast.error("Supplier required");
    setBusy(true);
    try {
      await api.post("/purchases", {
        supplierName,
        items: valid.map((l) => ({ product: l.product, quantity: Number(l.quantity), unitCost: Number(l.unitCost) })),
      });
      toast.success("Purchase recorded and stock updated");
      setOpen(false); setLines([{ product: "", quantity: 1, unitCost: 0 }]); setSupplierName("");
      reload();
    } catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="p-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Purchases</h1>
          <p className="text-muted-foreground">Record purchases — stock is added automatically.</p>
        </div>
        <Button variant="gradient" onClick={() => setOpen(true)}><Plus className="mr-1 h-4 w-4" />New purchase</Button>
      </header>

      <Card>
        <Table>
          <THead><TR><TH>Reference</TH><TH>Supplier</TH><TH>Date</TH><TH className="text-right">Total</TH></TR></THead>
          <TBody>
            {purchases.length === 0 ? (
              <TR><TD colSpan={4} className="py-12 text-center text-muted-foreground">No purchases yet.</TD></TR>
            ) : purchases.map((p) => (
              <TR key={p._id}>
                <TD className="font-mono">{p.referenceNumber}</TD>
                <TD>{p.supplierName || "—"}</TD>
                <TD className="text-muted-foreground">{new Date(p.createdAt).toLocaleString()}</TD>
                <TD className="text-right font-semibold">{fmtMoney(p.totalAmount)}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Record purchase" className="max-w-2xl">
        <div className="space-y-4">
          <div><Label>Supplier</Label><Input value={supplierName} onChange={(e) => setSupplierName(e.target.value)} placeholder="e.g. ACME Distributors" /></div>
          <div>
            <Label>Items</Label>
            <div className="space-y-2">
              {lines.map((l, i) => (
                <div key={i} className="grid grid-cols-12 gap-2">
                  <div className="col-span-6">
                    <Select value={l.product} onChange={(e) => {
                      const p = products.find((pp) => pp._id === e.target.value);
                      updateLine(i, { product: e.target.value, unitCost: p ? Number(p.costPrice) : 0 });
                    }}>
                      <option value="">Select product</option>
                      {products.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                    </Select>
                  </div>
                  <Input className="col-span-2" type="number" min={1} value={l.quantity} onChange={(e) => updateLine(i, { quantity: Number(e.target.value) })} />
                  <Input className="col-span-3" type="number" step="0.01" value={l.unitCost} onChange={(e) => updateLine(i, { unitCost: Number(e.target.value) })} />
                  <Button variant="ghost" size="icon" className="col-span-1" onClick={() => setLines(lines.filter((_, idx) => idx !== i))}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => setLines([...lines, { product: "", quantity: 1, unitCost: 0 }])}><Plus className="mr-1 h-4 w-4" />Add line</Button>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-muted p-4">
            <span className="text-sm font-medium">Total cost</span>
            <span className="font-display text-2xl font-bold">{fmtMoney(total)}</span>
          </div>
          <div className="flex justify-end"><Button variant="gradient" disabled={busy} onClick={record}>{busy ? "Recording…" : "Record"}</Button></div>
        </div>
      </Modal>
    </div>
  );
}
