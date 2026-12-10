'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { RestaurantTable } from '@/types/api';
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function AdminTablesPage() {
  const { toast } = useToast();
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<RestaurantTable | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ tableName: '', capacity: '' });

  useEffect(() => { api.get<RestaurantTable[]>('/table').then(setTables).finally(() => setLoading(false)); }, []);
  function refresh() { api.get<RestaurantTable[]>('/table').then(setTables); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { tableName: form.tableName, capacity: Number(form.capacity) };
      if (editItem) { await api.patch(`/table/${editItem.id}`, payload); toast({ title: 'Updated' }); }
      else { await api.post('/table', payload); toast({ title: 'Created' }); }
      setOpen(false); setEditItem(null); setForm({ tableName: '', capacity: '' }); refresh();
    } catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete?')) return;
    try { await api.delete(`/table/${id}`); toast({ title: 'Deleted' }); refresh(); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Tables</h1>
        <button onClick={() => { setForm({ tableName: '', capacity: '' }); setEditItem(null); setOpen(true); }}
          className="flex items-center gap-2 bg-orange-500 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-orange-600">
          <Plus className="w-4 h-4" /> Add Table
        </button>
      </div>
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-28 bg-gray-200 rounded-2xl" />)}</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map(table => (
            <div key={table.id} className="bg-white rounded-2xl p-5 shadow-sm">
              <p className="font-bold text-gray-900 text-lg">{table.tableName}</p>
              <p className="text-gray-500 text-sm mt-1">Capacity: {table.capacity} guests</p>
              <div className="flex gap-2 mt-4">
                <button onClick={() => { setEditItem(table); setForm({ tableName: table.tableName, capacity: table.capacity.toString() }); setOpen(true); }}
                  className="flex-1 flex items-center justify-center gap-1 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50"><Edit className="w-3 h-3" /> Edit</button>
                <button onClick={() => handleDelete(table.id)} className="px-3 py-2 border border-red-100 text-red-500 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
          {tables.length === 0 && <p className="col-span-3 text-center text-gray-400 py-12">No tables yet</p>}
        </div>
      )}
      <Dialog open={open} onOpenChange={v => { if (!v) { setOpen(false); setEditItem(null); } }}>
        <DialogContent><DialogHeader><DialogTitle>{editItem ? 'Edit' : 'Add'} Table</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><label className="text-sm font-medium">Table Name *</label>
              <input required value={form.tableName} onChange={e => setForm(f => ({ ...f, tableName: e.target.value }))} placeholder="e.g., Table 1" className="mt-1 w-full p-3 border border-gray-200 rounded-xl" /></div>
            <div><label className="text-sm font-medium">Capacity *</label>
              <input required type="number" min="1" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} className="mt-1 w-full p-3 border border-gray-200 rounded-xl" /></div>
            <button type="submit" disabled={saving} className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60 flex items-center justify-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} {editItem ? 'Update' : 'Create'}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
