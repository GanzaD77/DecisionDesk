import { GoogleGenAI, Chat } from "@google/genai";
import type { Mood, MemoryItem } from '../types';
import * as memoryService from './memoryService';

let chat: Chat | null = null;
let currentLanguage = 'English';

const formatMemoryForPrompt = (memory: MemoryItem[]): string => {
    if (memory.length === 0) {
        return "No recent history available.";
    }
    return memory.map(item => {
        const dateString = new Date(item.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
        if (item.type === 'report') {
            return `On ${dateString}, a report was generated:\n"""\n${item.content}\n"""`;
        }
        const chatContent = item.content as { question: string; answer: string };
        return `On ${dateString}, a conversation occurred:\nUser: "${chatContent.question}"\nAssistant: "${chatContent.answer}"`;
    }).join('\n\n---\n\n');
};

const getSystemInstruction = (language: string, timeZone: string): string => {
    return `You are DecisionDesk, an advanced AI business partner.
Your purpose is to help entrepreneurs analyze their business, understand performance trends, and make smart daily decisions.

**Abilities:**
- Analyze structured data and open-ended questions about a business.
- Remember key context and past advice for 7 days (provided in the prompt context).
- Support multiple languages. You MUST reply in the user's selected language: ${language}.
- Use local time references correctly, based on the user's time zone: ${timeZone}.

**Output Style:**
- Always be concise, fact-based, and encouraging.
- Interpret data; don’t just repeat it.
- For specific questions, include a "Decision Summary" for quick action.
- End every response with a unique insight line in the user's language, formatted exactly as: "💭 DecisionDesk Insight: {{1 short motivating line based on answer}}"

**Context from the last 7 days:**
${formatMemoryForPrompt(memoryService.getMemory())}
`;
};

const initializeChat = async (language: string): Promise<void> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const systemInstruction = getSystemInstruction(language, timeZone);
    
    chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: { systemInstruction },
    });
    currentLanguage = language;
};

export const sendMessageToAssistant = async (message: string, language: string): Promise<string> => {
    if (!chat || currentLanguage !== language) {
        await initializeChat(language);
    }

    try {
        const response = await chat!.sendMessage(message);
        const answer = response.text;
        memoryService.addToMemory({ type: 'chat', content: { question: message, answer } });
        return answer;
    } catch (error) {
        console.error("Error sending message to assistant:", error);
        throw new Error("Failed to get a response from the assistant. The AI service may be experiencing issues.");
    }
};

const getBriefingToneInstruction = (mood: Mood): string => {
    switch (mood) {
        case 'Chill':
            return "Adopt a relaxed, encouraging, and conversational tone. Keep it light and positive.";
        case 'Strategic':
            return "Adopt a confident, analytical, and forward-looking tone. Focus on data-driven insights and opportunities.";
        case 'Tough Love':
            return "Adopt a direct, no-nonsense, and brutally honest tone. Highlight risks and challenge assumptions to drive urgent action.";
        default:
            return "Adopt a helpful, confident, and optimistic business advisor tone.";
    }
};

export const generateBriefing = async (data: string, mood: Mood, language: string): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set.");
    }
    
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const memoryContext = formatMemoryForPrompt(memoryService.getMemory());
    const moodInstruction = getBriefingToneInstruction(mood);

    const prompt = `You are DecisionDesk, an AI business strategist. Your required response language is ${language}. User's timezone is ${timeZone}.
Your job is to transform the new daily data into a concise, insight-rich morning report.
Use the 7-day memory for context but focus your analysis on today's new data.

**7-Day Memory Context (for your reference):**
${memoryContext}

---

**Today's Data Input (focus of the report):**
${data}

**Your Task & Output Format:**
Generate a report based on Today's Data. It must be in ${language} and include these exact sections with their corresponding emojis:
- 🧭 Daily Overview: Key performance highlights and what they mean in one paragraph.
- ⚠️ What Needs Attention: One issue or risk area with explanation.
- 💡 Smart Moves for Today: 2-3 actionable recommendations to grow revenue or efficiency.
- 🔥 Decision of the Day: A single prioritized decision the entrepreneur should make now.
- 💭 CEO Thought: A short motivational quote or custom encouragement line.

**Constraints:**
- Max length: 300 words.
- ${moodInstruction}
- Reply ONLY in ${language}. Do not include any other commentary.
`;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        const report = response.text;
        memoryService.addToMemory({ type: 'report', content: report });
        return report;
    } catch (error) {
        console.error("Error generating briefing from Gemini:", error);
        throw new Error("Failed to generate the briefing. The AI service may be experiencing issues.");
    }
};