import React, { useState, useEffect } from 'react';
import { OverviewIcon, AttentionIcon, MovesIcon, DecisionIcon, ThoughtIcon, SpeakerIcon } from './icons';

interface ReportDisplayProps {
  report: string | null;
  isLoading: boolean;
  language: string;
}

const iconMap: { [key: string]: React.ReactNode } = {
  '🧭': <OverviewIcon className="w-6 h-6 text-blue-400" />,
  '⚠️': <AttentionIcon className="w-6 h-6 text-yellow-400" />,
  '💡': <MovesIcon className="w-6 h-6 text-green-400" />,
  '🔥': <DecisionIcon className="w-6 h-6 text-red-400" />,
  '💭': <ThoughtIcon className="w-6 h-6 text-purple-400" />,
};

const parseReport = (report: string) => {
  const sections = report.split(/(?=🧭|⚠️|💡|🔥|💭)/).filter(s => s.trim() !== '');
  return sections.map((section, index) => {
    const emojiMatch = section.match(/^(🧭|⚠️|💡|🔥|💭)/);
    if (!emojiMatch) return null;
    
    const emoji = emojiMatch[0];
    const restOfSection = section.substring(emoji.length).trim();
    const [title, ...contentParts] = restOfSection.split(':');
    const content = contentParts.join(':').trim();
    
    return {
      id: index,
      emoji: emoji,
      title: title.trim(),
      content: content,
    };
  }).filter(Boolean);
};

const LoadingSkeleton: React.FC = () => (
    <div className="space-y-6 animate-pulse">
        {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4 items-start">
                <div className="w-8 h-8 bg-slate-700 rounded-full mt-1"></div>
                <div className="flex-1 space-y-3">
                    <div className="h-4 bg-slate-700 rounded w-1/3"></div>
                    <div className="h-3 bg-slate-700 rounded w-full"></div>
                    <div className="h-3 bg-slate-700 rounded w-5/6"></div>
                </div>
            </div>
        ))}
    </div>
);


const ReportDisplay: React.FC<ReportDisplayProps> = ({ report, isLoading, language }) => {
    const [isSpeaking, setIsSpeaking] = useState(false);

    const languageCodeMap: { [key: string]: string } = {
        'English': 'en-US',
        'Spanish': 'es-ES',
        'French': 'fr-FR',
        'Kinyarwanda': 'rw-RW',
    };

    useEffect(() => {
        const onSpeechEnd = () => setIsSpeaking(false);
        window.speechSynthesis.addEventListener('end', onSpeechEnd);
        window.speechSynthesis.addEventListener('error', onSpeechEnd);
        
        return () => {
            if (speechSynthesis.speaking) {
                speechSynthesis.cancel();
            }
            window.speechSynthesis.removeEventListener('end', onSpeechEnd);
            window.speechSynthesis.removeEventListener('error', onSpeechEnd);
        };
    }, []);

    const handleSpeak = () => {
        if (isSpeaking) {
            speechSynthesis.cancel();
            setIsSpeaking(false);
        } else if (report) {
            const cleanedReport = report.replace(/(🧭|⚠️|💡|🔥|💭)\s*[^:]+:/g, '. ').replace(/-\s/g, '');
            const utterance = new SpeechSynthesisUtterance(cleanedReport);
            utterance.lang = languageCodeMap[language] || 'en-US';
            utterance.onend = () => setIsSpeaking(false);
            utterance.onerror = () => setIsSpeaking(false);
            speechSynthesis.speak(utterance);
            setIsSpeaking(true);
        }
    };
    
    if (isLoading) {
        return (
            <div className="mt-8 bg-slate-800/50 p-6 sm:p-8 rounded-xl border border-slate-700">
                <LoadingSkeleton />
            </div>
        );
    }

    if (!report) {
        return null;
    }

    const sections = parseReport(report);

    return (
        <div className="mt-8 bg-slate-800/50 p-6 sm:p-8 rounded-xl border border-slate-700 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-100">Your Daily Briefing</h2>
                <button
                    onClick={handleSpeak}
                    className="p-2 rounded-full text-slate-300 hover:bg-slate-700 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-blue-500"
                    aria-label={isSpeaking ? "Stop reading aloud" : "Read briefing aloud"}
                >
                    <SpeakerIcon className={`w-6 h-6 ${isSpeaking ? 'text-blue-400 animate-pulse' : ''}`} />
                </button>
            </div>
            <div className="space-y-6">
                {sections.map((section) => (
                    <div key={section!.id} className="flex gap-4 items-start">
                        <div className="flex-shrink-0 w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center mt-1">
                           {iconMap[section!.emoji] || section!.emoji}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold text-lg text-slate-200">{section!.title}</h3>
                            <div className="text-slate-300 mt-1 whitespace-pre-wrap">
                                {section!.content.startsWith('-') ? (
                                    <ul className="list-disc list-inside space-y-1">
                                        {section!.content.split('\n').map(item => item.trim().replace(/^-/, '').trim()).filter(Boolean).map((item, i) => (
                                            <li key={i}>{item}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p>{section!.content}</p>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ReportDisplay;
