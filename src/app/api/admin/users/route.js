import { NextResponse } from 'next/server';
import { connectToDB } from '@/lib/mongodb';
import { getSessionUser } from '@/lib/auth';
import User from '@/models/User';
import Newsletter from '@/models/Newsletter';

export async function GET(request) {
  try {
    const currentUser = await getSessionUser();
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectToDB();

    const { searchParams } = new URL(request.url);
    const sortField = searchParams.get('sort') || 'createdAt';
    const sortDirection = searchParams.get('direction') === 'asc' ? 1 : -1;

    const sort = { [sortField]: sortDirection };

    const users = await User.find({})
      .select('-password')
      .sort(sort);

    const newsletterSubscribers = await Newsletter.find({
      status: 'active',
      email: {
        $in: users.map(user => user.email)
      }
    });

    const subscribedEmails = new Set(newsletterSubscribers.map(sub => sub.email));

    const usersWithNewsletterStatus = users.map(user => {
      const userObj = user.toObject();
      userObj.isNewsletterSubscriber = subscribedEmails.has(user.email);
      return userObj;
    });

    return NextResponse.json({
      users: usersWithNewsletterStatus
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const currentUser = await getSessionUser();
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectToDB();

    const { userIds, action } = await request.json();

    if (action === 'delete') {
      // Prevent deleting self during bulk delete
      const filteredIds = userIds.filter(id => id !== currentUser._id);
      
      if (filteredIds.length > 0) {
        await User.deleteMany({ _id: { $in: filteredIds } });
      }
      
      if (userIds.includes(currentUser._id)) {
        return NextResponse.json({ 
          success: true, 
          message: 'Other users deleted, but your own account was protected.' 
        });
      }
    } else {
      return NextResponse.json(
        { error: 'Invalid action' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing bulk action:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}