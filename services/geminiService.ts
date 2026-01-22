
import { GoogleGenAI, Type } from "@google/genai";
import { Task, EisenhowerQuadrant, CalendarEvent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const geminiService = {
  classifyTask: async (task: Task, answers: { urgency: string, importance: string, pressure: string }) => {
    const prompt = `Analyze this academic task and classify it into exactly one of these four categories:
    - "Do First" (High Urgency & High Importance)
    - "Schedule" (Low Urgency & High Importance)
    - "Delegate" (High Urgency & Low Importance)
    - "Eliminate" (Low Urgency & Low Importance)

    Task Title: ${task.title}
    Description: ${task.description}
    Deadline: ${task.deadline}
    Difficulty: ${task.difficulty}
    
    Student's Input:
    - Urgency Sense: ${answers.urgency}
    - Importance Sense: ${answers.importance}
    - Emotional Pressure: ${answers.pressure}

    Return a JSON object with 'quadrant' (must be exactly one of the four category names above) and 'reasoning' (a helpful explanation).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            quadrant: { type: Type.STRING },
            reasoning: { type: Type.STRING }
          },
          required: ["quadrant", "reasoning"]
        }
      }
    });

    const result = JSON.parse(response.text);
    return result as { quadrant: EisenhowerQuadrant, reasoning: string };
  },

  generateSchedule: async (tasks: Task[], commitments: CalendarEvent[], preferredStudyHours: string = "08:00 to 20:00") => {
    const analyzedTasks = tasks.filter(t => t.isAnalyzed && t.quadrant);
    
    const prompt = `Act as an expert academic coach. Create a balanced weekly study schedule.
    
    STUDY TASKS TO SCHEDULE:
    ${analyzedTasks.map(t => `- [${t.quadrant}] ${t.title} (${t.estimatedHours} hours, ${t.difficulty})`).join('\n')}

    EXISTING BLOCKED COMMITMENTS:
    ${commitments.map(c => `- ${c.title} on ${c.day} from ${c.startTime} to ${c.endTime}`).join('\n')}

    MANDATORY BREAK TIMES (DO NOT SCHEDULE DURING THESE):
    - Lunch Break: 12:00 to 13:00
    - Dinner Break: 17:00 to 18:00

    CRITICAL SCHEDULING RULES:
    1. **Workload Balancing**: Do NOT overload any single day. Spread tasks across the entire week (Monday to Sunday).
    2. **Max Daily Load**: Aim for no more than 4-6 hours of intense study per day to prevent burnout.
    3. **Prioritization**: "Do First" tasks should be prioritized for earlier in the week, but still spaced out.
    4. **Sustainability**: Ensure a mix of high-difficulty and low-difficulty tasks throughout the week.
    5. **Time Windows**: Strictly respect the 12:00-13:00 and 17:00-18:00 breaks.
    6. **Session Length**: Break long tasks into chunks of 1-2 hours each.

    Return a JSON array of NEW events with: taskId, title, startTime (HH:mm), endTime (HH:mm), and day (Monday, Tuesday, etc.).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              taskId: { type: Type.STRING },
              title: { type: Type.STRING },
              startTime: { type: Type.STRING },
              endTime: { type: Type.STRING },
              day: { type: Type.STRING }
            },
            required: ["taskId", "title", "startTime", "endTime", "day"]
          }
        }
      }
    });

    return JSON.parse(response.text) as Omit<CalendarEvent, 'id' | 'userId'>[];
  }
};
