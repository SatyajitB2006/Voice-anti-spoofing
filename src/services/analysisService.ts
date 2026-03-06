import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AnalysisResult {
  isSynthetic: boolean;
  confidence: number;
  indicators: string[];
  reasoning: string;
}

export async function analyzeAudio(audioBase64: string, mimeType: string): Promise<AnalysisResult> {
  try {
    const model = "gemini-2.5-flash"; // Using a model known for multimodal capabilities
    
    const prompt = `
      Analyze this audio clip for signs of being AI-generated (synthetic) or a real human voice.
      Look for:
      - Unnatural prosody or intonation
      - Lack of natural breath sounds
      - Digital artifacts or robotic qualities
      - Overly consistent pitch or pacing
      
      Return a JSON object with the following structure:
      {
        "isSynthetic": boolean, // true if likely AI-generated, false if likely human
        "confidence": number, // 0-100 score of your confidence in this assessment
        "indicators": string[], // List of specific traits found (e.g., "Lack of breath sounds", "Robotic artifacts")
        "reasoning": string // A brief explanation of why you made this determination
      }
      
      Do not include markdown formatting like \`\`\`json. Just return the raw JSON string.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: audioBase64
            }
          },
          {
            text: prompt
          }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from AI model");
    }

    try {
      const result = JSON.parse(text);
      return result as AnalysisResult;
    } catch (e) {
      console.error("Failed to parse JSON response:", text);
      throw new Error("Invalid response format from analysis service");
    }

  } catch (error) {
    console.error("Error analyzing audio:", error);
    throw error;
  }
}
