import { GoogleGenAI, Type } from "@google/genai";
import { ScriptAnalysisResult } from "../types";

const apiKey = process.env.API_KEY;

// Helper to convert file to base64
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeVideo = async (file: File): Promise<ScriptAnalysisResult> => {
  if (!apiKey) {
    throw new Error("API Key not found in environment variables.");
  }

  if (!file) {
    throw new Error("No file provided.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelId = "gemini-2.5-flash"; 

  const videoPart = await fileToGenerativePart(file);
  const prompt = `
    You are an expert video content strategist and director.
    Analyze the attached video thoroughly.
    
    I need two main things:
    1. The verbatim spoken transcript (口播文案). IMPORTANT: Ensure the transcript is punctuated correctly with commas, periods, and other punctuation marks to ensure natural readability and proper sentence structure.
    2. A reverse-engineered shooting script (拍摄脚本) that describes how this video was likely shot.
    
    Return the response in strict JSON format.
    Ensure the output language is Chinese (Simplified).
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [videoPart, { text: prompt }],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            transcript: { type: Type.STRING },
            summary: { type: Type.STRING },
            title_suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            shooting_script: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING },
                  visual: { type: Type.STRING },
                  audio: { type: Type.STRING },
                  camera: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from Gemini.");
    return JSON.parse(resultText) as ScriptAnalysisResult;

  } catch (error) {
    console.error("Gemini File Analysis Error:", error);
    throw error;
  }
};