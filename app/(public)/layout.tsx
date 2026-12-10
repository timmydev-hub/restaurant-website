import PublicNav from '@/components/PublicNav';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-warm">
      <PublicNav />
      <main className="flex-1">{children}</main>
      <footer className="bg-gray-900 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-[#d6a548] text-lg mb-3">Karl Experience</h3>
              <p className="text-gray-400 text-sm">Delicious meals crafted with love. Order online for delivery, pickup, or dine-in.</p>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-3">Quick Links</h3>
              <ul className="space-y-1 text-sm text-gray-400">
                <li><a href="/menu" className="hover:text-[#d6a548] transition-colors">Menu</a></li>
                <li><a href="/custom" className="hover:text-[#d6a548] transition-colors">Custom Order</a></li>
                <li><a href="/contact" className="hover:text-[#d6a548] transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-3">Contact</h3>
              <ul className="space-y-1 text-sm text-gray-400">
                <li>foodix.karlexperience@gmail.com</li>
                <li>09163526165</li>
                <li>110 Ogui Road, Enugu state</li>
              </ul>
            </div>
          </div>
          <div className="pt-6 border-t border-gray-800 text-center text-sm text-gray-500">
            © {new Date().getFullYear()} Karl Experience. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
