'use client';

import { useCart } from '@/context/CartContext';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiX, FiShoppingBag } from 'react-icons/fi';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'react-hot-toast';

function WishlistPage() {
  const router = useRouter();
  const { wishlist, removeFromWishlist, addToCart, isLoggedIn } = useCart();
  const [addingToCart, setAddingToCart] = useState({});
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    setLoading(false);
  }, []);

  const handleAddToCart = async (product) => {
    if (product.stock === 0) {
      toast.error('This product is out of stock');
      return;
    }

    setAddingToCart(prev => ({ ...prev, [product._id]: true }));
    try {
      const success = await addToCart(product);
      if (success) {
        toast.success('Added to cart');
      } else {
        toast.error('Failed to add to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error(error.message || 'Failed to add to cart');
    } finally {
      setAddingToCart(prev => ({ ...prev, [product._id]: false }));
    }
  };

  const handleRemoveFromWishlist = async (productId) => {
    try {
      const success = await removeFromWishlist(productId);
      if (success) {
        toast.success('Removed from wishlist');
      } else {
        toast.error('Failed to remove from wishlist');
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      toast.error('Failed to remove from wishlist');
    }
  };

  if (!mounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-cyan-400">
        <div className="text-sm tracking-[0.3em] animate-pulse">LOADING...</div>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="min-h-screen bg-black pt-20 text-white">
        <div className="max-w-6xl mx-auto px-4 xl:px-0 py-16">
          <div className="text-center">
            <h2 className="text-xl font-bold mb-6 text-cyan-400">YOUR WISHLIST IS EMPTY</h2>
            <p className="text-sm text-gray-400 mb-10 max-w-lg mx-auto">
              Save your favorite items to create your personal selection.
            </p>
            <Link
              href="/products"
              className="inline-block px-8 py-3 bg-cyan-500 text-black font-semibold uppercase text-xs tracking-wider hover:bg-cyan-400 transition-all duration-300 shadow-[0_0_10px_cyan]"
            >
              Shop New Collection
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-20 text-white">
      <div className="max-w-6xl mx-auto px-4 xl:px-0 py-12">
        <h1 className="text-2xl font-bold mb-2 text-center text-cyan-400 tracking-widest">WISHLIST</h1>
        <p className="text-sm text-center text-gray-400 mb-10">
          {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-8">
          {wishlist.map((product) => (
            <div
              key={product._id}
              className="group bg-[#0a0a0a] border border-gray-800 rounded-xl p-3 transition-all duration-300 hover:border-cyan-400 hover:shadow-[0_0_15px_rgba(0,255,255,0.5)]"
            >
              {/* Image */}
              <div
                className="relative aspect-square mb-3 cursor-pointer overflow-hidden rounded-lg"
                onClick={() => router.push(`/products/${product._id}`)}
              >
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110 group-hover:opacity-70"
                />

                {/* Overlay Content */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition duration-300 flex flex-col justify-center items-center text-center px-2">
                  <p className="text-xs text-gray-300">{product.category}</p>
                  <p className="text-sm font-semibold text-white mt-1">{product.name}</p>
                </div>

                {product.discount > 0 && (
                  <div className="absolute top-2 left-2 bg-cyan-500 text-black text-xs px-2 py-1 rounded">
                    {product.discount}% OFF
                  </div>
                )}

                {product.stock === 0 ? (
                  <div className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                    Out
                  </div>
                ) : product.stock <= 5 && (
                  <div className="absolute top-2 right-2 bg-yellow-500 text-black text-xs px-2 py-1 rounded">
                    Low
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="space-y-1">
                <h3 className="text-sm font-semibold">{product.name}</h3>

                <div className="flex justify-between items-center text-xs text-gray-400">
                  <span>{product.category}</span>
                  {product.stock <= 5 && product.stock !== 0 && (
                    <span className="text-yellow-400">Only {product.stock}</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {product.discount > 0 ? (
                    <>
                      <p className="text-sm font-bold text-cyan-400">
                        ₹{((product.price * (100 - product.discount)) / 100).toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs line-through text-gray-500">
                        ₹{product.price.toLocaleString('en-IN')}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm font-bold text-cyan-400">
                      ₹{product.price.toLocaleString('en-IN')}
                    </p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-between items-center mt-3">
                <button
                  onClick={() => handleRemoveFromWishlist(product._id)}
                  className="text-xs flex items-center gap-1 text-red-400 hover:text-red-300"
                >
                  <FiX /> Remove
                </button>

                <button
                  onClick={() => handleAddToCart(product)}
                  disabled={addingToCart[product._id] || product.stock === 0}
                  className="text-xs flex items-center gap-1 bg-cyan-500 text-black px-3 py-1 rounded hover:bg-cyan-400 transition disabled:opacity-50"
                >
                  <FiShoppingBag />
                  {addingToCart[product._id] ? 'Adding...' : 'Add'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Continue Shopping */}
        <div className="mt-16 text-center">
          <Link
            href="/products"
            className="inline-block px-10 py-3 border border-cyan-400 text-cyan-400 uppercase text-xs tracking-wider font-semibold rounded-full transition-all duration-300 hover:bg-cyan-400 hover:text-black hover:shadow-[0_0_20px_cyan]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default WishlistPage;