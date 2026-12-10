'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { Order } from '@/types/api';
import { OrderStatus } from '@/enums/order';
import { ArrowLeft, Loader as Loader2, CircleCheck as CheckCircle, Circle as XCircle, Package, Truck, CheckCheck } from 'lucide-react';

const statusBg: Record<string, string> = {
  PENDING_PAYMENT: 'bg-yellow-100 text-yellow-800', PAID: 'bg-green-100 text-green-800',
  PREPARING: 'bg-blue-100 text-blue-800', READY: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-green-200 text-green-900', COMPLETED: 'bg-gray-100 text-gray-700',
  CANCELLED: 'bg-red-100 text-red-800',
};

interface StatusButton {
  label: string;
  status: OrderStatus;
  icon: any;
  className: string;
}

function getStatusButtons(status: OrderStatus): StatusButton[] {
  switch (status) {
    case OrderStatus.PENDING_PAYMENT:
      return [{ label: 'Mark as Paid', status: OrderStatus.PAID, icon: CheckCircle, className: 'bg-green-500 hover:bg-green-600' }];
    case OrderStatus.PAID:
      return [
        { label: 'Start Preparing', status: OrderStatus.PREPARING, icon: Package, className: 'bg-blue-500 hover:bg-blue-600' },
        { label: 'Cancel Order', status: OrderStatus.CANCELLED, icon: XCircle, className: 'bg-red-500 hover:bg-red-600' },
      ];
    case OrderStatus.PREPARING:
      return [
        { label: 'Mark as Ready', status: OrderStatus.READY, icon: CheckCircle, className: 'bg-purple-500 hover:bg-purple-600' },
        { label: 'Cancel Order', status: OrderStatus.CANCELLED, icon: XCircle, className: 'bg-red-500 hover:bg-red-600' },
      ];
    case OrderStatus.READY:
      return [
        { label: 'Mark as Delivered', status: OrderStatus.DELIVERED, icon: Truck, className: 'bg-green-500 hover:bg-green-600' },
        { label: 'Cancel Order', status: OrderStatus.CANCELLED, icon: XCircle, className: 'bg-red-500 hover:bg-red-600' },
      ];
    case OrderStatus.DELIVERED:
      return [{ label: 'Mark as Completed', status: OrderStatus.COMPLETED, icon: CheckCheck, className: 'bg-gray-600 hover:bg-gray-700' }];
    default:
      return [];
  }
}

export default function AdminOrderViewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    api.get<Order>(`/order/${id}`)
      .then(o => { setOrder(o); })
      .catch(() => toast({ title: 'Failed to load order', variant: 'destructive' }))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleUpdateStatus(newStatus: OrderStatus) {
    if (!order || updating) return;
    setUpdating(true);
    try {
      const updated = await api.patch<Order>(`/order/${order.id}`, { status: newStatus });
      setOrder(updated);
      toast({ title: 'Status updated successfully' });
    } catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setUpdating(false); }
  }

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-orange-500" /></div>;
  if (!order) return <div className="text-center py-20 text-gray-500">Order not found</div>;

  const statusButtons = getStatusButtons(order.status);

  return (
    <div>
      <button onClick={() => router.push('/admin/orders')} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </button>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Order #{order.id.slice(-8)}</h1>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusBg[order.status] ?? 'bg-gray-100'}`}>{order.status.replace('_', ' ')}</span>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {statusButtons.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="font-semibold text-gray-900 mb-4">Update Status</h2>
              <div className="flex flex-wrap gap-3">
                {statusButtons.map(btn => {
                  const Icon = btn.icon;
                  return (
                    <button
                      key={btn.status}
                      onClick={() => handleUpdateStatus(btn.status)}
                      disabled={updating}
                      className={`px-5 py-3 text-white rounded-xl font-medium disabled:opacity-50 transition-colors flex items-center gap-2 ${btn.className}`}
                    >
                      {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Icon className="w-4 h-4" />}
                      {btn.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Order Items ({order.orderItems?.length ?? 0})</h2>
            <div className="space-y-3">
              {order.orderItems?.map(item => (
                <div key={item.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                  {item.product?.imageUrl && <img src={item.product.imageUrl} alt={item.product.name} className="w-14 h-14 object-cover rounded-lg" />}
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.product?.name}</p>
                    <p className="text-sm text-gray-500">₦{item.price.toLocaleString()} ×{item.quantity}</p>
                  </div>
                  <p className="font-bold text-orange-500">₦{(item.price * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Customer</h2>
            <div className="space-y-2 text-sm">
              <p><span className="text-gray-500">Name:</span> <span className="font-medium ml-1">{order.customerName}</span></p>
              <p><span className="text-gray-500">Phone:</span> <span className="font-medium ml-1">{order.customerPhone}</span></p>
              <p><span className="text-gray-500">Email:</span> <span className="font-medium ml-1">{order.customerEmail}</span></p>
              {order.deliveryAddress && <p><span className="text-gray-500">Address:</span> <span className="font-medium ml-1">{order.deliveryAddress}</span></p>}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Details</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Type</span><span>{order.orderType.replace('_', ' ')}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Payment</span><span>{order.paymentMethod}</span></div>
              {order.paymentMethod === 'TRANSFER' && order.customerBank && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-2">
                  <p className="text-xs font-semibold text-blue-900 mb-2">Transfer Details</p>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between"><span className="text-gray-500">Bank</span><span className="font-medium">{order.customerBank}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Account Name</span><span className="font-medium">{order.acctName}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Account Number</span><span className="font-medium">{order.acctNumber}</span></div>
                  </div>
                </div>
              )}
              <div className="flex justify-between"><span className="text-gray-500">Date</span><span>{new Date(order.createdAt).toLocaleDateString()}</span></div>
              {order.table && <div className="flex justify-between"><span className="text-gray-500">Table</span><span>{order.table.tableName}</span></div>}
              <div className="border-t pt-3 flex justify-between font-bold text-orange-500 text-base">
                <span>Total</span><span>₦{order.totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
