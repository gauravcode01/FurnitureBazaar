import { NextResponse } from 'next/server';
import { connectToDB } from '@/lib/mongodb';
import User from '@/models/User';
import { cookies } from 'next/headers';
import { sendLoginNotificationEmail } from '@/lib/email';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectToDB();

    // Find user by email (case insensitive)
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Verify password using static method
    const isPasswordValid = await User.verifyPassword(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Check if email is verified
    // NOTE: Email verification is temporarily disabled because no domain is configured for Resend
    // Uncomment this block when you have a verified domain in Resend
    // if (!user.emailVerified) {
    //   return NextResponse.json(
    //     { error: 'Please verify your email before logging in. Check your inbox for the verification link.' },
    //     { status: 401 }
    //   );
    // }

    // Check if user is active
    if (user.status !== 'active') {
      return NextResponse.json(
        { error: 'Your account is inactive. Please contact support.' },
        { status: 401 }
      );
    }

    // Generate session token
    const sessionToken = user._id.toString();

    // Prepare user data for response (excluding sensitive information)
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      emailVerified: user.emailVerified,
      status: user.status
    };

    // Set session cookie
    const cookieStore = await cookies();
    cookieStore.set('session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 // 7 days
    });

    // Get login information
    const loginInfo = {
      time: new Date().toLocaleString(),
      device: request.headers.get('user-agent') || 'Unknown Device',
      location: request.headers.get('x-forwarded-for') || 'Unknown Location'
    };

    // Send login notification email
    await sendLoginNotificationEmail(user.email, user.name, loginInfo);

    return NextResponse.json({
      message: 'Login successful',
      user: userData
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'An error occurred during login' },
      { status: 500 }
    );
  }
}
