'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { OrderStatus } from '@/enums/order';
import { ArrowLeft, Loader as Loader2, CircleCheck as CheckCircle, Circle as XCircle, Package, Truck, CheckCheck, Utensils, Soup, Salad, Sparkles } from 'lucide-react';

const statusBg: Record<string, string> = {
  PENDING_PAYMENT: 'bg-yellow-100 text-yellow-800', PAID: 'bg-green-100 text-green-800',
  PREPARING: 'bg-blue-100 text-blue-800', READY: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-green-200 text-green-900', COMPLETED: 'bg-gray-100 text-gray-700',
  CANCELLED: 'bg-red-100 text-red-800',
};

interface CustomOrderFull {
  id: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerBank?: string;
  acctNumber?: string;
  acctName?: string;
  customerNote?: string;
  totalAmount: number;
  status: OrderStatus;
  paystackRef?: string;
  paymentDate?: string;
  deliveryAddress?: string;
  createdAt: string;
  updatedAt: string;
  baseItem?: {
    id: number;
    baseDishId: number;
    plates: number;
    basePrice: number;
    soupId?: number;
    soupPrice?: number;
    baseDish: { id: number; name: string; imageUrl?: string; pricePerPlate: number };
    soup?: { id: number; name: string; imageUrl?: string } | null;
  } | null;
  assortedItems?: Array<{
    id: number;
    pieces: number;
    pricePerPiece: number;
    assortedItems: { id: number; name: string; imageUrl?: string };
  }>;
  ingredientRows?: Array<{
    id: number;
    level: string;
    extraPrice?: number;
    Ingredient: { id: number; name: string };
  }>;
}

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

export default function AdminCustomOrderViewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const [order, setOrder] = useState<CustomOrderFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    api.get<CustomOrderFull>(`/custom-orders/${id}`)
      .then(o => { setOrder(o); })
      .catch(() => toast({ title: 'Failed to load', variant: 'destructive' }))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleUpdateStatus(newStatus: OrderStatus) {
    if (!order || updating) return;
    setUpdating(true);
    try {
      const updated = await api.patch<CustomOrderFull>(`/custom-orders/${order.id}`, { status: newStatus });
      setOrder(updated);
      toast({ title: 'Status updated successfully' });
    } catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setUpdating(false); }
  }

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-orange-500" /></div>;
  if (!order) return <div className="text-center py-20 text-gray-500">Order not found</div>;

  const statusButtons = getStatusButtons(order.status);
  const base = order.baseItem;
  const assorteds = order.assortedItems ?? [];
  const ingredients = order.ingredientRows ?? [];

  return (
    <div>
      <button onClick={() => router.push('/admin/custom-orders')} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Custom Order #{order.id}</h1>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusBg[order.status] ?? 'bg-gray-100'}`}>{order.status.replace('_', ' ')}</span>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {statusButtons.length > 0 && (
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="font-semibold mb-4">Update Status</h2>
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
            <h2 className="font-semibold mb-4">Custom Order Items</h2>

            {base && (
              <div className="flex items-center gap-4 p-4 bg-orange-50 rounded-xl mb-3">
                {base.baseDish?.imageUrl && <img src={base.baseDish.imageUrl} alt={base.baseDish.name} className="w-14 h-14 object-cover rounded-lg" />}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-orange-500" />
                    <p className="font-medium text-gray-900">{base.baseDish?.name}</p>
                  </div>
                  <p className="text-sm text-gray-500">{base.plates} plate(s) × ₦{Number(base.basePrice).toLocaleString()}</p>
                </div>
                <p className="font-bold text-orange-500">₦{(Number(base.basePrice) * base.plates).toLocaleString()}</p>
              </div>
            )}

            {base?.soup && (
              <div className="flex items-center gap-4 p-4 bg-amber-50 rounded-xl mb-3">
                {base.soup.imageUrl && <img src={base.soup.imageUrl} alt={base.soup.name} className="w-14 h-14 object-cover rounded-lg" />}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Soup className="w-4 h-4 text-amber-500" />
                    <p className="font-medium text-gray-900">{base.soup.name}</p>
                  </div>
                  <p className="text-sm text-gray-500">Soup selection</p>
                </div>
              </div>
            )}

            {assorteds.length > 0 && (
              <div className="space-y-3 mb-3">
                {assorteds.map(a => (
                  <div key={a.id} className="flex items-center gap-4 p-4 bg-green-50 rounded-xl">
                    {a.assortedItems?.imageUrl && <img src={a.assortedItems.imageUrl} alt={a.assortedItems.name} className="w-14 h-14 object-cover rounded-lg" />}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Salad className="w-4 h-4 text-green-500" />
                        <p className="font-medium text-gray-900">{a.assortedItems?.name}</p>
                      </div>
                      <p className="text-sm text-gray-500">{a.pieces} piece(s) × ₦{Number(a.pricePerPiece).toLocaleString()}</p>
                    </div>
                    <p className="font-bold text-orange-500">₦{(Number(a.pricePerPiece) * a.pieces).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            )}

            {ingredients.length > 0 && (
              <div className="p-4 bg-purple-50 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-purple-500" />
                  <p className="font-medium text-gray-900">Custom Ingredients</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ingredients.map(i => (
                    <span key={i.id} className="text-xs bg-white text-purple-700 px-3 py-1 rounded-full font-medium border border-purple-200">
                      {i.Ingredient?.name}: {i.level.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Order Details</h2>
            <div className="space-y-3 text-sm text-gray-700">
              <p><span className="text-gray-500">Total:</span> <span className="font-bold text-orange-500 text-lg ml-1">₦{Number(order.totalAmount).toLocaleString()}</span></p>
              <p><span className="text-gray-500">Date:</span> <span className="font-medium ml-1">{new Date(order.createdAt).toLocaleString()}</span></p>
              {order.deliveryAddress && <p><span className="text-gray-500">Address:</span> <span className="font-medium ml-1">{order.deliveryAddress}</span></p>}
              {order.customerNote && <p><span className="text-gray-500">Note:</span> <span className="font-medium ml-1">{order.customerNote}</span></p>}
              {order.customerBank && <p><span className="text-gray-500">Bank:</span> <span className="font-medium ml-1">{order.customerBank}</span></p>}
              {order.acctNumber && <p><span className="text-gray-500">Account:</span> <span className="font-medium ml-1">{order.acctNumber}</span></p>}
              {order.acctName && <p><span className="text-gray-500">Acc Name:</span> <span className="font-medium ml-1">{order.acctName}</span></p>}
            </div>
          </div>
        </div>

        <div>
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="font-semibold mb-4">Customer</h2>
            <div className="space-y-2 text-sm">
              <p><span className="text-gray-500">Name:</span> <span className="font-medium ml-1">{order.customerName}</span></p>
              <p><span className="text-gray-500">Email:</span> <span className="font-medium ml-1">{order.customerEmail}</span></p>
              <p><span className="text-gray-500">Phone:</span> <span className="font-medium ml-1">{order.customerPhone}</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
