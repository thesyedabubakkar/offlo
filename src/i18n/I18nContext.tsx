import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { LanguageCode, LanguageMeta, TranslationKey } from './types';
import { SUPPORTED_LANGUAGES } from './languages';
import { TRANSLATIONS, enTranslations } from './translations';

interface I18nContextType {
  currentLanguage: LanguageMeta;
  setLanguage: (code: LanguageCode) => void;
  t: (key: TranslationKey, fallback?: string) => string;
  languages: LanguageMeta[];
  dir: 'ltr' | 'rtl';
}

const STORAGE_KEY = 'offlo_selected_language';

/**
 * Automatically detects device or browser language and maps to closest supported language
 */
const detectUserLanguage = (): LanguageCode => {
  if (typeof window === 'undefined') return 'en';

  try {
    const saved = localStorage.getItem(STORAGE_KEY) as LanguageCode;
    if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
      return saved;
    }

    const browserLocale = (navigator.language || (navigator as any).userLanguage || 'en').toLowerCase();

    // Direct matches
    if (browserLocale.startsWith('zh-tw') || browserLocale.startsWith('zh-hk')) return 'zh-TW';
    if (browserLocale.startsWith('zh')) return 'zh-CN';
    if (browserLocale.startsWith('es')) return 'es';
    if (browserLocale.startsWith('fr')) return 'fr';
    if (browserLocale.startsWith('ar')) return 'ar';
    if (browserLocale.startsWith('pt')) return 'pt';
    if (browserLocale.startsWith('de')) return 'de';
    if (browserLocale.startsWith('it')) return 'it';
    if (browserLocale.startsWith('ru')) return 'ru';
    if (browserLocale.startsWith('hi')) return 'hi';
    if (browserLocale.startsWith('bn')) return 'bn';
    if (browserLocale.startsWith('ur')) return 'ur';
    if (browserLocale.startsWith('ja')) return 'ja';
    if (browserLocale.startsWith('ko')) return 'ko';
    if (browserLocale.startsWith('id') || browserLocale.startsWith('ms')) return 'id';
    if (browserLocale.startsWith('tr')) return 'tr';
    if (browserLocale.startsWith('vi')) return 'vi';
    if (browserLocale.startsWith('th')) return 'th';
    if (browserLocale.startsWith('nl')) return 'nl';
    if (browserLocale.startsWith('pl')) return 'pl';
    if (browserLocale.startsWith('sv')) return 'sv';
    if (browserLocale.startsWith('fil') || browserLocale.startsWith('tl')) return 'fil';
    if (browserLocale.startsWith('sw')) return 'sw';
  } catch {}

  return 'en';
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [langCode, setLangCode] = useState<LanguageCode>(() => detectUserLanguage());

  const currentLanguage = useMemo(() => {
    return SUPPORTED_LANGUAGES.find((l) => l.code === langCode) || SUPPORTED_LANGUAGES[0];
  }, [langCode]);

  // Synchronize document direction and language attribute
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = currentLanguage.code;
      document.documentElement.dir = currentLanguage.dir;
      if (currentLanguage.dir === 'rtl') {
        document.documentElement.classList.add('rtl');
      } else {
        document.documentElement.classList.remove('rtl');
      }
    }
  }, [currentLanguage]);

  const handleSetLanguage = (code: LanguageCode) => {
    setLangCode(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {}
  };

  const t = (key: TranslationKey, fallback?: string): string => {
    const dict = TRANSLATIONS[langCode] || enTranslations;
    return dict[key] || enTranslations[key] || fallback || key;
  };

  return (
    <I18nContext.Provider
      value={{
        currentLanguage,
        setLanguage: handleSetLanguage,
        t,
        languages: SUPPORTED_LANGUAGES,
        dir: currentLanguage.dir,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
};

export const useTranslation = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return context;
};
