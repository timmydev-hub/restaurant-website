'use client';
import Link from 'next/link';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function CartPage() {
  const { items, totalAmount, updateQuantity, removeItem, clearCart } = useCart();

  if (items.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-6" />
      <h1 className="text-3xl font-bold text-gray-800 mb-3">Your cart is empty</h1>
      <p className="text-gray-500 mb-8">Add some delicious items from our menu.</p>
      <Link href="/menu" className="inline-flex items-center gap-2 bg-orange-500 text-white px-8 py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors">
        Browse Menu <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Your Cart</h1>
        <button onClick={clearCart} className="text-sm text-red-500 hover:underline">Clear cart</button>
      </div>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => (
            <div key={item.productId} className="bg-white rounded-2xl p-5 flex items-center gap-4 shadow-sm">
              {item.imageUrl && <img src={item.imageUrl} alt={item.name} className="w-20 h-20 object-cover rounded-xl flex-shrink-0" />}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900">{item.name}</h3>
                <p className="text-orange-500 font-bold">₦{item.price.toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center font-semibold">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="text-right min-w-[80px]">
                <p className="font-bold text-gray-900">₦{(item.price * item.quantity).toLocaleString()}</p>
                <button onClick={() => removeItem(item.productId)} className="text-red-400 hover:text-red-600 mt-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div>
          <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-20">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>₦{totalAmount.toLocaleString()}</span></div>
              <div className="flex justify-between text-green-600 font-medium"><span>Delivery</span><span>Free</span></div>
              <div className="border-t pt-3 flex justify-between font-bold text-lg text-gray-900">
                <span>Total</span><span className="text-orange-500">₦{totalAmount.toLocaleString()}</span>
              </div>
            </div>
            <Link href="/checkout" className="flex items-center justify-center gap-2 w-full bg-orange-500 text-white py-4 rounded-xl font-semibold hover:bg-orange-600 transition-colors">
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/menu" className="flex items-center justify-center mt-3 text-sm text-gray-500 hover:text-orange-500 transition-colors">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
