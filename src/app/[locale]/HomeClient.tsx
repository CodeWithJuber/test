'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import {
  Loader2, AlertCircle, RefreshCw, MapPin, Navigation,
  Calendar, Compass, BookOpen, Bell, MessageCircle, Star,
  Sun, Moon, Sunrise, Sunset, CloudSun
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
import { useGeolocation } from '@/hooks/use-geolocation';
import { getPrayerContextForCoordinates, type PrayerContextResult } from '@/lib/prayer-utils';
import { getQiblaDirection } from '@/lib/api/qibla';
import { reverseGeocode, getApproxLocationFromIP } from '@/lib/api/geolocation';
import {
  getStoredLocation,
  setStoredLocation,
  initializeSettingsForLocation,
  type StoredLocation,
  type StoredCalculationSettings,
} from '@/lib/storage';
import { type City } from '@/constants/cities';
import { cn } from '@/lib/utils';

// Dynamically import ChatInterface
const ChatInterface = dynamic(
  () => import('@/components/ai/ChatInterface').then((mod) => mod.ChatInterface),
  { loading: () => <div className="card h-[400px] flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary-500" /></div>, ssr: false }
);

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
  const [showWelcome, setShowWelcome] = useState(false);
  const [activeTab, setActiveTab] = useState<'prayers' | 'qibla' | 'names' | 'chat'>('prayers');

  const geolocation = useGeolocation();

  useEffect(() => {
    setMounted(true);
  }, []);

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

      // No stored location - show welcome and try IP detection
      setShowWelcome(true);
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

  const handleLocationSelect = async (newLoc: StoredLocation) => {
    setIsLoading(true);
    setError(null);
    setShowWelcome(false);
    setStoredLocation(newLoc);
    setLocation(newLoc);
    const calcSettings = settings || initializeSettingsForLocation(newLoc);
    setSettings(calcSettings);
    await Promise.all([
      fetchPrayerTimes(newLoc, calcSettings),
      fetchQibla(newLoc.latitude, newLoc.longitude),
    ]);
    setIsLoading(false);
  };

  const handleCitySelect = async (city: City) => {
    await handleLocationSelect({
      latitude: city.lat,
      longitude: city.lng,
      city: city.n,
      country: city.c,
      countryCode: city.countryCode,
    });
  };

  const handleUseGPS = async () => {
    setIsLoadingLocation(true);
    setError(null);
    try {
      await geolocation.requestPermission();
      await new Promise((resolve) => setTimeout(resolve, 1000));
      if (geolocation.coords) {
        const geocoded = await reverseGeocode(geolocation.coords.latitude, geolocation.coords.longitude);
        if (geocoded) {
          await handleLocationSelect({
            latitude: geocoded.latitude,
            longitude: geocoded.longitude,
            city: geocoded.city,
            country: geocoded.country,
            countryCode: geocoded.countryCode,
          });
        }
      } else if (geolocation.error) {
        setError(geolocation.error);
      }
    } catch (err) {
      console.error('GPS error:', err);
      setError(t('errors.locationFailed'));
    }
    setIsLoadingLocation(false);
  };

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
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-emerald-900">
        <div className="text-center text-white">
          <div className="mb-4 text-5xl">🕌</div>
          <Loader2 className="mx-auto h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  // Welcome screen for first-time users
  if (showWelcome && !prayerData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-emerald-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="text-center text-white mb-8">
            <div className="text-6xl mb-4">🕌</div>
            <h1 className="text-3xl font-bold mb-2">{t('app.name')}</h1>
            <p className="text-primary-200">{t('welcome.subtitle')}</p>
          </div>

          <div className="card p-6 space-y-4">
            <h2 className="text-lg font-semibold text-center text-surface-900 dark:text-white">
              {t('welcome.setLocation')}
            </h2>

            {/* GPS Button */}
            <button
              onClick={handleUseGPS}
              disabled={isLoadingLocation}
              className="w-full flex items-center justify-center gap-3 py-4 px-6 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
            >
              {isLoadingLocation ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Navigation className="h-5 w-5" />
              )}
              {t('welcome.detectLocation')}
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-surface-200 dark:border-surface-700" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white dark:bg-surface-900 text-surface-500">{t('welcome.or')}</span>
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
              <div className="flex items-center gap-2 text-red-500 text-sm">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}
          </div>

          {/* Features preview */}
          <div className="mt-8 grid grid-cols-4 gap-4 text-center text-white/80 text-xs">
            <div className="flex flex-col items-center gap-1">
              <Sun className="h-6 w-6" />
              <span>{t('welcome.features.prayers')}</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Compass className="h-6 w-6" />
              <span>{t('welcome.features.qibla')}</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Calendar className="h-6 w-6" />
              <span>{t('welcome.features.hijri')}</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <MessageCircle className="h-6 w-6" />
              <span>{t('welcome.features.ai')}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface-50 dark:bg-surface-950">
      <Header locale={locale} onSettingsClick={() => setIsSettingsOpen(true)} />

      <main className="flex-1">
        {/* Location & Date Header */}
        {location && prayerData && (
          <div className="bg-gradient-to-r from-primary-600 to-emerald-600 text-white py-4">
            <div className="mx-auto max-w-6xl px-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                {/* Location */}
                <button
                  onClick={() => setShowWelcome(true)}
                  className="flex items-center gap-2 hover:bg-white/10 rounded-lg px-3 py-1 transition-colors"
                >
                  <MapPin className="h-4 w-4" />
                  <span className="font-medium">{location.city}, {location.country}</span>
                </button>

                {/* Hijri Date - More Prominent */}
                <div className="text-center">
                  {prayerData.date.hijri && (
                    <div className="font-arabic text-xl font-bold">
                      {prayerData.date.hijri.day} {prayerData.date.hijri.month.ar} {prayerData.date.hijri.year}
                    </div>
                  )}
                  <div className="text-sm text-white/80">
                    {prayerData.date.gregorian.weekday.en}, {prayerData.date.gregorian.day} {prayerData.date.gregorian.month.en}
                  </div>
                </div>

                {/* Qibla Quick */}
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1">
                  <Compass className="h-4 w-4" />
                  <span>{t('labels.qibla')}: {Math.round(qiblaDirection)}°</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mx-auto max-w-6xl px-4 py-6">
          {/* Loading */}
          {isLoading && !prayerData && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-12 w-12 animate-spin text-primary-500" />
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-6 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-700 dark:bg-red-900/20 dark:text-red-400">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
              <button onClick={() => window.location.reload()} className="ms-auto">
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Main Content */}
          {prayerData && (
            <>
              {/* Mobile Tabs */}
              <div className="flex gap-2 mb-6 overflow-x-auto pb-2 lg:hidden">
                {[
                  { id: 'prayers', icon: Sun, label: t('tabs.prayers') },
                  { id: 'qibla', icon: Compass, label: t('tabs.qibla') },
                  { id: 'names', icon: Star, label: t('tabs.names') },
                  { id: 'chat', icon: MessageCircle, label: t('tabs.chat') },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
                      activeTab === tab.id
                        ? 'bg-primary-500 text-white'
                        : 'bg-white dark:bg-surface-800 text-surface-600 dark:text-surface-400'
                    )}
                  >
                    <tab.icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                ))}
              </div>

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
                  <DailyReflection locale={locale} nextPrayer={prayerData.nextPrayer} />
                  <NamesOfAllah locale={locale} />
                  <NotificationSettings locale={locale} />
                </div>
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
                  <div className="space-y-6">
                    <QiblaCompass locale={locale} direction={qiblaDirection} />
                    <NotificationSettings locale={locale} />
                  </div>
                )}
                {activeTab === 'names' && (
                  <div className="space-y-6">
                    <NamesOfAllah locale={locale} />
                    <DailyReflection locale={locale} nextPrayer={prayerData.nextPrayer} />
                  </div>
                )}
                {activeTab === 'chat' && <ChatInterface locale={locale} />}
              </div>

              {/* Desktop AI Chat */}
              <div className="hidden lg:block mt-8">
                <h2 className="mb-4 text-xl font-semibold text-surface-900 dark:text-white">
                  {t('ai.title')}
                </h2>
                <ChatInterface locale={locale} />
              </div>
            </>
          )}
        </div>
      </main>

      <Footer locale={locale} onCitySelect={handleCitySelect} />

      <SettingsPanel
        locale={locale}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSettingsChange={handleSettingsChange}
      />
    </div>
  );
}
