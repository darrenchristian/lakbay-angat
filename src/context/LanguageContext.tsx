import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Language, LocalizedText } from '@/types/tourism';
import { uiTranslations } from '@/i18n/translations';

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (typeof uiTranslations)[Language];
  localize: (text: LocalizedText) => string;
}

const STORAGE_KEY = 'lakbay-angat-lang';

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function detectInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  if (queryLang === 'fil' || queryLang === 'en') return queryLang;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === 'fil' || saved === 'en') return saved;
  return 'en';
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(detectInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language === 'fil' ? 'tl' : 'en';
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // ignore storage restrictions
    }
  }, [language]);

  const setLanguage = (lang: Language) => setLanguageState(lang);
  const toggleLanguage = () => setLanguageState((prev) => (prev === 'en' ? 'fil' : 'en'));

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
      t: uiTranslations[language],
      localize: (text: LocalizedText) => text[language] || text.en,
    }),
    [language]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
