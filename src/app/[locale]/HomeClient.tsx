'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import {
  Loader2, AlertCircle, RefreshCw, MapPin, Navigation, Settings,
  Calendar, Compass, MessageCircle, Star, X, ChevronRight, Clock, Info
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PrayerCard } from '@/components/prayer/PrayerCard';
import { QiblaCompass } from '@/components/prayer/QiblaCompass';
import { LocationSearch } from '@/components/prayer/LocationSearch';
import { SettingsPanel } from '@/components/prayer/SettingsPanel';
import { DailyReflection } from '@/components/ai/DailyReflection';
import { NamesOfAllah } from '@/components/islamic/NamesOfAllah';
import { NotificationSettings } from '@/components/prayer/NotificationSettings';
import { useTranslations } from '@/hooks/use-translations';
import { getPrayerContextForCoordinates, type PrayerContextResult } from '@/lib/prayer-utils';
import { getQiblaDirection } from '@/lib/api/qibla';
import { reverseGeocode, getApproxLocationFromIP, getBrowserLocation } from '@/lib/api/geolocation';
import {
  getStoredLocation,
  setStoredLocation,
  initializeSettingsForLocation,
  type StoredLocation,
  type StoredCalculationSettings,
} from '@/lib/storage';
import { type City } from '@/constants/cities';
import { cn, formatTimeRemaining } from '@/lib/utils';

// Dynamically import ChatInterface
const ChatInterface = dynamic(
  () => import('@/components/ai/ChatInterface').then((mod) => mod.ChatInterface),
  { loading: () => <div className="card h-[400px] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary-500" /></div>, ssr: false }
);

// Dynamically import HijriCalendar
const HijriCalendar = dynamic(
  () => import('@/components/islamic/HijriCalendar').then((mod) => mod.HijriCalendar),
  { loading: () => <div className="card h-[300px] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary-500" /></div>, ssr: false }
);

const prayerLabelKeys: Record<string, string> = {
  Fajr: 'prayers.fajr',
  Sunrise: 'prayers.sunrise',
  Dhuhr: 'prayers.dhuhr',
  Asr: 'prayers.asr',
  Maghrib: 'prayers.maghrib',
  Isha: 'prayers.isha',
  Imsak: 'prayers.imsak',
  Midnight: 'prayers.midnight',
};

interface HomeClientProps {
  locale: string;
}

