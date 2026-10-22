import { GoogleGenAI } from "@google/genai";

export function getGemini() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is missing. Check .env.local and restart npm run dev."
    );
  }

  return new GoogleGenAI({
    apiKey,
  });
}