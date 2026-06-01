import { useEffect, useState } from "react";
import { Plus, Trash2, Tag } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api.js";
import { Card } from "@/components/ui/Card.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { Input, Label, Textarea } from "@/components/ui/Field.jsx";
import { Modal } from "@/components/ui/Modal.jsx";

export default function Categories() {
  const [cats, setCats] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });

  const reload = async () => setCats((await api.get("/categories")).data);
  useEffect(() => { reload().catch((e) => toast.error(e.message)); }, []);

  const save = async () => {
    try { await api.post("/categories", form); toast.success("Added"); setOpen(false); setForm({ name: "", description: "" }); reload(); }
    catch (e) { toast.error(e.message); }
  };
  const del = async (id) => { if (!confirm("Delete?")) return; try { await api.delete(`/categories/${id}`); reload(); } catch (e) { toast.error(e.message); } };

  return (
    <div className="p-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Categories</h1>
          <p className="text-muted-foreground">Organize products into categories.</p>
        </div>
        <Button variant="gradient" onClick={() => setOpen(true)}><Plus className="mr-1 h-4 w-4" />New category</Button>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cats.length === 0 && <Card className="col-span-full p-12 text-center text-muted-foreground">No categories yet.</Card>}
        {cats.map((c) => (
          <Card key={c._id} className="p-6">
            <div className="mb-3 flex items-start justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent/10 text-accent"><Tag className="h-5 w-5" /></div>
              <Button variant="ghost" size="icon" onClick={() => del(c._id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
            <h3 className="font-display text-lg font-semibold">{c.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{c.description || "—"}</p>
          </Card>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="New category">
        <div className="space-y-3">
          <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex justify-end"><Button variant="gradient" disabled={!form.name} onClick={save}>Save</Button></div>
        </div>
      </Modal>
    </div>
  );
}
