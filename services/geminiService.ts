import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage, AiInsight } from '../types';

export const analyzeChatWithGemini = async (messages: ChatMessage[]): Promise<AiInsight> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Prepare a subset of messages to avoid token limits if necessary,
  // though 1M context is large, we'll take a safe approach for a "Flash" response.
  // We'll take the first 100, last 100, and some random ones in between if it's huge.
  // For now, let's just serialize up to 500 messages to be efficient.
  // If the dataset is small, send all.
  
  let textToAnalyze = "";
  
  if (messages.length > 1000) {
      const start = messages.slice(0, 400);
      const end = messages.slice(-400);
      textToAnalyze = JSON.stringify([...start, ...end].map(m => `${m.date} ${m.author}: ${m.content}`));
  } else {
      textToAnalyze = JSON.stringify(messages.map(m => `${m.date} ${m.author}: ${m.content}`));
  }

  const prompt = `
    Analyze the following WhatsApp chat export data.
    Provide a concise summary, identify main topics discussed, determine the overall sentiment,
    suggest any actionable items if detected (e.g. "meet at 5", "buy milk"), and provide one fun fact about the conversation stats or content.
    
    Chat Data:
    ${textToAnalyze}
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING, description: "A concise summary of the conversation." },
          mainTopics: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "List of 3-5 main topics discussed." 
          },
          sentiment: { 
            type: Type.STRING, 
            enum: ["Positive", "Neutral", "Negative", "Mixed"],
            description: "The overall sentiment of the chat." 
          },
          actionableItems: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Any tasks, meetings, or reminders extracted." 
          },
          funFact: { type: Type.STRING, description: "A fun or interesting observation about the chat patterns or content." }
        }
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as AiInsight;
  }
  
  throw new Error("Failed to generate insights");
};
