import { useCallback } from 'react';
import { UI_TRANSLATIONS } from '@/lib/translateUi';
import { useConverterContext } from '../context/ConverterContext';

/**
 * UI text in the selected language for views outside the converter
 * controller (page header, toasts). It falls back to English, then to the
 * key itself (C-32). Accessible names must go through it too (AX-6, E-20).
 */
export function useUiText(): (key: string) => string {
  const language = useConverterContext().state.uiPrefs.language;
  return useCallback(
    (key: string) => UI_TRANSLATIONS[language]?.[key] ?? UI_TRANSLATIONS.en[key] ?? key,
    [language],
  );
}
