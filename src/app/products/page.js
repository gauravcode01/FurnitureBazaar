'use client';

// Note: Metadata should be moved to a separate metadata file or parent layout
// for client components. For now, we'll handle SEO via other means.

import { Suspense } from 'react';
import ProductsContent from './ProductsContent';
import ProductsLoading from './ProductsLoading';

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsLoading />}>
      <ProductsContent />
    </Suspense>
  );
}
