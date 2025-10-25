import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import InputPanel from './components/InputPanel';
import ReportDisplay from './components/ReportDisplay';
import AssistantView from './components/AssistantView';
import { FileTextIcon, MessageCircleIcon } from './components/icons';
import { generateBriefing, sendMessageToAssistant } from './services/geminiService';
import type { Mood, ChatMessage } from './types';

type View = 'briefing' | 'assistant';

const App: React.FC = () => {
  const [mood, setMood] = useState<Mood>('Strategic');
  const [report, setReport] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [view, setView] = useState<View>('briefing');
  const [language, setLanguage] = useState<string>('English');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', content: "Hello! I'm your DecisionDesk Assistant. I have your 7-day business context ready. Ask me anything." }
  ]);
  const [assistantInitialInput, setAssistantInitialInput] = useState<string>('');

  const handleGenerateBriefing = useCallback(async (data: string) => {
    if (!data.trim()) {
      setError('Please enter your business data to generate a report.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setReport(null);

    try {
      const generatedReport = await generateBriefing(data, mood, language);
      setReport(generatedReport);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [mood, language]);

  const handleSendMessage = useCallback(async (message: string) => {
    setIsLoading(true);
    setError(null);
    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: message }];
    setMessages(newMessages);

    try {
      const response = await sendMessageToAssistant(message, language);
      setMessages([...newMessages, { role: 'model', content: response }]);
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(errorMessage);
        setMessages([...newMessages, { role: 'model', content: `Sorry, I encountered an error: ${errorMessage}` }]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, language]);

  const handleAskMyWeek = () => {
      setView('assistant');
      setAssistantInitialInput("Summarize my business performance over the last 7 days based on my history.");
  };

  const handleQuickFix = () => {
      setView('assistant');
      setAssistantInitialInput("Suggest 3 'quick fix' ways to boost my revenue right now based on my recent data.");
  };

  useEffect(() => {
    if (view === 'assistant' && assistantInitialInput) {
        setTimeout(() => setAssistantInitialInput(''), 100);
    }
  }, [assistantInitialInput, view])


  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <Header language={language} setLanguage={setLanguage} isLoading={isLoading} />
        
        <div className="mb-6 flex justify-center p-1 bg-slate-800 rounded-lg">
          {(['briefing', 'assistant'] as const).map(v => {
            const isActive = view === v;
            return (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`w-full flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 ${
                    isActive
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-300 hover:bg-slate-700/50'
                }`}
                disabled={isLoading}
                aria-current={isActive ? 'page' : undefined}
              >
                {v === 'briefing' ? <FileTextIcon className="w-5 h-5"/> : <MessageCircleIcon className="w-5 h-5"/>}
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            )
          })}
        </div>

        <main>
          {error && (
            <div className="mb-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}
          {view === 'briefing' ? (
            <>
              <InputPanel
                onGenerate={handleGenerateBriefing}
                isLoading={isLoading}
                mood={mood}
                setMood={setMood}
                onAskMyWeek={handleAskMyWeek}
                onQuickFix={handleQuickFix}
              />
              <ReportDisplay report={report} isLoading={isLoading} language={language} />
            </>
          ) : (
            <AssistantView 
                messages={messages} 
                onSendMessage={handleSendMessage} 
                isLoading={isLoading}
                initialInput={assistantInitialInput} 
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
