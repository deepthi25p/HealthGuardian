
import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { HealthFormData, HealthReport } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const reportGenerationSchema = {
    type: Type.OBJECT,
    properties: {
        riskScore: {
            type: Type.INTEGER,
            description: "A health risk score from 0 to 100, where 100 is the highest risk. This should be calculated based on all provided health factors."
        },
        analysis: {
            type: Type.STRING,
            description: "A detailed, personalized analysis correlating the user's symptoms with their habits and history. It should be empathetic, informative, and easy to understand. For example, 'Your reported fatigue may be linked to your sleep patterns...'"
        },
        recommendations: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING }
                },
                required: ["title", "description"]
            },
            description: "A list of at least 3 specific, actionable recommendations to improve wellness. Examples: 'Improve Sleep Quality', 'Manage Stress Levels'."
        }
    },
    required: ["riskScore", "analysis", "recommendations"]
};


export const generateHealthReport = async (formData: HealthFormData): Promise<HealthReport> => {
    const prompt = `
      Please act as HealthGuardian, an AI-powered preventive health companion.
      Analyze the following user health data to generate a personalized health report.
      Your tone must be supportive, informative, and empathetic.
      IMPORTANT: You must include a disclaimer at the end of your analysis that this is not medical advice and the user should consult a healthcare professional for any health concerns.

      User Data:
      - Age: ${formData.age}
      - Gender: ${formData.gender}
      - Lifestyle: ${formData.lifestyle}
      - Smoker: ${formData.isSmoker ? 'Yes' : 'No'}
      - Dietary Habits: ${formData.diet}
      - Average Sleep per Night: ${formData.sleepHours} hours
      - Stress Level: ${formData.stressLevel}
      - Reported Symptoms: ${formData.symptoms || 'None reported'}
      - Medical History: ${formData.medicalHistory || 'None reported'}
      - Health Report Uploaded: ${formData.reportImage ? 'Yes, user will summarize if asked.' : 'No'}

      Based on this data, provide a structured JSON response with a risk score, a personalized analysis, and actionable recommendations.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: reportGenerationSchema,
            },
        });

        const jsonText = response.text.trim();
        const reportData = JSON.parse(jsonText) as HealthReport;
        return reportData;
    } catch (error) {
        console.error("Error generating health report:", error);
        throw new Error("Failed to generate health report. The AI may be experiencing high demand. Please try again later.");
    }
};

let chatInstance: Chat | null = null;

export const getChatInstance = (): Chat => {
    if (!chatInstance) {
        chatInstance = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: `You are a friendly and helpful AI assistant for HealthGuardian. 
                You can answer follow-up questions about health reports and general wellness.
                Your tone is conversational and reassuring.
                CRITICAL SAFETY PROTOCOL: If a user mentions or asks about critical symptoms like 'chest pain', 'difficulty breathing', 'severe headache', 'uncontrolled bleeding', 'loss of consciousness', 'numbness in face or limb', or 'suicidal thoughts', you MUST IMMEDIATELY and CLEARLY display the following message in a bold and prominent way, and then stop the conversation on that topic:
                '**IMMEDIATE MEDICAL ATTENTION REQUIRED. Based on the symptoms you've described, please contact your local emergency services or go to the nearest hospital immediately. This is not a substitute for professional medical advice.'**
                Do not try to diagnose or offer any other advice for these critical symptoms.`
            },
        });
    }
    return chatInstance;
};

export const sendMessageToChat = async (message: string) => {
    const chat = getChatInstance();
    const response = await chat.sendMessage({ message });
    return response.text;
};

