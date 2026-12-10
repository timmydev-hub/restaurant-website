'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCustomOrder } from '@/context/CustomOrderContext';
import { api } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { BaseDish, Soup, AssortedItem, Ingredient, CreateCustomOrderRequest } from '@/types/custom';
import { Loader as Loader2, Building2, User, Hash, Banknote } from 'lucide-react';
import TransferWhatsAppModal from '@/components/TransferWhatsAppModal';

const BANK_DETAILS = {
  bankName: 'Karl Experience',
  acctName: 'Karl Experience',
  acctNumber: '0123456789',
};

export default function CustomCheckoutPage() {
  const router = useRouter();
  const { draft, clearDraft } = useCustomOrder();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [baseDishes, setBaseDishes] = useState<BaseDish[]>([]);
  const [soups, setSoups] = useState<Soup[]>([]);
  const [assorteds, setAssorteds] = useState<AssortedItem[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [form, setForm] = useState({ customerName: '', customerEmail: '', customerPhone: '', customerBank: '', acctNumber: '', acctName: '', customerNote: '', deliveryAddress: '' });

  const [redirecting, setRedirecting] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<number | undefined>();

  useEffect(() => {
    if (!draft && !redirecting) { router.push('/custom'); return; }
    if (!draft) return;
    Promise.all([api.get<BaseDish[]>('/base-dish'), api.get<Soup[]>('/soup/available'), api.get<AssortedItem[]>('/assorted/available'), api.get<Ingredient[]>('/ingredient/available')])
      .then(([b, s, a, i]) => { setBaseDishes(b as BaseDish[]); setSoups(s as Soup[]); setAssorteds(a as AssortedItem[]); setIngredients(i as Ingredient[]); })
      .finally(() => setDataLoading(false));
  }, [draft, router, redirecting]);

  if (dataLoading || !draft) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-orange-500" /></div>;

  const base = baseDishes.find(b => b.id === draft.base.baseDishId);
  const soup = draft.base.soupId ? soups.find(s => s.id === draft.base.soupId) : null;

  function calcTotal() {
    if (!base || !draft) return 0;
    let t = base.pricePerPlate * draft!.base.plates;
    draft.assorteds?.forEach(a => { const it = assorteds.find(x => x.id === a.assortedItemId); if (it) t += it.pricePerPiece * a.pieces; });
    return t;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.customerName || !form.customerEmail || !form.customerPhone) { toast({ title: 'Fill required fields', variant: 'destructive' }); return; }
    setLoading(true);
    try {
      const payload: CreateCustomOrderRequest = { ...form, base: draft!.base, assorteds: draft!.assorteds, ingredients: draft!.ingredients };
      const res = await api.post<any>('/custom-orders', payload);
      const orderId = res.id || res.data?.id;
      if (orderId) {
        setRedirecting(true);
        clearDraft();
        setCreatedOrderId(orderId);
        setTransferModalOpen(true);
      }
    } catch (err: any) { toast({ title: 'Error', description: err.message, variant: 'destructive' }); }
    finally { setLoading(false); }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Custom Order Checkout</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-semibold text-gray-900 text-lg">Your Information</h2>
            {[{ k: 'customerName', l: 'Full Name *', r: true, t: 'text' }, { k: 'customerEmail', l: 'Email *', r: true, t: 'email' }, { k: 'customerPhone', l: 'Phone *', r: true, t: 'tel' }, { k: 'deliveryAddress', l: 'Delivery Address', r: false, t: 'text' }, { k: 'customerBank', l: 'Bank Name', r: false, t: 'text' }, { k: 'acctNumber', l: 'Account Number', r: false, t: 'text' }, { k: 'acctName', l: 'Account Name', r: false, t: 'text' }].map(({ k, l, r, t }) => (
              <div key={k}>
                <label className="text-sm font-medium text-gray-700">{l}</label>
                <input required={r} type={t} value={(form as any)[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
                  className="mt-1 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300" />
              </div>
            ))}
            <div>
              <label className="text-sm font-medium text-gray-700">Special Instructions</label>
              <textarea value={form.customerNote} onChange={e => setForm(f => ({ ...f, customerNote: e.target.value }))} rows={3}
                className="mt-1 w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none" />
            </div>

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Banknote className="w-5 h-5 text-blue-600" />
                <p className="text-sm font-semibold text-blue-900">Payment by Bank Transfer</p>
              </div>
              <p className="text-sm text-blue-800 mb-3">Transfer to this account to complete your payment:</p>
              <div className="space-y-2 text-sm bg-white rounded-lg p-3">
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
              <p className="text-xs text-blue-700 mt-3">Please use your phone number as the transfer reference. Your order will be confirmed once payment is verified by our team.</p>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-orange-500 text-white py-4 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-5 h-5 animate-spin" />} Place Custom Order
            </button>
          </form>
        </div>
        <div>
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm mb-4">
              {base && <div className="flex justify-between"><span>{base.name} ×{draft.base.plates}</span><span>₦{(base.pricePerPlate * draft.base.plates).toLocaleString()}</span></div>}
              {soup && <div className="text-gray-500">+ {soup.name}</div>}
              {draft.assorteds?.map(a => { const it = assorteds.find(x => x.id === a.assortedItemId); return it ? <div key={a.assortedItemId} className="flex justify-between"><span>{it.name} ×{a.pieces}</span><span>₦{(it.pricePerPiece * a.pieces).toLocaleString()}</span></div> : null; })}
              {draft.ingredients?.map(i => { const ing = ingredients.find(x => x.id === i.ingredientId); return ing ? <div key={i.ingredientId} className="text-gray-500">{ing.name}: {i.level.replace('_', ' ')}</div> : null; })}
            </div>
            <div className="border-t pt-4 flex justify-between font-bold text-orange-500 text-lg">
              <span>Total</span><span>₦{calcTotal().toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
      <TransferWhatsAppModal
        open={transferModalOpen}
        orderId={createdOrderId}
        onClose={() => {
          setTransferModalOpen(false);
          if (createdOrderId) router.push(`/custom-order/${createdOrderId}`);
        }}
      />
    </div>
  );
}
