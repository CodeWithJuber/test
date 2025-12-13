'use client';

import { useState, useEffect, useCallback } from 'react';
import { Compass, Navigation, AlertCircle, Smartphone } from 'lucide-react';
import { useTranslations } from '@/hooks/use-translations';
import { cn } from '@/lib/utils';

interface QiblaCompassProps {
  locale: string;
  direction: number; // Qibla direction from current location
  className?: string;
}

export function QiblaCompass({ locale, direction, className }: QiblaCompassProps) {
  const { t } = useTranslations(locale);
  const isRTL = locale === 'ar' || locale === 'ur';

  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [permissionState, setPermissionState] = useState<'prompt' | 'granted' | 'denied' | 'unsupported'>('prompt');
  const [isCalibrating, setIsCalibrating] = useState(false);

  // Calculate the rotation needed to point to Qibla
  // When device faces North (heading=0), arrow should point at Qibla direction
  // When device rotates, arrow should compensate to keep pointing at Qibla
  const qiblaRotation = deviceHeading !== null
    ? direction - deviceHeading
    : direction;

  // Handle device orientation
  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    // Use webkitCompassHeading for iOS or calculate from alpha
    let heading: number | null = null;

    if ('webkitCompassHeading' in event && typeof (event as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading === 'number') {
      // iOS provides compass heading directly
      heading = (event as DeviceOrientationEvent & { webkitCompassHeading: number }).webkitCompassHeading;
    } else if (event.alpha !== null) {
      // Android: alpha is the compass direction the device is facing
      // alpha = 0 when pointing North, increases clockwise
      heading = 360 - event.alpha;
    }

    if (heading !== null) {
      // Normalize to 0-360
      heading = ((heading % 360) + 360) % 360;
      setDeviceHeading(heading);
      setIsCalibrating(false);
    }
  }, []);

  // Request device orientation permission (required for iOS 13+)
  const requestPermission = useCallback(async () => {
    setIsCalibrating(true);

    // Check if DeviceOrientationEvent is available
    if (typeof DeviceOrientationEvent === 'undefined') {
      setPermissionState('unsupported');
      setIsCalibrating(false);
      return;
    }

    // iOS 13+ requires permission request
    if (typeof (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission === 'function') {
      try {
        const permission = await (DeviceOrientationEvent as unknown as { requestPermission: () => Promise<string> }).requestPermission();
        if (permission === 'granted') {
          setPermissionState('granted');
          window.addEventListener('deviceorientation', handleOrientation, true);
        } else {
          setPermissionState('denied');
        }
      } catch (error) {
        console.error('Error requesting device orientation permission:', error);
        setPermissionState('denied');
      }
    } else {
      // Non-iOS or older iOS - try to use directly
      setPermissionState('granted');
      window.addEventListener('deviceorientation', handleOrientation, true);

      // Check if we're getting data after a short delay
      setTimeout(() => {
        if (deviceHeading === null) {
          setPermissionState('unsupported');
        }
      }, 2000);
    }
    setIsCalibrating(false);
  }, [handleOrientation, deviceHeading]);

  // Clean up event listener
  useEffect(() => {
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [handleOrientation]);

  // Auto-start on supported devices
  useEffect(() => {
    // Check if it's a mobile device
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile && permissionState === 'prompt') {
      // For Android, we can try starting automatically
      if (!/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        requestPermission();
      }
    }
  }, [permissionState, requestPermission]);

  return (
    <div className={cn('card', className)} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-surface-900 dark:text-white flex items-center gap-2">
            <Compass className="h-5 w-5 text-emerald-500" />
            {t('labels.qiblaCompass')}
          </h3>
          {deviceHeading !== null && (
            <span className="text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2 py-1 rounded-full">
              {t('qibla.live')}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-surface-500 dark:text-surface-400">
          {t('labels.qibla')}: {t('qibla.headingDegrees', { degrees: Math.round(direction) })}
        </p>
      </div>

      {/* Compass */}
      <div className="flex justify-center">
        <div className="relative h-52 w-52 sm:h-60 sm:w-60">
          {/* Outer ring with gradient */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/30 dark:to-teal-900/30 shadow-lg" />

          {/* Compass face - rotates with device */}
          <div
            className="absolute inset-2 rounded-full bg-white dark:bg-surface-800 shadow-inner transition-transform duration-100 ease-out"
            style={{ transform: deviceHeading !== null ? `rotate(${-deviceHeading}deg)` : 'rotate(0deg)' }}
          >
            {/* Cardinal directions */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative h-full w-full">
                {/* N */}
                <span className="absolute left-1/2 top-3 -translate-x-1/2 text-base font-bold text-red-500">
                  {t('qibla.cardinal.n')}
                </span>
                {/* E */}
                <span className="absolute end-3 top-1/2 -translate-y-1/2 text-sm font-bold text-surface-600 dark:text-surface-400">
                  {t('qibla.cardinal.e')}
                </span>
                {/* S */}
                <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-sm font-bold text-surface-600 dark:text-surface-400">
                  {t('qibla.cardinal.s')}
                </span>
                {/* W */}
                <span className="absolute start-3 top-1/2 -translate-y-1/2 text-sm font-bold text-surface-600 dark:text-surface-400">
                  {t('qibla.cardinal.w')}
                </span>
              </div>
            </div>

            {/* Compass ticks */}
            <div className="absolute inset-6 rounded-full">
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
                        : i % 3 === 0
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
            className="absolute inset-6 transition-transform duration-300 ease-out pointer-events-none"
            style={{ transform: `rotate(${qiblaRotation}deg)` }}
          >
            <div className="flex h-full flex-col items-center">
              {/* Kaaba icon at top */}
              <div className="relative -mt-1">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-900 dark:bg-white shadow-lg">
                  <span className="text-white dark:text-surface-900 text-lg">🕋</span>
                </div>
              </div>

              {/* Arrow */}
              <div className="h-0 w-0 border-x-[10px] border-b-[20px] border-x-transparent border-b-emerald-500 mt-1 drop-shadow-md" />

              {/* Arrow body */}
              <div className="h-10 w-1.5 rounded-b bg-gradient-to-b from-emerald-500 to-emerald-600" />

              {/* Spacer */}
              <div className="flex-1" />
            </div>
          </div>

          {/* Center dot */}
          <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500 shadow-md z-10">
            <div className="absolute inset-1 rounded-full bg-white" />
          </div>
        </div>
      </div>

      {/* Status and controls */}
      <div className="mt-4 space-y-3">
        {/* Device heading info */}
        {deviceHeading !== null && (
          <div className="flex items-center justify-center gap-4 text-sm">
            <div className="text-center">
              <p className="text-surface-500 dark:text-surface-400 text-xs">{t('qibla.yourHeading')}</p>
              <p className="font-semibold text-surface-900 dark:text-white">{Math.round(deviceHeading)}°</p>
            </div>
            <div className="h-8 w-px bg-surface-200 dark:bg-surface-700" />
            <div className="text-center">
              <p className="text-surface-500 dark:text-surface-400 text-xs">{t('qibla.turn')}</p>
              <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                {Math.abs(Math.round(qiblaRotation)) < 10
                  ? t('qibla.facing')
                  : t('qibla.turnDegrees', {
                      degrees: Math.round(
                        qiblaRotation > 180 ? qiblaRotation - 360 : qiblaRotation
                      ),
                    })
                }
              </p>
            </div>
          </div>
        )}

        {/* Enable compass button for iOS */}
        {permissionState === 'prompt' && (
          <button
            onClick={requestPermission}
            disabled={isCalibrating}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
          >
            <Smartphone className="h-4 w-4" />
            {t('qibla.enable')}
          </button>
        )}

        {permissionState === 'denied' && (
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-sm bg-amber-50 dark:bg-amber-900/20 p-3 rounded-xl">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{t('qibla.denied')}</span>
          </div>
        )}

        {permissionState === 'unsupported' && (
          <div className="text-center text-sm text-surface-500 dark:text-surface-400 bg-surface-100 dark:bg-surface-800 p-3 rounded-xl">
            <p>{t('qibla.unsupported')}</p>
            <p className="mt-1">{t('qibla.pointDevice', { degrees: Math.round(direction) })}</p>
          </div>
        )}

        {/* Instructions when compass is active */}
        {deviceHeading !== null && Math.abs(qiblaRotation) > 10 && (
          <p className="text-center text-sm text-surface-500 dark:text-surface-400">
            {t('qibla.rotate')}
          </p>
        )}
      </div>
    </div>
  );
}
