import { NextResponse } from 'next/server';
import { connectToDB } from '@/lib/mongodb';
import { getSessionUser } from '@/lib/auth';
import Order from '@/models/Order';
import User from '@/models/User';
import Product from '@/models/Product';
import Newsletter from '@/models/Newsletter';
import GiftCard from '@/models/GiftCard';
import Coupon from '@/models/Coupon';
import Store from '@/models/Store';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectToDB();

    const now = new Date();
    const thirtyDaysAgo = new Date(now.setDate(now.getDate() - 30));

    const currentMonthStats = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: null,
          revenue: { $sum: '$total' },
          orderCount: { $sum: 1 }
        }
      }
    ]);

    const previousMonthStart = new Date(thirtyDaysAgo);
    previousMonthStart.setDate(previousMonthStart.getDate() - 30);

    const previousMonthStats = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: previousMonthStart,
            $lt: thirtyDaysAgo
          }
        }
      },
      {
        $group: {
          _id: null,
          revenue: { $sum: '$total' },
          orderCount: { $sum: 1 }
        }
      }
    ]);

    // USERS FIX 🔥
    const allUsers = await User.find({});
    const totalUsers = allUsers.length;

    const currentUsers = allUsers.filter(
      u => u.createdAt >= thirtyDaysAgo
    ).length;

    const previousUsers = allUsers.filter(
      u => u.createdAt >= previousMonthStart && u.createdAt < thirtyDaysAgo
    ).length;

    // PRODUCTS
    const currentProducts = await Product.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });
    const previousProducts = await Product.countDocuments({
      createdAt: {
        $gte: previousMonthStart,
        $lt: thirtyDaysAgo
      }
    });

    // NEWSLETTER
    const currentNewsletterSubscribers = await Newsletter.countDocuments({
      subscribedAt: { $gte: thirtyDaysAgo },
      status: 'active'
    });
    const previousNewsletterSubscribers = await Newsletter.countDocuments({
      subscribedAt: {
        $gte: previousMonthStart,
        $lt: thirtyDaysAgo
      },
      status: 'active'
    });
    const totalActiveSubscribers = await Newsletter.countDocuments({ status: 'active' });

    // GIFT CARDS
    const currentGiftCards = await GiftCard.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });
    const previousGiftCards = await GiftCard.countDocuments({
      createdAt: {
        $gte: previousMonthStart,
        $lt: thirtyDaysAgo
      }
    });
    const totalGiftCards = await GiftCard.countDocuments();

    // COUPONS
    const currentCoupons = await Coupon.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });
    const previousCoupons = await Coupon.countDocuments({
      createdAt: {
        $gte: previousMonthStart,
        $lt: thirtyDaysAgo
      }
    });
    const totalCoupons = await Coupon.countDocuments();

    // STORES
    const currentStores = await Store.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });
    const previousStores = await Store.countDocuments({
      createdAt: {
        $gte: previousMonthStart,
        $lt: thirtyDaysAgo
      }
    });
    const totalStores = await Store.countDocuments();

    const calculateChange = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    const currentMonthRevenue = currentMonthStats[0]?.revenue || 0;
    const previousMonthRevenue = previousMonthStats[0]?.revenue || 0;
    const currentMonthOrders = currentMonthStats[0]?.orderCount || 0;
    const previousMonthOrders = previousMonthStats[0]?.orderCount || 0;

    const stats = {
      revenue: {
        value: `₹${currentMonthRevenue.toFixed(2)}`,
        change: calculateChange(currentMonthRevenue, previousMonthRevenue)
      },
      orders: {
        value: currentMonthOrders,
        change: calculateChange(currentMonthOrders, previousMonthOrders)
      },
      users: {
        value: totalUsers, // ✅ FIXED
        change: calculateChange(currentUsers, previousUsers)
      },
      products: {
        value: await Product.countDocuments(),
        change: calculateChange(currentProducts, previousProducts)
      },
      newsletter: {
        value: totalActiveSubscribers,
        change: calculateChange(currentNewsletterSubscribers, previousNewsletterSubscribers)
      },
      giftCards: {
        value: totalGiftCards,
        change: calculateChange(currentGiftCards, previousGiftCards)
      },
      coupons: {
        value: totalCoupons,
        change: calculateChange(currentCoupons, previousCoupons)
      },
      stores: {
        value: totalStores,
        change: calculateChange(currentStores, previousStores)
      }
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}