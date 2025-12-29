
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  }

  async *streamChat(history: { role: 'user' | 'model'; parts: { text: string }[] }[], message: string) {
    const chat = this.ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
      history: history,
    });

    const result = await chat.sendMessageStream({ message });
    
    for await (const chunk of result) {
      const response = chunk as GenerateContentResponse;
      yield response.text;
    }
  }

  async generateFollowUpSuggestions(history: { role: 'user' | 'model'; parts: { text: string }[] }[], lastResponse: string): Promise<string[]> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          ...history.slice(-4), // Last few turns for context
          { role: 'model', parts: [{ text: lastResponse }] },
          { role: 'user', parts: [{ text: "اس گفتگو اور پچھلے جواب کی روشنی میں مزید 2 یا 3 بہت مختصر اور دلچسپ سوالات تجویز کریں جو صارف پوچھ سکتا ہے۔ صرف سوالات لکھیں، نمبروں کے بغیر، ہر سوال ایک نئی لائن پر۔ زبان صرف اردو ہو۔" }] }
        ],
        config: {
          temperature: 0.6,
        },
      });

      const text = response.text || "";
      return text
        .split('\n')
        .map(s => s.trim().replace(/^\d+[\.\-]\s*/, '').replace(/[\?\؟]$/, '') + '؟')
        .filter(s => s.length > 5 && s.length < 100)
        .slice(0, 3);
    } catch (e) {
      console.error("Failed to generate suggestions", e);
      return [];
    }
  }
}

export const geminiService = new GeminiService();
