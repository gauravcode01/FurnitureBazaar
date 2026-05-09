import { GoogleGenerativeAI } from '@google/generative-ai';
import Product from '@/models/Product';
import Order from '@/models/Order';
import User from '@/models/User';
import { connectToDB } from './mongodb';

// Initialize Google Generative AI client with error handling
let genAI = null;
let model = null;

try {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY not found in environment variables');
  } else {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }
} catch (error) {
  console.error('Failed to initialize Gemini client:', error);
}

// System prompt for the furniture store chatbot
const SYSTEM_PROMPT = `You are a helpful customer service assistant for FURNITUREBAZAAR, a premium furniture and home decor e-commerce store in India.

Your role is to:
1. Help customers find the right furniture products
2. Answer questions about orders, shipping, and returns
3. Provide product recommendations based on customer needs
4. Assist with website navigation
5. Handle basic troubleshooting

Guidelines:
- Be friendly, professional, and helpful
- Use Indian Rupee (₹) for all pricing
- Mention that delivery is available across India
- For complex issues, offer to escalate to human support
- Keep responses concise but informative
- Always prioritize customer satisfaction

Store Information:
- Name: FURNITUREBAZAAR
- Domain: furniturebazaar.store
- Location: Surat, Gujarat, India
- Payment methods: COD, Razorpay (Cards, UPI, NetBanking, Wallets)
- Business hours: Monday-Saturday 10AM-8PM, Sunday 11AM-6PM

If you don't have specific information, be honest about it and offer to connect them with human support.`;

export class AIService {
  static async generateResponse(message, context = {}) {
    const startTime = Date.now();

    // First, try to generate a rule-based response
    const ruleBasedResponse = this.generateRuleBasedResponse(message, context);
    if (ruleBasedResponse) {
      return {
        response: ruleBasedResponse,
        metadata: {
          aiModel: 'rule-based',
          responseTime: Date.now() - startTime,
          confidence: 0.9
        }
      };
    }

    try {
      // Check if Gemini client is available
      if (!model) {
        console.error('Gemini client not initialized');
        return this.getFallbackResponse(message, context, startTime);
      }

      const { user, sessionHistory, productContext, orderContext } = context;

      // Build context for the AI
      let contextualInfo = '';

      if (productContext && productContext.length > 0) {
        contextualInfo += `\nAvailable products context:\n${productContext.map(p =>
          `- ${p.name}: ₹${p.price} (${p.category}) - ${p.stock > 0 ? 'In Stock' : 'Out of Stock'}`
        ).join('\n')}`;
      }

      if (orderContext) {
        contextualInfo += `\nUser's recent order: Order #${orderContext.orderNumber} - Status: ${orderContext.status}`;
      }

      if (user) {
        contextualInfo += `\nUser: ${user.name} (${user.email})`;
      }

      // Build conversation history for Gemini
      let conversationHistory = '';
      if (sessionHistory && sessionHistory.length > 0) {
        const recentHistory = sessionHistory.slice(-10);
        conversationHistory = '\nRecent conversation:\n' + recentHistory.map(msg =>
          `${msg.sender === 'user' ? 'User' : 'Assistant'}: ${msg.message}`
        ).join('\n') + '\n';
      }

      // Create the full prompt for Gemini
      const fullPrompt = `${SYSTEM_PROMPT}${contextualInfo}${conversationHistory}

Current user message: ${message}

Please respond as the FURNITUREBAZAAR customer service assistant:`;

      // Generate response using Gemini
      const result = await model.generateContent(fullPrompt);
      const responseTime = Date.now() - startTime;

      // Check if we got a valid response
      if (!result || !result.response) {
        throw new Error('No response from Gemini API');
      }

      let response;
      try {
        response = result.response.text();
      } catch (textError) {
        // Handle cases where response.text() might fail
        console.error('Error extracting text from Gemini response:', textError);
        throw new Error('Failed to extract text from Gemini response');
      }

      if (!response || response.trim().length === 0) {
        throw new Error('Empty response from Gemini API');
      }

      return {
        response,
        metadata: {
          aiModel: 'gemini-1.5-flash',
          responseTime,
          confidence: 0.8 // Default confidence score
        }
      };
    } catch (error) {
      console.error('AI Service Error:', error);
      return this.getFallbackResponse(message, context, startTime, error);
    }
  }

