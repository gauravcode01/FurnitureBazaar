# AI Chatbot Feature Documentation

## Overview

The AI chatbot feature for FURNITUREBAZAAR provides customer support functionality through a floating chat widget that appears on all pages of the website. The chatbot uses Google's Gemini AI for intelligent responses and includes a comprehensive rule-based fallback system. It can answer questions about products, orders, store policies, help with navigation, and provide product recommendations.

## Features

- **Floating Chat Widget**: Accessible from any page
- **Responsive Design**: Works on both desktop and mobile devices
- **Google Gemini AI**: Powered by Google's advanced Gemini 1.5 Flash model
- **Rule-Based Fallback**: Comprehensive rule-based responses for common queries
- **Product Recommendations**: Can suggest products based on user queries
- **Order Inquiries**: Can provide information about user orders
- **Chat History**: Stores conversation history for logged-in users
- **Feedback System**: Users can rate bot responses as helpful or not helpful
- **Error Resilience**: Graceful handling of API failures with intelligent fallbacks

## Technical Implementation

### Components

1. **Database Models**:
   - `ChatSession`: Stores chat session information
   - `ChatMessage`: Stores individual chat messages

2. **Context API**:
   - `ChatContext`: Manages chat state and provides chat functionality

3. **UI Components**:
   - `ChatWidget`: Main component that renders the chat button and interface
   - `ChatInterface`: The chat window interface
   - `MessageBubble`: Individual message component
   - `MobileChatContent`: Mobile-specific chat interface

4. **API Routes**:
   - `/api/chat`: Send and receive chat messages
   - `/api/chat/sessions`: Manage chat sessions
   - `/api/chat/messages/[messageId]/feedback`: Submit feedback on bot responses

5. **AI Service**:
   - Integration with Google Gemini API for generating intelligent responses
   - Rule-based response system for common queries and reliable fallbacks
   - Context-aware responses based on user data, products, and orders

## Setup Instructions

### 1. Environment Variables

Add the following to your `.env.local` file:

```
# Google Gemini API Key for Chatbot
GEMINI_API_KEY=your_gemini_api_key_here
```

**How to get a Gemini API Key:**
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated API key
5. Add it to your `.env.local` file

### 2. Install Dependencies

```bash
npm install @google/generative-ai uuid
```

### 3. Database Setup

The chatbot uses two MongoDB models:
- `ChatSession`: Stores session information
- `ChatMessage`: Stores individual messages

These models are automatically created when the application starts.

## Usage

### For Users

1. Click on the chat icon in the bottom right corner of any page
2. Type a message in the input field and press Enter or click the send button
3. The chatbot will respond with relevant information
4. Users can provide feedback on bot responses using the thumbs up/down buttons

### For Administrators

Administrators can access chat history and analytics through the admin dashboard:

1. Go to Admin > Chat Sessions
2. View all chat sessions and their details
3. Search for specific sessions by user or content
4. Export chat data for analysis

## Customization

### Modifying AI Behavior

The AI behavior can be customized in several ways:

1. **System Prompt**: Edit the system prompt in `src/lib/ai-service.js`:
```javascript
const SYSTEM_PROMPT = `You are a helpful customer service assistant for FURNITUREBAZAAR...`;
```

2. **Rule-Based Responses**: Add or modify rule-based responses in the `generateRuleBasedResponse` method:
```javascript
// Add new rule-based responses
if (lowerMessage.includes('warranty')) {
  return `Our warranty policy includes...`;
}
```

3. **Gemini Model**: Change the Gemini model in the initialization:
```javascript
model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' }); // For more advanced responses
```

### Styling

The chat widget styling can be customized in the following files:
- `src/components/chat/ChatWidget.js`
- `src/components/chat/ChatInterface.js`
- `src/components/chat/MessageBubble.js`

## Troubleshooting

### Common Issues

1. **Chatbot not responding with AI**:
   - Check that your Gemini API key is valid and properly set in `.env.local`
   - Verify you have quota available in your Google Cloud account
   - The chatbot will use rule-based responses as fallback if AI is unavailable

2. **Messages not saving**: Ensure MongoDB connection is working properly

3. **Widget not appearing**: Check that `ChatWidget` is properly included in the layout

4. **Rule-based responses not working**: Check the `generateRuleBasedResponse` method for syntax errors

### Logs

Check the server logs for any errors related to the chatbot:
- Gemini API errors (invalid key, quota exceeded, safety filters)
- MongoDB connection issues
- Message processing errors
- Rule-based response matching

### API Quota Management

**Gemini API Free Tier:**
- 15 requests per minute
- 1,500 requests per day
- 1 million tokens per minute

**Best Practices:**
- Use rule-based responses for common queries to save API calls
- Implement rate limiting for high-traffic scenarios
- Monitor usage in Google Cloud Console

## Future Enhancements

- Multi-language support with Gemini's multilingual capabilities
- Voice input/output using Google's speech APIs
- Integration with customer service ticketing system
- Enhanced product recommendation algorithm using Gemini's reasoning
- Chat analytics dashboard with conversation insights
- Advanced safety filters and content moderation
- Integration with Google Cloud's other AI services

## Migration from OpenAI

This chatbot was migrated from OpenAI to Google Gemini for better reliability and quota management. Key benefits:

- **Better Free Tier**: More generous quota limits compared to OpenAI's free tier
- **Advanced Reasoning**: Gemini 1.5 Flash provides excellent reasoning capabilities
- **Safety Features**: Built-in safety filters and content moderation
- **Cost Effective**: Competitive pricing for production use
- **Rule-Based Fallback**: Comprehensive fallback system reduces dependency on API availability
