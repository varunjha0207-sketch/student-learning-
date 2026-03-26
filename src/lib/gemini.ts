import { GoogleGenAI } from "@google/genai";
import { Message, SessionConfig } from "../types";

const SYSTEM_INSTRUCTION = "You are an educational AI voice tutor. Keep replies short, friendly, and helpful. Ask questions, explain concepts step-by-step, and encourage the student. Speak in English unless user chooses Hindi.";

export async function getTutorResponse(config: SessionConfig, history: Message[]) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  
  const contents = history.map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }]
  }));

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: contents as any,
    config: {
      systemInstruction: `${SYSTEM_INSTRUCTION} Mode: ${config.mode}. Topic: ${config.topic}. Difficulty: ${config.difficulty}. Language: ${config.language}.`,
    },
  });

  return response.text || "I'm sorry, I couldn't process that.";
}

export async function getFeedback(history: Message[]) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  
  const transcript = history.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{
      parts: [{ text: `Given this tutor–student transcript, generate constructive feedback and structured notes using bullet points.\n\nTranscript:\n${transcript}` }]
    }],
  });

  return response.text || "Feedback generation failed.";
}
