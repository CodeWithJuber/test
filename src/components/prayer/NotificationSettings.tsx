'use client';

import { useState, useEffect } from 'react';
import { Bell, BellOff, BellRing, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslations } from '@/hooks/use-translations';
import {
  isNotificationSupported,
  getNotificationPermission,
  requestNotificationPermission,
  getNotificationSettings,
  saveNotificationSettings,
  defaultNotificationSettings,
  type NotificationSettings as NotificationSettingsType,
} from '@/lib/notifications';

interface NotificationSettingsProps {
  locale: string;
}

export function NotificationSettings({ locale }: NotificationSettingsProps) {
  const { t } = useTranslations(locale);
  const [mounted, setMounted] = useState(false);
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [settings, setSettings] = useState<NotificationSettingsType>(defaultNotificationSettings);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    setMounted(true);
    setSupported(isNotificationSupported());
    setPermission(getNotificationPermission());
    setSettings(getNotificationSettings());
  }, []);

  const handleRequestPermission = async () => {
    const result = await requestNotificationPermission();
    setPermission(result);
    if (result === 'granted') {
      const newSettings = { ...settings, enabled: true };
      setSettings(newSettings);
      saveNotificationSettings(newSettings);
    }
  };

  const handleToggleEnabled = () => {
    if (permission !== 'granted') {
      handleRequestPermission();
      return;
    }

    const newSettings = { ...settings, enabled: !settings.enabled };
    setSettings(newSettings);
    saveNotificationSettings(newSettings);
  };

  const handleTogglePrayer = (prayer: keyof NotificationSettingsType['prayerAlerts']) => {
    const newSettings = {
      ...settings,
      prayerAlerts: {
        ...settings.prayerAlerts,
        [prayer]: !settings.prayerAlerts[prayer],
      },
    };
    setSettings(newSettings);
    saveNotificationSettings(newSettings);
  };

  const handleMinutesChange = (minutes: number) => {
    const newSettings = { ...settings, minutesBefore: minutes };
    setSettings(newSettings);
    saveNotificationSettings(newSettings);
  };

  if (!mounted) {
    return (
      <div className="card animate-pulse">
        <div className="h-16 bg-surface-200 dark:bg-surface-700 rounded-lg" />
      </div>
    );
  }

  if (!supported) {
    return (
      <div className="card">
        <div className="flex items-center gap-3 text-surface-500 dark:text-surface-400">
          <BellOff className="h-5 w-5" />
          <p className="text-sm">{t('notifications.notSupported')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn(
            'flex h-10 w-10 items-center justify-center rounded-xl',
            settings.enabled
              ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400'
              : 'bg-surface-100 text-surface-500 dark:bg-surface-800 dark:text-surface-400'
          )}>
            {settings.enabled ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
          </div>
          <div>
            <h3 className="font-semibold text-surface-900 dark:text-white">
              {t('notifications.title')}
            </h3>
            <p className="text-sm text-surface-500 dark:text-surface-400">
              {settings.enabled ? t('notifications.enabled') : t('notifications.disabled')}
            </p>
          </div>
        </div>

        {/* Toggle Button */}
        <button
          onClick={handleToggleEnabled}
          className={cn(
            'relative h-7 w-12 rounded-full transition-colors',
            settings.enabled
              ? 'bg-primary-500'
              : 'bg-surface-300 dark:bg-surface-600'
          )}
        >
          <span
            className={cn(
              'absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform',
              settings.enabled ? 'translate-x-5' : 'translate-x-0.5'
            )}
          />
        </button>
      </div>

      {/* Permission Warning */}
      {permission === 'denied' && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
          {t('notifications.permissionDenied')}
        </div>
      )}

      {/* Settings (expanded) */}
      {settings.enabled && permission === 'granted' && (
        <div className="mt-4 space-y-4">
          {/* Prayer Toggles */}
          <div>
            <p className="mb-2 text-sm font-medium text-surface-700 dark:text-surface-300">
              {t('notifications.selectPrayers')}
            </p>
            <div className="grid grid-cols-5 gap-2">
              {(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const).map((prayer) => (
                <button
                  key={prayer}
                  onClick={() => handleTogglePrayer(prayer)}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-lg p-2 text-xs transition-colors',
                    settings.prayerAlerts[prayer]
                      ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                      : 'bg-surface-100 text-surface-500 dark:bg-surface-800 dark:text-surface-400'
                  )}
                >
                  {settings.prayerAlerts[prayer] ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <X className="h-4 w-4" />
                  )}
                  <span className="capitalize">{t(`prayers.${prayer}`)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Minutes Before */}
          <div>
            <p className="mb-2 text-sm font-medium text-surface-700 dark:text-surface-300">
              {t('notifications.remindBefore')}
            </p>
            <div className="flex gap-2">
              {[0, 5, 10, 15, 30].map((mins) => (
                <button
                  key={mins}
                  onClick={() => handleMinutesChange(mins)}
                  className={cn(
                    'flex-1 rounded-lg py-2 text-sm transition-colors',
                    settings.minutesBefore === mins
                      ? 'bg-primary-500 text-white'
                      : 'bg-surface-100 text-surface-700 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-300 dark:hover:bg-surface-700'
                  )}
                >
                  {mins === 0 ? t('notifications.atTime') : t('notifications.minutesShort', { minutes: mins })}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
