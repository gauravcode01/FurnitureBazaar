'use client';

import Link from 'next/link';
import { FiChevronRight } from 'react-icons/fi';

/**
 * Breadcrumb navigation component
 * @param {Array} items - Array of breadcrumb items with name and href
 * @param {string} className - Additional CSS classes
 * @returns {JSX.Element} Breadcrumb navigation
 */
export default function Breadcrumb({ items, className = '' }) {
  if (!items || items.length === 0) return null;

  return (
    <nav 
      className={`flex items-center space-x-2 text-sm text-gray-600 ${className}`}
      aria-label="Breadcrumb"
    >
      {items.map((item, index) => (
        <div key={index} className="flex items-center">
          {index > 0 && (
            <FiChevronRight 
              size={14} 
              className="mx-2 text-gray-400" 
              aria-hidden="true"
            />
          )}
          {index === items.length - 1 ? (
            <span 
              className="text-gray-900 font-medium"
              aria-current="page"
            >
              {item.name}
            </span>
          ) : (
            <Link 
              href={item.href}
              className="hover:text-gray-900 transition-colors"
            >
              {item.name}
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
}
