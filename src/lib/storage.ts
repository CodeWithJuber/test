/**
 * Storage utilities for persisting user preferences
 * Uses localStorage for client-side storage with type safety
 */

import { AsrSchool, CalculationMethod, HighLatitudeMethod } from './prayer-settings';

// Storage keys
const STORAGE_KEYS = {
  LOCATION: 'deensphere_location',
  CALCULATION_SETTINGS: 'deensphere_calculation',
  LOCALE: 'deensphere_locale',
  THEME: 'deensphere_theme',
  AI_REFLECTION: 'deensphere_reflection',
} as const;

// Types
export interface StoredLocation {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  countryCode: string;
}

export interface StoredCalculationSettings {
  method: CalculationMethod;
  school: AsrSchool;
  highLatitude: HighLatitudeMethod;
  showImsak: boolean;
  showMidnight: boolean;
}

export interface StoredReflection {
  date: string; // YYYY-MM-DD
  locale: string;
  content: string;
}

/**
 * Check if we're in a browser environment
 */
function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

/**
 * Safely get an item from localStorage
 */
function getItem<T>(key: string): T | null {
  if (!isBrowser()) return null;

  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return null;
  }
}

/**
 * Safely set an item in localStorage
 */
function setItem<T>(key: string, value: T): void {
  if (!isBrowser()) return;

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
  }
}

/**
 * Remove an item from localStorage
 */
function removeItem(key: string): void {
  if (!isBrowser()) return;

  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing ${key} from localStorage:`, error);
  }
}

// Location
export function getStoredLocation(): StoredLocation | null {
  return getItem<StoredLocation>(STORAGE_KEYS.LOCATION);
}

export function setStoredLocation(location: StoredLocation): void {
  setItem(STORAGE_KEYS.LOCATION, location);
}

export function clearStoredLocation(): void {
  removeItem(STORAGE_KEYS.LOCATION);
}

// Calculation Settings
export function getStoredCalculationSettings(): StoredCalculationSettings | null {
  return getItem<StoredCalculationSettings>(STORAGE_KEYS.CALCULATION_SETTINGS);
}

export function setStoredCalculationSettings(settings: StoredCalculationSettings): void {
  setItem(STORAGE_KEYS.CALCULATION_SETTINGS, settings);
}

// Locale
export function getStoredLocale(): string | null {
  return getItem<string>(STORAGE_KEYS.LOCALE);
}

export function setStoredLocale(locale: string): void {
  setItem(STORAGE_KEYS.LOCALE, locale);

  // Also set a cookie for server-side reading
  if (isBrowser()) {
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  }
}

// Theme
export function getStoredTheme(): string | null {
  return getItem<string>(STORAGE_KEYS.THEME);
}

export function setStoredTheme(theme: string): void {
  setItem(STORAGE_KEYS.THEME, theme);
}

// AI Reflection (daily cached)
export function getStoredReflection(locale: string): StoredReflection | null {
  const stored = getItem<StoredReflection>(STORAGE_KEYS.AI_REFLECTION);

  if (!stored) return null;

  // Check if it's from today and same locale
  const today = new Date().toISOString().split('T')[0];
  if (stored.date === today && stored.locale === locale) {
    return stored;
  }

  return null;
}

export function setStoredReflection(locale: string, content: string): void {
  const today = new Date().toISOString().split('T')[0];
  setItem(STORAGE_KEYS.AI_REFLECTION, {
    date: today,
    locale,
    content,
  });
}

/**
 * Get default calculation settings based on country code
 */
export function getDefaultSettingsForCountry(countryCode: string): StoredCalculationSettings {
  const code = countryCode.toUpperCase();

  // South Asia - Karachi method + Hanafi
  if (['PK', 'IN', 'BD', 'AF'].includes(code)) {
    return {
      method: CalculationMethod.Karachi,
      school: AsrSchool.Hanafi,
      highLatitude: HighLatitudeMethod.AngleBased,
      showImsak: true,
      showMidnight: false,
    };
  }

  // Saudi Arabia - Umm Al-Qura
  if (code === 'SA') {
    return {
      method: CalculationMethod.UmmAlQura,
      school: AsrSchool.Standard,
      highLatitude: HighLatitudeMethod.AngleBased,
      showImsak: true,
      showMidnight: false,
    };
  }

  // Egypt
  if (code === 'EG') {
    return {
      method: CalculationMethod.Egypt,
      school: AsrSchool.Standard,
      highLatitude: HighLatitudeMethod.AngleBased,
      showImsak: false,
      showMidnight: false,
    };
  }

  // North America - ISNA
  if (['US', 'CA'].includes(code)) {
    return {
      method: CalculationMethod.ISNA,
      school: AsrSchool.Standard,
      highLatitude: HighLatitudeMethod.AngleBased,
      showImsak: false,
      showMidnight: false,
    };
  }

  // High latitude countries (Europe, Russia, etc.)
  if (
    ['GB', 'DE', 'FR', 'NL', 'BE', 'SE', 'NO', 'DK', 'FI', 'RU', 'PL'].includes(
      code
    )
  ) {
    return {
      method: CalculationMethod.MWL,
      school: AsrSchool.Standard,
      highLatitude: HighLatitudeMethod.AngleBased,
      showImsak: false,
      showMidnight: false,
    };
  }

  // Default - MWL
  return {
    method: CalculationMethod.MWL,
    school: AsrSchool.Standard,
    highLatitude: HighLatitudeMethod.AngleBased,
    showImsak: false,
    showMidnight: false,
  };
}

/**
 * Initialize settings for a new location
 */
export function initializeSettingsForLocation(
  location: StoredLocation
): StoredCalculationSettings {
  const existingSettings = getStoredCalculationSettings();

  if (existingSettings) {
    return existingSettings;
  }

  const defaultSettings = getDefaultSettingsForCountry(location.countryCode);
  setStoredCalculationSettings(defaultSettings);

  return defaultSettings;
}
