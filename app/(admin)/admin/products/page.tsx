'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { Product, Category } from '@/types/api';
import { Plus, Edit, Trash2, Search, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function AdminProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editItem, setEditItem] = useState<Product | null>(null);
  const [imageItem, setImageItem] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', price: '', categoryId: '' });
  const [file, setFile] = useState<File | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    Promise.all([api.get<Product[]>('/products'), api.get<Category[]>('/category')])
      .then(([p, c]) => { setProducts(p as Product[]); setCategories(c as Category[]); })
      .finally(() => setLoading(false));
  }, []);

  function refresh() { api.get<Product[]>('/products').then(setProducts).catch(() => {}); }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!file) { toast({ title: 'Select an image', variant: 'destructive' }); return; }
    setSaving(true);
    const fd = new FormData();
    fd.append('name', form.name); fd.append('description', form.description);
    fd.append('price', form.price); fd.append('categoryId', form.categoryId); fd.append('file', file);
    try { await api.post('/products', fd); toast({ title: 'Created' }); setCreateOpen(false); setForm({ name: '', description: '', price: '', categoryId: '' }); setFile(null); refresh(); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setSaving(false); }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault(); if (!editItem) return; setSaving(true);
    try { await api.patch(`/products/${editItem.id}`, { name: form.name, description: form.description, price: Number(form.price), categoryId: form.categoryId }); toast({ title: 'Updated' }); setEditItem(null); refresh(); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setSaving(false); }
  }

  async function handleImageUpload(e: React.FormEvent) {
    e.preventDefault(); if (!imageItem || !imageFile) return; setSaving(true);
    const fd = new FormData(); fd.append('file', imageFile);
    try { await api.patch(`/products/${imageItem.id}`, fd); toast({ title: 'Image updated' }); setImageItem(null); setImageFile(null); refresh(); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete?')) return;
    try { await api.delete(`/products/${id}`); toast({ title: 'Deleted' }); refresh(); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
  }

  const filtered = products.filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()));

  const FormFields = ({ isCreate }: { isCreate: boolean }) => (
    <>
      {[{ key: 'name', label: 'Name *', type: 'text' }, { key: 'price', label: 'Price (₦) *', type: 'number' }].map(({ key, label, type }) => (
        <div key={key}><label className="text-sm font-medium">{label}</label>
          <input required type={type} value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} className="mt-1 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300" /></div>
      ))}
      <div><label className="text-sm font-medium">Category *</label>
        <select required value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} className="mt-1 w-full p-3 border border-gray-200 rounded-xl bg-white">
          <option value="">Select category</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select></div>
      <div><label className="text-sm font-medium">Description</label>
        <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} className="mt-1 w-full p-3 border border-gray-200 rounded-xl resize-none" /></div>
      {isCreate && <div><label className="text-sm font-medium">Image *</label>
        <input type="file" accept="image/*" required onChange={e => setFile(e.target.files?.[0] ?? null)} className="mt-1 w-full p-2 border border-gray-200 rounded-xl text-sm" /></div>}
    </>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Products</h1>
        <button onClick={() => { setForm({ name: '', description: '', price: '', categoryId: '' }); setFile(null); setCreateOpen(true); }}
          className="flex items-center gap-2 bg-orange-500 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-orange-600">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>
      <div className="bg-white rounded-2xl p-5 shadow-sm mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300 text-sm" />
        </div>
      </div>
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-pulse">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-60 bg-gray-200 rounded-2xl" />)}</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map(product => (
            <div key={product.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all">
              <div className="h-40 bg-gray-100">
                {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-400">No image</div>}
              </div>
              <div className="p-4">
                <p className="font-semibold text-gray-900 line-clamp-1">{product.name}</p>
                <p className="text-orange-500 font-bold mt-1">₦{product.price.toLocaleString()}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => { setEditItem(product); setForm({ name: product.name, description: product.description ?? '', price: product.price.toString(), categoryId: product.categoryId }); }}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50"><Edit className="w-3 h-3" /> Edit</button>
                  <button onClick={() => setImageItem(product)} className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 text-xs">Img</button>
                  <button onClick={() => handleDelete(product.id)} className="p-1.5 border border-red-100 text-red-500 rounded-lg hover:bg-red-50"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}><DialogContent><DialogHeader><DialogTitle>Add Product</DialogTitle></DialogHeader>
        <form onSubmit={handleCreate} className="space-y-4"><FormFields isCreate={true} />
          <button type="submit" disabled={saving} className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60 flex items-center justify-center gap-2">{saving && <Loader2 className="w-4 h-4 animate-spin" />} Create</button>
        </form></DialogContent></Dialog>
      <Dialog open={!!editItem} onOpenChange={v => !v && setEditItem(null)}><DialogContent><DialogHeader><DialogTitle>Edit Product</DialogTitle></DialogHeader>
        <form onSubmit={handleEdit} className="space-y-4"><FormFields isCreate={false} />
          <button type="submit" disabled={saving} className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60 flex items-center justify-center gap-2">{saving && <Loader2 className="w-4 h-4 animate-spin" />} Update</button>
        </form></DialogContent></Dialog>
      <Dialog open={!!imageItem} onOpenChange={v => { if (!v) { setImageItem(null); setImageFile(null); } }}><DialogContent><DialogHeader><DialogTitle>Update Image — {imageItem?.name}</DialogTitle></DialogHeader>
        <form onSubmit={handleImageUpload} className="space-y-4">
          <input type="file" accept="image/*" required onChange={e => setImageFile(e.target.files?.[0] ?? null)} className="w-full p-2 border border-gray-200 rounded-xl text-sm" />
          <button type="submit" disabled={saving || !imageFile} className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60 flex items-center justify-center gap-2">{saving && <Loader2 className="w-4 h-4 animate-spin" />} Upload</button>
        </form></DialogContent></Dialog>
    </div>
  );
}
