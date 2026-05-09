'use client';

import { useState } from 'react';
import { FiThumbsUp, FiThumbsDown, FiExternalLink } from 'react-icons/fi';
import { format } from 'date-fns';
import Image from 'next/image';
import Link from 'next/link';

const MessageBubble = ({ message, onFeedback }) => {
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(message.isHelpful !== null);

  const isBot = message.sender === 'bot';
  const isUser = message.sender === 'user';

  const handleFeedback = async (isHelpful) => {
    if (feedbackSubmitted || !isBot) return;

    try {
      await onFeedback(message.id, isHelpful);
      setFeedbackSubmitted(true);
    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
  };

  const formatTime = (timestamp) => {
    try {
      if (!timestamp) return '';

      const date = new Date(timestamp);

      // Check if the date is valid
      if (isNaN(date.getTime())) {
        return '';
      }

      return format(date, 'HH:mm');
    } catch (error) {
      console.error('Error formatting time:', error);
      return '';
    }
  };

  const renderProductRecommendations = () => {
    if (message.messageType !== 'product_recommendation' || !message.metadata?.productIds) {
      return null;
    }

    return (
      <div className="mt-3 space-y-2">
        <p className="text-xs text-gray-500 uppercase tracking-wider">Recommended Products:</p>
        <div className="grid grid-cols-1 gap-2">
          {message.metadata.productIds.slice(0, 3).map((product) => (
            <Link
              key={product._id}
              href={`/products/${product._id}`}
              className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="relative w-12 h-12 flex-shrink-0">
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  className="object-cover rounded"
                  sizes="48px"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {product.name}
                </p>
                <p className="text-sm text-gray-600">
                  ₹{product.price.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">
                  {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                </p>
              </div>
              <FiExternalLink className="w-4 h-4 text-gray-400" />
            </Link>
          ))}
        </div>
      </div>
    );
  };

  const renderOrderInfo = () => {
    if (message.messageType !== 'order_inquiry' || !message.metadata?.orderId) {
      return null;
    }

    const order = message.metadata.orderId;

    return (
      <div className="mt-3 p-3 bg-blue-50 rounded-lg">
        <p className="text-xs text-blue-600 uppercase tracking-wider mb-2">Order Information:</p>
        <div className="space-y-1">
          <p className="text-sm">
            <span className="font-medium">Order #:</span> {order.orderNumber}
          </p>
          <p className="text-sm">
            <span className="font-medium">Status:</span>
            <span className={`ml-1 px-2 py-1 rounded-full text-xs ${
              order.status === 'delivered' ? 'bg-green-100 text-green-800' :
              order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
              order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </span>
          </p>
          <p className="text-sm">
            <span className="font-medium">Total:</span> ₹{order.total.toLocaleString()}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[80%] ${isUser ? 'order-2' : 'order-1'}`}>
        {/* Message bubble */}
        <div
          className={`px-4 py-2 rounded-2xl ${
            isUser
              ? 'bg-black text-white rounded-br-md'
              : 'bg-gray-100 text-gray-900 rounded-bl-md'
          }`}
        >
          <p className="text-sm whitespace-pre-wrap break-words">
            {message.message}
          </p>

          {/* Product recommendations */}
          {renderProductRecommendations()}

          {/* Order information */}
          {renderOrderInfo()}
        </div>

        {/* Timestamp and feedback */}
        <div className={`flex items-center mt-1 space-x-2 ${
          isUser ? 'justify-end' : 'justify-start'
        }`}>
          {formatTime(message.timestamp) && (
            <span className="text-xs text-gray-500">
              {formatTime(message.timestamp)}
            </span>
          )}

          {/* Feedback buttons for bot messages */}
          {isBot && !feedbackSubmitted && (
            <div className="flex items-center space-x-1">
              <button
                onClick={() => handleFeedback(true)}
                className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                title="Helpful"
              >
                <FiThumbsUp className="w-3 h-3" />
              </button>
              <button
                onClick={() => handleFeedback(false)}
                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                title="Not helpful"
              >
                <FiThumbsDown className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Feedback status */}
          {isBot && feedbackSubmitted && (
            <div className="flex items-center">
              {message.isHelpful ? (
                <FiThumbsUp className="w-3 h-3 text-green-600" />
              ) : (
                <FiThumbsDown className="w-3 h-3 text-red-600" />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
