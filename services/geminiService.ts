
import { GoogleGenAI, Type } from "@google/genai";
import { DiagramType, DiagramSuite } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateArchitectureSuite = async (requirements: string, optimize: boolean = false): Promise<DiagramSuite> => {
  const modelName = 'gemini-3-pro-preview';
  
  const systemInstruction = `
    You are an elite Software Architect and Systems Engineer. 
    Analyze requirements and generate a professional, OOAD-compliant UML suite.
    ${optimize ? "HEAVY OPTIMIZATION MODE: Consolidate entities, apply patterns (Singleton, Factory, etc.), and ensure clean architectural boundaries." : ""}
    
    Strict Rules:
    1. CLASS DIAGRAM: Must include attributes (-private, +public), methods with signatures, and typed relationships (Inheritance <|--, Composition *--, Aggregation o--, Association -->). Umbrello style.
    2. USE CASE: Focus on primary actors and system goals. Use <<include>> and <<extend>> properly.
    3. SEQUENCE: Capture a critical path of execution. Use activation bars and loop/alt fragments where logical.
    
    METADATA:
    - Extract a list of detected entities (name, type, relevance 0-1).
    - Provide a system confidence score (0-1).
    - UML Standard: 2.5.

    Return ONLY a JSON object matching the provided schema.
  `;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: `Requirements: "${requirements}"`,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          useCase: {
            type: Type.OBJECT,
            properties: {
              definition: { type: Type.STRING },
              title: { type: Type.STRING },
              type: { type: Type.STRING, enum: [DiagramType.USE_CASE] }
            },
            required: ["definition", "title", "type"]
          },
          sequence: {
            type: Type.OBJECT,
            properties: {
              definition: { type: Type.STRING },
              title: { type: Type.STRING },
              type: { type: Type.STRING, enum: [DiagramType.SEQUENCE] }
            },
            required: ["definition", "title", "type"]
          },
          class: {
            type: Type.OBJECT,
            properties: {
              definition: { type: Type.STRING },
              title: { type: Type.STRING },
              type: { type: Type.STRING, enum: [DiagramType.CLASS] }
            },
            required: ["definition", "title", "type"]
          },
          entities: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                type: { type: Type.STRING },
                relevance: { type: Type.NUMBER }
              },
              required: ["name", "type", "relevance"]
            }
          },
          confidence: { type: Type.NUMBER },
          umlVersion: { type: Type.STRING }
        },
        required: ["useCase", "sequence", "class", "entities", "confidence", "umlVersion"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}") as DiagramSuite;
  } catch (err) {
    throw new Error("Architecture synthesis engine encountered a logic error. Refine input specs.");
  }
};
