'use client';

import { useMemo } from 'react';
import { MapPin, Settings, Info, Calculator, X, Sun, Moon, Monitor } from 'lucide-react';
import { useTranslations } from '@/hooks/use-translations';
import { cn } from '@/lib/utils';

interface MobileMenuSheetProps {
  locale: string;
  isOpen: boolean;
  onClose: () => void;
  onOpenLocation: () => void;
  onOpenSettings: () => void;
  onOpenCalculationMethod: () => void;
  onOpenHelp: () => void;
  currentTheme: 'light' | 'dark' | 'system';
  onThemeChange: (theme: 'light' | 'dark' | 'system') => void;
}

export function MobileMenuSheet({
  locale,
  isOpen,
  onClose,
  onOpenLocation,
  onOpenSettings,
  onOpenCalculationMethod,
  onOpenHelp,
  currentTheme,
  onThemeChange,
}: MobileMenuSheetProps) {
  const { t } = useTranslations(locale);

  const themeOptions = useMemo(
    () => [
      { value: 'light' as const, label: t('theme.light'), icon: Sun },
      { value: 'dark' as const, label: t('theme.dark'), icon: Moon },
      { value: 'system' as const, label: t('theme.system'), icon: Monitor },
    ],
    [t]
  );

  const menuItems = useMemo(
    () => [
      { key: 'location' as const, label: t('menu.location'), icon: MapPin, onClick: onOpenLocation },
      { key: 'settings' as const, label: t('menu.settings'), icon: Settings, onClick: onOpenSettings },
      {
        key: 'calculation' as const,
        label: t('menu.calculation'),
        icon: Calculator,
        onClick: onOpenCalculationMethod,
      },
      { key: 'help' as const, label: t('menu.help'), icon: Info, onClick: onOpenHelp },
    ],
    [onOpenCalculationMethod, onOpenHelp, onOpenLocation, onOpenSettings, t]
  );

  const handleAction = (action: () => void) => {
    action();
    onClose();
  };

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 transition',
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      )}
    >
      <div
        className={cn(
          'absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity',
          isOpen ? 'opacity-100' : 'opacity-0'
        )}
        onClick={onClose}
      />

      <div
        className={cn(
          'absolute inset-x-0 bottom-0 transform rounded-t-3xl bg-white shadow-xl transition-all duration-300 dark:bg-surface-900',
          isOpen ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
        )}
      >
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <div className="h-1.5 w-12 rounded-full bg-surface-200 dark:bg-surface-700" aria-hidden />
          <button
            onClick={onClose}
            className="btn-ghost btn-icon"
            aria-label={t('menu.close') || 'Close'}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 px-5 pb-6">
          <div className="rounded-2xl bg-surface-50 p-4 dark:bg-surface-800">
            <p className="text-xs font-semibold uppercase text-surface-500 dark:text-surface-400">
              {t('menu.quickActions')}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {menuItems.map(({ key, label, icon: Icon, onClick }) => (
                <button
                  key={key}
                  onClick={() => handleAction(onClick)}
                  className="flex items-center gap-3 rounded-xl bg-white px-3 py-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:bg-surface-900/70 dark:hover:bg-surface-800"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-semibold text-surface-800 dark:text-white">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-surface-100 bg-white p-4 dark:border-surface-700 dark:bg-surface-900">
            <p className="text-xs font-semibold uppercase text-surface-500 dark:text-surface-400">
              {t('theme.title')}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {themeOptions.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => onThemeChange(value)}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-xl px-3 py-2 text-center text-xs font-medium transition-colors',
                    currentTheme === value
                      ? 'bg-primary-50 text-primary-700 shadow-sm dark:bg-primary-900/30 dark:text-primary-300'
                      : 'bg-surface-100 text-surface-600 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-400 dark:hover:bg-surface-700'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