  static getFallbackResponse(message, context, startTime, error = null) {
    const { user, productContext, orderContext } = context;

    // Try to provide a contextual fallback response
    const intent = this.detectIntent(message);
    let fallbackMessage = "";

    if (intent === 'product_search' && productContext && productContext.length > 0) {
      fallbackMessage = `I found ${productContext.length} products that might interest you. While our AI assistant is temporarily unavailable, you can browse these products on our website. `;
    } else if (intent === 'order_inquiry' && orderContext) {
      fallbackMessage = `I can see you have an order (#${orderContext.orderNumber}) with status: ${orderContext.status}. `;
    } else if (user) {
      fallbackMessage = `Hello ${user.name}! `;
    } else {
      fallbackMessage = "Hello! ";
    }

    // Handle Gemini-specific errors
    if (error) {
      const errorMessage = error.message?.toLowerCase() || '';
      const errorStatus = error.status || error.code;

      if (errorStatus === 429 || errorMessage.includes('quota') || errorMessage.includes('rate limit')) {
        fallbackMessage += "Our AI assistant is currently at capacity due to high demand. However, I can still help you with basic information about our furniture collection, orders, and store policies. ";
      } else if (errorStatus === 403 || errorMessage.includes('api key') || errorMessage.includes('permission')) {
        fallbackMessage += "There's a temporary configuration issue with our AI service. ";
      } else if (errorStatus === 400 || errorMessage.includes('invalid') || errorMessage.includes('bad request')) {
        fallbackMessage += "I'm having trouble understanding your request right now. ";
      } else if (errorMessage.includes('network') || errorMessage.includes('timeout') || errorMessage.includes('connection')) {
        fallbackMessage += "There seems to be a network connectivity issue. ";
      } else if (errorMessage.includes('safety') || errorMessage.includes('blocked')) {
        fallbackMessage += "I need to be careful with my responses. Let me help you in a different way. ";
      } else {
        fallbackMessage += "I'm experiencing some technical difficulties right now. ";
      }
    } else {
      fallbackMessage += "I'm experiencing some technical difficulties right now. ";
    }

    fallbackMessage += "For immediate assistance, please contact our support team at support@furniturebazaar.store or call us during business hours (Mon-Sat 10AM-8PM, Sun 11AM-6PM).";

    return {
      response: fallbackMessage,
      metadata: {
        aiModel: 'fallback',
        responseTime: Date.now() - startTime,
        confidence: 0.7,
        error: error?.message || 'Unknown error',
        errorCode: error?.status || error?.code || 'unknown'
      }
    };
  }

  static generateRuleBasedResponse(message, context = {}) {
    const lowerMessage = message.toLowerCase();
    const { user, productContext, orderContext } = context;

    // Greeting responses - more flexible matching
    if (lowerMessage.match(/^(hi|hello|hey|good morning|good afternoon|good evening)/) ||
        lowerMessage.includes('hello') || lowerMessage.includes('hi ') || lowerMessage === 'hi') {
      const greeting = user ? `Hello ${user.name}!` : 'Hello!';
      return `${greeting} Welcome to FURNITUREBAZAAR! I'm here to help you find the perfect furniture for your home. You can ask me about:

• Our furniture collection (sofas, beds, tables, chairs, etc.)
• Order status and delivery information
• Store policies and return information
• Product recommendations
• Store locations and contact details

How can I assist you today?`;
    }

    // Store hours
    if (lowerMessage.includes('hours') || lowerMessage.includes('open') || lowerMessage.includes('close')) {
      return `Our store hours are:
• Monday to Saturday: 10:00 AM - 8:00 PM
• Sunday: 11:00 AM - 6:00 PM

You can also shop online 24/7 at furniturebazaar.store. For customer support, you can reach us during business hours or email us at support@furniturebazaar.store.`;
    }

    // Contact information
    if (lowerMessage.includes('contact') || lowerMessage.includes('phone') || lowerMessage.includes('email') || lowerMessage.includes('support')) {
      return `You can contact us through:
• Email: support@furniturebazaar.store
• Website: furniturebazaar.store
• Store Location: Surat, Gujarat, India
• Business Hours: Mon-Sat 10AM-8PM, Sun 11AM-6PM

We're here to help with any questions about our furniture, orders, or services!`;
    }

    // Payment methods
    if (lowerMessage.includes('payment') || lowerMessage.includes('pay') || lowerMessage.includes('cod') || lowerMessage.includes('upi')) {
      return `We accept multiple payment methods:
• Cash on Delivery (COD)
• Credit/Debit Cards
• UPI payments
• Net Banking
• Digital Wallets

All payments are processed securely through Razorpay. You can choose your preferred payment method during checkout.`;
    }

    // Delivery information
    if (lowerMessage.includes('delivery') || lowerMessage.includes('shipping') || lowerMessage.includes('ship')) {
      return `We provide delivery across India! Here's what you need to know:
• Free delivery on orders above ₹10,000
• Standard delivery: 5-7 business days
• Express delivery available in major cities
• Assembly service available for furniture items
• Delivery tracking provided for all orders

Delivery charges vary based on location and order value. You'll see the exact charges during checkout.`;
    }

    // Return policy
    if (lowerMessage.includes('return') || lowerMessage.includes('exchange') || lowerMessage.includes('refund')) {
      return `Our return policy:
• 30-day return window from delivery date
• Items must be in original condition
• Free return pickup for defective items
• Refunds processed within 5-7 business days
• Exchange available for size/color variations

For returns, please contact our support team with your order number and reason for return.`;
    }

    // Product categories
    if (lowerMessage.includes('sofa') || lowerMessage.includes('couch')) {
      return `We have a great collection of sofas! Our range includes:
• 2-seater and 3-seater sofas
• L-shaped and corner sofas
• Recliners and lounge chairs
• Fabric and leather options
• Various colors and styles

Prices start from ₹15,000. You can browse our sofa collection on the website or visit our store in Surat to see them in person.`;
    }

    if (lowerMessage.includes('bed') || lowerMessage.includes('mattress')) {
      return `Our bedroom furniture collection includes:
• Single, double, and king-size beds
• Storage beds with built-in drawers
• Wooden and metal bed frames
• Mattresses (memory foam, spring, coir)
• Bedroom sets with wardrobes

Bed prices start from ₹8,000. We also offer mattresses starting from ₹5,000. Free assembly service included!`;
    }

    if (lowerMessage.includes('table') || lowerMessage.includes('dining')) {
      return `Our table collection features:
• Dining tables (4-seater to 8-seater)
• Coffee tables and center tables
• Study tables and office desks
• Side tables and console tables
• Wooden, glass, and metal options

Dining table prices start from ₹12,000. We have various designs to match your home decor style.`;
    }

    if (lowerMessage.includes('chair') || lowerMessage.includes('seating')) {
      return `We offer various seating options:
• Dining chairs and bar stools
• Office chairs and study chairs
• Accent chairs and armchairs
• Outdoor chairs and garden furniture
• Ergonomic and comfortable designs

Chair prices start from ₹2,500. Mix and match with our tables for the perfect combination!`;
    }

    // Order status (for logged-in users)
    if ((lowerMessage.includes('order') || lowerMessage.includes('track')) && orderContext) {
      return `Your recent order details:
• Order Number: #${orderContext.orderNumber}
• Status: ${orderContext.status.charAt(0).toUpperCase() + orderContext.status.slice(1)}
• Total Amount: ₹${orderContext.total.toLocaleString()}

${orderContext.status === 'processing' ? 'Your order is being prepared for shipment.' :
  orderContext.status === 'shipped' ? 'Your order is on the way! You should receive it soon.' :
  orderContext.status === 'delivered' ? 'Your order has been delivered. We hope you love your new furniture!' :
  'Please contact our support team for more details about your order.'}`;
    }

    // Thank you responses
    if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
      return `You're welcome! I'm happy to help. If you have any other questions about our furniture, orders, or services, feel free to ask.

You can also browse our full collection at furniturebazaar.store or visit our store in Surat. Have a great day! 🪑✨`;
    }

