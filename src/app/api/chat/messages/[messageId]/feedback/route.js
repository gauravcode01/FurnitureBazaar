import { NextResponse } from 'next/server';
import { connectToDB } from '@/lib/mongodb';
import ChatMessage from '@/models/ChatMessage';

// POST - Submit feedback for a chat message
export async function POST(request, { params }) {
  try {
    await connectToDB();

    const { messageId } = await params;
    const { isHelpful } = await request.json();

    // Validate input
    if (!messageId) {
      return NextResponse.json(
        { error: 'Message ID is required' },
        { status: 400 }
      );
    }

    if (typeof isHelpful !== 'boolean') {
      return NextResponse.json(
        { error: 'isHelpful must be a boolean value' },
        { status: 400 }
      );
    }

    // Find and update the message
    const message = await ChatMessage.findByIdAndUpdate(
      messageId,
      { isHelpful },
      { new: true }
    );

    if (!message) {
      return NextResponse.json(
        { error: 'Message not found' },
        { status: 404 }
      );
    }

    // Only allow feedback on bot messages
    if (message.sender !== 'bot') {
      return NextResponse.json(
        { error: 'Feedback can only be submitted for bot messages' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Feedback submitted successfully',
      messageId: message._id,
      isHelpful: message.isHelpful
    });

  } catch (error) {
    console.error('Message feedback error:', error);
    return NextResponse.json(
      { error: 'Failed to submit feedback' },
      { status: 500 }
    );
  }
}
