'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { BaseDish } from '@/types/custom';
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const empty = { name: '', pricePerPlate: '', requiresSoup: false, quantityPerPlate: '', description: '', available: true };

export default function AdminBaseDishesPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<BaseDish[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editItem, setEditItem] = useState<BaseDish | null>(null);
  const [imageItem, setImageItem] = useState<BaseDish | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<typeof empty>(empty);
  const [file, setFile] = useState<File | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => { api.get<BaseDish[]>('/base-dish').then(setItems).finally(() => setLoading(false)); }, []);
  function refresh() { api.get<BaseDish[]>('/base-dish').then(setItems); }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    const fd = new FormData(); Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
    if (file) fd.append('image', file);
    try { await api.post('/base-dish', fd); toast({ title: 'Created' }); setCreateOpen(false); setForm(empty); setFile(null); refresh(); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setSaving(false); }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault(); if (!editItem) return; setSaving(true);
    try { await api.patch(`/base-dish/${editItem.id}`, { name: form.name, pricePerPlate: Number(form.pricePerPlate), requiresSoup: form.requiresSoup, quantityPerPlate: form.quantityPerPlate, description: form.description, available: form.available }); toast({ title: 'Updated' }); setEditItem(null); setForm(empty); refresh(); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setSaving(false); }
  }

  async function handleImageUpload(e: React.FormEvent) {
    e.preventDefault(); if (!imageItem || !imageFile) return; setSaving(true);
    const fd = new FormData(); fd.append('file', imageFile);
    try { await api.patch(`/base-dish/image/${imageItem.id}`, fd); toast({ title: 'Image updated' }); setImageItem(null); setImageFile(null); refresh(); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete?')) return;
    try { await api.delete(`/base-dish/${id}`); toast({ title: 'Deleted' }); refresh(); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
  }

  const FormFields = () => (
    <>
      <div><label className="text-sm font-medium">Name *</label><input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1 w-full p-3 border border-gray-200 rounded-xl" /></div>
      <div><label className="text-sm font-medium">Price per plate (₦) *</label><input required type="number" value={form.pricePerPlate} onChange={e => setForm(f => ({ ...f, pricePerPlate: e.target.value }))} className="mt-1 w-full p-3 border border-gray-200 rounded-xl" /></div>
      <div><label className="text-sm font-medium">Quantity per plate</label><input value={form.quantityPerPlate} onChange={e => setForm(f => ({ ...f, quantityPerPlate: e.target.value }))} placeholder="e.g. 2 scoops" className="mt-1 w-full p-3 border border-gray-200 rounded-xl" /></div>
      <div><label className="text-sm font-medium">Description</label><textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} className="mt-1 w-full p-3 border border-gray-200 rounded-xl resize-none" /></div>
      <div className="flex gap-4">
        <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.requiresSoup} onChange={e => setForm(f => ({ ...f, requiresSoup: e.target.checked }))} className="w-4 h-4 accent-orange-500" /><span className="text-sm">Requires Soup</span></label>
        <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.available} onChange={e => setForm(f => ({ ...f, available: e.target.checked }))} className="w-4 h-4 accent-orange-500" /><span className="text-sm">Available</span></label>
      </div>
    </>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Base Dishes</h1>
        <button onClick={() => { setForm(empty); setFile(null); setCreateOpen(true); }} className="flex items-center gap-2 bg-orange-500 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-orange-600"><Plus className="w-4 h-4" /> Add Dish</button>
      </div>
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full"><thead className="bg-gray-50 text-xs text-gray-500 uppercase"><tr>
          <th className="px-4 py-3 text-left">Image</th><th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3 text-left">Price</th><th className="px-4 py-3 text-left">Soup?</th><th className="px-4 py-3 text-left">Available</th><th className="px-4 py-3 text-left">Actions</th>
        </tr></thead><tbody className="divide-y divide-gray-100">
          {loading ? <tr><td colSpan={6} className="py-12 text-center text-gray-400">Loading...</td></tr> : items.map(item => (
            <tr key={item.id} className="hover:bg-gray-50">
              <td className="px-4 py-3">{item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="w-14 h-14 object-cover rounded-lg" /> : <div className="w-14 h-14 bg-gray-100 rounded-lg" />}</td>
              <td className="px-4 py-3 font-medium text-gray-900">{item.name}</td>
              <td className="px-4 py-3 text-orange-500 font-bold">₦{Number(item.pricePerPlate).toLocaleString()}</td>
              <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${item.requiresSoup ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>{item.requiresSoup ? 'Yes' : 'No'}</span></td>
              <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${item.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{item.available ? 'Yes' : 'No'}</span></td>
              <td className="px-4 py-3"><div className="flex gap-1">
                <button onClick={() => { setEditItem(item); setForm({ name: item.name, pricePerPlate: String(item.pricePerPlate), requiresSoup: item.requiresSoup, quantityPerPlate: item.quantityPerPlate ?? '', description: item.description ?? '', available: item.available }); }} className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50"><Edit className="w-4 h-4 text-gray-600" /></button>
                <button onClick={() => setImageItem(item)} className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 text-xs text-gray-600">Img</button>
                <button onClick={() => handleDelete(item.id)} className="p-1.5 border border-red-100 text-red-500 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
              </div></td>
            </tr>
          ))}
        </tbody></table>
      </div>
      <Dialog open={createOpen} onOpenChange={setCreateOpen}><DialogContent><DialogHeader><DialogTitle>Add Base Dish</DialogTitle></DialogHeader>
        <form onSubmit={handleCreate} className="space-y-4"><FormFields />
          <div><label className="text-sm font-medium">Image</label><input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] ?? null)} className="mt-1 w-full p-2 border border-gray-200 rounded-xl text-sm" /></div>
          <button type="submit" disabled={saving} className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60 flex items-center justify-center gap-2">{saving && <Loader2 className="w-4 h-4 animate-spin" />} Create</button>
        </form></DialogContent></Dialog>
      <Dialog open={!!editItem} onOpenChange={v => !v && setEditItem(null)}><DialogContent><DialogHeader><DialogTitle>Edit Base Dish</DialogTitle></DialogHeader>
        <form onSubmit={handleEdit} className="space-y-4"><FormFields />
          <button type="submit" disabled={saving} className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60 flex items-center justify-center gap-2">{saving && <Loader2 className="w-4 h-4 animate-spin" />} Update</button>
        </form></DialogContent></Dialog>
      <Dialog open={!!imageItem} onOpenChange={v => { if (!v) { setImageItem(null); setImageFile(null); } }}><DialogContent><DialogHeader><DialogTitle>Update Image</DialogTitle></DialogHeader>
        <form onSubmit={handleImageUpload} className="space-y-4">
          <input type="file" accept="image/*" required onChange={e => setImageFile(e.target.files?.[0] ?? null)} className="w-full p-2 border border-gray-200 rounded-xl text-sm" />
          <button type="submit" disabled={saving || !imageFile} className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60 flex items-center justify-center gap-2">{saving && <Loader2 className="w-4 h-4 animate-spin" />} Upload</button>
        </form></DialogContent></Dialog>
    </div>
  );
}
