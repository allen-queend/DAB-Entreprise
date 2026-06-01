import { useEffect, useState } from "react";
import { Plus, Search, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api.js";
import { Card } from "@/components/ui/Card.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { Input, Label, Select } from "@/components/ui/Field.jsx";
import { Modal } from "@/components/ui/Modal.jsx";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table.jsx";
import { fmtMoney } from "@/lib/utils.js";

const EMPTY = { name: "", sku: "", sellingPrice: "0", costPrice: "0", stockQuantity: "0", reorderLevel: "5", category: "" };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState("");

  const reload = async () => {
    const [p, c] = await Promise.all([api.get("/products"), api.get("/categories")]);
    setProducts(p.data); 
    setCategories(c.data);
  };
  useEffect(() => { reload().catch((e) => toast.error(e.message)); }, []);

  const startEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name, sku: p.sku ?? "",
      sellingPrice: String(p.sellingPrice), costPrice: String(p.costPrice),
      stockQuantity: String(p.stockQuantity), reorderLevel: String(p.reorderLevel),
      category: p.category?.name ?? p.category ?? "",
    });
    setNewCategoryInput(p.category?.name ?? "");
    setOpen(true);
  };

  const close = () => { 
    setOpen(false); 
    setEditing(null); 
    setForm(EMPTY); 
    setNewCategoryInput("");
  };

  const handleAddOrSelectCategory = async () => {
    if (!newCategoryInput.trim()) return "";
    
    // Check if category already exists
    const existingCategory = categories.find(
      (c) => c.name.toLowerCase() === newCategoryInput.trim().toLowerCase()
    );
    
    if (existingCategory) {
      return existingCategory.name;
    }
    
    // Create new category
    try {
      const response = await api.post("/categories", { 
        name: newCategoryInput.trim(), 
        description: "" 
      });
      toast.success(`New category "${newCategoryInput}" added!`);
      // Refresh categories list
      const updatedCats = await api.get("/categories");
      setCategories(updatedCats.data);
      return response.data.name;
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to add category");
      return "";
    }
  };

  const save = async () => {
    setBusy(true);
    try {
      // Handle category - create if new
      let finalCategory = form.category;
      
      if (newCategoryInput && newCategoryInput !== form.category) {
        finalCategory = await handleAddOrSelectCategory();
      } else if (newCategoryInput) {
        finalCategory = newCategoryInput;
      }
      
      // Find category ID if it exists
      const categoryObj = categories.find(
        (c) => c.name.toLowerCase() === (finalCategory || "").toLowerCase()
      );
      
      const payload = {
        name: form.name, 
        sku: form.sku || undefined,
        sellingPrice: Number(form.sellingPrice), 
        costPrice: Number(form.costPrice),
        stockQuantity: Number(form.stockQuantity), 
        reorderLevel: Number(form.reorderLevel),
        category: categoryObj?._id || undefined,
      };
      
      if (editing) await api.put(`/products/${editing._id}`, payload);
      else await api.post("/products", payload);
      
      toast.success("Saved"); 
      close(); 
      reload();
    } catch (e) { 
      toast.error(e.message); 
    }
    finally { setBusy(false); }
  };

  const del = async (id) => {
    if (!confirm("Delete?")) return;
    try { await api.delete(`/products/${id}`); toast.success("Deleted"); reload(); }
    catch (e) { toast.error(e.message); }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(q.toLowerCase()) || (p.sku ?? "").toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="p-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground">Manage your catalog and stock levels.</p>
        </div>
        <Button variant="gradient" onClick={() => { setEditing(null); setForm(EMPTY); setNewCategoryInput(""); setOpen(true); }}>
          <Plus className="mr-1 h-4 w-4" /> Add product
        </Button>
      </header>

      <Card>
        <div className="border-b border-border p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="pl-9" />
          </div>
        </div>
        <Table>
          <THead><TR><TH>Name</TH><TH>SKU</TH><TH className="text-right">Price</TH><TH className="text-right">Stock</TH><TH /></TR></THead>
          <TBody>
            {filtered.length === 0 ? (
              <TR><TD colSpan={5} className="py-12 text-center text-muted-foreground">No products yet. Add your first one.</TD></TR>
            ) : filtered.map((p) => (
              <TR key={p._id}>
                <TD className="font-medium">{p.name}</TD>
                <TD className="text-muted-foreground">{p.sku ?? "—"}</TD>
                <TD className="text-right">{fmtMoney(p.sellingPrice)}</TD>
                <TD className="text-right">
                  <span className={p.stockQuantity <= p.reorderLevel ? "font-semibold text-destructive" : ""}>{p.stockQuantity}</span>
                </TD>
                <TD className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => startEdit(p)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => del(p._id)}><Trash2 className="h-4 w-4" /></Button>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>

      <Modal open={open} onClose={close} title={`${editing ? "Edit" : "Add"} product`}>
        <div className="grid gap-4">
          <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>SKU</Label><Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></div>
            <div><Label>Category (Type new or existing)</Label>
              <Input 
                value={newCategoryInput} 
                onChange={(e) => setNewCategoryInput(e.target.value)}
                placeholder="e.g., Electronics, Office Supplies, Home Equipment"
                list="category-suggestions"
              />
              <datalist id="category-suggestions">
                {categories.map((c) => (
                  <option key={c._id} value={c.name} />
                ))}
              </datalist>
              <p className="text-xs text-muted-foreground mt-1">Type any category name - new categories will be created automatically</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Selling price</Label><Input type="number" step="0.01" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} /></div>
            <div><Label>Cost price</Label><Input type="number" step="0.01" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Stock</Label><Input type="number" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })} /></div>
            <div><Label>Reorder level</Label><Input type="number" value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })} /></div>
          </div>
          <div className="flex justify-end">
            <Button disabled={!form.name || busy} onClick={save} variant="gradient">{busy ? "Saving…" : "Save"}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}