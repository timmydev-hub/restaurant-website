'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/lib/api-client';
import { RestaurantTable, CreateOrderRequest } from '@/types/api';
import { OrderType, PaymentMethod } from '@/enums/order';
import { Loader as Loader2, CreditCard, Banknote, Smartphone, Building2, User, Hash } from 'lucide-react';
import TransferWhatsAppModal from '@/components/TransferWhatsAppModal';

const BANK_DETAILS = {
  bankName: 'Karl Experience',
  acctName: 'Karl Experience',
  acctNumber: '0123456789',
};

export default function CheckoutPage() {
  const { items, totalAmount, clearCart } = useCart();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [form, setForm] = useState({
    customerName: '', customerEmail: '', customerPhone: '',
    orderType: OrderType.DELIVERY, paymentMethod: PaymentMethod.PAYSTACK,
    tableId: '', deliveryAddress: '',
    senderBankName: '', senderAcctName: '', senderAcctNumber: '',
  });

  const [redirecting, setRedirecting] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<string | undefined>();

  useEffect(() => {
    if (items.length === 0 && !redirecting) router.push('/cart');
    api.get<RestaurantTable[]>('/table').then(setTables).catch(() => {});
  }, [items.length, router, redirecting]);

  function set(key: string, val: string) { setForm(p => ({ ...p, [key]: val })); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.customerName || !form.customerPhone) {
      toast({ title: 'Missing info', description: 'Name and phone required', variant: 'destructive' });
      return;
    }
    if (form.orderType === OrderType.TABLE_SERVICE && !form.tableId) {
      toast({ title: 'Select a table', variant: 'destructive' }); return;
    }
    if (form.orderType === OrderType.DELIVERY && !form.deliveryAddress) {
      toast({ title: 'Enter delivery address', variant: 'destructive' }); return;
    }
    setLoading(true);
    try {
      if (form.paymentMethod === PaymentMethod.TRANSFER) {
        if (!form.senderBankName || !form.senderAcctName || !form.senderAcctNumber) {
          toast({ title: 'Transfer details required', description: 'Please provide your bank details for verification', variant: 'destructive' });
          setLoading(false);
          return;
        }
      }
      const payload: CreateOrderRequest = {
        customerName: form.customerName,
        customerEmail: form.customerEmail || undefined,
        customerPhone: form.customerPhone,
        orderType: form.orderType,
        paymentMethod: form.paymentMethod,
        totalAmount,
        tableId: form.orderType === OrderType.TABLE_SERVICE ? form.tableId : undefined,
        deliveryAddress: form.orderType === OrderType.DELIVERY ? form.deliveryAddress : undefined,
        orderItems: items.map(i => ({ productId: i.productId, quantity: i.quantity, price: i.price })),
        ...(form.paymentMethod === PaymentMethod.TRANSFER ? {
          customerBank: form.senderBankName,
          acctName: form.senderAcctName,
          acctNumber: form.senderAcctNumber,
        } : {}),
      };
      const res = await api.post<any>('/order', payload);
      const orderId = res.order?.id || res.id || res.data?.order?.id || res.data?.id;
      const paymentUrl = res.paymentUrl || res.data?.paymentUrl;
      if (paymentUrl) {
        setRedirecting(true);
        clearCart();
        window.location.href = paymentUrl;
      } else if (orderId) {
        setRedirecting(true);
        clearCart();
        if (form.paymentMethod === PaymentMethod.TRANSFER) {
          setCreatedOrderId(orderId);
          setTransferModalOpen(true);
        } else {
          router.push(`/order/${orderId}`);
          toast({ title: 'Order placed!' });
        }
      }
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally { setLoading(false); }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">Your Information</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Full Name *</label>
                  <input required value={form.customerName} onChange={e => set('customerName', e.target.value)}
                    className="mt-1 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Phone *</label>
                  <input required value={form.customerPhone} onChange={e => set('customerPhone', e.target.value)}
                    className="mt-1 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <input type="email" value={form.customerEmail} onChange={e => set('customerEmail', e.target.value)}
                    className="mt-1 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">Order Type</h2>
              <div className="grid grid-cols-3 gap-3">
                {[{ val: OrderType.DELIVERY, label: 'Delivery' }, { val: OrderType.COUNTER, label: 'Pickup' }, { val: OrderType.TABLE_SERVICE, label: 'Table' }].map(({ val, label }) => (
                  <button key={val} type="button" onClick={() => set('orderType', val)}
                    className={`py-3 rounded-xl border text-sm font-medium transition-all ${form.orderType === val ? 'border-orange-500 bg-orange-50 text-orange-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                    {label}
                  </button>
                ))}
              </div>
              {form.orderType === OrderType.DELIVERY && (
                <div className="mt-4">
                  <label className="text-sm font-medium text-gray-700">Delivery Address *</label>
                  <textarea required value={form.deliveryAddress} onChange={e => set('deliveryAddress', e.target.value)} rows={2}
                    className="mt-1 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none" />
                </div>
              )}
              {form.orderType === OrderType.TABLE_SERVICE && (
                <div className="mt-4">
                  <label className="text-sm font-medium text-gray-700">Select Table *</label>
                  <select required value={form.tableId} onChange={e => set('tableId', e.target.value)}
                    className="mt-1 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white">
                    <option value="">Choose a table</option>
                    {tables.map(t => <option key={t.id} value={t.id}>{t.tableName} (up to {t.capacity} guests)</option>)}
                  </select>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">Payment Method</h2>
              <div className="space-y-3">
                {[
                  { val: PaymentMethod.PAYSTACK, label: 'Pay Online (Paystack)', icon: CreditCard },
                  { val: PaymentMethod.CASH, label: 'Pay with Cash', icon: Banknote },
                  { val: PaymentMethod.TRANSFER, label: 'Bank Transfer', icon: Smartphone },
                ].map(({ val, label, icon: Icon }) => (
                  <label key={val} className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${form.paymentMethod === val ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                    <input type="radio" name="payment" value={val} checked={form.paymentMethod === val} onChange={() => set('paymentMethod', val)} className="accent-orange-500" />
                    <Icon className="w-5 h-5 text-gray-600" />
                    <span className="text-sm font-medium text-gray-700">{label}</span>
                  </label>
                ))}
              </div>

              {form.paymentMethod === PaymentMethod.TRANSFER && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                  <p className="text-sm font-semibold text-blue-900 mb-3">Transfer to this account to complete your payment:</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-blue-600" />
                      <span className="text-gray-600">Bank:</span>
                      <span className="font-semibold text-gray-900">{BANK_DETAILS.bankName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-600" />
                      <span className="text-gray-600">Account Name:</span>
                      <span className="font-semibold text-gray-900">{BANK_DETAILS.acctName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Hash className="w-4 h-4 text-blue-600" />
                      <span className="text-gray-600">Account Number:</span>
                      <span className="font-semibold text-gray-900">{BANK_DETAILS.acctNumber}</span>
                    </div>
                  </div>
                  <p className="text-xs text-blue-700 mt-3 mb-4">Please use your phone number as the transfer reference. Your order will be confirmed once payment is verified by our team.</p>

                  <div className="border-t border-blue-200 pt-4">
                    <p className="text-sm font-semibold text-blue-900 mb-3">Your Transfer Details (for verification)</p>
                    <div className="grid sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-xs text-gray-600">Your Bank Name *</label>
                        <input required value={form.senderBankName} onChange={e => set('senderBankName', e.target.value)}
                          className="mt-1 w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-600">Your Account Name *</label>
                        <input required value={form.senderAcctName} onChange={e => set('senderAcctName', e.target.value)}
                          className="mt-1 w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
                      </div>
                      <div>
                        <label className="text-xs text-gray-600">Your Account Number *</label>
                        <input required value={form.senderAcctNumber} onChange={e => set('senderAcctNumber', e.target.value)}
                          className="mt-1 w-full p-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {form.paymentMethod === PaymentMethod.CASH && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
                  <p className="text-sm text-green-800">Pay with cash when you receive your order or at the counter. Your order will be confirmed by our staff.</p>
                </div>
              )}
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-orange-500 text-white py-4 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-5 h-5 animate-spin" />}
              {form.paymentMethod === PaymentMethod.PAYSTACK ? 'Continue to Payment' : 'Place Order'}
            </button>
          </form>
        </div>
        <div>
          <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-20">
            <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
              {items.map(item => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span className="text-gray-600">{item.name} ×{item.quantity}</span>
                  <span className="font-medium">₦{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 flex justify-between font-bold text-orange-500 text-lg">
              <span>Total</span><span>₦{totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
      <TransferWhatsAppModal
        open={transferModalOpen}
        orderId={createdOrderId}
        onClose={() => {
          setTransferModalOpen(false);
          if (createdOrderId) router.push(`/order/${createdOrderId}`);
        }}
      />
    </div>
  );
}