export function HomeClient({ locale }: HomeClientProps) {
  const { t } = useTranslations(locale);
  const [mounted, setMounted] = useState(false);
  const [location, setLocation] = useState<StoredLocation | null>(null);
  const [prayerData, setPrayerData] = useState<PrayerContextResult | null>(null);
  const [qiblaDirection, setQiblaDirection] = useState<number>(0);
  const [settings, setSettings] = useState<StoredCalculationSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'prayers' | 'qibla' | 'calendar' | 'names' | 'chat'>('prayers');
  const [localTime, setLocalTime] = useState('');
  const [settingsFocus, setSettingsFocus] = useState<'calculation' | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const openSettingsPanel = (focus: 'calculation' | null = null) => {
    setSettingsFocus(focus);
    setIsSettingsOpen(true);
  };

  const closeSettingsPanel = () => {
    setIsSettingsOpen(false);
    setSettingsFocus(null);
  };

  // Keep local time in sync for the detected timezone
  useEffect(() => {
    if (!prayerData?.meta.timezone) return;

    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: prayerData.meta.timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const updateTime = () => setLocalTime(formatter.format(new Date()));
    updateTime();

    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [prayerData?.meta.timezone]);

  const fetchPrayerTimes = useCallback(
    async (loc: StoredLocation, calcSettings: StoredCalculationSettings) => {
      try {
        const result = await getPrayerContextForCoordinates(loc.latitude, loc.longitude, {
          method: calcSettings.method,
          school: calcSettings.school,
          highLatitudeMethod: calcSettings.highLatitude,
        });
        if (result) setPrayerData(result);
        else setError(t('errors.prayerTimesFailed'));
      } catch (err) {
        console.error('Prayer times error:', err);
        setError(t('errors.prayerTimesFailed'));
      }
    },
    [t]
  );

  const fetchQibla = useCallback(async (lat: number, lng: number) => {
    try {
      const direction = await getQiblaDirection(lat, lng);
      setQiblaDirection(direction);
    } catch (err) {
      console.error('Qibla error:', err);
    }
  }, []);

  const handleLocationSelect = useCallback(async (newLoc: StoredLocation) => {
    setIsLoading(true);
    setError(null);
    setShowLocationModal(false);
    setStoredLocation(newLoc);
    setLocation(newLoc);
    const calcSettings = settings || initializeSettingsForLocation(newLoc);
    setSettings(calcSettings);
    await Promise.all([
      fetchPrayerTimes(newLoc, calcSettings),
      fetchQibla(newLoc.latitude, newLoc.longitude),
    ]);
    setIsLoading(false);
  }, [settings, fetchPrayerTimes, fetchQibla]);

  // Auto-detect location on first load
  useEffect(() => {
    const initializeLocation = async () => {
      setIsLoading(true);
      setError(null);

      const storedLocation = getStoredLocation();
      if (storedLocation) {
        setLocation(storedLocation);
        const calcSettings = initializeSettingsForLocation(storedLocation);
        setSettings(calcSettings);
        await Promise.all([
          fetchPrayerTimes(storedLocation, calcSettings),
          fetchQibla(storedLocation.latitude, storedLocation.longitude),
        ]);
        setIsLoading(false);
        return;
      }

      // No stored location - show location modal
      setShowLocationModal(true);

      // Try IP detection first
      try {
        const ipLocation = await getApproxLocationFromIP();
        if (ipLocation) {
          const newLocation: StoredLocation = {
            latitude: ipLocation.latitude,
            longitude: ipLocation.longitude,
            city: ipLocation.city,
            country: ipLocation.country,
            countryCode: ipLocation.countryCode,
          };
          setStoredLocation(newLocation);
          setLocation(newLocation);
          const calcSettings = initializeSettingsForLocation(newLocation);
          setSettings(calcSettings);
          await Promise.all([
            fetchPrayerTimes(newLocation, calcSettings),
            fetchQibla(newLocation.latitude, newLocation.longitude),
          ]);
        }
      } catch (err) {
        console.error('IP location failed:', err);
      }
      setIsLoading(false);
    };

    initializeLocation();
  }, [fetchPrayerTimes, fetchQibla]);

  // GPS Detection - Fixed version using direct browser API
  const handleUseGPS = useCallback(async () => {
    setIsLoadingLocation(true);
    setError(null);

    try {
      const position = await getBrowserLocation();
      const { latitude, longitude } = position.coords;
      const geocoded = await reverseGeocode(latitude, longitude);

      if (geocoded) {
        await handleLocationSelect({
          latitude: geocoded.latitude,
          longitude: geocoded.longitude,
          city: geocoded.city,
          country: geocoded.country,
          countryCode: geocoded.countryCode,
        });
      } else {
        setError(t('errors.locationFailed'));
      }
    } catch (err) {
      console.error('GPS error:', err);
      if (err instanceof GeolocationPositionError) {
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setError('Location permission denied. Please allow location access in your browser settings.');
            break;
          case err.POSITION_UNAVAILABLE:
            setError('Location unavailable. Please try again or search manually.');
            break;
          case err.TIMEOUT:
            setError('Location request timed out. Please try again.');
            break;
          default:
            setError(t('errors.locationFailed'));
        }
      } else {
        setError(t('errors.locationFailed'));
      }
    }
    setIsLoadingLocation(false);
  }, [handleLocationSelect, t]);

  const handleCitySelect = useCallback(async (city: City) => {
    await handleLocationSelect({
      latitude: city.lat,
      longitude: city.lng,
      city: city.n,
      country: city.c,
      countryCode: city.countryCode,
    });
  }, [handleLocationSelect]);

  const handleSettingsChange = async (newSettings: StoredCalculationSettings) => {
    setSettings(newSettings);
    if (location) {
      setIsLoading(true);
      await fetchPrayerTimes(location, newSettings);
      setIsLoading(false);
    }
  };

  // Loading state
  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-900 via-teal-800 to-cyan-900">
        <div className="text-center text-white">
          <div className="mb-4 text-6xl animate-pulse">🕌</div>
          <h1 className="text-2xl font-bold mb-2">DeenSphere</h1>
          <Loader2 className="mx-auto h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  // Location Modal Component
  const LocationModal = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-surface-900 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white sticky top-0">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold">{t('welcome.setLocation')}</h2>
            {prayerData && (
              <button
                onClick={() => setShowLocationModal(false)}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
          <p className="text-emerald-100 text-sm">{t('welcome.subtitle')}</p>
        </div>

        <div className="p-6 space-y-4">
          {/* Current Location Display */}
          {location && (
            <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
              <div className="p-2 bg-emerald-100 dark:bg-emerald-800 rounded-lg">
                <MapPin className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-surface-900 dark:text-white">{location.city}</p>
                <p className="text-sm text-surface-500">{location.country}</p>
              </div>
              <span className="text-xs bg-emerald-100 dark:bg-emerald-800 text-emerald-700 dark:text-emerald-300 px-2 py-1 rounded-full">
                Current
              </span>
            </div>
          )}

          {/* GPS Button */}
          <button
            onClick={handleUseGPS}
            disabled={isLoadingLocation}
            className="w-full flex items-center justify-center gap-3 py-4 px-6 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl font-semibold transition-all disabled:opacity-50 shadow-lg shadow-emerald-500/25"
          >
            {isLoadingLocation ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Detecting...</span>
              </>
            ) : (
              <>
                <Navigation className="h-5 w-5" />
                <span>{t('welcome.detectLocation')}</span>
              </>
            )}
          </button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-surface-200 dark:border-surface-700" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-white dark:bg-surface-900 text-surface-500">{t('welcome.or')}</span>
            </div>
          </div>

          {/* Search */}
          <LocationSearch
            locale={locale}
            currentCity={location?.city}
            currentCountry={location?.country}
            onSelectCity={handleCitySelect}
            onUseCurrentLocation={handleUseGPS}
            isLoadingLocation={isLoadingLocation}
          />

          {error && (
            <div className="flex items-start gap-2 text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-900/20 p-4 rounded-xl border border-red-200 dark:border-red-800">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Bottom Navigation for Mobile - Fixed at bottom, no scrolling
  const BottomNav = () => (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-surface-900 border-t border-surface-200 dark:border-surface-800 lg:hidden z-40">
      <div className="flex justify-around items-center h-16 px-1 max-w-lg mx-auto">
        {[
          { id: 'prayers', icon: Clock, label: t('tabs.prayers') },
          { id: 'qibla', icon: Compass, label: t('tabs.qibla') },
          { id: 'calendar', icon: Calendar, label: t('tabs.calendar') },
          { id: 'names', icon: Star, label: t('tabs.names') },
          { id: 'chat', icon: MessageCircle, label: t('tabs.chat') },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={cn(
              'flex flex-col items-center justify-center flex-1 py-1 rounded-lg mx-0.5 transition-all',
              activeTab === tab.id
                ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30'
                : 'text-surface-400 dark:text-surface-500'
            )}
          >
            <tab.icon className={cn('h-5 w-5', activeTab === tab.id && 'scale-110')} />
            <span className="text-[9px] font-medium mt-0.5 leading-tight">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-surface-50 dark:bg-surface-950">
      <Header
        locale={locale}
        onSettingsClick={() => openSettingsPanel(null)}
        onOpenLocation={() => setShowLocationModal(true)}
        onOpenCalculationMethod={() => openSettingsPanel('calculation')}
        onOpenHelp={() => setIsHelpOpen(true)}
      />

      <main className="flex-1 pb-20 lg:pb-0">
        {/* Hero Section with Location & Date */}
        {location && prayerData && (
          <div className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 text-white">
            <div className="absolute inset-0 opacity-20">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.25)_0,transparent_35%),radial-gradient(circle_at_80%_0,rgba(255,255,255,0.18)_0,transparent_30%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(16,185,129,0.35),transparent_45%)]" />
            </div>

            <div className="relative mx-auto max-w-6xl px-4 py-5">
              {/* Location Row */}
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={() => setShowLocationModal(true)}
                  className="flex items-center gap-2 hover:bg-white/10 rounded-xl px-3 py-2 transition-colors group"
                >
                  <div className="p-2 bg-white/20 rounded-lg">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-sm">{location.city}</p>
                    <p className="text-xs text-white/70">{location.country}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 opacity-50 group-hover:opacity-100 transition-opacity" />
                </button>

                <div className="flex items-center gap-2 bg-white/15 rounded-xl px-3 py-2">
                  <Compass className="h-4 w-4" />
                  <div className="text-left">
                    <p className="text-xs text-white/70">{t('labels.qibla')}</p>
                    <p className="font-semibold text-sm">{Math.round(qiblaDirection)}°</p>
                  </div>
                </div>
              </div>

              {/* Date Display */}
              <div className="bg-white/10 backdrop-blur rounded-2xl p-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  {/* Hijri Date */}
                  {prayerData.date.hijri && (
                    <div className="text-center sm:text-left flex-1">
                      <p className="text-white/70 text-xs mb-1">{t('labels.hijriDate')}</p>
                      <p className="font-arabic text-xl sm:text-2xl font-bold leading-tight">
                        {prayerData.date.hijri.day} {prayerData.date.hijri.month.ar} {prayerData.date.hijri.year} هـ
                      </p>
                      <p className="text-white/80 text-sm mt-1">
                        {prayerData.date.hijri.month.en} {prayerData.date.hijri.day}, {prayerData.date.hijri.year} AH
                      </p>
                    </div>
                  )}

                  <div className="hidden sm:block w-px h-12 bg-white/20" />

                  {/* Gregorian Date */}
                  <div className="text-center sm:text-right flex-1">
                    <p className="text-white/70 text-xs mb-1">{t('labels.gregorianDate')}</p>
                    <p className="text-lg font-semibold">
                      {prayerData.date.gregorian.weekday.en}
                    </p>
                    <p className="text-white/80 text-sm">
                      {prayerData.date.gregorian.day} {prayerData.date.gregorian.month.en} {prayerData.date.gregorian.year}
                    </p>
                  </div>
                </div>
              </div>

              {/* Context chips */}
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="flex items-center gap-3 rounded-2xl bg-white/15 p-4 shadow-lg shadow-emerald-900/20">
                  <div className="rounded-xl bg-white/25 p-3">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-white/80">{t('labels.nextPrayer')}</p>
                    <p className="text-sm font-semibold">
                      {t(prayerLabelKeys[prayerData.nextPrayer] || prayerData.nextPrayer)}
                    </p>
                    <p className="text-xs text-white/80">
                      {t('labels.timeRemaining')}: <span className="font-semibold text-white">{formatTimeRemaining(prayerData.remainingMs)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur">
                  <div className="rounded-xl bg-white/20 p-3">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-white/80">{t('labels.localTime')}</p>
                    <p className="text-sm font-semibold">{localTime || '--:--:--'}</p>
                    <p className="text-xs text-white/80">{prayerData.meta.timezone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur">
                  <div className="rounded-xl bg-white/20 p-3">
                    <Settings className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-white/80">{t('labels.method')}</p>
                    <p className="text-sm font-semibold">{prayerData.meta.method.name}</p>
                    <p className="text-xs text-white/80">{t('settings.title')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mx-auto max-w-6xl px-4 py-4">
          {/* Loading */}
          {isLoading && !prayerData && (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-12 w-12 animate-spin text-emerald-500 mb-4" />
              <p className="text-surface-500">{t('location.detecting')}</p>
            </div>
          )}

          {/* Error */}
          {error && !showLocationModal && (
            <div className="mb-4 flex items-center gap-3 rounded-xl bg-red-50 dark:bg-red-900/20 p-4 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <p className="text-sm flex-1">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Main Content */}
          {prayerData && (
            <>
              {/* Desktop Layout */}
              <div className="hidden lg:grid lg:grid-cols-3 gap-6">
                {/* Prayer Card */}
                <div className="lg:col-span-2">
                  <PrayerCard
                    locale={locale}
                    timings={prayerData.timings}
                    date={prayerData.date}
                    currentPrayer={prayerData.currentPrayer}
                    nextPrayer={prayerData.nextPrayer}
                    remainingMs={prayerData.remainingMs}
                    showImsak={settings?.showImsak}
                    showMidnight={settings?.showMidnight}
                  />
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                  <QiblaCompass locale={locale} direction={qiblaDirection} />
                  <HijriCalendar locale={locale} currentDate={prayerData.date} location={location} />
                  <NamesOfAllah locale={locale} />
                  <NotificationSettings locale={locale} />
                </div>
              </div>

              {/* Desktop AI Chat */}
              <div className="hidden lg:block mt-8">
                <h2 className="mb-4 text-xl font-semibold text-surface-900 dark:text-white flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-emerald-500" />
                  {t('ai.title')}
                </h2>
                <ChatInterface locale={locale} />
              </div>

              {/* Mobile Content */}
              <div className="lg:hidden">
                {activeTab === 'prayers' && (
                  <PrayerCard
                    locale={locale}
                    timings={prayerData.timings}
                    date={prayerData.date}
                    currentPrayer={prayerData.currentPrayer}
                    nextPrayer={prayerData.nextPrayer}
                    remainingMs={prayerData.remainingMs}
                    showImsak={settings?.showImsak}
                    showMidnight={settings?.showMidnight}
                  />
                )}
                {activeTab === 'qibla' && (
                  <div className="space-y-4">
                    <QiblaCompass locale={locale} direction={qiblaDirection} />
                    <NotificationSettings locale={locale} />
                  </div>
                )}
                {activeTab === 'calendar' && (
                  <HijriCalendar locale={locale} currentDate={prayerData.date} location={location} />
                )}
                {activeTab === 'names' && (
                  <div className="space-y-4">
                    <NamesOfAllah locale={locale} />
                    <DailyReflection locale={locale} nextPrayer={prayerData.nextPrayer} />
                  </div>
                )}
                {activeTab === 'chat' && <ChatInterface locale={locale} />}
              </div>
            </>
          )}
        </div>
      </main>

      <div className="hidden lg:block">
        <Footer locale={locale} onCitySelect={handleCitySelect} />
      </div>

      {/* Bottom Navigation for Mobile */}
      <BottomNav />

      {/* Location Modal */}
      {showLocationModal && <LocationModal />}

      <SettingsPanel
        locale={locale}
        isOpen={isSettingsOpen}
        onClose={closeSettingsPanel}
        onSettingsChange={handleSettingsChange}
        focusSection={settingsFocus}
      />

      {isHelpOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsHelpOpen(false)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-surface-900">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Info className="h-5 w-5 text-primary-500" />
                  <h2 className="text-lg font-semibold text-surface-900 dark:text-white">
                    {t('help.title')}
                  </h2>
                </div>
                <button
                  onClick={() => setIsHelpOpen(false)}
                  className="btn-ghost btn-icon"
                  aria-label={t('help.close')}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-surface-600 dark:text-surface-300">
                {t('help.description')}
              </p>

              <div className="mt-4 rounded-xl bg-surface-50 p-4 text-sm text-surface-700 shadow-inner dark:bg-surface-800 dark:text-surface-200">
                <p className="font-semibold">{t('help.supportTitle')}</p>
                <p className="mt-1 leading-relaxed">{t('help.supportCopy')}</p>
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  onClick={() => setIsHelpOpen(false)}
                  className="btn-ghost"
                >
                  {t('help.close')}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
