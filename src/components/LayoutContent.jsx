'use client';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ChatWidget from '@/components/chat/ChatWidget';
import { useAuth } from '@/context/AuthContext';

export default function LayoutContent({ children }) {
  const { user, loading } = useAuth();

  if (loading) return null;

  return (
    <>
      <Navbar />

      <main className="pt-16">
        {children}
      </main>

      {/* ✅ Footer only when NOT logged in */}
      {!user && <Footer />}

      <ChatWidget />
    </>
  );
}