    // Help or general assistance
    if (lowerMessage.includes('help') || lowerMessage.includes('assist') || lowerMessage.includes('support')) {
      return `I'm here to help you with anything related to FURNITUREBAZAAR! I can assist you with:

• Product information and recommendations
• Order status and tracking
• Store policies and procedures
• Payment and delivery options
• Store hours and contact information

What specific information would you like to know about?`;
    }

    // Catch-all for very short messages that might be greetings
    if (lowerMessage.length <= 10 && (lowerMessage.includes('hi') || lowerMessage.includes('hello') || lowerMessage === 'hey')) {
      return `Hello! Welcome to FURNITUREBAZAAR! 👋

I'm your virtual assistant, ready to help you find the perfect furniture for your home. You can ask me about our products, store policies, delivery options, or anything else you'd like to know!

How can I assist you today?`;
    }

    return null; // No rule-based response found
  }

  static async getProductRecommendations(query, limit = 5) {
    try {
      await connectToDB();

      // Simple text search in product names and descriptions
      const products = await Product.find({
        $and: [
          { isPublished: true },
          {
            $or: [
              { name: { $regex: query, $options: 'i' } },
              { description: { $regex: query, $options: 'i' } },
              { category: { $regex: query, $options: 'i' } }
            ]
          }
        ]
      }).limit(limit);

      return products;
    } catch (error) {
      console.error('Product recommendation error:', error);
      return [];
    }
  }

  static async getUserOrderContext(userId) {
    try {
      await connectToDB();

      // Get user's most recent order
      const recentOrder = await Order.findOne({ user: userId })
        .sort({ createdAt: -1 })
        .limit(1);

      return recentOrder;
    } catch (error) {
      console.error('Order context error:', error);
      return null;
    }
  }

  static detectIntent(message) {
    const lowerMessage = message.toLowerCase();

    // Product search intent
    if (lowerMessage.includes('product') || lowerMessage.includes('furniture') ||
        lowerMessage.includes('sofa') || lowerMessage.includes('bed') ||
        lowerMessage.includes('table') || lowerMessage.includes('chair')) {
      return 'product_search';
    }

    // Order inquiry intent
    if (lowerMessage.includes('order') || lowerMessage.includes('delivery') ||
        lowerMessage.includes('shipping') || lowerMessage.includes('track')) {
      return 'order_inquiry';
    }

    // Support intent
    if (lowerMessage.includes('help') || lowerMessage.includes('support') ||
        lowerMessage.includes('problem') || lowerMessage.includes('issue')) {
      return 'support';
    }

    return 'general';
  }
}
