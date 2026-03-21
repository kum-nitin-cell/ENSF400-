import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

let genAI = null;
if (apiKey && apiKey !== "YOUR_API_KEY") {
  genAI = new GoogleGenerativeAI(apiKey);
}

export const getGeminiModel = () => {
    if (!genAI) return getMockModel();
    return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
};

export const getGeminiFlashModel = () => {
    if (!genAI) return getMockModel();
    return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
};

// Internal fallback mock for local dev
const getMockModel = () => {
    return {
        generateContent: async (prompt) => {
            await new Promise(r => setTimeout(r, 1000));
            if (prompt.toLowerCase().includes("evaluate") || prompt.toLowerCase().includes("feedback")) {
                 return { response: { text: () => JSON.stringify({ score: 7, strengths: ["Clear"], improvements: ["Metrics"], idealOutline: "STAR" }) } };
            }
            return { response: { text: () => "Example question: Describe a technical challenge you faced." } };
        }
    };
};

// Robust helper kept for potential use in existing components
export const robustGenerateContent = async (prompt) => {
    const model = getGeminiFlashModel();
    const result = await model.generateContent(prompt);
    return result.response.text();
};
