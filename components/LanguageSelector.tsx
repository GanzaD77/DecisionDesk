import React from 'react';

interface LanguageSelectorProps {
  language: string;
  setLanguage: (lang: string) => void;
  disabled: boolean;
}

const supportedLanguages = ['English', 'French', 'Spanish', 'Kinyarwanda'];

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ language, setLanguage, disabled }) => {
  return (
    <div className="relative">
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        disabled={disabled}
        className="bg-slate-700/50 border border-slate-600 text-slate-200 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 appearance-none disabled:opacity-50"
        aria-label="Select language"
      >
        {supportedLanguages.map(lang => (
          <option key={lang} value={lang}>{lang}</option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
      </div>
    </div>
  );
};

export default LanguageSelector;
