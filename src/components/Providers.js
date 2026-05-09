'use client';

import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { ChatProvider } from '@/context/ChatContext';
import { Toaster } from 'react-hot-toast';

export default function Providers({ children }) {
  return (
    <CartProvider>
      <AuthProvider>
        <ChatProvider>
          <Toaster
            position="top-center"
            reverseOrder={false}
            toastOptions={{
              duration: 3000,
              style: {
                background: '#363636',
                color: '#fff',
              },
            }}
          />
          {children}
        </ChatProvider>
      </AuthProvider>
    </CartProvider>
  );
}