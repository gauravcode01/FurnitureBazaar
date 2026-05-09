import { v4 as uuidv4 } from 'uuid';

export function generateSessionId() {
  return uuidv4();
}

export function getClientInfo(request) {
  const userAgent = request.headers.get('user-agent') || '';
  const forwarded = request.headers.get('x-forwarded-for');
  const ipAddress = forwarded ? forwarded.split(',')[0] : 
                   request.headers.get('x-real-ip') || 
                   request.ip || 
                   'unknown';
  
  return { userAgent, ipAddress };
}

export function formatChatMessage(message, sender, messageType = 'text', metadata = {}) {
  return {
    message: message.trim(),
    sender,
    messageType,
    metadata,
    createdAt: new Date()
  };
}

export function sanitizeMessage(message) {
  if (!message || typeof message !== 'string') {
    return '';
  }
  
  // Remove HTML tags and limit length
  return message
    .replace(/<[^>]*>/g, '')
    .trim()
    .substring(0, 1000);
}

export function isValidSessionId(sessionId) {
  // UUID v4 format validation
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(sessionId);
}

export function getChatTimestamp() {
  return new Date().toISOString();
}

export function formatMessageForDisplay(message) {
  return {
    id: message._id,
    message: message.message,
    sender: message.sender,
    messageType: message.messageType,
    metadata: message.metadata,
    timestamp: message.createdAt,
    isHelpful: message.isHelpful
  };
}

export function shouldShowTypingIndicator(lastMessageTime) {
  const now = new Date();
  const timeDiff = now - new Date(lastMessageTime);
  return timeDiff < 30000; // Show for 30 seconds after last message
}

export const CHAT_CONSTANTS = {
  MAX_MESSAGE_LENGTH: 1000,
  MAX_MESSAGES_PER_SESSION: 100,
  SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
  TYPING_INDICATOR_DURATION: 2000, // 2 seconds
  MAX_SESSIONS_PER_USER: 5
};

export function validateChatInput(message) {
  const errors = [];
  
  if (!message || typeof message !== 'string') {
    errors.push('Message is required');
  } else if (message.trim().length === 0) {
    errors.push('Message cannot be empty');
  } else if (message.length > CHAT_CONSTANTS.MAX_MESSAGE_LENGTH) {
    errors.push(`Message cannot exceed ${CHAT_CONSTANTS.MAX_MESSAGE_LENGTH} characters`);
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}
