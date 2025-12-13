'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Navigation, AlertCircle, Smartphone, Info } from 'lucide-react';

import { useTranslations } from '@/hooks/use-translations';
import { cn } from '@/lib/utils';
import { useDeviceOrientation } from '@/hooks/use-device-orientation';
import { getCardinalDirection } from '@/lib/api/qibla';

interface QiblaCompassProps {
  locale: string;
  direction: number; // Qibla direction from current location
  className?: string;
}

export function QiblaCompass({ locale, direction, className }: QiblaCompassProps) {
  const { t } = useTranslations(locale);
  const cardinal = useMemo(() => getCardinalDirection(direction), [direction]);

  const [isMobile, setIsMobile] = useState(false);
  const { heading: deviceHeading, permissionState, requestPermission, isRequesting } = useDeviceOrientation({
    calibrateTimeout: 3000,
  });

  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    setIsMobile(/iPhone|iPad|iPod|Android|Mobi/i.test(navigator.userAgent));
  }, []);

  const qiblaRotation = deviceHeading === null
    ? direction
    : (direction - deviceHeading + 360) % 360;

  const turnAngle = deviceHeading === null
    ? null
    : qiblaRotation > 180
      ? qiblaRotation - 360
      : qiblaRotation;

  const isAligned = turnAngle !== null && Math.abs(turnAngle) <= 5;

  const lastAlignedRef = useRef(false);
  useEffect(() => {
    if (!isMobile || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;

    if (isAligned && !lastAlignedRef.current) {
      navigator.vibrate?.(12);
    }

    lastAlignedRef.current = isAligned;
  }, [isAligned, isMobile]);

  return (
    <div className={cn('card', className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-lg font-semibold text-surface-900 dark:text-white">
          <Compass className="h-5 w-5 text-emerald-500" />
          {t('labels.qiblaCompass')}
        </div>

        {deviceHeading !== null && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
            <Navigation className="h-4 w-4" />
            Live
          </span>
        )}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-2xl bg-surface-50 p-4 shadow-inner dark:bg-surface-900/40 md:p-6">
          <div className="relative mx-auto aspect-square w-full max-w-[520px]">
            <div className="absolute inset-4 rounded-full bg-gradient-to-br from-white to-surface-100 shadow dark:from-surface-900 dark:to-surface-800" />

            <div className="relative mx-auto flex h-full items-center justify-center">
              {/* Compass body */}
              <div className="relative aspect-square w-full max-w-[440px]">
                <div className="absolute inset-0 rounded-full border border-surface-200 bg-white/60 shadow-lg backdrop-blur dark:border-surface-700 dark:bg-surface-900/70" />
                <div className="absolute inset-1 rounded-full bg-gradient-to-br from-white via-white to-surface-100 dark:from-surface-800 dark:via-surface-900 dark:to-surface-950" />

                {/* Direction markers */}
                <div className="absolute inset-0">
                  {/* N */}
                  <span className="absolute left-1/2 top-3 -translate-x-1/2 text-lg font-bold text-red-500">N</span>
                  {/* E */}
                  <span className="absolute end-4 top-1/2 -translate-y-1/2 text-sm font-bold text-surface-600 dark:text-surface-300">E</span>
                  {/* S */}
                  <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-sm font-bold text-surface-600 dark:text-surface-300">S</span>
                  {/* W */}
                  <span className="absolute start-4 top-1/2 -translate-y-1/2 text-sm font-bold text-surface-600 dark:text-surface-300">W</span>
                </div>

                {/* Compass ticks */}
                <div className="absolute inset-5 rounded-full">
                  {Array.from({ length: 72 }).map((_, i) => (
                    <div
                      key={i}
                      className="absolute left-1/2 top-0 h-full w-px origin-bottom"
                      style={{ transform: `rotate(${i * 5}deg)` }}
                    >
                      <div
                        className={cn(
                          'mx-auto',
                          i % 18 === 0
                            ? 'h-3 w-0.5 bg-surface-400 dark:bg-surface-500'
                            : i % 6 === 0
                              ? 'h-2 w-0.5 bg-surface-300 dark:bg-surface-600'
                              : 'h-1 w-px bg-surface-200 dark:bg-surface-700'
                        )}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Qibla arrow - always points to Qibla */}
              <div
                className="absolute inset-5 transition-transform duration-300 ease-out"
                style={{ transform: `rotate(${qiblaRotation}deg)` }}
              >
                <div className="flex h-full flex-col items-center">
                  <div className="relative -mt-1">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-surface-900 text-lg text-white shadow-lg dark:bg-white dark:text-surface-900">
                      🕋
                    </div>
                  </div>

                  <div className="mt-1 h-0 w-0 border-x-[14px] border-b-[26px] border-x-transparent border-b-emerald-500 drop-shadow-md" />
                  <div className="h-14 w-1.5 rounded-b bg-gradient-to-b from-emerald-500 to-emerald-600" />
                  <div className="flex-1" />
                </div>
              </div>

              {/* Center dot */}
              <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500 shadow-md">
                <div className="absolute inset-1 rounded-full bg-white dark:bg-surface-900" />
              </div>
            </div>
          </div>

          <div className="mt-4 text-center text-sm text-surface-600 dark:text-surface-300">
            {deviceHeading === null ? (
              <p>Static direction based on your selected city. Face {Math.round(direction)}° from North ({cardinal}).</p>
            ) : (
              <p>
                Turn your device until the arrow points up towards the Kaaba. {Math.abs(turnAngle ?? 0) < 5 ? 'You are aligned.' : `Adjust by ${Math.round(turnAngle ?? 0)}°.`}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-surface-200 bg-white p-4 shadow-sm dark:border-surface-800 dark:bg-surface-900">
            <p className="text-sm text-surface-500 dark:text-surface-400">Static Qibla direction from your selected city</p>
            <div className="mt-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-surface-500 dark:text-surface-400">Angle from North</p>
                <p className="text-lg font-semibold text-surface-900 dark:text-white">{Math.round(direction)}°</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-surface-500 dark:text-surface-400">Cardinal</p>
                <p className="text-lg font-semibold text-surface-900 dark:text-white">{cardinal}</p>
              </div>
            </div>
          </div>

          {deviceHeading !== null && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-900/20 dark:text-emerald-200">
              <div className="flex items-center gap-2 font-semibold">
                <Navigation className="h-4 w-4" /> Live compass active
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <p className="text-xs opacity-80">Your heading</p>
                  <p className="text-lg font-semibold">{Math.round(deviceHeading)}°</p>
                </div>
                <div className="text-right">
                  <p className="text-xs opacity-80">Adjust</p>
                  <p className="text-lg font-semibold">{Math.abs(Math.round(turnAngle ?? 0)) <= 5 ? 'Aligned' : `${Math.round(turnAngle ?? 0)}°`}</p>
                </div>
              </div>
              {!isAligned && (
                <p className="mt-2 text-xs opacity-80">Keep the phone flat and rotate in a slow figure-eight to calibrate.</p>
              )}
            </div>
          )}

          {isMobile ? (
            <LiveCompassPanel
              permissionState={permissionState}
              isRequesting={isRequesting}
              onEnable={requestPermission}
              hasHeading={deviceHeading !== null}
            />
          ) : (
            <div className="rounded-xl border border-surface-200 bg-surface-50 p-4 text-sm text-surface-600 shadow-sm dark:border-surface-800 dark:bg-surface-900/60 dark:text-surface-300">
              Live compass uses mobile motion sensors. On desktop, follow the static angle and keep your screen pointing North.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface LiveCompassPanelProps {
  permissionState: ReturnType<typeof useDeviceOrientation>['permissionState'];
  isRequesting: boolean;
  hasHeading: boolean;
  onEnable: () => void;
}

function LiveCompassPanel({ permissionState, isRequesting, hasHeading, onEnable }: LiveCompassPanelProps) {
  if (permissionState === 'unsupported') {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-surface-200 bg-surface-50 p-4 text-sm text-surface-600 shadow-sm dark:border-surface-800 dark:bg-surface-900/60 dark:text-surface-300">
        <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
        <div>
          <p className="font-semibold text-surface-800 dark:text-white">Live compass not available</p>
          <p className="mt-1">This device does not expose motion sensors for heading. You can still rely on the static Qibla angle.</p>
        </div>
      </div>
    );
  }

  if (permissionState === 'denied') {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 shadow-sm dark:border-amber-900/60 dark:bg-amber-900/20 dark:text-amber-100">
        <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
        <div>
          <p className="font-semibold">Compass access denied</p>
          <p className="mt-1">Please enable motion and orientation access in your browser settings to turn on the live compass.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-surface-200 bg-white p-4 shadow-sm dark:border-surface-800 dark:bg-surface-900">
      {permissionState === 'prompt' && (
        <button
          onClick={onEnable}
          disabled={isRequesting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-50"
        >
          <Smartphone className="h-4 w-4" />
          {isRequesting ? 'Preparing compass…' : 'Enable Live Compass'}
        </button>
      )}

      {permissionState === 'granted' && !hasHeading && (
        <div className="flex items-start gap-3 rounded-xl border border-surface-200 bg-surface-50 p-3 text-sm text-surface-600 dark:border-surface-800 dark:bg-surface-900/60 dark:text-surface-300">
          <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />
          <div>
            <p className="font-semibold text-surface-800 dark:text-white">Calibrate your compass</p>
            <p className="mt-1">Move your phone in a gentle figure-eight and keep it flat to allow the sensor to lock on.</p>
          </div>
        </div>
      )}

      {hasHeading && (
        <div className="flex items-start gap-3 rounded-xl border border-surface-200 bg-surface-50 p-3 text-sm text-surface-600 dark:border-surface-800 dark:bg-surface-900/60 dark:text-surface-300">
          <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-500" />
          <div>
            <p className="font-semibold text-surface-800 dark:text-white">Keep aligned</p>
            <p className="mt-1">Hold your device flat and rotate slowly until the Kaaba icon points straight up.</p>
          </div>
        </div>
      )}
    </div>
  );
}
