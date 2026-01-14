
import { GoogleGenAI } from "@google/genai";

// Initialize Gemini with the API Key from the environment
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Feature 1: Admin Product Description Generator
export const generateProductDescription = async (name: string, category: string, price: number) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Write a sophisticated, 2-sentence product description for a vintage ${category} named "${name}" priced at ₹${price}. The tone should be archival, premium, and streetwear-focused. Mention words like 'rare', 'authentic', or 'condition' if fitting. Do not use hashtags.`,
    });
    return response.text;
  } catch (e) {
    console.error("Gemini Generation Error:", e);
    return "Authentic vintage piece. Sourced from archival collections. Excellent condition.";
  }
};

// Feature 2: AI Stylist Chat
export const createStylistChat = () => {
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: "You are 'ThriftBot', a high-end vintage fashion stylist for THRIFT.CO. You help users style archival clothing (trackpants, leather jackets, vintage tees). Your tone is cool, knowledgeable, minimalist, and concise. You love 90s and 00s fashion. Keep responses short (under 50 words) unless asked for details.",
    }
  });
};
