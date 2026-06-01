import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, UserCog } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api.js";
import { useAuth } from "@/lib/auth.jsx";
import { Card, Badge } from "@/components/ui/Card.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { Input, Label, Select } from "@/components/ui/Field.jsx";
import { Modal } from "@/components/ui/Modal.jsx";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table.jsx";
import { fmtDate } from "@/lib/utils.js";

const EMPTY = { fullName: "", email: "", password: "", role: "store_keeper" };

export default function Employees() {
  const { roles } = useAuth();
  const isAdmin = roles.includes("administrator");
  const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const reload = async () => setUsers((await api.get("/users")).data);
  useEffect(() => { if (isAdmin) reload().catch((e) => toast.error(e.message)); }, [isAdmin]);

  const save = async () => {
    try {
      if (editing) {
        const payload = { fullName: form.fullName, email: form.email, role: form.role };
        if (form.password) payload.password = form.password;
        await api.put(`/users/${editing._id}`, payload);
      } else {
        await api.post("/users", form);
      }
      toast.success("Saved"); setOpen(false); setEditing(null); setForm(EMPTY); reload();
    } catch (e) { toast.error(e.message); }
  };
  const del = async (id) => { if (!confirm("Delete?")) return; try { await api.delete(`/users/${id}`); reload(); } catch (e) { toast.error(e.message); } };

  if (!isAdmin) {
    return (
      <div className="p-8">
        <Card className="p-12 text-center">
          <UserCog className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
          <h2 className="font-display text-xl font-semibold">Administrators only</h2>
          <p className="mt-1 text-sm text-muted-foreground">You don't have permission to manage employees.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Employees</h1>
          <p className="text-muted-foreground">All registered users and their assigned roles.</p>
        </div>
        <Button variant="gradient" onClick={() => { setEditing(null); setForm(EMPTY); setOpen(true); }}><Plus className="mr-1 h-4 w-4" />Add employee</Button>
      </header>
      <Card>
        <Table>
          <THead><TR><TH>Name</TH><TH>Email</TH><TH>Role</TH><TH>Joined</TH><TH /></TR></THead>
          <TBody>
            {users.map((u) => (
              <TR key={u._id}>
                <TD className="font-medium">{u.fullName}</TD>
                <TD className="text-muted-foreground">{u.email}</TD>
                <TD><Badge variant="accent">{u.role.replace("_", " ")}</Badge></TD>
                <TD className="text-muted-foreground">{fmtDate(u.createdAt)}</TD>
                <TD className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => { setEditing(u); setForm({ fullName: u.fullName, email: u.email, password: "", role: u.role }); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => del(u._id)}><Trash2 className="h-4 w-4" /></Button>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </Card>

      <Modal open={open} onClose={() => { setOpen(false); setEditing(null); }} title={`${editing ? "Edit" : "Add"} employee`}>
        <div className="space-y-3">
          <div><Label>Full name</Label><Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
          <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><Label>{editing ? "New password (optional)" : "Password"}</Label>
            <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div><Label>Role</Label>
            <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="administrator">Administrator</option>
              <option value="sales_manager">Sales Manager</option>
              <option value="store_keeper">Store Keeper</option>
            </Select>
          </div>
          <div className="flex justify-end"><Button variant="gradient" onClick={save}>Save</Button></div>
        </div>
      </Modal>
    </div>
  );
}
