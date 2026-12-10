import { prisma } from '@/prisma/config';
import { OrderStatus } from '@/enums/order';
import { CircleCheck as CheckCircle, Clock, Package, Truck, CircleAlert as AlertCircle, ChefHat, Soup, Salad, Sparkles, Mail, Phone, Calendar, MapPin, Utensils } from 'lucide-react';
import OrderCountdown from '@/components/OrderCountdown';

export const dynamic = 'force-dynamic';

const VISIBLE_STATUSES: OrderStatus[] = [OrderStatus.PAID, OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.DELIVERED];

const statusMap: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  PAID: { label: 'Paid', color: 'text-green-700', bg: 'bg-green-50 border-green-200', icon: CheckCircle },
  PREPARING: { label: 'Preparing', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200', icon: Package },
  READY: { label: 'Ready', color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200', icon: CheckCircle },
  DELIVERED: { label: 'Delivered', color: 'text-green-700', bg: 'bg-green-50 border-green-200', icon: Truck },
};

function borderColorFor(status: string): string {
  const s = status.toLowerCase();
  if (s.includes('pending')) return 'border-l-yellow-400';
  if (s.includes('cancel')) return 'border-l-red-400';
  if (s.includes('paid') || s.includes('deliver') || s.includes('complete')) return 'border-l-green-400';
  if (s.includes('prepar')) return 'border-l-blue-400';
  if (s.includes('ready')) return 'border-l-purple-400';
  return 'border-l-gray-400';
}

export default async function PublicCustomOrdersPage() {
  const orders = await prisma.customOrder.findMany({
    where: { status: { in: VISIBLE_STATUSES } },
    include: {
      baseItem: { include: { baseDish: true, soup: true } },
      assortedItems: { include: { assortedItems: true } },
      ingredientRows: { include: { Ingredient: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-11 h-11 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
          <ChefHat className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Custom Orders</h1>
          <p className="text-sm text-gray-500">{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center text-gray-400 shadow-sm">
          <ChefHat className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No custom orders yet.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map(order => {
            const sc = statusMap[order.status] ?? statusMap.PENDING_PAYMENT;
            const StatusIcon = sc.icon;
            const base = order.baseItem;
            const baseDish = base?.baseDish;
            const soup = base?.soup;
            const assorteds = order.assortedItems ?? [];
            const ingredients = order.ingredientRows ?? [];

            return (
              <div key={order.id} className={`bg-white rounded-2xl shadow-sm border-l-4 ${borderColorFor(order.status)} overflow-hidden hover:shadow-md transition-shadow`}>
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0">
                        {order.customerName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-gray-900 text-lg">{order.customerName}</h3>
                          <span className="font-mono text-sm text-gray-400">#{order.id}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-sm text-gray-500 flex-wrap">
                          <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {order.customerEmail}</span>
                          <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {order.customerPhone}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className={`text-xs px-3 py-1 rounded-full font-medium ${sc.bg} ${sc.color} border flex items-center gap-1`}>
                        <StatusIcon className="w-3 h-3" /> {sc.label}
                      </span>
                      <span className="text-xl font-bold text-orange-500">₦{Number(order.totalAmount).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 grid md:grid-cols-3 gap-5">
                  <div className="md:col-span-2 space-y-4">
                    {baseDish && (
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 bg-orange-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Utensils className="w-4 h-4 text-orange-500" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs text-gray-400 uppercase font-medium">Base Dish</p>
                          <p className="font-semibold text-gray-900 text-sm">
                            {baseDish.name} <span className="text-gray-400 font-normal">×{base?.plates} plate{base && base.plates > 1 ? 's' : ''}</span>
                          </p>
                          <p className="text-sm text-orange-500 font-medium">₦{Number(base?.basePrice ?? 0).toLocaleString()}/plate</p>
                        </div>
                      </div>
                    )}

                    {soup && (
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Soup className="w-4 h-4 text-amber-500" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs text-gray-400 uppercase font-medium">Soup</p>
                          <p className="font-semibold text-gray-900 text-sm">{soup.name}</p>
                        </div>
                      </div>
                    )}

                    {assorteds.length > 0 && (
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Salad className="w-4 h-4 text-green-500" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs text-gray-400 uppercase font-medium">Assorted Items</p>
                          <div className="space-y-1 mt-0.5">
                            {assorteds.map(a => (
                              <div key={a.id} className="flex items-center justify-between text-sm">
                                <span className="text-gray-700">{a.assortedItems?.name ?? 'Unknown'} ×{a.pieces}</span>
                                <span className="text-gray-500 font-medium">₦{(Number(a.pricePerPiece) * a.pieces).toLocaleString()}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {ingredients.length > 0 && (
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Sparkles className="w-4 h-4 text-purple-500" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs text-gray-400 uppercase font-medium">Custom Ingredients</p>
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {ingredients.map(i => (
                              <span key={i.id} className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                                {i.Ingredient?.name ?? 'Unknown'}: {i.level.replace('_', ' ')}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {order.customerNote && (
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs text-gray-400 uppercase font-medium mb-1">Customer Note</p>
                        <p className="text-sm text-gray-700">{order.customerNote}</p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 text-sm">
                    {(order.status === 'PAID' || order.status === 'PREPARING') && (
                      <OrderCountdown
                        status={order.status}
                        createdAt={order.createdAt.toISOString()}
                        updatedAt={order.updatedAt.toISOString()}
                      />
                    )}
                    <div className="flex items-center gap-2 text-gray-500">
                      <Calendar className="w-4 h-4 flex-shrink-0" />
                      <span>{new Date(order.createdAt).toLocaleString()}</span>
                    </div>
                    {order.deliveryAddress && (
                      <div className="flex items-start gap-2 text-gray-500">
                        <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>{order.deliveryAddress}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
