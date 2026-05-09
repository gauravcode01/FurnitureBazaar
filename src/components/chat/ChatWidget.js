'use client';

import { useState, useRef, useEffect } from 'react';
import { useChat } from '@/context/ChatContext';
import { useAuth } from '@/context/AuthContext';
import { FiMessageCircle, FiX, FiSend, FiTrash2, FiLoader } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import ChatInterface from './ChatInterface';
import MessageBubble from './MessageBubble';

// Mobile Chat Content Component
const MobileChatContent = () => {
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const {
    messages,
    isLoading,
    isTyping,
    error,
    sendMessage,
    clearChat,
    markMessageHelpful
  } = useChat();

  const { user } = useAuth();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Focus input when component mounts
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!inputMessage.trim() || isLoading) return;

    const message = inputMessage.trim();
    setInputMessage('');

    try {
      await sendMessage(message);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleClearChat = async () => {
    if (window.confirm('Are you sure you want to clear this chat? This action cannot be undone.')) {
      await clearChat();
    }
  };

  return (
    <>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {messages.length === 0 && !isLoading && (
          <div className="text-center py-8">
            <p className="text-gray-500 text-sm">
              Start a conversation! Ask me about our products, orders, or anything else.
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <MessageBubble
            key={message.id || message._id || `message-${index}-${message.timestamp || Date.now()}`}
            message={message}
            onFeedback={markMessageHelpful}
          />
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-2">
              <div className="flex items-center space-x-1">
                <div className="flex space-x-1">
                  <div key="mobile-dot-1" className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div key="mobile-dot-2" className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div key="mobile-dot-3" className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <span className="text-xs text-gray-500 ml-2">Typing...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200">
        <div className="flex items-end space-x-2">
          <div className="flex-1">
            <textarea
              ref={inputRef}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
              rows="1"
              style={{ minHeight: '40px', maxHeight: '120px' }}
              disabled={isLoading}
            />
          </div>
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="p-2 bg-black text-white rounded-lg hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <FiLoader className="w-5 h-5 animate-spin" />
            ) : (
              <FiSend className="w-5 h-5" />
            )}
          </button>
        </div>

        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-gray-500">
            Press Enter to send, Shift+Enter for new line
          </p>
          <button
            type="button"
            onClick={handleClearChat}
            className="text-xs text-gray-400 hover:text-red-600 transition-colors flex items-center space-x-1"
          >
            <FiTrash2 className="w-3 h-3" />
            <span>Clear</span>
          </button>
        </div>
      </form>
    </>
  );
};

const ChatWidget = () => {
  const { isOpen, toggleChat, hasUnreadMessages } = useChat();

  return (
    <>
      {/* Chat Interface */}
      <ChatInterface />

      {/* Floating Chat Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleChat}
            className="fixed bottom-6 right-6 w-14 h-14 bg-black text-white rounded-full shadow-lg hover:bg-gray-800 transition-colors z-40 flex items-center justify-center"
            aria-label="Open chat"
          >
            <FiMessageCircle className="w-6 h-6" />

            {/* Unread messages indicator */}
            {hasUnreadMessages && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center"
              >
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </motion.div>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Mobile overlay when chat is open */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
            onClick={toggleChat}
          />
        )}
      </AnimatePresence>

      {/* Mobile chat interface */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-x-0 bottom-0 top-16 bg-white z-40 md:hidden flex flex-col"
          >
            {/* Mobile Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
              <div>
                <h3 className="font-medium text-gray-900">FURNITUREBAZAAR Support</h3>
                <p className="text-xs text-gray-500">How can we help you?</p>
              </div>
              <button
                onClick={toggleChat}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Close chat"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            {/* Mobile chat content - render a mobile version of the chat */}
            <MobileChatContent />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatWidget;
