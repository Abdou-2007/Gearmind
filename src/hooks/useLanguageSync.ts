import { useEffect } from 'react';

import { useSettingsStore } from '@/store/useSettingsStore';

/** Keeps the document language and reading direction aligned with user choice. */
export function useLanguageSync(): void {
  const language = useSettingsStore((state) => state.language);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);
}
