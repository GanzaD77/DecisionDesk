import React from 'react';
import { BrainCircuitIcon } from './icons';
import LanguageSelector from './LanguageSelector';

interface HeaderProps {
  language: string;
  setLanguage: (lang: string) => void;
  isLoading: boolean;
}

const Header: React.FC<HeaderProps> = ({ language, setLanguage, isLoading }) => {
  return (
    <header className="mb-8">
      <div className="flex justify-between items-start -mx-4">
        <div className="w-36 px-4"></div>
        <div className="text-center flex-1">
            <div className="flex items-center justify-center gap-4 mb-2">
                <BrainCircuitIcon className="w-10 h-10 text-blue-400" />
                <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">
                  DecisionDesk
                </h1>
            </div>
            <p className="text-slate-400 max-w-2xl mx-auto">
                Your AI business strategist. Get daily briefings or chat with your AI partner.
            </p>
        </div>
        <div className="w-36 px-4">
            <LanguageSelector language={language} setLanguage={setLanguage} disabled={isLoading} />
        </div>
      </div>
    </header>
  );
};

export default Header;
