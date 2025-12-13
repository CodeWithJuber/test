'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Save } from 'lucide-react';
import { useTranslations } from '@/hooks/use-translations';
import {
  CalculationMethod,
  AsrSchool,
  HighLatitudeMethod,
  CALCULATION_METHOD_LABELS,
} from '@/lib/prayer-settings';
import {
  getStoredCalculationSettings,
  setStoredCalculationSettings,
  type StoredCalculationSettings,
} from '@/lib/storage';
import { cn } from '@/lib/utils';
import { NotificationSettings } from './NotificationSettings';

interface SettingsPanelProps {
  locale: string;
  isOpen: boolean;
  onClose: () => void;
  onSettingsChange: (settings: StoredCalculationSettings) => void;
  focusSection?: 'calculation' | null;
}

export function SettingsPanel({
  locale,
  isOpen,
  onClose,
  onSettingsChange,
  focusSection = null,
}: SettingsPanelProps) {
  const { t } = useTranslations(locale);
  const isRTL = locale === 'ar' || locale === 'ur';
  const [settings, setSettings] = useState<StoredCalculationSettings>({
    method: CalculationMethod.MWL,
    school: AsrSchool.Standard,
    highLatitude: HighLatitudeMethod.AngleBased,
    showImsak: false,
    showMidnight: false,
  });
  const [highlightCalculation, setHighlightCalculation] = useState(false);
  const calculationMethodRef = useRef<HTMLDivElement | null>(null);

  // Load settings on mount
  useEffect(() => {
    const stored = getStoredCalculationSettings();
    if (stored) {
      setSettings(stored);
    }
  }, []);

  useEffect(() => {
    if (!isOpen || focusSection !== 'calculation') return;

    const handle = window.setTimeout(() => {
      setHighlightCalculation(false);
    }, 1500);

    if (calculationMethodRef.current) {
      calculationMethodRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setHighlightCalculation(true);
    }

    return () => window.clearTimeout(handle);
  }, [isOpen, focusSection]);

  const handleSave = () => {
    setStoredCalculationSettings(settings);
    onSettingsChange(settings);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="fixed inset-y-0 end-0 z-50 w-full max-w-md overflow-y-auto bg-white shadow-2xl dark:bg-surface-900 sm:rounded-s-2xl"
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-surface-200 bg-white px-6 py-4 dark:border-surface-700 dark:bg-surface-900">
          <h2 className="text-lg font-semibold text-surface-900 dark:text-white">
            {t('settings.title')}
          </h2>
          <button
            onClick={onClose}
            className="btn-ghost btn-icon"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-6 p-6">
          {/* Calculation Method */}
          <div ref={calculationMethodRef}>
            <label className="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-300">
              {t('settings.calculationMethod')}
            </label>
            <select
              value={settings.method}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  method: Number(e.target.value) as CalculationMethod,
                }))
              }
              className={cn(
                'select',
                highlightCalculation &&
                  'ring-2 ring-primary-500 ring-offset-2 ring-offset-white transition duration-200 dark:ring-offset-surface-900'
              )}
            >
              {Object.entries(CALCULATION_METHOD_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Asr School */}
          <div>
            <label className="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-300">
              {t('settings.asrSchool')}
            </label>
            <div className="flex gap-2">
              <button
                onClick={() =>
                  setSettings((prev) => ({ ...prev, school: AsrSchool.Standard }))
                }
                className={cn(
                  'flex-1 rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                  settings.school === AsrSchool.Standard
                    ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                    : 'bg-surface-100 text-surface-600 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-400 dark:hover:bg-surface-700'
                )}
              >
                {t('settings.standard')}
              </button>
              <button
                onClick={() =>
                  setSettings((prev) => ({ ...prev, school: AsrSchool.Hanafi }))
                }
                className={cn(
                  'flex-1 rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                  settings.school === AsrSchool.Hanafi
                    ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                    : 'bg-surface-100 text-surface-600 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-400 dark:hover:bg-surface-700'
                )}
              >
                {t('settings.hanafi')}
              </button>
            </div>
          </div>

          {/* High Latitude Adjustment */}
          <div>
            <label className="mb-2 block text-sm font-medium text-surface-700 dark:text-surface-300">
              {t('settings.highLatitude')}
            </label>
            <select
              value={settings.highLatitude}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  highLatitude: Number(e.target.value) as HighLatitudeMethod,
                }))
              }
              className="select"
            >
              <option value={HighLatitudeMethod.MiddleOfTheNight}>
                {t('settings.middleOfNight')}
              </option>
              <option value={HighLatitudeMethod.SeventhOfTheNight}>
                {t('settings.seventhOfNight')}
              </option>
              <option value={HighLatitudeMethod.AngleBased}>
                {t('settings.angleBased')}
              </option>
            </select>
          </div>

          {/* Toggle Options */}
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center justify-between rounded-xl bg-surface-50 px-4 py-3 dark:bg-surface-800">
              <span className="text-sm font-medium text-surface-700 dark:text-surface-300">
                {t('settings.showImsak')}
              </span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={settings.showImsak}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      showImsak: e.target.checked,
                    }))
                  }
                  className="peer sr-only"
                />
                <div className="h-6 w-11 rounded-full bg-surface-300 transition-colors peer-checked:bg-primary-500 dark:bg-surface-600" />
                <div className="absolute start-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5 dark:bg-surface-200" />
              </div>
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl bg-surface-50 px-4 py-3 dark:bg-surface-800">
              <span className="text-sm font-medium text-surface-700 dark:text-surface-300">
                {t('settings.showMidnight')}
              </span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={settings.showMidnight}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      showMidnight: e.target.checked,
                    }))
                  }
                  className="peer sr-only"
                />
                <div className="h-6 w-11 rounded-full bg-surface-300 transition-colors peer-checked:bg-primary-500 dark:bg-surface-600" />
                <div className="absolute start-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5 dark:bg-surface-200" />
              </div>
            </label>
          </div>

          {/* Notification Preferences */}
          <div className="space-y-3 rounded-2xl border border-surface-200 bg-surface-50 p-4 dark:border-surface-700 dark:bg-surface-800/60">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-surface-800 dark:text-white">
                  {t('notifications.title')}
                </p>
                <p className="text-xs text-surface-500 dark:text-surface-400">
                  {t('notifications.manageFromSettings')}
                </p>
              </div>
              <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
                {t('notifications.beta')}
              </span>
            </div>
            <NotificationSettings locale={locale} variant="panel" />
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 border-t border-surface-200 bg-white p-4 dark:border-surface-700 dark:bg-surface-900">
          <button onClick={handleSave} className="btn-primary w-full">
            <Save className="h-4 w-4" />
            <span>{t('settings.save')}</span>
          </button>
        </div>
      </div>
    </>
  );
}
