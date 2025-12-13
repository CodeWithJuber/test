'use client';

import { useEffect, useState } from 'react';
import { Clock, Sun, Sunrise, Sunset, Moon, CloudSun } from 'lucide-react';
import { cn, formatTimeRemaining, formatTo12Hour } from '@/lib/utils';
import { useTranslations } from '@/hooks/use-translations';
import { PrayerTimings, PrayerDate } from '@/types/prayer';

interface PrayerCardProps {
  locale: string;
  timings: PrayerTimings;
  date: PrayerDate;
  currentPrayer?: string;
  nextPrayer: string;
  remainingMs: number;
  showImsak?: boolean;
  showMidnight?: boolean;
  onChangeLocation?: () => void;
}

const prayerIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Fajr: Sunrise,
  Sunrise: Sun,
  Dhuhr: CloudSun,
  Asr: Sun,
  Maghrib: Sunset,
  Isha: Moon,
  Imsak: Clock,
  Midnight: Moon,
};

const prayerKeys: Record<string, string> = {
  Fajr: 'prayers.fajr',
  Sunrise: 'prayers.sunrise',
  Dhuhr: 'prayers.dhuhr',
  Asr: 'prayers.asr',
  Maghrib: 'prayers.maghrib',
  Isha: 'prayers.isha',
  Imsak: 'prayers.imsak',
  Midnight: 'prayers.midnight',
};

export function PrayerCard({
  locale,
  timings,
  date,
  currentPrayer,
  nextPrayer,
  remainingMs: initialRemainingMs,
  showImsak = false,
  showMidnight = false,
  onChangeLocation,
}: PrayerCardProps) {
  const { t } = useTranslations(locale);
  const [remainingMs, setRemainingMs] = useState(initialRemainingMs);
  const isRTL = locale === 'ar' || locale === 'ur';

  // Update countdown every second
  useEffect(() => {
    setRemainingMs(initialRemainingMs);

    const interval = setInterval(() => {
      setRemainingMs((prev) => Math.max(0, prev - 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [initialRemainingMs]);

  // Define prayer order
  const prayerOrder = [
    'Fajr',
    'Sunrise',
    'Dhuhr',
    'Asr',
    'Maghrib',
    'Isha',
    ...(showImsak ? ['Imsak'] : []),
    ...(showMidnight ? ['Midnight'] : []),
  ];

  const mainPrayers = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

  return (
    <div className="card" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Hijri & Gregorian Date */}
      <div className="mb-6 text-center">
        {date.hijri && (
          <p className="hijri-date mb-1">
            {date.hijri.day} {date.hijri.month.ar || date.hijri.month.en}{' '}
            {date.hijri.year}
          </p>
        )}
        <p className="text-sm text-surface-500 dark:text-surface-400">
          {date.gregorian.weekday.en}, {date.gregorian.day}{' '}
          {date.gregorian.month.en} {date.gregorian.year}
        </p>
      </div>

      {/* Next Prayer Highlight */}
      <div className="mb-6 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 p-6 text-white shadow-lg shadow-primary-500/25 ring-1 ring-white/10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary-100">
              {t('labels.nextPrayer')}
            </p>
            <p className="mt-1 text-2xl font-bold">
              {t(prayerKeys[nextPrayer] || nextPrayer)}
            </p>
            <p className="mt-2 text-lg text-primary-100">
              {timings[nextPrayer]
                ? formatTo12Hour(timings[nextPrayer]!.split(' ')[0])
                : '--:--'}
            </p>
          </div>
          <div className="text-end">
            <p className="text-sm font-medium text-primary-100">
              {t('labels.timeRemaining')}
            </p>
            <p className="countdown mt-1 text-white">
              {formatTimeRemaining(remainingMs)}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-white/15 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white/90">
            {t('labels.prayerTimes')}
          </span>
          {onChangeLocation && (
            <button
              onClick={onChangeLocation}
              className="min-h-[44px] rounded-xl bg-white px-4 py-2 text-sm font-semibold text-primary-700 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {t('location.changeLocation')}
            </button>
          )}
        </div>
      </div>

      {/* Prayer Times Grid */}
      <div className="space-y-2">
        <h3 className="mb-3 text-sm font-semibold text-surface-500 dark:text-surface-400">
          {t('labels.prayerTimes')}
        </h3>

        {mainPrayers.map((prayer) => {
          const Icon = prayerIcons[prayer] || Clock;
          const time = timings[prayer];
          const isCurrent = prayer === currentPrayer;
          const isNext = prayer === nextPrayer;

          return (
            <div
              key={prayer}
              className={cn(
                'flex items-center justify-between rounded-xl px-4 py-3 transition-all',
                isCurrent && 'prayer-current glow-pulse',
                isNext && !isCurrent && 'bg-primary-50/50 dark:bg-primary-900/20',
                !isCurrent && !isNext && 'hover:bg-surface-50 dark:hover:bg-surface-800/50'
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-lg',
                    isCurrent
                      ? 'bg-primary-500 text-white'
                      : 'bg-surface-100 text-surface-500 dark:bg-surface-800 dark:text-surface-400'
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span
                  className={cn(
                    'font-medium',
                    isCurrent
                      ? 'text-primary-700 dark:text-primary-300'
                      : 'text-surface-700 dark:text-surface-200'
                  )}
                >
                  {t(prayerKeys[prayer] || prayer)}
                </span>
              </div>
              <span
                className={cn(
                  'font-mono text-lg',
                  isCurrent
                    ? 'font-semibold text-primary-700 dark:text-primary-300'
                    : 'text-surface-600 dark:text-surface-300'
                )}
              >
                {time ? formatTo12Hour(time.split(' ')[0]) : '--:--'}
              </span>
            </div>
          );
        })}

        {/* Optional prayers */}
        {(showImsak || showMidnight) && (
          <>
            <div className="my-3 border-t border-dashed border-surface-200 dark:border-surface-700" />
            {showImsak && timings.Imsak && (
              <div className="flex items-center justify-between rounded-xl px-4 py-2 text-sm text-surface-500 dark:text-surface-400">
                <span>{t('prayers.imsak')}</span>
                <span className="font-mono">
                  {formatTo12Hour(timings.Imsak.split(' ')[0])}
                </span>
              </div>
            )}
            {showMidnight && timings.Midnight && (
              <div className="flex items-center justify-between rounded-xl px-4 py-2 text-sm text-surface-500 dark:text-surface-400">
                <span>{t('prayers.midnight')}</span>
                <span className="font-mono">
                  {formatTo12Hour(timings.Midnight.split(' ')[0])}
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
