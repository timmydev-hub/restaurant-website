'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api-client';
import { Order } from '@/types/api';
import { ShoppingBag, Package, MessageSquare, DollarSign, Clock } from 'lucide-react';

const statusBg: Record<string, string> = {
  PENDING_PAYMENT: 'bg-yellow-100 text-yellow-800', PAID: 'bg-green-100 text-green-800',
  PREPARING: 'bg-blue-100 text-blue-800', READY: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-green-200 text-green-900', COMPLETED: 'bg-gray-100 text-gray-700',
  CANCELLED: 'bg-red-100 text-red-800',
};

interface Stats { totalOrders: number; pendingOrders: number; revenue: number; totalProducts: number; contacts: number; recentOrders: Order[]; }

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    Promise.all([api.get<Order[]>('/order'), api.get<any[]>('/products'), api.get<any[]>('/contact')])
      .then(([orders, products, contacts]) => setStats({
        totalOrders: orders.length,
        pendingOrders: orders.filter((o: Order) => ['PENDING_PAYMENT', 'PREPARING', 'PAID'].includes(o.status)).length,
        revenue: orders.reduce((s: number, o: Order) => s + (o.totalAmount ?? 0), 0),
        totalProducts: products.length,
        contacts: contacts.filter((c: any) => c.status === 'UNRESOLVED').length,
        recentOrders: orders.slice(0, 8),
      })).catch(() => {});
  }, []);

  const cards = stats ? [
    { title: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'bg-blue-50 text-blue-600', link: '/admin/orders' },
    { title: 'Pending', value: stats.pendingOrders, icon: Clock, color: 'bg-yellow-50 text-yellow-600', link: '/admin/orders' },
    { title: 'Revenue', value: `₦${stats.revenue.toLocaleString()}`, icon: DollarSign, color: 'bg-green-50 text-green-600', link: '/admin/orders' },
    { title: 'Products', value: stats.totalProducts, icon: Package, color: 'bg-purple-50 text-purple-600', link: '/admin/products' },
    { title: 'Unread Contacts', value: stats.contacts, icon: MessageSquare, color: 'bg-orange-50 text-orange-600', link: '/admin/contacts' },
  ] : [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {!stats ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5 mb-8 animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-28 bg-gray-200 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 mb-8">
          {cards.map(({ title, value, icon: Icon, color, link }) => (
            <Link key={title} href={link} className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
              <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center mb-3`}><Icon className="w-6 h-6" /></div>
              <p className="text-gray-500 text-sm">{title}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
            </Link>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold">Recent Orders</h2>
          <Link href="/admin/orders" className="text-sm text-orange-500 hover:underline">View all</Link>
        </div>
        {!stats ? (
          <div className="space-y-3 animate-pulse">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl" />)}</div>
        ) : stats.recentOrders.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No orders yet</p>
        ) : (
          <div className="space-y-3">
            {stats.recentOrders.map(order => (
              <Link key={order.id} href={`/admin/orders/${order.id}`}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-orange-50 transition-colors">
                <div>
                  <p className="font-medium text-gray-900">{order.customerName}</p>
                  <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-orange-500">₦{order.totalAmount.toLocaleString()}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusBg[order.status] ?? 'bg-gray-100'}`}>{order.status.replace('_', ' ')}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
