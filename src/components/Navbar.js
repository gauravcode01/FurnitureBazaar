'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FiMenu, FiSearch, FiShoppingBag, FiX, FiUser, FiHeart } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import Logo from './Logo';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user } = useAuth();
  const { cart, wishlist } = useCart();

  const cartItemCount = cart.reduce((total, item) => total + (Number(item.quantity) || 0), 0);
  const wishlistCount = wishlist.length;

  const navigationLinks = [
    { href: '/products', label: 'SHOP' },
    { href: '/categories', label: 'CATEGORIES' },
    { href: '/about', label: 'ABOUT' },
    { href: '/contact', label: 'CONTACT' },
  ];

  // ✅ Flags
  const showUserMenu = !user || (user && user.role !== 'admin'); // normal user or not logged in
  const showAdminMenu = user && user.role === 'admin';           // admin

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-black/60 border-b border-white/10 shadow-[0_0_25px_rgba(0,255,255,0.08)]">

      {/* Neon Glow Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute w-[300px] h-[300px] bg-cyan-500/10 blur-3xl left-10 top-0"></div>
        <div className="absolute w-[250px] h-[250px] bg-purple-500/10 blur-3xl right-10 top-0"></div>
      </div>

      <div className="relative max-w-screen-xl mx-auto border-b border-white/5">
        <div className="h-16 px-4 md:px-8 flex items-center justify-between text-white">

          {/* Logo */}
          <Link href="/" className="hover:opacity-80 transition">
            <Logo />
          </Link>

          {/* Center Links - only for normal user or not logged in */}
          {showUserMenu && (
            <div className="hidden lg:flex items-center justify-center space-x-10">
              {navigationLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-[11px] tracking-[0.25em] font-semibold text-white/80 hover:text-cyan-400 transition-all duration-300 hover:scale-105"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          {/* Right Icons */}
          <div className="flex items-center space-x-5">

            {/* Icons only for normal user or not logged in */}
            {showUserMenu && (
              <>
                <Link href="/products" className="hover:text-cyan-400 transition">
                  <FiSearch size={18} />
                </Link>

                <Link href="/wishlist" className="relative hover:text-cyan-400 transition">
                  <FiHeart size={18} />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-cyan-500 text-black text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-bold shadow-md">
                      {wishlistCount > 99 ? '99+' : wishlistCount}
                    </span>
                  )}
                </Link>

                <Link href="/cart" className="relative hover:text-cyan-400 transition">
                  <FiShoppingBag size={18} />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-cyan-500 text-black text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-bold shadow-md">
                      {cartItemCount > 99 ? '99+' : cartItemCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            {/* Profile icon */}
            {user && (
              <Link
                href={showAdminMenu ? '/admin' : '/profile'}
                className="hover:text-cyan-400 transition"
              >
                <FiUser size={18} />
              </Link>
            )}

            {!user && (
              <Link href="/login" className="hover:text-cyan-400 transition">
                <FiUser size={18} />
              </Link>
            )}

            {/* Mobile Menu Button */}
            {showUserMenu && (
              <button
                onClick={() => setIsMenuOpen(true)}
                className="lg:hidden hover:text-cyan-400 transition"
                aria-label="Menu"
              >
                <FiMenu size={20} />
              </button>
            )}

          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && showUserMenu && (
        <div className="fixed inset-0 z-50 backdrop-blur-xl bg-black/90 text-white">
          <div className="h-16 px-4 md:px-8 flex items-center justify-between border-b border-white/10">
            <Link href="/" className="hover:opacity-80 transition">
              <Logo />
            </Link>
            <button
              onClick={() => setIsMenuOpen(false)}
              className="hover:text-cyan-400 transition"
            >
              <FiX size={22} />
            </button>
          </div>

          <div className="px-6 py-10 space-y-8">

            {/* Navigation links */}
            <div className="space-y-5">
              {navigationLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block text-lg tracking-[0.2em] font-semibold text-white/80 hover:text-cyan-400 transition"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Utility Links */}
            <div className="pt-6 space-y-5 border-t border-white/10">
              <Link href="/wishlist" className="block hover:text-cyan-400 transition">
                WISHLIST {wishlistCount > 0 && `(${wishlistCount})`}
              </Link>

              <Link href="/cart" className="block hover:text-cyan-400 transition">
                CART {cartItemCount > 0 && `(${cartItemCount})`}
              </Link>

              <Link href="/products" className="block hover:text-cyan-400 transition">
                SEARCH
              </Link>
            </div>

            {/* Profile / Admin */}
            <div className="pt-6 space-y-5 border-t border-white/10">
              {showUserMenu && (
                <>
                  <Link href="/profile" className="block hover:text-cyan-400 transition">
                    PROFILE
                  </Link>
                  <Link href="/orders" className="block hover:text-cyan-400 transition">
                    MY ORDERS
                  </Link>
                </>
              )}
              {showAdminMenu && (
                <Link href="/admin" className="block text-red-400 hover:text-red-300 transition">
                  ADMIN DASHBOARD
                </Link>
              )}
            </div>

            {/* Footer */}
            <div className="absolute bottom-8 left-6 right-6 text-center">
              <p className="text-[10px] text-white/40 tracking-wider">
                © {new Date().getFullYear()} FURNITUREBAZAAR
              </p>
            </div>

          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;