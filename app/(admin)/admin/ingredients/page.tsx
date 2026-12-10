'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { Ingredient } from '@/types/custom';
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const empty = { name: '', description: '', extraPrice: '', available: true };

export default function AdminIngredientsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editItem, setEditItem] = useState<Ingredient | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<typeof empty>(empty);

  useEffect(() => { api.get<Ingredient[]>('/ingredient').then(setItems).finally(() => setLoading(false)); }, []);
  function refresh() { api.get<Ingredient[]>('/ingredient').then(setItems); }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    try { await api.post('/ingredient', { name: form.name, description: form.description, extraPrice: form.extraPrice ? Number(form.extraPrice) : undefined, available: form.available }); toast({ title: 'Created' }); setCreateOpen(false); setForm(empty); refresh(); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setSaving(false); }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault(); if (!editItem) return; setSaving(true);
    try { await api.patch(`/ingredient/${editItem.id}`, { name: form.name, description: form.description, extraPrice: form.extraPrice ? Number(form.extraPrice) : undefined, available: form.available }); toast({ title: 'Updated' }); setEditItem(null); setForm(empty); refresh(); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete?')) return;
    try { await api.delete(`/ingredient/${id}`); toast({ title: 'Deleted' }); refresh(); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
  }

  const FormFields = () => (
    <>
      <div><label className="text-sm font-medium">Name *</label><input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1 w-full p-3 border border-gray-200 rounded-xl" /></div>
      <div><label className="text-sm font-medium">Description</label><textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} className="mt-1 w-full p-3 border border-gray-200 rounded-xl resize-none" /></div>
      <div><label className="text-sm font-medium">Extra Price (₦)</label><input type="number" step="0.01" value={form.extraPrice} onChange={e => setForm(f => ({ ...f, extraPrice: e.target.value }))} className="mt-1 w-full p-3 border border-gray-200 rounded-xl" /></div>
      <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.available} onChange={e => setForm(f => ({ ...f, available: e.target.checked }))} className="w-4 h-4 accent-orange-500" /><span className="text-sm">Available</span></label>
    </>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Ingredients</h1>
        <button onClick={() => { setForm(empty); setCreateOpen(true); }} className="flex items-center gap-2 bg-orange-500 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-orange-600"><Plus className="w-4 h-4" /> Add Ingredient</button>
      </div>
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full"><thead className="bg-gray-50 text-xs text-gray-500 uppercase"><tr>
          <th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3 text-left">Description</th><th className="px-4 py-3 text-left">Extra Price</th><th className="px-4 py-3 text-left">Available</th><th className="px-4 py-3 text-left">Actions</th>
        </tr></thead><tbody className="divide-y divide-gray-100">
          {loading ? <tr><td colSpan={5} className="py-12 text-center text-gray-400">Loading...</td></tr> : items.map(item => (
            <tr key={item.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-medium">{item.name}</td>
              <td className="px-4 py-3 text-sm text-gray-500">{item.description ?? '-'}</td>
              <td className="px-4 py-3 text-orange-500 font-medium">{item.extraPrice ? `₦${Number(item.extraPrice).toLocaleString()}` : '-'}</td>
              <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${item.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{item.available ? 'Yes' : 'No'}</span></td>
              <td className="px-4 py-3"><div className="flex gap-1">
                <button onClick={() => { setEditItem(item); setForm({ name: item.name, description: item.description ?? '', extraPrice: item.extraPrice ? String(item.extraPrice) : '', available: item.available }); }} className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50"><Edit className="w-4 h-4 text-gray-600" /></button>
                <button onClick={() => handleDelete(item.id)} className="p-1.5 border border-red-100 text-red-500 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
              </div></td>
            </tr>
          ))}
        </tbody></table>
      </div>
      <Dialog open={createOpen} onOpenChange={setCreateOpen}><DialogContent><DialogHeader><DialogTitle>Add Ingredient</DialogTitle></DialogHeader>
        <form onSubmit={handleCreate} className="space-y-4"><FormFields />
          <button type="submit" disabled={saving} className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60 flex items-center justify-center gap-2">{saving && <Loader2 className="w-4 h-4 animate-spin" />} Create</button>
        </form></DialogContent></Dialog>
      <Dialog open={!!editItem} onOpenChange={v => !v && setEditItem(null)}><DialogContent><DialogHeader><DialogTitle>Edit Ingredient</DialogTitle></DialogHeader>
        <form onSubmit={handleEdit} className="space-y-4"><FormFields />
          <button type="submit" disabled={saving} className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60 flex items-center justify-center gap-2">{saving && <Loader2 className="w-4 h-4 animate-spin" />} Update</button>
        </form></DialogContent></Dialog>
    </div>
  );
}
