import { GoogleGenAI, Type } from "@google/genai";
import dotenv from 'dotenv';
dotenv.config();


const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    actions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          owner: {
            type: Type.STRING,
            description: "The name of the person assigned to the action item. If no one is assigned, use 'Unassigned'.",
          },
          task: {
            type: Type.STRING,
            description: "The specific task or action item that needs to be completed.",
          },
        },
        required: ["owner", "task"],
      },
    },
  },
  required: ["actions"],
};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const extractActionItems = async (transcript, retries = 3) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `You are an expert meeting assistant. Analyze the following meeting transcript and extract all action items with their assigned owners.

Instructions:
- Identify explicit commitments where someone agrees to do a task
- Look for phrases like "I'll...", "can you...", "[Name] will...", "[Name], please..."
- Extract the person's name as the owner (use their full name if mentioned)
- Capture the complete task description including any deadlines or specific deliverables
- If a task is mentioned but no one is explicitly assigned, use "Unassigned" as the owner
- Only include actionable items, not general discussion points
- Be specific and clear in task descriptions

Transcript:
---
${transcript}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema,
        }
    });

    const jsonText = result.text.trim();
    if (!jsonText) {
        console.warn("The API returned an empty response for action item extraction.");
        return [];
    }

    const parsedResponse = JSON.parse(jsonText);

    if (parsedResponse && Array.isArray(parsedResponse.actions)) {
        return parsedResponse.actions;
    } else {
        console.warn("API response for action items was not in the expected format:", parsedResponse);
        return [];
    }
    } catch (error) {
      const isOverloaded = error.message && (
        error.message.includes('overloaded') || 
        error.message.includes('503') ||
        error.message.includes('UNAVAILABLE')
      );
      
      if (isOverloaded && attempt < retries) {
        const waitTime = attempt * 2000; // 2s, 4s, 6s
        console.log(`Gemini API overloaded. Retrying in ${waitTime/1000}s... (Attempt ${attempt}/${retries})`);
        await sleep(waitTime);
        continue;
      }
      
      console.error("Error calling Gemini API for extraction:", error);
      if (error instanceof Error) {
          throw new Error(`Gemini API Error: ${error.message}`);
      }
      throw new Error("An unexpected error occurred while communicating with the Gemini API.");
    }
  }
};