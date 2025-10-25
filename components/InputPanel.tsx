import React, { useState } from 'react';
import type { Mood } from '../types';
import { SparklesIcon } from './icons';

interface InputPanelProps {
  onGenerate: (data: string) => void;
  isLoading: boolean;
  mood: Mood;
  setMood: (mood: Mood) => void;
  onAskMyWeek: () => void;
  onQuickFix: () => void;
}

const moods: Mood[] = ['Chill', 'Strategic', 'Tough Love'];

const InputPanel: React.FC<InputPanelProps> = ({ onGenerate, isLoading, mood, setMood, onAskMyWeek, onQuickFix }) => {
  const [data, setData] = useState('');

  const handleGenerateClick = () => {
    onGenerate(data);
  };

  return (
    <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 shadow-lg">
      <div className="mb-4">
        <label htmlFor="data-input" className="block text-sm font-medium text-slate-300 mb-2">
          Your Daily Business Data (JSON, CSV, or plain text)
        </label>
        <textarea
          id="data-input"
          value={data}
          onChange={(e) => setData(e.target.value)}
          placeholder={`e.g.,\n{\n  "dailySales": 4200,\n  "adSpend": 500,\n  "websiteTraffic": 1200,\n  "conversionRate": 0.03\n}`}
          className="w-full h-48 p-4 bg-slate-900 border border-slate-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-slate-200 placeholder-slate-500 resize-y"
          disabled={isLoading}
          aria-label="Your Daily Business Data Input"
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          How do you want your briefing today?
        </label>
        <div className="flex bg-slate-700/50 rounded-lg p-1">
          {moods.map((m) => (
            <button
              key={m}
              onClick={() => setMood(m)}
              className={`w-full py-2 text-sm font-semibold rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-blue-500 ${
                mood === m
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-300 hover:bg-slate-600/50'
              }`}
              disabled={isLoading}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleGenerateClick}
        disabled={isLoading || !data.trim()}
        className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-slate-600 disabled:text-slate-400 disabled:cursor-not-allowed transition-all transform hover:scale-105 disabled:scale-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-blue-500"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Generating Briefing...
          </>
        ) : (
          <>
            <SparklesIcon className="w-5 h-5" />
            Generate Briefing
          </>
        )}
      </button>
      <div className="mt-6 border-t border-slate-700 pt-4">
        <h3 className="text-sm font-medium text-slate-300 mb-3 text-center">AI Assistant Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
                onClick={onAskMyWeek}
                disabled={isLoading}
                className="w-full text-sm bg-slate-700 text-slate-200 font-semibold py-2 px-4 rounded-lg hover:bg-slate-600 disabled:bg-slate-600/50 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
            >
                🗓️ Ask About My Week
            </button>
            <button
                onClick={onQuickFix}
                disabled={isLoading}
                className="w-full text-sm bg-slate-700 text-slate-200 font-semibold py-2 px-4 rounded-lg hover:bg-slate-600 disabled:bg-slate-600/50 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
            >
                🧭 Get a Quick Fix
            </button>
        </div>
      </div>
    </div>
  );
};

export default InputPanel;
