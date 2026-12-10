'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { Category } from '@/types/api';
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function AdminCategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<Category | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });

  useEffect(() => { api.get<Category[]>('/category').then(setCategories).finally(() => setLoading(false)); }, []);
  function refresh() { api.get<Category[]>('/category').then(setCategories); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    try {
      if (editItem) { await api.patch(`/category/${editItem.id}`, form); toast({ title: 'Updated' }); }
      else { await api.post('/category', form); toast({ title: 'Created' }); }
      setOpen(false); setEditItem(null); setForm({ name: '', description: '' }); refresh();
    } catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete?')) return;
    try { await api.delete(`/category/${id}`); toast({ title: 'Deleted' }); refresh(); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
        <button onClick={() => { setForm({ name: '', description: '' }); setEditItem(null); setOpen(true); }}
          className="flex items-center gap-2 bg-orange-500 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-orange-600">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>
      {loading ? <div className="space-y-3 animate-pulse">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 bg-gray-200 rounded-2xl" />)}</div> : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {categories.map((cat, idx) => (
            <div key={cat.id} className={`flex items-center justify-between p-5 ${idx < categories.length - 1 ? 'border-b border-gray-100' : ''}`}>
              <div>
                <p className="font-semibold text-gray-900">{cat.name}</p>
                {cat.description && <p className="text-sm text-gray-500 mt-0.5">{cat.description}</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setEditItem(cat); setForm({ name: cat.name, description: cat.description ?? '' }); setOpen(true); }}
                  className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50"><Edit className="w-4 h-4 text-gray-600" /></button>
                <button onClick={() => handleDelete(cat.id)} className="p-2 border border-red-100 text-red-500 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
          {categories.length === 0 && <p className="text-center text-gray-400 py-12">No categories yet</p>}
        </div>
      )}
      <Dialog open={open} onOpenChange={v => { if (!v) { setOpen(false); setEditItem(null); } }}>
        <DialogContent><DialogHeader><DialogTitle>{editItem ? 'Edit' : 'Add'} Category</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><label className="text-sm font-medium">Name *</label>
              <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1 w-full p-3 border border-gray-200 rounded-xl" /></div>
            <div><label className="text-sm font-medium">Description</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} className="mt-1 w-full p-3 border border-gray-200 rounded-xl resize-none" /></div>
            <button type="submit" disabled={saving} className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60 flex items-center justify-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} {editItem ? 'Update' : 'Create'}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
