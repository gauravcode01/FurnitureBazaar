'use client';

// Note: For client components, metadata should be handled differently
// The metadata function has been moved to a separate server component approach

import { use, useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiHeart, FiMinus, FiPlus } from 'react-icons/fi';
import { useCart } from '@/context/CartContext';
import { toast } from 'react-hot-toast';
import Breadcrumb from '@/components/SEO/Breadcrumb';
import StructuredData from '@/components/SEO/StructuredData';
import { generateProductStructuredData, generateBreadcrumbStructuredData } from '@/lib/seo';

export default function ProductDetailPage({ params }) {
  const resolvedParams = use(params);
  const scrollRef = useRef(null);
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [showInfo, setShowInfo] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useCart();
  const productInWishlist = product ? isInWishlist(product._id) : false;

  useEffect(() => {
    const fetchProductAndRelated = async () => {
      try {
        setLoading(true);

        // Extract product ID from slug (last part after the last hyphen)
        const slug = resolvedParams.slug;
        const productId = slug.split('-').pop();

        // Fetch product by ID
        const productResponse = await fetch(`/api/products/${productId}`);
        if (!productResponse.ok) {
          throw new Error('Product not found');
        }
        const productData = await productResponse.json();
        setProduct(productData);

        // Fetch related products
        const relatedResponse = await fetch(`/api/products?category=${productData.category}&limit=4`);
        const relatedData = await relatedResponse.json();
        const related = relatedData.filter(p => p._id !== productData._id).slice(0, 4);

        setRelatedProducts(related);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProductAndRelated();
  }, [resolvedParams.slug]);

  const handleAddToCart = async () => {
    if (product.stock === 0) {
      toast.error('This product is out of stock');
      return;
    }

    try {
      const success = await addToCart(product, quantity);
      if (success) {
        toast.success(`Added ${quantity} item${quantity > 1 ? 's' : ''} to cart`);
      } else {
        toast.error('Failed to add to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error(error.message || 'Failed to add to cart');
    }
  };

  const handleWishlistToggle = async () => {
    try {
      if (productInWishlist) {
        await removeFromWishlist(product._id);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist(product);
        toast.success('Added to wishlist');
      }
    } catch (error) {
      console.error('Error updating wishlist:', error);
      toast.error('Failed to update wishlist');
    }
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) =>
      prev === product.images.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? product.images.length - 1 : prev - 1
    );
  };

  const increaseQuantity = () => {
    if (quantity < product.stock) {
      setQuantity(prev => prev + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white pt-6 md:pt-8 lg:pt-10">
        <div className="px-4 py-4 border-b border-black/5 max-w-screen-xl mx-auto">
          <div className="h-4 bg-gray-200 rounded w-32" />
        </div>

        <div className="max-w-screen-xl mx-auto mt-6 md:mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
            <div className="relative p-4">
              <div className="relative aspect-square w-full bg-gray-200 rounded" />
              <div className="flex gap-2 mt-2 px-4 overflow-x-auto">
                {[1, 2, 3, 4].map((_, index) => (
                  <div key={index} className="w-16 h-16 bg-gray-200 rounded flex-shrink-0" />
                ))}
              </div>
            </div>

            <div className="p-6 md:p-8 lg:p-10 pt-8 md:pt-10 lg:pt-12">
              <div className="mb-6">
                <div className="h-4 bg-gray-200 rounded w-24 mb-2" />
                <div className="h-8 bg-gray-200 rounded w-64" />
              </div>
              <div className="mb-6">
                <div className="h-6 bg-gray-200 rounded w-32" />
              </div>
              <div className="space-y-3 mb-8">
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-light mb-4">Product Not Found</h1>
          <p className="text-gray-600 mb-8">{error}</p>
          <Link
            href="/products"
            className="inline-block px-8 py-3 bg-black text-white uppercase text-xs tracking-wider hover:bg-gray-900 transition-colors"
          >
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const discountedPrice = product.discount > 0
    ? ((product.price * (100 - product.discount)) / 100).toLocaleString('en-IN')
    : null;

  // Generate breadcrumb data
  const breadcrumbItems = [
    { name: 'Home', href: '/' },
    { name: 'Products', href: '/products' },
    { name: product.category, href: `/products?category=${product.category}` },
    { name: product.name, href: `/products/${resolvedParams.slug}` }
  ];

  return (
    <>
      {/* SEO Structured Data */}
      <StructuredData data={generateProductStructuredData(product)} />
      <StructuredData data={generateBreadcrumbStructuredData(breadcrumbItems)} />

      <div className="min-h-screen bg-white pt-6 md:pt-8 lg:pt-10">
        {/* Breadcrumb Navigation */}
        <div className="px-4 py-4 border-b border-black/5 max-w-screen-xl mx-auto">
          <Breadcrumb items={breadcrumbItems} />
        </div>

        {/* Main Product Layout */}
        <div className="max-w-screen-xl mx-auto mt-6 md:mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
            {/* Left Side - Product Images */}
            <div className="relative p-4">
              {/* Main Image */}
              <div className="relative aspect-square w-full">
                <Image
                  src={product.images[currentImageIndex]}
                  alt={`${product.name} - Image ${currentImageIndex + 1}`}
                  fill
                  className="object-cover"
                  priority={true}
                  sizes="(max-width: 768px) 100vw, 50vw"
                />

                {/* Image Navigation Arrows */}
                {product.images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white"
                      aria-label="Previous image"
                    >
                      <FiChevronLeft size={20} />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white"
                      aria-label="Next image"
                    >
                      <FiChevronRight size={20} />
                    </button>
                  </>
                )}

                {/* Discount Tag */}
                {product.discount > 0 && (
                  <div className="absolute top-2 left-2 bg-black text-white text-[10px] sm:text-xs px-2 sm:px-3 py-1 uppercase tracking-wider">
                    {product.discount}% Off
                  </div>
                )}

                {/* Out of Stock Indicator */}
                {product.stock <= 10 && product.stock > 0 && (
                  <div className="absolute top-2 right-2 bg-orange-500 text-white text-[10px] sm:text-xs px-2 sm:px-3 py-1 uppercase tracking-wider">
                    Low Stock
                  </div>
                )}

                {product.stock === 0 && (
                  <div className="absolute top-2 right-2 bg-red-500 text-white text-[10px] sm:text-xs px-2 sm:px-3 py-1 uppercase tracking-wider">
                    Out of Stock
                  </div>
                )}
              </div>

              {/* Thumbnail Images */}
              {product.images.length > 1 && (
                <div className="flex gap-2 mt-2 px-4 overflow-x-auto">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`w-16 h-16 flex-shrink-0 border-2 ${
                        currentImageIndex === index ? 'border-black' : 'border-gray-200'
                      }`}
                    >
                      <Image
                        src={image}
                        alt={`${product.name} thumbnail ${index + 1}`}
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Side - Product Info */}
            <div className="p-6 md:p-8 lg:p-10 pt-8 md:pt-10 lg:pt-12">
              {/* Product Category and Name */}
              <div className="mb-6">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{product.category}</p>
                <h1 className="text-2xl font-light">{product.name}</h1>
              </div>

              {/* Price */}
              <div className="mb-6">
                {discountedPrice ? (
                  <div className="flex items-baseline gap-3">
                    <p className="text-xl font-light">₹{discountedPrice}</p>
                    <p className="text-sm text-gray-500 line-through">₹{product.price.toLocaleString('en-IN')}</p>
                  </div>
                ) : (
                  <p className="text-xl font-light">₹{product.price.toLocaleString('en-IN')}</p>
                )}
              </div>

              {/* Description */}
              <div className="mb-8">
                <p className="text-sm text-gray-700 leading-relaxed">{product.description}</p>
              </div>

              {/* Quantity Selector */}
              <div className="mb-6">
                <p className="text-xs uppercase tracking-wider mb-3">Quantity</p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-gray-300">
                    <button
                      onClick={decreaseQuantity}
                      disabled={quantity <= 1}
                      className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label="Decrease quantity"
                    >
                      <FiMinus size={16} />
                    </button>
                    <span className="px-4 py-2 min-w-[60px] text-center">{quantity}</span>
                    <button
                      onClick={increaseQuantity}
                      disabled={quantity >= product.stock}
                      className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label="Increase quantity"
                    >
                      <FiPlus size={16} />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500">
                    {product.stock} available
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-4 mb-8">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className="w-full py-3 bg-black text-white uppercase text-xs tracking-wider hover:bg-gray-900 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>

                <button
                  onClick={handleWishlistToggle}
                  className="w-full py-3 border border-black text-black uppercase text-xs tracking-wider hover:bg-black hover:text-white transition-colors flex items-center justify-center gap-2"
                >
                  <FiHeart size={16} className={productInWishlist ? 'fill-current' : ''} />
                  {productInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                </button>
              </div>

              {/* Product Details */}
              <div className="border-t border-gray-200 pt-6">
                <button
                  onClick={() => setShowInfo(!showInfo)}
                  className="w-full text-left text-xs uppercase tracking-wider mb-4 flex justify-between items-center"
                >
                  Product Details
                  <span className={`transform transition-transform ${showInfo ? 'rotate-180' : ''}`}>
                    ↓
                  </span>
                </button>

                {showInfo && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-xs text-gray-600 space-y-2"
                  >
                    <p><strong>Category:</strong> {product.category}</p>
                    <p><strong>Stock:</strong> {product.stock} units available</p>
                    <p><strong>Free delivery</strong> across India</p>
                    <p><strong>Easy returns</strong> within 30 days</p>
                    <p><strong>Warranty:</strong> 1 year manufacturer warranty</p>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="max-w-screen-xl mx-auto px-4 py-16">
            <h2 className="text-xl font-light mb-8 text-center">You might also like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((relatedProduct) => (
                <Link
                  key={relatedProduct._id}
                  href={`/products/${relatedProduct.slug || `${relatedProduct.name.toLowerCase().replace(/\s+/g, '-')}-${relatedProduct._id}`}`}
                  className="group"
                >
                  <div className="relative aspect-square mb-3">
                    <Image
                      src={relatedProduct.images[0]}
                      alt={relatedProduct.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {relatedProduct.discount > 0 && (
                      <div className="absolute top-2 left-2 bg-black text-white text-xs px-2 py-1 uppercase tracking-wider">
                        {relatedProduct.discount}% Off
                      </div>
                    )}
                  </div>
                  <h3 className="text-sm font-light mb-1">{relatedProduct.name}</h3>
                  <div className="flex items-baseline gap-2">
                    {relatedProduct.discount > 0 ? (
                      <>
                        <p className="text-sm font-light">
                          ₹{((relatedProduct.price * (100 - relatedProduct.discount)) / 100).toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs text-gray-500 line-through">
                          ₹{relatedProduct.price.toLocaleString('en-IN')}
                        </p>
                      </>
                    ) : (
                      <p className="text-sm font-light">₹{relatedProduct.price.toLocaleString('en-IN')}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
