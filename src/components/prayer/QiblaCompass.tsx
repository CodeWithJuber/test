'use client';

import { useTranslations } from '@/hooks/use-translations';
import { getCardinalDirection } from '@/lib/api/qibla';
import { cn } from '@/lib/utils';

interface QiblaCompassProps {
  locale: string;
  direction: number;
  className?: string;
}

export function QiblaCompass({ locale, direction, className }: QiblaCompassProps) {
  const { t } = useTranslations(locale);
  const cardinal = getCardinalDirection(direction);

  return (
    <div className={cn('card', className)}>
      <div className="mb-4 text-center">
        <h3 className="text-lg font-semibold text-surface-900 dark:text-white">
          {t('labels.qiblaCompass')}
        </h3>
        <p className="mt-1 text-sm text-surface-500 dark:text-surface-400">
          {Math.round(direction)}° {cardinal} ({t('labels.degrees')})
        </p>
      </div>

      {/* Compass */}
      <div className="flex justify-center">
        <div className="compass-ring relative h-48 w-48 p-3 sm:h-56 sm:w-56">
          {/* Cardinal directions */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative h-full w-full">
              {/* N */}
              <span className="absolute left-1/2 top-2 -translate-x-1/2 text-sm font-bold text-surface-700 dark:text-surface-300">
                N
              </span>
              {/* E */}
              <span className="absolute end-2 top-1/2 -translate-y-1/2 text-sm font-bold text-surface-700 dark:text-surface-300">
                E
              </span>
              {/* S */}
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-sm font-bold text-surface-700 dark:text-surface-300">
                S
              </span>
              {/* W */}
              <span className="absolute start-2 top-1/2 -translate-y-1/2 text-sm font-bold text-surface-700 dark:text-surface-300">
                W
              </span>
            </div>
          </div>

          {/* Compass ticks */}
          <div className="absolute inset-4 rounded-full border-2 border-surface-200 dark:border-surface-600">
            {Array.from({ length: 36 }).map((_, i) => (
              <div
                key={i}
                className="absolute left-1/2 top-0 h-full w-px origin-bottom"
                style={{ transform: `rotate(${i * 10}deg)` }}
              >
                <div
                  className={cn(
                    'mx-auto',
                    i % 9 === 0
                      ? 'h-3 w-0.5 bg-surface-400 dark:bg-surface-500'
                      : 'h-1.5 w-px bg-surface-300 dark:bg-surface-600'
                  )}
                />
              </div>
            ))}
          </div>

          {/* Qibla arrow */}
          <div
            className="absolute inset-8 transition-transform duration-500 ease-out"
            style={{ transform: `rotate(${direction}deg)` }}
          >
            <div className="flex h-full flex-col items-center">
              {/* Arrow head */}
              <div className="relative">
                <div className="h-0 w-0 border-x-8 border-b-[16px] border-x-transparent border-b-primary-500 drop-shadow-md" />
                {/* Kaaba icon */}
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 -translate-y-full">
                  <div className="flex h-6 w-6 items-center justify-center rounded bg-surface-900 dark:bg-white">
                    <svg
                      className="h-4 w-4 text-white dark:text-surface-900"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <rect x="4" y="4" width="16" height="16" rx="1" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Arrow body */}
              <div className="h-12 w-1 rounded-b bg-gradient-to-b from-primary-500 to-primary-600" />

              {/* Center circle */}
              <div className="mt-auto flex h-4 w-4 items-center justify-center rounded-full bg-primary-500 shadow-md">
                <div className="h-2 w-2 rounded-full bg-white" />
              </div>

              {/* Tail */}
              <div className="h-8 w-0.5 bg-surface-300 dark:bg-surface-600" />
            </div>
          </div>

          {/* Center dot */}
          <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-surface-400 dark:bg-surface-500" />
        </div>
      </div>

      {/* Direction text */}
      <p className="mt-4 text-center text-sm text-surface-500 dark:text-surface-400">
        {t('labels.qibla')}: {Math.round(direction)}°
      </p>
    </div>
  );
}
