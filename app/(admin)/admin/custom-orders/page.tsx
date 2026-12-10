'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { CustomOrder } from '@/types/custom';
import { Eye, Trash2, Search } from 'lucide-react';

const statusBg: Record<string, string> = {
  PENDING_PAYMENT: 'bg-yellow-100 text-yellow-800', PAID: 'bg-green-100 text-green-800',
  PREPARING: 'bg-blue-100 text-blue-800', READY: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-green-200 text-green-900', COMPLETED: 'bg-gray-100 text-gray-700',
  CANCELLED: 'bg-red-100 text-red-800',
};

export default function AdminCustomOrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<CustomOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { api.get<CustomOrder[]>('/custom-orders').then(setOrders).finally(() => setLoading(false)); }, []);

  async function handleDelete(id: number) {
    if (!confirm('Delete?')) return;
    try { await api.delete(`/custom-orders/${id}`); toast({ title: 'Deleted' }); setOrders(p => p.filter(o => o.id !== id)); }
    catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
  }

  const filtered = orders.filter(o => !search || o.customerName.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Custom Orders</h1>
      <div className="bg-white rounded-2xl p-5 shadow-sm mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by customer..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none text-sm" />
        </div>
      </div>
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full"><thead className="bg-gray-50 text-xs text-gray-500 uppercase"><tr>
            <th className="px-5 py-3 text-left">ID</th><th className="px-5 py-3 text-left">Customer</th>
            <th className="px-5 py-3 text-left">Total</th><th className="px-5 py-3 text-left">Status</th>
            <th className="px-5 py-3 text-left">Date</th><th className="px-5 py-3 text-left">Actions</th>
          </tr></thead><tbody className="divide-y divide-gray-100">
            {loading ? <tr><td colSpan={6} className="py-12 text-center text-gray-400">Loading...</td></tr> : filtered.map(order => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-5 py-4 font-mono text-sm text-gray-500">#{order.id}</td>
                <td className="px-5 py-4"><p className="font-medium text-gray-900">{order.customerName}</p><p className="text-sm text-gray-500">{order.customerPhone}</p></td>
                <td className="px-5 py-4 font-bold text-orange-500">₦{Number(order.totalAmount).toLocaleString()}</td>
                <td className="px-5 py-4"><span className={`text-xs px-2 py-1 rounded-full font-medium ${statusBg[order.status] ?? 'bg-gray-100'}`}>{order.status.replace('_', ' ')}</span></td>
                <td className="px-5 py-4 text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                <td className="px-5 py-4"><div className="flex gap-2">
                  <Link href={`/admin/custom-orders/${order.id}`} className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50"><Eye className="w-4 h-4 text-gray-600" /></Link>
                  <button onClick={() => handleDelete(order.id)} className="p-2 border border-red-100 text-red-500 rounded-lg hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                </div></td>
              </tr>
            ))}
          </tbody></table>
        </div>
        {!loading && filtered.length === 0 && <p className="text-center text-gray-400 py-12">No custom orders found</p>}
      </div>
    </div>
  );
}
