'use client';

import { useCallback } from 'react';

// Import all locale files
import en from '@/locales/en/common.json';
import ar from '@/locales/ar/common.json';
import ur from '@/locales/ur/common.json';
import hi from '@/locales/hi/common.json';

type Translations = typeof en;
type LocaleKey = 'en' | 'ar' | 'ur' | 'hi';

const translations: Record<LocaleKey, Translations> = {
  en,
  ar,
  ur,
  hi,
};

/**
 * Get nested value from object using dot notation
 */
function getNestedValue(obj: Record<string, unknown>, path: string): string {
  const keys = path.split('.');
  let current: unknown = obj;

  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return path; // Return the key if not found
    }
  }

  return typeof current === 'string' ? current : path;
}

function interpolate(value: string, params?: Record<string, string | number>) {
  if (!params) return value;

  return value.replace(/{{\s*(\w+)\s*}}/g, (match, key) => {
    const replacement = params[key];
    return replacement !== undefined ? String(replacement) : match;
  });
}

/**
 * Hook for accessing translations
 */
export function useTranslations(locale: string) {
  const currentLocale = (locale in translations ? locale : 'en') as LocaleKey;
  const t = translations[currentLocale];

  const translate = useCallback(
    (
      key: string,
      paramsOrFallback?: Record<string, string | number> | string,
      fallback?: string
    ): string => {
      const params =
        paramsOrFallback && typeof paramsOrFallback !== 'string'
          ? paramsOrFallback
          : undefined;
      const fallbackText =
        typeof paramsOrFallback === 'string' ? paramsOrFallback : fallback;

      const value = getNestedValue(t as unknown as Record<string, unknown>, key);
      const resolved = value !== key ? value : fallbackText || key;
      return interpolate(resolved, params);
    },
    [t]
  );

  return {
    t: translate,
    locale: currentLocale,
    translations: t,
  };
}

/**
 * Get translations for a specific locale (server-side compatible)
 */
export function getTranslations(locale: string): Translations {
  const currentLocale = (locale in translations ? locale : 'en') as LocaleKey;
  return translations[currentLocale];
}

/**
 * Translation function for server components
 */
export function createTranslator(locale: string) {
  const t = getTranslations(locale);

  return (
    key: string,
    paramsOrFallback?: Record<string, string | number> | string,
    fallback?: string
  ): string => {
    const params =
      paramsOrFallback && typeof paramsOrFallback !== 'string'
        ? paramsOrFallback
        : undefined;
    const fallbackText =
      typeof paramsOrFallback === 'string' ? paramsOrFallback : fallback;

    const value = getNestedValue(t as unknown as Record<string, unknown>, key);
    const resolved = value !== key ? value : fallbackText || key;
    return interpolate(resolved, params);
  };
}
