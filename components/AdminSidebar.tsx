'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, ShoppingBag, Package, Tag, ChefHat, Soup,
  Salad, Settings, MessageSquare, Users, Table2, LogOut, Menu, X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/custom-orders', label: 'Custom Orders', icon: Package },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: Tag },
  { href: '/admin/base-dishes', label: 'Base Dishes', icon: ChefHat },
  { href: '/admin/soups', label: 'Soups', icon: Soup },
  { href: '/admin/assorted', label: 'Assorted', icon: Salad },
  { href: '/admin/ingredients', label: 'Ingredients', icon: Settings },
  { href: '/admin/tables', label: 'Tables', icon: Table2 },
  { href: '/admin/contacts', label: 'Contacts', icon: MessageSquare },
  { href: '/admin/admins', label: 'Admins', icon: Users },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { admin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleLogout() {
    logout();
    router.push('/admin/login');
  }

  const isActive = (href: string) =>
    pathname === href || (href !== '/admin/dashboard' && pathname.startsWith(href));

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-gray-900">
      <div className="px-5 py-5 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <img src="/image.png" alt="Karl Experience Lounge" className="w-9 h-9 rounded-xl object-cover flex-shrink-0" />
          <div>
            <div className="font-bold text-white text-sm">Admin Panel</div>
            <div className="text-xs text-gray-400">Karl Experience Lounge</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              isActive(href)
                ? 'bg-gradient-to-r from-[#6b3f1d] to-[#d6a548] text-white shadow'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-gray-800">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 bg-gradient-to-br from-[#6b3f1d] to-[#d6a548] rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {admin?.name?.charAt(0) ?? 'A'}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium text-white truncate">{admin?.name}</div>
            <div className="text-xs text-gray-400 capitalize">{admin?.role}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-900/20 hover:text-red-300 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex flex-col w-60 bg-gray-900 min-h-screen fixed left-0 top-0 z-40">
        <SidebarContent />
      </aside>

      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 bg-gray-900 text-white rounded-lg shadow-lg"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <>
          <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setMobileOpen(false)} />
          <aside className="lg:hidden fixed left-0 top-0 h-full w-60 z-50">
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  );
}
