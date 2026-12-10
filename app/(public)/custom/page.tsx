'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api-client';
import { useCustomOrder } from '@/context/CustomOrderContext';
import { useToast } from '@/hooks/use-toast';
import { BaseDish, Soup, AssortedItem, Ingredient, IngredientLevel } from '@/types/custom';
import { Loader2, Plus, Minus, ChevronRight } from 'lucide-react';

export default function CustomPage() {
  const router = useRouter();
  const { draft, saveDraft, clearDraft } = useCustomOrder();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [baseDishes, setBaseDishes] = useState<BaseDish[]>([]);
  const [soups, setSoups] = useState<Soup[]>([]);
  const [assorteds, setAssorteds] = useState<AssortedItem[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [selectedBase, setSelectedBase] = useState<BaseDish | null>(null);
  const [plates, setPlates] = useState(1);
  const [selectedSoup, setSelectedSoup] = useState<Soup | null>(null);
  const [selAssorteds, setSelAssorteds] = useState<Map<number, number>>(new Map());
  const [selIngredients, setSelIngredients] = useState<Map<number, IngredientLevel>>(new Map());

  useEffect(() => {
    Promise.all([
      api.get<BaseDish[]>('/base-dish'),
      api.get<Soup[]>('/soup/available'),
      api.get<AssortedItem[]>('/assorted/available'),
      api.get<Ingredient[]>('/ingredient/available'),
    ]).then(([b, s, a, i]) => {
      setBaseDishes((b as BaseDish[]).filter(x => x.available));
      setSoups((s as Soup[]).filter(x => x.available));
      setAssorteds((a as AssortedItem[]).filter(x => x.available));
      setIngredients((i as Ingredient[]).filter(x => x.available));
    }).catch(() => toast({ title: 'Failed to load menu', variant: 'destructive' }))
    .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!draft || baseDishes.length === 0) return;
    const base = baseDishes.find(b => b.id === draft.base.baseDishId);
    if (base) { setSelectedBase(base); setPlates(draft.base.plates); }
    if (draft.base.soupId) setSelectedSoup(soups.find(s => s.id === draft.base.soupId) ?? null);
    if (draft.assorteds) { const m = new Map<number, number>(); draft.assorteds.forEach(a => m.set(a.assortedItemId, a.pieces)); setSelAssorteds(m); }
    if (draft.ingredients) { const m = new Map<number, IngredientLevel>(); draft.ingredients.forEach(i => m.set(i.ingredientId, i.level)); setSelIngredients(m); }
  }, [draft, baseDishes, soups]);

  function total() {
    if (!selectedBase) return 0;
    let t = selectedBase.pricePerPlate * plates;
    selAssorteds.forEach((pieces, id) => { const it = assorteds.find(a => a.id === id); if (it) t += it.pricePerPiece * pieces; });
    return t;
  }

  function proceed() {
    if (!selectedBase) { toast({ title: 'Select a base dish', variant: 'destructive' }); return; }
    if (selectedBase.requiresSoup && !selectedSoup) { toast({ title: 'Select a soup', variant: 'destructive' }); return; }
    saveDraft({
      base: { baseDishId: selectedBase.id, plates, soupId: selectedSoup?.id },
      assorteds: Array.from(selAssorteds.entries()).map(([assortedItemId, pieces]) => ({ assortedItemId, pieces })),
      ingredients: Array.from(selIngredients.entries()).map(([ingredientId, level]) => ({ ingredientId, level })),
    });
    router.push('/custom/checkout');
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-orange-500" /></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Build Your Custom Meal</h1>
          <p className="text-gray-500 mt-1">Choose base, soup, extras, and ingredients</p>
        </div>
        {draft && <button onClick={clearDraft} className="text-sm text-gray-400 hover:text-gray-600 underline">Start fresh</button>}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Base Dish */}
          <section>
            <h2 className="text-xl font-semibold mb-4">1. Choose Base Dish</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {baseDishes.map(dish => (
                <button key={dish.id} onClick={() => { setSelectedBase(dish); if (!dish.requiresSoup) setSelectedSoup(null); }}
                  className={`text-left rounded-2xl border p-4 transition-all ${selectedBase?.id === dish.id ? 'border-orange-500 bg-orange-50 ring-2 ring-orange-200' : 'border-gray-200 bg-white hover:border-orange-300'}`}>
                  {dish.imageUrl && <img src={dish.imageUrl} alt={dish.name} className="w-full h-32 object-cover rounded-xl mb-3" />}
                  <h3 className="font-semibold text-gray-900">{dish.name}</h3>
                  {dish.description && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{dish.description}</p>}
                  <p className="text-orange-500 font-bold mt-2">₦{Number(dish.pricePerPlate).toLocaleString()}/plate</p>
                  {dish.requiresSoup && <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full mt-2 inline-block">Requires soup</span>}
                </button>
              ))}
            </div>
          </section>

          {selectedBase && (
            <section>
              <h2 className="text-xl font-semibold mb-4">2. Plates</h2>
              <div className="flex items-center gap-4 bg-white rounded-2xl p-5 w-fit border border-gray-200">
                <button onClick={() => setPlates(Math.max(1, plates - 1))} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"><Minus className="w-4 h-4" /></button>
                <span className="text-2xl font-bold w-12 text-center">{plates}</span>
                <button onClick={() => setPlates(plates + 1)} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"><Plus className="w-4 h-4" /></button>
              </div>
            </section>
          )}

          {selectedBase && (selectedBase.requiresSoup || soups.length > 0) && (
            <section>
              <h2 className="text-xl font-semibold mb-2">3. Soup {selectedBase.requiresSoup ? <span className="text-red-500 text-sm">(Required)</span> : <span className="text-gray-400 text-sm">(Optional)</span>}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {soups.map(soup => (
                  <button key={soup.id} onClick={() => setSelectedSoup(soup.id === selectedSoup?.id ? null : soup)}
                    className={`text-left rounded-2xl border p-4 transition-all ${selectedSoup?.id === soup.id ? 'border-orange-500 bg-orange-50 ring-2 ring-orange-200' : 'border-gray-200 bg-white hover:border-orange-300'}`}>
                    {soup.imageUrl && <img src={soup.imageUrl} alt={soup.name} className="w-full h-28 object-cover rounded-xl mb-2" />}
                    <p className="font-semibold text-gray-900">{soup.name}</p>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="text-xl font-semibold mb-4">4. Add Assorted Items (Optional)</h2>
            <div className="space-y-3">
              {assorteds.map(item => {
                const qty = selAssorteds.get(item.id) ?? 0;
                return (
                  <div key={item.id} className={`bg-white rounded-2xl border p-4 flex items-center gap-4 transition-all ${qty > 0 ? 'border-orange-300' : 'border-gray-200'}`}>
                    {item.imageUrl && <img src={item.imageUrl} alt={item.name} className="w-16 h-16 object-cover rounded-xl flex-shrink-0" />}
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{item.name}</p>
                      {item.description && <p className="text-sm text-gray-500">{item.description}</p>}
                      <p className="text-orange-500 font-bold text-sm mt-1">₦{Number(item.pricePerPiece).toLocaleString()}/piece</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {qty > 0 ? (
                        <>
                          <button onClick={() => { const m = new Map(selAssorteds); if (qty === 1) m.delete(item.id); else m.set(item.id, qty - 1); setSelAssorteds(m); }}
                            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"><Minus className="w-3 h-3" /></button>
                          <span className="w-6 text-center font-bold">{qty}</span>
                          <button onClick={() => { const m = new Map(selAssorteds); m.set(item.id, qty + 1); setSelAssorteds(m); }}
                            className="w-8 h-8 rounded-full bg-orange-100 hover:bg-orange-200 text-orange-600 flex items-center justify-center"><Plus className="w-3 h-3" /></button>
                        </>
                      ) : (
                        <button onClick={() => { const m = new Map(selAssorteds); m.set(item.id, 1); setSelAssorteds(m); }}
                          className="px-3 py-1.5 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600">Add</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">5. Customize Ingredients (Optional)</h2>
            <div className="space-y-3">
              {ingredients.map(ing => (
                <div key={ing.id} className="bg-white rounded-2xl border border-gray-200 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-semibold text-gray-900">{ing.name}</p>
                      {ing.extraPrice && <p className="text-sm text-gray-500">Extra: ₦{Number(ing.extraPrice).toLocaleString()}</p>}
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {(['VERY_LITTLE', 'LITTLE', 'NORMAL', 'HIGH'] as IngredientLevel[]).map(level => (
                      <button key={level} onClick={() => { const m = new Map(selIngredients); if (m.get(ing.id) === level) m.delete(ing.id); else m.set(ing.id, level); setSelIngredients(m); }}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${selIngredients.get(ing.id) === level ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-orange-50'}`}>
                        {level.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div>
          <div className="sticky top-20 bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="font-bold text-gray-900 mb-4">Your Selection</h2>
            {selectedBase ? (
              <div className="space-y-3 text-sm mb-4">
                <div className="flex justify-between"><span>{selectedBase.name} ×{plates}</span><span>₦{(selectedBase.pricePerPlate * plates).toLocaleString()}</span></div>
                {selectedSoup && <div className="text-gray-500">+ {selectedSoup.name}</div>}
                {Array.from(selAssorteds.entries()).map(([id, qty]) => { const it = assorteds.find(a => a.id === id); return it ? <div key={id} className="flex justify-between"><span>{it.name} ×{qty}</span><span>₦{(it.pricePerPiece * qty).toLocaleString()}</span></div> : null; })}
                {Array.from(selIngredients.entries()).map(([id, level]) => { const ing = ingredients.find(i => i.id === id); return ing ? <div key={id} className="text-gray-500">{ing.name}: {level.replace('_', ' ')}</div> : null; })}
              </div>
            ) : <p className="text-sm text-gray-400 mb-4">Select a base dish to start.</p>}
            <div className="border-t pt-4 mb-5 flex justify-between font-bold text-orange-500 text-lg">
              <span>Total</span><span>₦{total().toLocaleString()}</span>
            </div>
            <button onClick={proceed} disabled={!selectedBase || (!!selectedBase?.requiresSoup && !selectedSoup)}
              className="w-full flex items-center justify-center gap-2 bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
              Proceed to Checkout <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
