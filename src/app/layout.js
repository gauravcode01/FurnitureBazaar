import { Inter } from 'next/font/google';
import './globals.css';
import Providers from '@/components/Providers';
import LayoutContent from '@/components/LayoutContent'; // ✅ IMPORT ONLY

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  weight: ['400', '500', '600', '700'],
  fallback: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif']
});

export const metadata = {
  title: 'FURNITUREBAZAAR - Premium Furniture Store',
  description: 'Premium furniture store...',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script src="https://checkout.razorpay.com/v1/checkout.js" defer></script>
      </head>
      <body className={inter.className}>
        <Providers>
          {/* ✅ IMPORTANT: only render component, logic yaha nahi */}
          <LayoutContent>{children}</LayoutContent>
        </Providers>
      </body>
    </html>
  );
}