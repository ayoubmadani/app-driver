import * as Localization from 'expo-localization';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { I18nManager, Platform } from 'react-native';

import i18n from '@/i18n';

export type Language = 'fr' | 'ar' | 'en';

const SUPPORTED_LANGUAGES: Language[] = ['fr', 'ar', 'en'];

function isSupported(code: string | null): code is Language {
  return SUPPORTED_LANGUAGES.includes(code as Language);
}

function detectInitialLanguage(): Language {
  const deviceCode = Localization.getLocales()[0]?.languageCode;
  return isSupported(deviceCode) ? deviceCode : 'fr';
}

function applyLanguage(language: Language) {
  i18n.changeLanguage(language);
  const isRTL = language === 'ar';

  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
    return;
  }

  if (I18nManager.isRTL !== isRTL) {
    I18nManager.allowRTL(isRTL);
    I18nManager.forceRTL(isRTL);
    // Native fully applies RTL after a reload — not forcing one here since this is a mock/demo build.
  }
}

interface LanguageStoreValue {
  language: Language;
  setLanguage: (language: Language) => void;
}

const LanguageStoreContext = createContext<LanguageStoreValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(detectInitialLanguage);

  useEffect(() => {
    // Only runs once, applying whichever language was detected on mount.
    applyLanguage(language);
  }, []);

  const value = useMemo<LanguageStoreValue>(
    () => ({
      language,
      setLanguage: (next) => {
        setLanguageState(next);
        applyLanguage(next);
      },
    }),
    [language],
  );

  return <LanguageStoreContext.Provider value={value}>{children}</LanguageStoreContext.Provider>;
}

export function useLanguage(): LanguageStoreValue {
  const ctx = useContext(LanguageStoreContext);
  if (!ctx) throw new Error('useLanguage must be used within a LanguageProvider');
  return ctx;
}
