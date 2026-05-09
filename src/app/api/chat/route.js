import { NextResponse } from 'next/server';
import { connectToDB } from '@/lib/mongodb';
import ChatSession from '@/models/ChatSession';
import ChatMessage from '@/models/ChatMessage';
import User from '@/models/User';
import { AIService } from '@/lib/ai-service';
import { getClientInfo, sanitizeMessage, validateChatInput } from '@/lib/chat-utils';
import { cookies } from 'next/headers';

// POST - Send a new chat message
export async function POST(request) {
  try {
    await connectToDB();

    const { sessionId, message } = await request.json();

    // Validate input
    const validation = validateChatInput(message);
    if (!validation.isValid) {
      return NextResponse.json(
        { error: validation.errors[0] },
        { status: 400 }
      );
    }

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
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

    // Find or create chat session
    let chatSession = await ChatSession.findOne({ sessionId });

    if (!chatSession) {
      const clientInfo = getClientInfo(request);
      chatSession = new ChatSession({
        sessionId,
        user: user?._id || null,
        ...clientInfo
      });
      await chatSession.save();
    }

    // Sanitize message
    const sanitizedMessage = sanitizeMessage(message);

    // Save user message
    const userMessage = new ChatMessage({
      session: chatSession._id,
      user: user?._id || null,
      message: sanitizedMessage,
      sender: 'user',
      messageType: 'text'
    });
    await userMessage.save();

    // Get conversation history for context
    const sessionHistory = await ChatMessage.find({ session: chatSession._id })
      .sort({ createdAt: 1 })
      .limit(20);

    // Detect intent and get relevant context
    const intent = AIService.detectIntent(sanitizedMessage);
    let productContext = [];
    let orderContext = null;

    if (intent === 'product_search') {
      productContext = await AIService.getProductRecommendations(sanitizedMessage);
    }

    if (intent === 'order_inquiry' && user) {
      orderContext = await AIService.getUserOrderContext(user._id);
    }

    // Generate AI response
    let aiResponse;
    try {
      aiResponse = await AIService.generateResponse(sanitizedMessage, {
        user,
        sessionHistory: sessionHistory.map(msg => ({
          message: msg.message,
          sender: msg.sender
        })),
        productContext,
        orderContext
      });
    } catch (aiError) {
      console.error('AI Service failed, using fallback:', aiError);
      // Fallback response if AI service fails completely
      aiResponse = {
        response: "I'm sorry, I'm experiencing technical difficulties right now. Please try again in a moment or contact our support team directly for assistance.",
        metadata: {
          aiModel: 'fallback',
          responseTime: 0,
          confidence: 0,
          error: aiError.message
        }
      };
    }

    // Determine message type based on intent and response
    let messageType = 'text';
    let metadata = aiResponse.metadata || {};

    if (productContext.length > 0) {
      messageType = 'product_recommendation';
      metadata.productIds = productContext.map(p => p._id);
    }

    if (orderContext) {
      messageType = 'order_inquiry';
      metadata.orderId = orderContext._id;
    }

    // Save bot message
    const botMessage = new ChatMessage({
      session: chatSession._id,
      user: user?._id || null,
      message: aiResponse.response,
      sender: 'bot',
      messageType,
      metadata
    });
    await botMessage.save();

    // Update session activity
    chatSession.lastActivity = new Date();
    await chatSession.save();

    return NextResponse.json({
      success: true,
      userMessage: {
        _id: userMessage._id,
        message: userMessage.message,
        sender: userMessage.sender,
        messageType: userMessage.messageType,
        createdAt: userMessage.createdAt
      },
      botMessage: {
        _id: botMessage._id,
        message: botMessage.message,
        sender: botMessage.sender,
        messageType: botMessage.messageType,
        metadata: botMessage.metadata,
        createdAt: botMessage.createdAt
      }
    });

  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    );
  }
}

// GET - Retrieve chat messages for a session
export async function GET(request) {
  try {
    await connectToDB();

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    const limit = parseInt(searchParams.get('limit')) || 50;

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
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

    // Get messages for the session
    const messages = await ChatMessage.find({ session: chatSession._id })
      .sort({ createdAt: 1 })
      .limit(limit)
      .populate('metadata.productIds', 'name price images category stock')
      .populate('metadata.orderId', 'orderNumber status total');

    return NextResponse.json({
      success: true,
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
    console.error('Chat GET API Error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve chat messages' },
      { status: 500 }
    );
  }
}
