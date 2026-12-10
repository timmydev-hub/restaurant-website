import { prisma } from '@/prisma/config';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { CircleCheck as CheckCircle, Clock, Package, Truck, CircleAlert as AlertCircle } from 'lucide-react';
import OrderCountdown from '@/components/OrderCountdown';

export const dynamic = 'force-dynamic';

const statusMap: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  PENDING_PAYMENT: { label: 'Pending Payment', color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200', icon: Clock },
  PAID: { label: 'Paid', color: 'text-green-700', bg: 'bg-green-50 border-green-200', icon: CheckCircle },
  PREPARING: { label: 'Preparing', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200', icon: Package },
  READY: { label: 'Ready', color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200', icon: CheckCircle },
  DELIVERED: { label: 'Delivered', color: 'text-green-700', bg: 'bg-green-50 border-green-200', icon: Truck },
  COMPLETED: { label: 'Completed', color: 'text-green-700', bg: 'bg-green-50 border-green-200', icon: CheckCircle },
  CANCELLED: { label: 'Cancelled', color: 'text-red-700', bg: 'bg-red-50 border-red-200', icon: AlertCircle },
};

export default async function OrderPage({ params }: { params: { id: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { orderItems: { include: { product: true } }, table: true },
  });
  if (!order) notFound();

  const sc = statusMap[order.status] ?? statusMap.PENDING_PAYMENT;
  const StatusIcon = sc.icon;
  const showMarquee = order.status === 'PAID' || order.status === 'PREPARING' || order.status === 'READY';

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {showMarquee && (
        <div className="mb-6 bg-gradient-to-r from-orange-500 to-red-500 text-white py-2 rounded-xl overflow-hidden">
          <div className="flex animate-marquee whitespace-nowrap">
            <span className="text-sm font-medium mx-4">Confirmed orders are processed within two hours max.</span>
            <span className="text-sm font-medium mx-4">Confirmed orders are processed within two hours max.</span>
            <span className="text-sm font-medium mx-4">Confirmed orders are processed within two hours max.</span>
            <span className="text-sm font-medium mx-4">Confirmed orders are processed within two hours max.</span>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-orange-500 to-red-500 p-8 text-white text-center">
          <CheckCircle className="w-14 h-14 mx-auto mb-3 text-white/90" />
          <h1 className="text-2xl font-bold">Order Confirmed!</h1>
          <p className="text-orange-100 mt-1">We've received your order and will start soon.</p>
        </div>
        <div className="p-6 space-y-6">
          <div className={`flex items-center gap-3 p-4 rounded-xl border ${sc.bg}`}>
            <StatusIcon className={`w-5 h-5 ${sc.color}`} />
            <div>
              <p className={`font-semibold ${sc.color}`}>{sc.label}</p>
              <p className="text-sm text-gray-500">Order #{order.id.slice(-8)}</p>
            </div>
          </div>

          <OrderCountdown
            status={order.status}
            createdAt={order.createdAt.toISOString()}
            updatedAt={order.updatedAt.toISOString()}
          />

          <div>
            <h2 className="font-semibold text-gray-900 mb-3">Items</h2>
            <div className="space-y-3">
              {order.orderItems.map(item => (
                <div key={item.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                  {item.product?.imageUrl && <img src={item.product.imageUrl} alt={item.product.name} className="w-14 h-14 object-cover rounded-lg" />}
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.product?.name}</p>
                    <p className="text-sm text-gray-500">₦{item.price.toLocaleString()} ×{item.quantity}</p>
                  </div>
                  <p className="font-semibold text-orange-500">₦{(item.price * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between font-bold text-lg border-t pt-4">
            <span>Total</span><span className="text-orange-500">₦{order.totalAmount.toLocaleString()}</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <p><span className="text-gray-500">Customer:</span> <span className="font-medium ml-1">{order.customerName}</span></p>
            <p><span className="text-gray-500">Phone:</span> <span className="font-medium ml-1">{order.customerPhone}</span></p>
            <p><span className="text-gray-500">Order type:</span> <span className="font-medium ml-1">{order.orderType.replace('_', ' ')}</span></p>
            <p><span className="text-gray-500">Payment:</span> <span className="font-medium ml-1">{order.paymentMethod}</span></p>
            {order.paymentMethod === 'TRANSFER' && order.customerBank && (
              <div className="sm:col-span-2 bg-blue-50 border border-blue-200 rounded-xl p-3 mt-1">
                <p className="text-sm font-semibold text-blue-900 mb-2">Transfer Details (for verification)</p>
                <div className="grid sm:grid-cols-3 gap-2 text-sm">
                  <p><span className="text-gray-500">Bank:</span> <span className="font-medium ml-1">{order.customerBank}</span></p>
                  <p><span className="text-gray-500">Account Name:</span> <span className="font-medium ml-1">{order.acctName}</span></p>
                  <p><span className="text-gray-500">Account Number:</span> <span className="font-medium ml-1">{order.acctNumber}</span></p>
                </div>
              </div>
            )}
            {order.deliveryAddress && <p className="sm:col-span-2"><span className="text-gray-500">Address:</span> <span className="font-medium ml-1">{order.deliveryAddress}</span></p>}
          </div>

          <div className="flex gap-3 pt-2">
            <Link href="/menu" className="flex-1 text-center bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors">Order More</Link>
            <Link href="/" className="flex-1 text-center border border-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors">Go Home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
