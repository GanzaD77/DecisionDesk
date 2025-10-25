export type Mood = 'Chill' | 'Strategic' | 'Tough Love';

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface MemoryItem {
  date: string;
  type: 'report' | 'chat';
  content: string | { question: string; answer: string };
}
