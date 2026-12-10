import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { CustomOrderProvider } from '@/context/CustomOrderContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Karl Experience - Good Food, Better Mood',
  description: 'Order delicious meals online from Karl Experience in Enugu.',
  icons: {
    icon: '/image.png',
    shortcut: '/image.png',
    apple: '/image.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <CartProvider>
            <CustomOrderProvider>
              {children}
              <Toaster />
            </CustomOrderProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
