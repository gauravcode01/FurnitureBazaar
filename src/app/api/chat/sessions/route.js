import { NextResponse } from 'next/server';
import { connectToDB } from '@/lib/mongodb';
import ChatSession from '@/models/ChatSession';
import ChatMessage from '@/models/ChatMessage';
import User from '@/models/User';
import { getClientInfo, isValidSessionId } from '@/lib/chat-utils';
import { cookies } from 'next/headers';

// POST - Create a new chat session
export async function POST(request) {
  try {
    await connectToDB();
    
    const { sessionId } = await request.json();
    
    // Validate session ID format
    if (!sessionId || !isValidSessionId(sessionId)) {
      return NextResponse.json(
        { error: 'Valid session ID is required' },
        { status: 400 }
      );
    }
    
    // Check if session already exists
    const existingSession = await ChatSession.findOne({ sessionId });
    if (existingSession) {
      return NextResponse.json(
        { error: 'Session already exists' },
        { status: 409 }
      );
    }
    
    // Get user from session if logged in
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    let user = null;
    
    if (sessionCookie) {
      try {
        user = await User.findById(sessionCookie.value);
      } catch (error) {
        console.log('No valid user session found');
      }
    }
    
    // Get client information
    const clientInfo = getClientInfo(request);
    
    // Create new chat session
    const chatSession = new ChatSession({
      sessionId,
      user: user?._id || null,
      ...clientInfo
    });
    
    await chatSession.save();
    
    // Create welcome message
    const welcomeMessage = new ChatMessage({
      session: chatSession._id,
      user: user?._id || null,
      message: user 
        ? `Hello ${user.name}! Welcome to FURNITUREBAZAAR. How can I help you today?`
        : 'Hello! Welcome to FURNITUREBAZAAR. I\'m here to help you find the perfect furniture for your home. How can I assist you today?',
      sender: 'bot',
      messageType: 'system',
      metadata: {
        systemAction: 'session_start'
      }
    });
    
    await welcomeMessage.save();
    
    return NextResponse.json({
      success: true,
      sessionId: chatSession.sessionId,
      message: 'Chat session created successfully'
    });
    
  } catch (error) {
    console.error('Create chat session error:', error);
    return NextResponse.json(
      { error: 'Failed to create chat session' },
      { status: 500 }
    );
  }
}

// GET - Get all chat sessions for admin or user's own sessions
export async function GET(request) {
  try {
    await connectToDB();
    
    // Get user from session
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    const user = await User.findById(sessionCookie.value);
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid session' },
        { status: 401 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit')) || 20;
    const page = parseInt(searchParams.get('page')) || 1;
    const skip = (page - 1) * limit;
    
    let query = {};
    
    // If not admin, only show user's own sessions
    if (user.role !== 'admin') {
      query.user = user._id;
    }
    
    // Get chat sessions
    const sessions = await ChatSession.find(query)
      .sort({ lastActivity: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'name email')
      .lean();
    
    // Get message count for each session
    const sessionsWithCounts = await Promise.all(
      sessions.map(async (session) => {
        const messageCount = await ChatMessage.countDocuments({ session: session._id });
        const lastMessage = await ChatMessage.findOne({ session: session._id })
          .sort({ createdAt: -1 })
          .select('message sender createdAt');
        
        return {
          ...session,
          messageCount,
          lastMessage
        };
      })
    );
    
    const total = await ChatSession.countDocuments(query);
    
    return NextResponse.json({
      success: true,
      sessions: sessionsWithCounts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
    
  } catch (error) {
    console.error('Get chat sessions error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve chat sessions' },
      { status: 500 }
    );
  }
}
