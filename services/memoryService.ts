import type { MemoryItem } from '../types';

const MEMORY_KEY = 'decisionDeskMemory';
const MEMORY_DURATION_DAYS = 7;

const pruneMemory = (memory: MemoryItem[]): MemoryItem[] => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - MEMORY_DURATION_DAYS);
  return memory.filter(item => new Date(item.date) >= sevenDaysAgo);
};

export const getMemory = (): MemoryItem[] => {
  try {
    const storedMemory = localStorage.getItem(MEMORY_KEY);
    if (!storedMemory) return [];
    const memory = JSON.parse(storedMemory) as MemoryItem[];
    return pruneMemory(memory);
  } catch (error) {
    console.error("Failed to retrieve memory from localStorage", error);
    localStorage.removeItem(MEMORY_KEY);
    return [];
  }
};

export const addToMemory = (item: Omit<MemoryItem, 'date'>) => {
  try {
    const memory = getMemory();
    const newItem: MemoryItem = { ...item, date: new Date().toISOString() };
    const updatedMemory = [...memory, newItem];
    localStorage.setItem(MEMORY_KEY, JSON.stringify(updatedMemory));
  } catch (error) {
    console.error("Failed to save memory to localStorage", error);
  }
};
