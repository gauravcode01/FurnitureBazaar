// This script adds sample purchase counts to existing products for testing
// Run with: node src/scripts/addSamplePurchaseCounts.js

import { connectToDB } from '../lib/mongodb.js';
import Product from '../models/Product.js';

async function addSamplePurchaseCounts() {
  try {
    console.log('Connecting to database...');
    await connectToDB();
    console.log('Connected to database');

    // Get all products
    const products = await Product.find({});
    console.log(`Found ${products.length} products`);

    if (products.length === 0) {
      console.log('No products found');
      process.exit(0);
    }

    // Add random purchase counts to products
    const updates = [];
    for (const product of products) {
      // Generate random purchase count between 0 and 50
      const purchaseCount = Math.floor(Math.random() * 51);
      
      updates.push({
        updateOne: {
          filter: { _id: product._id },
          update: { $set: { purchaseCount: purchaseCount } }
        }
      });
    }

    // Bulk update all products
    const result = await Product.bulkWrite(updates);
    console.log(`Updated ${result.modifiedCount} products with sample purchase counts`);

    // Show some examples
    const updatedProducts = await Product.find({}).sort({ purchaseCount: -1 }).limit(5);
    console.log('\nTop 5 trending products:');
    updatedProducts.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name} - ${product.purchaseCount} purchases`);
    });

    console.log('\nSample purchase counts added successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error adding sample purchase counts:', error);
    process.exit(1);
  }
}

addSamplePurchaseCounts();
