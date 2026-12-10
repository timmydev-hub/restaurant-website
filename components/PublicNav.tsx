'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingCart, Menu, X, Utensils, Phone, ChefHat, ClipboardList } from 'lucide-react';

import { useCart } from '@/context/CartContext';

export default function PublicNav() {
  const pathname = usePathname();
  const { totalItems } = useCart();
  const [open, setOpen] = useState(false);

  const links = [
    { href: '/menu', label: 'Menu', icon: Utensils },
    { href: '/custom', label: 'Custom Order', icon: ChefHat },
    { href: '/custom-orders', label: 'Custom Orders', icon: ClipboardList },
    { href: '/contact', label: 'Contact', icon: Phone },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-orange-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/menu" className="flex items-center gap-2.5 group">
            <img src="/image.png" alt="Karl Experience Lounge" className="w-9 h-9 rounded-xl object-cover shadow-md" />
            <div>
              <div className="font-bold text-xl bg-gradient-to-r from-[#6b3f1d] to-[#d6a548] bg-clip-text text-transparent leading-none">
                Karl Experience
              </div>
              <div className="text-xs text-gray-400">Lounge</div>
            </div>
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  pathname === href
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-gray-600 hover:text-orange-500 hover:bg-orange-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              className="relative flex items-center gap-1.5 px-4 py-2 rounded-lg border border-orange-200 text-orange-600 hover:bg-orange-50 transition-all text-sm font-medium"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>
            <button
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-orange-50"
              onClick={() => setOpen(!open)}
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="md:hidden py-3 border-t border-orange-50">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-lg mx-2 mb-1 ${
                  pathname === href ? 'bg-orange-50 text-orange-600' : 'text-gray-600 hover:bg-orange-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
