'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { Admin } from '@/types/api';
import { Plus, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function AdminAdminsPage() {
  const { toast } = useToast();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'admin' });

  useEffect(() => { api.get<Admin[]>('/admin').then(setAdmins).finally(() => setLoading(false)); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    try {
      await api.post('/admin', form);
      toast({ title: 'Admin created', description: 'Verification email sent.' });
      setOpen(false); setForm({ name: '', email: '', password: '', role: 'admin' });
      api.get<Admin[]>('/admin').then(setAdmins);
    } catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setSaving(false); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Administrators</h1>
        <button onClick={() => setOpen(true)} className="flex items-center gap-2 bg-orange-500 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-orange-600">
          <Plus className="w-4 h-4" /> Add Admin
        </button>
      </div>
      {loading ? <div className="space-y-3 animate-pulse">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-16 bg-gray-200 rounded-2xl" />)}</div> : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {admins.map((admin, idx) => (
            <div key={admin.id} className={`flex items-center gap-4 p-5 ${idx < admins.length - 1 ? 'border-b border-gray-100' : ''}`}>
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white font-bold">
                {admin.name.charAt(0)}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{admin.name}</p>
                <p className="text-sm text-gray-500">{admin.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${admin.role === 'superadmin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>{admin.role}</span>
                {admin.isVerified ? <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Verified</span> : <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">Unverified</span>}
              </div>
            </div>
          ))}
          {admins.length === 0 && <p className="text-center text-gray-400 py-12">No admins found</p>}
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent><DialogHeader><DialogTitle>Add Administrator</DialogTitle></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            {[{ k: 'name', l: 'Full Name *', t: 'text' }, { k: 'email', l: 'Email *', t: 'email' }, { k: 'password', l: 'Password *', t: 'password' }].map(({ k, l, t }) => (
              <div key={k}><label className="text-sm font-medium">{l}</label>
                <input required type={t} value={(form as any)[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} className="mt-1 w-full p-3 border border-gray-200 rounded-xl" /></div>
            ))}
            <div><label className="text-sm font-medium">Role</label>
              <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className="mt-1 w-full p-3 border border-gray-200 rounded-xl bg-white">
                <option value="admin">Admin</option><option value="superadmin">Super Admin</option>
              </select></div>
            <button type="submit" disabled={saving} className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60 flex items-center justify-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} Create Admin
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
