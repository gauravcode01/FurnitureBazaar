import { NextResponse } from 'next/server';
import { connectToDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import User from '@/models/User';
import Product from '@/models/Product';
import GiftCard from '@/models/GiftCard';
import { getSessionUser } from '@/lib/auth';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { generateOrderNumber } from '@/lib/orderUtils';
import mongoose from 'mongoose';

export async function POST(request) {
  try {
    // Ensure proper headers
    const contentType = request.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      return NextResponse.json(
        { error: 'Content-Type must be application/json' },
        { status: 400 }
      );
    }

    // Check authentication
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Connect to database
    try {
      await connectToDB();
    } catch (dbError) {
      console.error('Database connection error:', dbError);
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      );
    }

    // Parse request body with error handling
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    const {
      items,
      total,
      subtotal,
      shippingAddress,
      paymentMethod = 'cod',
      paymentId = null,
      giftCardCode = null,
      giftCardAmount = 0,
      couponCode = null,
      couponDiscount = 0
    } = body;

    // Detailed validation
    if (!Array.isArray(items)) {
      return NextResponse.json(
        { error: 'Items must be an array' },
        { status: 400 }
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: 'Order must contain at least one item' },
        { status: 400 }
      );
    }

    // Allow zero total only when using gift card payment
    if (typeof total !== 'number' || (total <= 0 && paymentMethod !== 'giftcard')) {
      return NextResponse.json(
        { error: 'Invalid total amount' },
        { status: 400 }
      );
    }

    // Validate subtotal
    if (typeof subtotal !== 'number' || subtotal < 0) {
      return NextResponse.json(
        { error: 'Invalid subtotal amount' },
        { status: 400 }
      );
    }

    if (!shippingAddress || typeof shippingAddress !== 'string') {
      return NextResponse.json(
        { error: 'Shipping address is required' },
        { status: 400 }
      );
    }

    // Validate each item
    for (const item of items) {
      if (!item._id) {
        console.error('Missing item ID:', item);
        return NextResponse.json(
          { error: 'Missing item ID' },
          { status: 400 }
        );
      }
      if (!item.quantity || typeof item.quantity !== 'number' || item.quantity <= 0) {
        console.error('Invalid quantity:', item);
        return NextResponse.json(
          { error: 'Invalid item quantity' },
          { status: 400 }
        );
      }
      if (!item.price || typeof item.price !== 'number' || item.price <= 0) {
        console.error('Invalid price:', item);
        return NextResponse.json(
          { error: 'Invalid item price' },
          { status: 400 }
        );
      }
      if (!item.name || typeof item.name !== 'string') {
        console.error('Invalid name:', item);
        return NextResponse.json(
          { error: 'Invalid item name' },
          { status: 400 }
        );
      }
      if (!Array.isArray(item.images) || item.images.length === 0) {
        console.error('Invalid images:', item);
        return NextResponse.json(
          { error: 'Invalid item images' },
          { status: 400 }
        );
      }
    }

    // Multi-step session/transaction handling
    let session = null;
    let transactionsSupported = true;

    // Check if we are on a standalone instance by URI or environment
    const isLocalhost = process.env.MONGODB_URI?.includes('localhost') || process.env.MONGODB_URI?.includes('127.0.0.1');
    if (isLocalhost && !process.env.MONGODB_URI?.includes('replicaSet')) {
      console.log('Skipping transactions on standalone localhost instance');
      transactionsSupported = false;
    }

    if (transactionsSupported) {
      try {
        session = await mongoose.startSession();
        try {
          session.startTransaction();
          console.log('MongoDB transaction started');
        } catch (transError) {
          console.warn('MongoDB transactions not supported by server. Falling back.', transError.message);
          await session.endSession();
          session = null;
          transactionsSupported = false;
        }
      } catch (sessionError) {
        console.warn('Failed to start MongoDB session. Falling back.', sessionError.message);
        session = null;
        transactionsSupported = false;
      }
    }

    let order = null;
    try {
      // Step 1: Stock Validation and Update
      for (const item of items) {
        // Perform queries without session if transactions are not supported
        const query = Product.findById(item._id);
        const product = session ? await query.session(session) : await query;

        if (!product) {
          if (session) { await session.abortTransaction(); await session.endSession(); }
          return NextResponse.json({ error: `Product not found: ${item.name}` }, { status: 404 });
        }

        if (product.stock < item.quantity) {
          if (session) { await session.abortTransaction(); await session.endSession(); }
          return NextResponse.json({
            error: `Insufficient stock for ${item.name}. Available: ${product.stock}, Requested: ${item.quantity}`
          }, { status: 400 });
        }

        // Update product stock and purchase count
        product.stock -= item.quantity;
        product.purchaseCount = (product.purchaseCount || 0) + item.quantity;
        
        if (session) {
          await product.save({ session });
        } else {
          await product.save();
        }
      }

      // Step 2: Gift Card Redemption
      let giftCardData = null;
      if (giftCardCode && giftCardAmount > 0) {
        const giftCardQuery = GiftCard.findOne({ code: giftCardCode });
        const giftCard = session ? await giftCardQuery.session(session) : await giftCardQuery;

        if (!giftCard) {
          if (session) { await session.abortTransaction(); await session.endSession(); }
          return NextResponse.json({ error: 'Gift card not found' }, { status: 404 });
        }

        if (!giftCard.isValid()) {
          if (session) { await session.abortTransaction(); await session.endSession(); }
          return NextResponse.json({ error: 'Gift card is not valid' }, { status: 400 });
        }

        if (giftCard.balance < giftCardAmount) {
          if (session) { await session.abortTransaction(); await session.endSession(); }
          return NextResponse.json({ error: 'Insufficient gift card balance' }, { status: 400 });
        }

        giftCardData = giftCard;
      }

      // Step 3: Create and Save Order
      const orderNumber = await generateOrderNumber();
      order = new Order({
        user: user._id,
        items: items.map(item => ({
          product: item._id,
          quantity: item.quantity,
          price: item.price,
          originalPrice: item.originalPrice || item.price,
          discount: item.discount || 0,
          name: item.name,
          image: item.images[0]
        })),
        total,
        subtotal: subtotal || total,
        shippingAddress,
        orderNumber,
        status: 'pending',
        paymentMethod,
        paymentStatus: paymentId ? 'paid' : 'pending',
        paymentId,
        giftCardCode,
        giftCardAmount,
        couponCode,
        couponDiscount,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const savedOrder = session ? await order.save({ session }) : await order.save();

      // Step 4: Finalize Gift Card
      if (giftCardData && giftCardAmount > 0) {
        giftCardData.balance -= giftCardAmount;
        if (giftCardData.balance === 0) {
          giftCardData.status = 'redeemed';
          giftCardData.redeemedAt = new Date();
        }
        if (!giftCardData.redeemedBy) giftCardData.redeemedBy = user._id;
        giftCardData.orderIds.push(savedOrder._id);

        if (session) {
          await giftCardData.save({ session });
        } else {
          await giftCardData.save();
        }
      }

      // Commit the transaction if we have a session
      if (session) {
        await session.commitTransaction();
        await session.endSession();
      }

      console.log('Order created successfully:', savedOrder._id);

      // Async email (non-blocking)
      User.findById(user._id).then(userDetails => {
        if (userDetails && userDetails.email) {
          sendOrderConfirmationEmail(userDetails.email, userDetails.name || 'Valued Customer', savedOrder)
            .catch(e => console.error('Email error:', e));
        }
      });

      return new NextResponse(JSON.stringify(savedOrder), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      });

    } catch (saveError) {
      if (session) {
        if (session.inTransaction()) await session.abortTransaction();
        await session.endSession();
      }

      console.error('Error saving order:', {
        error: saveError.message,
        orderData: order ? { id: order._id, total: order.total } : 'Order not created'
      });
      throw saveError;
    }
  } catch (error) {
    console.error('POST /api/orders error:', error);
    return new NextResponse(
      JSON.stringify({
        error: error.message || 'Failed to create order',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      }),
      { status: error.status || 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

export async function PUT(request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

    await connectToDB();
    const body = await request.json();
    const { orderId, paymentId } = body;

    if (!orderId || !paymentId) return NextResponse.json({ error: 'Missing IDs' }, { status: 400 });

    const order = await Order.findById(orderId);
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    if (order.user.toString() !== user._id.toString()) return NextResponse.json({ error: 'Not authorized' }, { status: 403 });

    order.paymentStatus = 'paid';
    order.paymentId = paymentId;
    order.updatedAt = new Date();
    await order.save();

    return NextResponse.json({ success: true, order });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}