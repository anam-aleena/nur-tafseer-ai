import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

export class GeminiService {
  /**
   * Helper to get a fresh AI instance with the current API key.
   * Creating a new instance per request ensures we use the most up-to-date key
   * and prevents potential module-level initialization errors.
   */
  private getAI() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.warn("API_KEY is not defined in the environment.");
    }
    return new GoogleGenAI({ apiKey: apiKey as string });
  }

  async *streamChat(history: { role: 'user' | 'model'; parts: { text: string }[] }[], message: string) {
    const ai = this.getAI();
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
      history: history,
    });

    try {
      const result = await chat.sendMessageStream({ message });
      for await (const chunk of result) {
        const response = chunk as GenerateContentResponse;
        yield response.text;
      }
    } catch (error) {
      console.error("Error in streamChat:", error);
      throw error;
    }
  }

  async generateFollowUpSuggestions(history: { role: 'user' | 'model'; parts: { text: string }[] }[], lastResponse: string): Promise<string[]> {
    try {
      const ai = this.getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          ...history.slice(-4), 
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