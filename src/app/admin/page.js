'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { FiArrowRight, FiLogOut } from 'react-icons/fi';

export default function AdminDashboard() { 
  const [stats, setStats] = useState({
    revenue: { value: '₹0', change: 0 },
    orders: { value: 0, change: 0 },
    users: { value: 0, change: 0 },
    products: { value: 0, change: 0 },
    newsletter: { value: 0, change: 0 },
    giftCards: { value: 0, change: 0 },
    coupons: { value: 0, change: 0 },
    stores: { value: 0, change: 0 }
  });

  const router = useRouter();
  const { user, logout } = useAuth();

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      router.push('/login');
      return;
    }
    fetchStats();
  }, [user, router]);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const adminSections = [
    {
      title: 'PRODUCTS',
      stats: `${stats.products.value} items`,
      link: '/admin/products',
      description: 'Manage products, inventory, and categories'
    },
    {
      title: 'ORDERS',
      stats: `${stats.orders.value} orders`,
      link: '/admin/orders',
      description: 'Process and manage customer orders'
    },
    {
      title: 'USERS',
      stats: `${stats.users.value} users`,
      link: '/admin/users',
      description: 'Manage user accounts and permissions'
    },
    {
      title: 'REVENUE',
      stats: stats.revenue.value,
      link: '/admin/revenue',
      description: 'View financial reports and analytics'
    },
    {
      title: 'STORES',
      stats: `${stats.stores?.value || 0} locations`,
      link: '/admin/stores',
      description: 'Manage store locations and details'
    },
    {
      title: 'GIFT CARDS',
      stats: `${stats.giftCards?.value || 0} cards`,
      link: '/admin/gift-cards',
      description: 'Manage gift cards and redemptions'
    },
    {
      title: 'COUPONS',
      stats: `${stats.coupons?.value || 0} coupons`,
      link: '/admin/coupons',
      description: 'Manage discount coupons and promotions'
    },
    {
      title: 'CONTACTS',
      stats: 'Messages',
      link: '/admin/contacts',
      description: 'Customer inquiries and support'
    }
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans px-6 py-10 -mt-16">
      
      {/* Header */}
      <div className="mb-10 flex justify-between items-center">
        <h2 className="text-sm tracking-[0.4em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 font-bold">
          ADMIN DASHBOARD
        </h2>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2 rounded-lg shadow-lg transition-all duration-300 uppercase tracking-wide"
        >
          <FiLogOut size={16} /> Logout
        </button>
      </div>

      {/* GRID */}
      <div className="grid gap-6 grid-cols-3">
        {adminSections.map((section) => (
          <Link key={section.title} href={section.link}>
            {/* GOLD BORDER WRAPPER */}
            <div className="group relative h-full rounded-2xl p-[1px] 
              bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600
              opacity-80 hover:opacity-100 transition-all duration-300"
            >
              {/* CARD */}
              <div className="h-full p-6 rounded-2xl 
                bg-[#111] border border-white/10
                transition-all duration-300 
                hover:-translate-y-1 
                group-hover:shadow-[0_0_20px_rgba(255,215,0,0.25)]
                cursor-pointer overflow-hidden relative"
              >
                {/* Neon Glow Background */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 
                  bg-gradient-to-br from-yellow-400/5 via-amber-500/5 to-yellow-600/5 blur-xl"
                />

                {/* Content */}
                <div className="relative z-10">
                  {/* Top */}
                  <div className="flex justify-between items-start mb-6">
                    <h2 className="text-xs tracking-[0.3em] text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-600 font-bold">
                      {section.title}
                    </h2>

                    <FiArrowRight
                      size={18}
                      className="opacity-0 group-hover:opacity-100 transition-all text-yellow-400"
                    />
                  </div>

                  {/* Stats */}
                  <div className="mb-4">
                    <h3 className="text-2xl font-bold text-white tracking-wide">
                      {section.stats}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-400 leading-relaxed">
                    {section.description}
                  </p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-12 text-xs text-gray-500 tracking-[0.3em]">
        LAST UPDATED: {new Date().toLocaleDateString()}
      </div>
    </div>
  );
}