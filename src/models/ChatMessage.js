import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatSession',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null // null for anonymous users
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  sender: {
    type: String,
    enum: ['user', 'bot'],
    required: true
  },
  messageType: {
    type: String,
    enum: ['text', 'product_recommendation', 'order_inquiry', 'system'],
    default: 'text'
  },
  metadata: {
    // For product recommendations
    productIds: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    }],
    // For order inquiries
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order'
    },
    // For system messages
    systemAction: {
      type: String,
      enum: ['session_start', 'session_end', 'escalate_to_human']
    },
    // AI response metadata
    aiModel: String,
    responseTime: Number,
    confidence: Number
  },
  isRead: {
    type: Boolean,
    default: false
  },
  isHelpful: {
    type: Boolean,
    default: null // null = not rated, true = helpful, false = not helpful
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
chatMessageSchema.index({ session: 1, createdAt: 1 });
chatMessageSchema.index({ user: 1, createdAt: -1 });
chatMessageSchema.index({ sender: 1 });
chatMessageSchema.index({ messageType: 1 });

const ChatMessage = mongoose.models.ChatMessage || mongoose.model('ChatMessage', chatMessageSchema);

export default ChatMessage;
