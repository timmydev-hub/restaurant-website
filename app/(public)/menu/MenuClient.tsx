'use client';
import { useState, useMemo } from 'react';
import { Search, ShoppingCart, Plus } from 'lucide-react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';
import { Product, Category } from '@/types/api';

interface Props {
  initialProducts: Product[];
  categories: Category[];
}

export default function MenuClient({ initialProducts, categories }: Props) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const { addItem } = useCart();
  const { toast } = useToast();

  const filtered = useMemo(() => initialProducts.filter(p => {
    const matchCat = selectedCat === 'all' || p.categoryId === selectedCat;
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description?.toLowerCase().includes(search.toLowerCase()) ?? false);
    return matchCat && matchSearch;
  }), [initialProducts, search, selectedCat]);

  function handleAdd(product: Product) {
    addItem({ productId: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl });
    toast({ title: 'Added to cart', description: `${product.name} added.` });
  }

  const grouped = selectedCat === 'all'
    ? categories.reduce<Record<string, Product[]>>((acc, cat) => {
        const items = filtered.filter(p => p.categoryId === cat.id);
        if (items.length) acc[cat.id] = items;
        return acc;
      }, {})
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Our Menu</h1>
        <p className="text-gray-500">Crafted with the finest ingredients</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input type="text" placeholder="Search dishes..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => setSelectedCat('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${selectedCat === 'all' ? 'bg-orange-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-orange-50'}`}>
            All
          </button>
          {categories.map(cat => (
            <button key={cat.id} onClick={() => setSelectedCat(cat.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${selectedCat === cat.id ? 'bg-orange-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-orange-50'}`}>
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Want something custom?</h2>
          <p className="text-orange-100 text-sm mt-1">Build your own meal — base dish, soup, assorted items and ingredients.</p>
        </div>
        <Link href="/custom" className="bg-white text-orange-600 font-semibold px-6 py-3 rounded-xl hover:bg-orange-50 transition-all whitespace-nowrap">
          Build Custom Meal
        </Link>
      </div>

      {grouped ? (
        Object.entries(grouped).map(([catId, products]) => {
          const cat = categories.find(c => c.id === catId);
          return (
            <div key={catId} className="mb-12">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 pb-2 border-b border-orange-100">{cat?.name}</h2>
              <ProductGrid products={products} onAdd={handleAdd} />
            </div>
          );
        })
      ) : (
        <ProductGrid products={filtered} onAdd={handleAdd} />
      )}

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No dishes found</p>
        </div>
      )}
    </div>
  );
}

function ProductGrid({ products, onAdd }: { products: Product[]; onAdd: (p: Product) => void }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map(product => (
        <div key={product.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all group">
          <div className="relative h-48 bg-gray-100">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300">
                <ShoppingCart className="w-12 h-12" />
              </div>
            )}
            {product.category && (
              <span className="absolute top-3 left-3 bg-white/90 text-xs font-medium text-gray-700 px-2 py-1 rounded-full">
                {product.category.name}
              </span>
            )}
          </div>
          <div className="p-4">
            <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">{product.name}</h3>
            {product.description && <p className="text-sm text-gray-500 mb-3 line-clamp-2">{product.description}</p>}
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-orange-500">₦{product.price.toLocaleString()}</span>
              <button onClick={() => onAdd(product)}
                className="flex items-center gap-1 bg-orange-500 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors">
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
