'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { generateSessionId, validateChatInput, CHAT_CONSTANTS } from '@/lib/chat-utils';
import { toast } from 'react-hot-toast';

const ChatContext = createContext();

export function ChatProvider({ children }) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false);

  // Initialize session on mount
  useEffect(() => {
    initializeSession();
  }, [user]);

  // Mark messages as read when chat is opened
  useEffect(() => {
    if (isOpen && hasUnreadMessages) {
      setHasUnreadMessages(false);
    }
  }, [isOpen, hasUnreadMessages]);

  const initializeSession = useCallback(async () => {
    try {
      // Check if we have an existing session in localStorage
      const existingSessionId = localStorage.getItem('chatSessionId');

      if (existingSessionId) {
        // Validate existing session
        const response = await fetch(`/api/chat/sessions/${existingSessionId}`);
        if (response.ok) {
          const sessionData = await response.json();
          setSessionId(existingSessionId);

          // Transform messages to ensure proper timestamp format
          const transformedMessages = (sessionData.messages || []).map(msg => ({
            id: msg._id,
            message: msg.message,
            sender: msg.sender,
            messageType: msg.messageType,
            timestamp: msg.createdAt ? new Date(msg.createdAt) : new Date(),
            metadata: msg.metadata,
            isHelpful: msg.isHelpful
          }));

          setMessages(transformedMessages);
          return;
        }
      }

      // Create new session
      const newSessionId = generateSessionId();
      const response = await fetch('/api/chat/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: newSessionId })
      });

      if (response.ok) {
        setSessionId(newSessionId);
        localStorage.setItem('chatSessionId', newSessionId);
        setMessages([]);
      } else {
        throw new Error('Failed to create chat session');
      }
    } catch (error) {
      console.error('Error initializing chat session:', error);
      setError('Failed to initialize chat. Please refresh the page.');
    }
  }, [user]);

  const sendMessage = useCallback(async (messageText) => {
    const validation = validateChatInput(messageText);
    if (!validation.isValid) {
      toast.error(validation.errors[0]);
      return;
    }

    if (!sessionId) {
      toast.error('Chat session not initialized. Please refresh the page.');
      return;
    }

    setIsLoading(true);
    setIsTyping(true);
    setError(null);

    try {
      // Add user message to UI immediately
      const userMessage = {
        id: Date.now(),
        message: messageText,
        sender: 'user',
        messageType: 'text',
        timestamp: new Date(),
        isTemporary: true
      };

      setMessages(prev => [...prev, userMessage]);

      // Send message to API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          message: messageText
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const data = await response.json();

      // Replace temporary user message and add bot response
      setMessages(prev => {
        const filtered = prev.filter(msg => !msg.isTemporary);
        return [
          ...filtered,
          {
            id: data.userMessage._id,
            message: data.userMessage.message,
            sender: 'user',
            messageType: data.userMessage.messageType,
            timestamp: data.userMessage.createdAt ? new Date(data.userMessage.createdAt) : new Date()
          },
          {
            id: data.botMessage._id,
            message: data.botMessage.message,
            sender: 'bot',
            messageType: data.botMessage.messageType,
            timestamp: data.botMessage.createdAt ? new Date(data.botMessage.createdAt) : new Date(),
            metadata: data.botMessage.metadata
          }
        ];
      });

    } catch (error) {
      console.error('Error sending message:', error);
      setError('Failed to send message. Please try again.');

      // Remove temporary message on error
      setMessages(prev => prev.filter(msg => !msg.isTemporary));

      toast.error('Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  }, [sessionId]);

  const toggleChat = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  const closeChat = useCallback(() => {
    setIsOpen(false);
  }, []);

  const clearChat = useCallback(async () => {
    try {
      if (sessionId) {
        await fetch(`/api/chat/sessions/${sessionId}`, {
          method: 'DELETE'
        });
      }

      setMessages([]);
      setSessionId(null);
      localStorage.removeItem('chatSessionId');
      await initializeSession();

      toast.success('Chat cleared successfully');
    } catch (error) {
      console.error('Error clearing chat:', error);
      toast.error('Failed to clear chat');
    }
  }, [sessionId, initializeSession]);

  const markMessageHelpful = useCallback(async (messageId, isHelpful) => {
    try {
      await fetch(`/api/chat/messages/${messageId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isHelpful })
      });

      // Update local state
      setMessages(prev => prev.map(msg =>
        msg.id === messageId ? { ...msg, isHelpful } : msg
      ));

    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
  }, []);

  const value = {
    isOpen,
    messages,
    sessionId,
    isLoading,
    isTyping,
    error,
    hasUnreadMessages,
    sendMessage,
    toggleChat,
    closeChat,
    clearChat,
    markMessageHelpful
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
