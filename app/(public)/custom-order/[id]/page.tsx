import { prisma } from '@/prisma/config';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { CircleCheck as CheckCircle2 } from 'lucide-react';
import OrderCountdown from '@/components/OrderCountdown';

export const dynamic = 'force-dynamic';

const statusColors: Record<string, string> = {
  PENDING_PAYMENT: 'bg-yellow-100 text-yellow-800',
  PAID: 'bg-blue-100 text-blue-800',
  PREPARING: 'bg-purple-100 text-purple-800',
  READY: 'bg-green-100 text-green-800',
  DELIVERED: 'bg-green-200 text-green-900',
  COMPLETED: 'bg-gray-100 text-gray-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

export default async function CustomOrderDetailsPage({ params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  if (isNaN(id)) notFound();

  const order = await prisma.customOrder.findUnique({
    where: { id },
    include: {
      baseItem: { include: { baseDish: true, soup: true } },
      assortedItems: { include: { assortedItems: true } },
      ingredientRows: { include: { Ingredient: true } },
    },
  });
  if (!order) notFound();

  const statusClass = statusColors[order.status] ?? 'bg-gray-100 text-gray-800';
  const showMarquee = order.status === 'PAID' || order.status === 'PREPARING' || order.status === 'READY';

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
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
          <CheckCircle2 className="w-14 h-14 mx-auto mb-3 text-white/90" />
          <h1 className="text-2xl font-bold">Custom Order Confirmed!</h1>
          <p className="text-orange-100 mt-1">We'll start preparing your custom meal soon.</p>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div><p className="text-gray-500 text-sm">Order ID</p><p className="font-mono font-semibold">#{order.id}</p></div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusClass}`}>{order.status.replace('_', ' ')}</span>
          </div>

          <OrderCountdown
            status={order.status}
            createdAt={order.createdAt.toISOString()}
            updatedAt={order.updatedAt.toISOString()}
          />

          {order.baseItem && (
            <div className="bg-orange-50 rounded-xl p-4">
              <h3 className="font-semibold mb-1">Base Dish</h3>
              <p>{order.baseItem.baseDish.name} — {order.baseItem.plates} plate(s)</p>
              {order.baseItem.soup && <p className="text-sm text-gray-500 mt-1">Soup: {order.baseItem.soup.name}</p>}
            </div>
          )}

          {(order.assortedItems?.length ?? 0) > 0 && (
            <div>
              <h3 className="font-semibold mb-2">Assorted Items</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                {order.assortedItems?.map(a => <li key={a.id}>• {a.assortedItems.name} ×{a.pieces}</li>)}
              </ul>
            </div>
          )}

          {(order.ingredientRows?.length ?? 0) > 0 && (
            <div>
              <h3 className="font-semibold mb-2">Custom Ingredients</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                {order.ingredientRows?.map(i => <li key={i.id}>• {i.Ingredient.name}: {i.level.replace('_', ' ')}</li>)}
              </ul>
            </div>
          )}

          <div className="flex justify-between font-bold text-lg border-t pt-4">
            <span>Total</span><span className="text-orange-500">₦{Number(order.totalAmount).toLocaleString()}</span>
          </div>

          <div className="text-sm space-y-1 text-gray-600">
            <p><strong>Name:</strong> {order.customerName}</p>
            <p><strong>Phone:</strong> {order.customerPhone}</p>
            <p><strong>Email:</strong> {order.customerEmail}</p>
            {order.deliveryAddress && <p><strong>Address:</strong> {order.deliveryAddress}</p>}
            {order.customerNote && <p><strong>Note:</strong> {order.customerNote}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <Link href="/custom" className="flex-1 text-center bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors">Build Another</Link>
            <Link href="/menu" className="flex-1 text-center border border-gray-200 py-3 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-colors">Browse Menu</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
