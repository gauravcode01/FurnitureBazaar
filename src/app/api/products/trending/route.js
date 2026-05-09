import { NextResponse } from 'next/server';
import { connectToDB } from '@/lib/mongodb';
import Product from '@/models/Product';

// Get trending products based on purchase count
export async function GET() {
  try {
    await connectToDB();
    
    // Fetch trending products:
    // - Only published products
    // - Only products with stock > 0
    // - Sort by purchaseCount in descending order
    // - Limit to 10 products
    const trendingProducts = await Product.find({
      isPublished: true,
      stock: { $gt: 0 }
    })
    .sort({ purchaseCount: -1, createdAt: -1 }) // Secondary sort by creation date for products with same purchase count
    .limit(10);

    return NextResponse.json(trendingProducts);
  } catch (error) {
    console.error('Error fetching trending products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trending products' },
      { status: 500 }
    );
  }
}
