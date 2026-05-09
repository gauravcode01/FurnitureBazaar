import { NextResponse } from 'next/server';
import { connectToDB } from '@/lib/mongodb';
import { getSessionUser } from '@/lib/auth';
import Order from '@/models/Order';

import OrderHistory from '@/models/OrderHistory';
import Product from '@/models/Product';

export async function GET(request, context) {
  try {
    // Check authentication
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Connect to database
    await connectToDB();

    const params = await context.params;
    const { id } = params;

    // Find the order
    const order = await Order.findById(id)
      .populate('items.product', 'name images price');

    // Check if order exists
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Check if the order belongs to the user or if user is admin
    if (order.user.toString() !== user._id.toString() && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

export async function PATCH(request, context) {
  try {
    // Check authentication
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Connect to database
    await connectToDB();

    const params = await context.params;
    const { id } = params;
    const { status } = await request.json();

    // Check if the action is cancellation
    if (status !== 'cancelled') {
        return NextResponse.json(
            { error: 'Users can only update status to cancelled' },
            { status: 400 }
        );
    }

    // Find the order
    const order = await Order.findById(id);

    // Check if order exists
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Check if the order belongs to the user
    if (order.user.toString() !== user._id.toString()) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Check if the order can be cancelled (only pending or processing)
    const allowedStatuses = ['pending', 'processing'];
    if (!allowedStatuses.includes(order.status)) {
      return NextResponse.json(
        { error: `Order cannot be cancelled. Current status: ${order.status}` },
        { status: 400 }
      );
    }

    const previousStatus = order.status;

    // Update order status
    order.status = 'cancelled';
    await order.save();

    // Create order history entry
    const orderHistory = new OrderHistory({
      order: order._id,
      status: 'cancelled',
      previousStatus,
      updatedBy: user._id,
      updatedAt: new Date(),
      note: 'Order cancelled by user'
    });
    await orderHistory.save();

    // Restore stock for each item
    await order.populate('items.product');
    for (const item of order.items) {
      if (item.product) {
        const product = await Product.findById(item.product);
        if (product) {
          product.stock += item.quantity;
          await product.save();
        }
      }
    }

    return NextResponse.json({
      message: 'Order cancelled successfully',
      order: {
        _id: order._id,
        status: order.status,
        updatedAt: order.updatedAt
      }
    });

  } catch (error) {
    console.error('Error cancelling order:', error);
    return NextResponse.json(
      { error: 'Failed to cancel order' },
      { status: 500 }
    );
  }
}
