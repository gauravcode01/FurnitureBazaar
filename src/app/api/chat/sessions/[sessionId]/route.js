import { NextResponse } from 'next/server';
import { connectToDB } from '@/lib/mongodb';
import ChatSession from '@/models/ChatSession';
import ChatMessage from '@/models/ChatMessage';
import User from '@/models/User';
import { isValidSessionId } from '@/lib/chat-utils';
import { cookies } from 'next/headers';

// GET - Get a specific chat session with messages
export async function GET(request, { params }) {
  try {
    await connectToDB();

    const { sessionId } = await params;

    // Validate session ID
    if (!sessionId || !isValidSessionId(sessionId)) {
      return NextResponse.json(
        { error: 'Valid session ID is required' },
        { status: 400 }
      );
    }

    // Find chat session
    const chatSession = await ChatSession.findOne({ sessionId })
      .populate('user', 'name email');

    if (!chatSession) {
      return NextResponse.json(
        { error: 'Chat session not found' },
        { status: 404 }
      );
    }

    // Get user from session for authorization
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    let currentUser = null;

    if (sessionCookie) {
      try {
        currentUser = await User.findById(sessionCookie.value);
      } catch (error) {
        console.log('No valid user session found');
      }
    }

    // Check authorization - user can only access their own sessions, admin can access all
    if (chatSession.user && currentUser) {
      if (currentUser.role !== 'admin' && chatSession.user._id.toString() !== currentUser._id.toString()) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        );
      }
    }

    // Get messages for the session
    const messages = await ChatMessage.find({ session: chatSession._id })
      .sort({ createdAt: 1 })
      .populate('metadata.productIds', 'name price images category stock')
      .populate('metadata.orderId', 'orderNumber status total');

    return NextResponse.json({
      success: true,
      session: {
        sessionId: chatSession.sessionId,
        user: chatSession.user,
        isActive: chatSession.isActive,
        lastActivity: chatSession.lastActivity,
        createdAt: chatSession.createdAt
      },
      messages: messages.map(msg => ({
        _id: msg._id,
        message: msg.message,
        sender: msg.sender,
        messageType: msg.messageType,
        metadata: msg.metadata,
        isHelpful: msg.isHelpful,
        createdAt: msg.createdAt
      }))
    });

  } catch (error) {
    console.error('Get chat session error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve chat session' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a chat session and all its messages
export async function DELETE(request, { params }) {
  try {
    await connectToDB();

    const { sessionId } = await params;

    // Validate session ID
    if (!sessionId || !isValidSessionId(sessionId)) {
      return NextResponse.json(
        { error: 'Valid session ID is required' },
        { status: 400 }
      );
    }

    // Find chat session
    const chatSession = await ChatSession.findOne({ sessionId });

    if (!chatSession) {
      return NextResponse.json(
        { error: 'Chat session not found' },
        { status: 404 }
      );
    }

    // Get user from session for authorization
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    let currentUser = null;

    if (sessionCookie) {
      try {
        currentUser = await User.findById(sessionCookie.value);
      } catch (error) {
        console.log('No valid user session found');
      }
    }

    // Check authorization - user can only delete their own sessions, admin can delete all
    if (chatSession.user && currentUser) {
      if (currentUser.role !== 'admin' && chatSession.user.toString() !== currentUser._id.toString()) {
        return NextResponse.json(
          { error: 'Access denied' },
          { status: 403 }
        );
      }
    }

    // Delete all messages in the session
    await ChatMessage.deleteMany({ session: chatSession._id });

    // Delete the session
    await ChatSession.deleteOne({ _id: chatSession._id });

    return NextResponse.json({
      success: true,
      message: 'Chat session deleted successfully'
    });

  } catch (error) {
    console.error('Delete chat session error:', error);
    return NextResponse.json(
      { error: 'Failed to delete chat session' },
      { status: 500 }
    );
  }
}

// PUT - Update chat session (e.g., mark as inactive)
export async function PUT(request, { params }) {
  try {
    await connectToDB();

    const { sessionId } = await params;
    const { isActive } = await request.json();

    // Validate session ID
    if (!sessionId || !isValidSessionId(sessionId)) {
      return NextResponse.json(
        { error: 'Valid session ID is required' },
        { status: 400 }
      );
    }

    // Find and update chat session
    const chatSession = await ChatSession.findOneAndUpdate(
      { sessionId },
      {
        isActive: isActive !== undefined ? isActive : true,
        lastActivity: new Date()
      },
      { new: true }
    );

    if (!chatSession) {
      return NextResponse.json(
        { error: 'Chat session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      session: {
        sessionId: chatSession.sessionId,
        isActive: chatSession.isActive,
        lastActivity: chatSession.lastActivity
      }
    });

  } catch (error) {
    console.error('Update chat session error:', error);
    return NextResponse.json(
      { error: 'Failed to update chat session' },
      { status: 500 }
    );
  }
}
