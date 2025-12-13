'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTheme } from 'next-themes';
import { useRouter, usePathname } from 'next/navigation';
import {
  Sun,
  Moon,
  Monitor,
  Globe,
  Settings,
  Menu,
  X,
  ChevronDown,
  MapPin,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslations } from '@/hooks/use-translations';
import { setStoredLocale, type StoredLocation } from '@/lib/storage';
import { MobileMenuSheet } from './MobileMenuSheet';

interface HeaderProps {
  locale: string;
  onSettingsClick: () => void;
  onOpenCalculationMethod: () => void;
  onOpenHelp: () => void;
  location?: StoredLocation | null;
  onLocationClick: () => void;
}

const localeNames: Record<string, string> = {
  en: 'English',
  ar: 'العربية',
  ur: 'اردو',
  hi: 'हिन्दी',
};

export function Header({
  locale,
  onSettingsClick,
  onOpenCalculationMethod,
  onOpenHelp,
  location,
  onLocationClick,
}: HeaderProps) {
  const { t } = useTranslations(locale);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLocaleChange = (newLocale: string) => {
    setStoredLocale(newLocale);
    setIsLanguageOpen(false);

    const segments = pathname.split('/');
    segments[1] = newLocale;
    router.push(segments.join('/'));
  };

  const selectedTheme = (mounted ? theme : 'system') as 'light' | 'dark' | 'system';
  const currentVisualTheme = (mounted ? resolvedTheme : 'light') as 'light' | 'dark';
  const ThemeIcon = useMemo(() => {
    if (selectedTheme === 'system') {
      return currentVisualTheme === 'dark' ? Moon : Sun;
    }
    return selectedTheme === 'dark' ? Moon : Sun;
  }, [currentVisualTheme, selectedTheme]);

  const cycleTheme = () => {
    if (selectedTheme === 'light') {
      setTheme('dark');
    } else if (selectedTheme === 'dark') {
      setTheme('system');
    } else {
      setTheme('light');
    }
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
    setIsLanguageOpen(false);
  };

  const desktopActions = (
    <div className="hidden items-center gap-3 md:flex">
      <div className="relative">
        <button
          onClick={() => setIsLanguageOpen(!isLanguageOpen)}
          className={cn(
            'flex items-center gap-2 rounded-xl px-3 py-2 transition-colors hover:bg-surface-100 dark:hover:bg-surface-800',
            isLanguageOpen && 'bg-surface-100 dark:bg-surface-800'
          )}
          aria-expanded={isLanguageOpen}
          aria-haspopup="listbox"
          title={t('header.language')}
        >
          <Globe className="h-4 w-4" />
          <div className="text-start">
            <p className="text-[11px] uppercase leading-tight text-surface-500 dark:text-surface-400">
              {t('header.language')}
            </p>
            <p className="text-sm font-semibold text-surface-900 dark:text-white">
              {localeNames[locale]}
            </p>
          </div>
          <ChevronDown
            className={cn(
              'h-4 w-4 transition-transform',
              isLanguageOpen && 'rotate-180'
            )}
          />
        </button>

        {isLanguageOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsLanguageOpen(false)}
            />
            <div className="absolute end-0 top-full z-20 mt-2 w-44 rounded-xl border border-surface-200 bg-white py-1 shadow-lg dark:border-surface-700 dark:bg-surface-800">
              {Object.entries(localeNames).map(([code, name]) => (
                <button
                  key={code}
                  onClick={() => handleLocaleChange(code)}
                  className={cn(
                    'flex w-full items-center justify-between px-4 py-2 text-start text-sm transition-colors',
                    code === locale
                      ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                      : 'text-surface-700 hover:bg-surface-100 dark:text-surface-300 dark:hover:bg-surface-700'
                  )}
                  role="option"
                  aria-selected={code === locale}
                >
                  <span>{name}</span>
                  {code === locale && <X className="h-4 w-4" />}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <button
        onClick={cycleTheme}
        className="flex items-center gap-2 rounded-xl px-3 py-2 transition-colors hover:bg-surface-100 dark:hover:bg-surface-800"
        title={t('theme.title')}
      >
        <ThemeIcon className="h-5 w-5" />
        <div className="text-start">
          <p className="text-[11px] uppercase leading-tight text-surface-500 dark:text-surface-400">
            {t('theme.title')}
          </p>
          <p className="text-sm font-semibold capitalize text-surface-900 dark:text-white">
            {t(`theme.${selectedTheme}`)}
          </p>
        </div>
      </button>

      <button
        onClick={onSettingsClick}
        className="flex items-center gap-2 rounded-xl px-3 py-2 transition-colors hover:bg-surface-100 dark:hover:bg-surface-800"
        title={t('settings.title')}
      >
        <Settings className="h-5 w-5" />
        <div className="text-start">
          <p className="text-[11px] uppercase leading-tight text-surface-500 dark:text-surface-400">
            {t('header.preferences')}
          </p>
          <p className="text-sm font-semibold text-surface-900 dark:text-white">
            {t('settings.title')}
          </p>
        </div>
      </button>
    </div>
  );

  const mobileLanguage = (
    <div className="relative md:hidden">
      <button
        onClick={() => setIsLanguageOpen(!isLanguageOpen)}
        className="flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold uppercase text-surface-700 transition-colors hover:bg-surface-100 dark:text-surface-200 dark:hover:bg-surface-800"
        aria-expanded={isLanguageOpen}
        aria-haspopup="listbox"
        title={t('header.language')}
      >
        <Globe className="h-4 w-4" />
        <span>{locale.toUpperCase()}</span>
        <ChevronDown className={cn('h-4 w-4 transition-transform', isLanguageOpen && 'rotate-180')} />
      </button>
      {isLanguageOpen && (
        <div className="absolute end-0 top-10 z-30 w-36 rounded-xl border border-surface-200 bg-white shadow-lg dark:border-surface-700 dark:bg-surface-800">
          {Object.entries(localeNames).map(([code, name]) => (
            <button
              key={code}
              onClick={() => {
                handleLocaleChange(code);
                setIsLanguageOpen(false);
              }}
              className={cn(
                'flex w-full items-center justify-between px-3 py-2 text-sm',
                code === locale
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                  : 'text-surface-700 hover:bg-surface-100 dark:text-surface-300 dark:hover:bg-surface-700'
              )}
              role="option"
              aria-selected={code === locale}
            >
              <span>{name}</span>
              {code === locale && <X className="h-4 w-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-surface-200 bg-white/80 backdrop-blur-md dark:border-surface-700 dark:bg-surface-900/80">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          <div className="hidden items-center gap-3 md:flex">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-lg shadow-primary-500/25">
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 3a9 9 0 0 1 9 9c0 3.9-3.1 7.1-7 7.9V21h-4v-1.1c-3.9-.8-7-4-7-7.9a9 9 0 0 1 9-9z" />
                <path d="M12 7v5l3 3" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-surface-900 dark:text-white">{t('app.name')}</h1>
              <p className="text-xs text-surface-500 dark:text-surface-400">{t('app.tagline')}</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-2 md:flex">
            <button
              onClick={onLocationClick}
              className="flex items-center gap-3 rounded-xl border border-surface-200 bg-white px-3 py-2 text-left transition-colors hover:border-primary-100 hover:bg-primary-50 dark:border-surface-700 dark:bg-surface-800"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-200">
                <MapPin className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wide text-surface-500 dark:text-surface-400">
                  {t('location.title')}
                </p>
                <p className="truncate text-sm font-semibold text-surface-900 dark:text-white">
                  {location ? `${location.city}, ${location.country}` : t('location.changeLocation')}
                </p>
              </div>
            </button>

            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setIsLanguageOpen(!isLanguageOpen)}
                className={cn(
                  'btn-ghost flex items-center gap-2 rounded-xl px-3 py-2',
                  isLanguageOpen && 'bg-surface-100 dark:bg-surface-800'
                )}
              >
                <Globe className="h-4 w-4" />
                <span className="text-sm">{localeNames[locale]}</span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform',
                    isLanguageOpen && 'rotate-180'
                  )}
                />
              </button>

              {isLanguageOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setIsLanguageOpen(false)}
                  />
                  <div className="absolute end-0 top-full z-20 mt-2 w-40 rounded-xl border border-surface-200 bg-white py-1 shadow-lg dark:border-surface-700 dark:bg-surface-800">
                    {Object.entries(localeNames).map(([code, name]) => (
                      <button
                        key={code}
                        onClick={() => handleLocaleChange(code)}
                        className={cn(
                          'flex w-full items-center px-4 py-2 text-start text-sm transition-colors',
                          code === locale
                            ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                            : 'text-surface-700 hover:bg-surface-100 dark:text-surface-300 dark:hover:bg-surface-700'
                        )}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            </div>

          <div className="md:hidden flex flex-1 items-center justify-between">
            <button
              onClick={toggleMobileMenu}
              className="btn-ghost btn-icon"
              aria-label={isMobileMenuOpen ? t('header.closeMenu') : t('header.menu')}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <div className="flex flex-1 justify-center text-center">
              <span className="text-base font-semibold text-surface-900 dark:text-white">{t('app.name')}</span>
            </div>

            {mobileLanguage}
          </div>

          {desktopActions}
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="border-t border-surface-200 py-4 dark:border-surface-700 md:hidden">
            <div className="space-y-2">
              <button
                onClick={() => {
                  onLocationClick();
                  setIsMobileMenuOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-surface-200 bg-white px-3 py-3 text-left shadow-sm transition-colors hover:border-primary-100 hover:bg-primary-50 dark:border-surface-700 dark:bg-surface-800"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-200">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-surface-500 dark:text-surface-400">
                    {t('location.title')}
                  </p>
                  <p className="truncate text-sm font-semibold text-surface-900 dark:text-white">
                    {location ? `${location.city}, ${location.country}` : t('location.changeLocation')}
                  </p>
                  <p className="text-[11px] text-surface-500 dark:text-surface-400">{t('location.useCurrentLocation')}</p>
                </div>
              </button>

              {/* Language Options */}
              <div className="px-2">
                <p className="mb-2 text-xs font-medium uppercase text-surface-500">
                  {t('language.title')}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(localeNames).map(([code, name]) => (
                    <button
                      key={code}
                      onClick={() => {
                        handleLocaleChange(code);
                        setIsMobileMenuOpen(false);
                      }}
                      className={cn(
                        'rounded-lg px-3 py-2 text-sm transition-colors',
                        code === locale
                          ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                          : 'bg-surface-100 text-surface-700 dark:bg-surface-800 dark:text-surface-300'
                      )}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Theme Options */}
              <div className="px-2 pt-2">
                <p className="mb-2 text-xs font-medium uppercase text-surface-500">
                  {t('theme.title')}
                </p>
                <div className="flex gap-2">
                  {[
                    { value: 'light', icon: Sun, label: t('theme.light') },
                    { value: 'dark', icon: Moon, label: t('theme.dark') },
                    { value: 'system', icon: Monitor, label: t('theme.system') },
                  ].map(({ value, icon: Icon, label }) => (
                    <button
                      key={value}
                      onClick={() => setTheme(value)}
                      className={cn(
                        'flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                        selectedTheme === value
                          ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                          : 'bg-surface-100 text-surface-700 dark:bg-surface-800 dark:text-surface-300'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Settings Button */}
              <div className="px-2 pt-2">
                <button
                  onClick={() => {
                    onSettingsClick();
                    setIsMobileMenuOpen(false);
                  }}
                  className="btn-secondary w-full"
                >
                  <Settings className="h-4 w-4" />
                  <span>{t('settings.title')}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

        <MobileMenuSheet
          locale={locale}
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          onOpenLocation={onLocationClick}
        onOpenSettings={() => {
          onSettingsClick();
        }}
        onOpenCalculationMethod={onOpenCalculationMethod}
        onOpenHelp={onOpenHelp}
        currentTheme={selectedTheme}
        onThemeChange={(value) => {
          setTheme(value);
        }}
      />
    </header>
  );
}
