import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

let genAI = null;
if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
}

export const getGeminiModel = () => {
  if (!genAI) {
      console.warn("Gemini API key is missing. Using mocked response.");
      return getMockModel();
  }
  return genAI.getGenerativeModel({ model: "gemini-1.5-pro-latest" });
};

export const getGeminiFlashModel = () => {
    if (!genAI) {
        console.warn("Gemini API key is missing. Using mocked response.");
        return getMockModel();
    }
    return genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
};

// Fallback mock model in case of missing API key during early frontend dev
const getMockModel = () => {
    return {
        generateContent: async (prompt) => {
            await new Promise(r => setTimeout(r, 1500));
            // Very naive check if it's asking for a question or feedback
            if (prompt.toLowerCase().includes("evaluate") || prompt.toLowerCase().includes("feedback")) {
                 return { 
                     response: { 
                         text: () => JSON.stringify({
                             score: 7,
                             strengths: ["Clear communication", "Good use of terminology"],
                             improvements: ["Could provide more technical depth", "Use STAR method more strictly"],
                             idealOutline: "A better answer would include: 1. Context, 2. Specific actions taken, 3. The actual result and metrics."
                         }) 
                     } 
                 };
            }
            return {
                response: {
                    text: () => "This is a placeholder generated question because the Gemini API key is missing. Can you describe a time you overcame a complex technical challenge?"
                }
            };
        }
    }
}
