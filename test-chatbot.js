// Simple test script to verify OpenAI integration
import { AIService } from './src/lib/ai-service.js';

async function testChatbot() {
  console.log('Testing AI Chatbot...');
  
  try {
    const response = await AIService.generateResponse('Hello, I need help with furniture');
    console.log('✅ AI Response:', response);
  } catch (error) {
    console.error('❌ Error:', error);
  }
  
  try {
    const products = await AIService.getProductRecommendations('sofa');
    console.log('✅ Product Recommendations:', products.length, 'products found');
  } catch (error) {
    console.error('❌ Product Recommendation Error:', error);
  }
  
  const intent = AIService.detectIntent('I want to buy a sofa');
  console.log('✅ Intent Detection:', intent);
}

testChatbot();
