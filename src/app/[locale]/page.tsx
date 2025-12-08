'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PrayerCard } from '@/components/prayer/PrayerCard';
import { QiblaCompass } from '@/components/prayer/QiblaCompass';
import { LocationSearch } from '@/components/prayer/LocationSearch';
import { SettingsPanel } from '@/components/prayer/SettingsPanel';
import { DailyReflection } from '@/components/ai/DailyReflection';
import { useTranslations } from '@/hooks/use-translations';
import { useGeolocation } from '@/hooks/use-geolocation';
import { getPrayerContextForCoordinates, type PrayerContextResult } from '@/lib/prayer-utils';
import { getQiblaDirection } from '@/lib/api/qibla';
import { reverseGeocode, getApproxLocationFromIP } from '@/lib/api/geolocation';
import {
  getStoredLocation,
  setStoredLocation,
  getStoredCalculationSettings,
  initializeSettingsForLocation,
  type StoredLocation,
  type StoredCalculationSettings,
} from '@/lib/storage';
import { type City } from '@/constants/cities';
import { use } from 'react';

// Dynamically import ChatInterface for better performance
const ChatInterface = dynamic(
  () => import('@/components/ai/ChatInterface').then((mod) => mod.ChatInterface),
  {
    loading: () => (
      <div className="card flex h-[500px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    ),
    ssr: false,
  }
);

interface PageProps {
  params: Promise<{ locale: string }>;
}

export default function HomePage({ params }: PageProps) {
  const { locale } = use(params);
  const { t } = useTranslations(locale);

  // State
  const [location, setLocation] = useState<StoredLocation | null>(null);
  const [prayerData, setPrayerData] = useState<PrayerContextResult | null>(null);
  const [qiblaDirection, setQiblaDirection] = useState<number>(0);
  const [settings, setSettings] = useState<StoredCalculationSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Geolocation hook
  const geolocation = useGeolocation();

  // Fetch prayer times for location
  const fetchPrayerTimes = useCallback(
    async (loc: StoredLocation, calcSettings: StoredCalculationSettings) => {
      try {
        const result = await getPrayerContextForCoordinates(
          loc.latitude,
          loc.longitude,
          {
            method: calcSettings.method,
            school: calcSettings.school,
            highLatitudeMethod: calcSettings.highLatitude,
          }
        );

        if (result) {
          setPrayerData(result);
        } else {
          setError(t('errors.prayerTimesFailed'));
        }
      } catch (err) {
        console.error('Prayer times error:', err);
        setError(t('errors.prayerTimesFailed'));
      }
    },
    [t]
  );

  // Fetch Qibla direction
  const fetchQibla = useCallback(async (lat: number, lng: number) => {
    try {
      const direction = await getQiblaDirection(lat, lng);
      setQiblaDirection(direction);
    } catch (err) {
      console.error('Qibla error:', err);
    }
  }, []);

  // Initialize location and data
  const initializeLocation = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    // Check for stored location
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

    // Try browser geolocation
    try {
      setIsLoadingLocation(true);
      await geolocation.requestPermission();

      if (geolocation.coords) {
        const geocoded = await reverseGeocode(
          geolocation.coords.latitude,
          geolocation.coords.longitude
        );

        if (geocoded) {
          const newLocation: StoredLocation = {
            latitude: geocoded.latitude,
            longitude: geocoded.longitude,
            city: geocoded.city,
            country: geocoded.country,
            countryCode: geocoded.countryCode,
          };
          setStoredLocation(newLocation);
          setLocation(newLocation);
          const calcSettings = initializeSettingsForLocation(newLocation);
          setSettings(calcSettings);
          await Promise.all([
            fetchPrayerTimes(newLocation, calcSettings),
            fetchQibla(newLocation.latitude, newLocation.longitude),
          ]);
          setIsLoadingLocation(false);
          setIsLoading(false);
          return;
        }
      }
    } catch (err) {
      console.log('Browser geolocation failed:', err);
    }

    // Try IP-based location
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
      setError(t('errors.locationFailed'));
    }

    setIsLoadingLocation(false);
    setIsLoading(false);
  }, [geolocation, fetchPrayerTimes, fetchQibla, t]);

  // Initial load
  useEffect(() => {
    initializeLocation();
  }, []);

  // Handle city selection from search or footer
  const handleCitySelect = async (city: City) => {
    setIsLoading(true);
    setError(null);

    const newLocation: StoredLocation = {
      latitude: city.lat,
      longitude: city.lng,
      city: city.n,
      country: city.c,
      countryCode: city.countryCode,
    };

    setStoredLocation(newLocation);
    setLocation(newLocation);

    const calcSettings = settings || initializeSettingsForLocation(newLocation);
    setSettings(calcSettings);

    await Promise.all([
      fetchPrayerTimes(newLocation, calcSettings),
      fetchQibla(city.lat, city.lng),
    ]);

    setIsLoading(false);
  };

  // Handle use current location
  const handleUseCurrentLocation = async () => {
    setIsLoadingLocation(true);
    setError(null);

    try {
      await geolocation.requestPermission();

      // Wait for coords to be available
      await new Promise((resolve) => setTimeout(resolve, 500));

      if (geolocation.coords) {
        const geocoded = await reverseGeocode(
          geolocation.coords.latitude,
          geolocation.coords.longitude
        );

        if (geocoded) {
          const newLocation: StoredLocation = {
            latitude: geocoded.latitude,
            longitude: geocoded.longitude,
            city: geocoded.city,
            country: geocoded.country,
            countryCode: geocoded.countryCode,
          };
          setStoredLocation(newLocation);
          setLocation(newLocation);
          const calcSettings = settings || initializeSettingsForLocation(newLocation);
          setSettings(calcSettings);
          await Promise.all([
            fetchPrayerTimes(newLocation, calcSettings),
            fetchQibla(newLocation.latitude, newLocation.longitude),
          ]);
        }
      } else if (geolocation.error) {
        setError(geolocation.error);
      }
    } catch (err) {
      console.error('Current location error:', err);
      setError(t('errors.locationFailed'));
    }

    setIsLoadingLocation(false);
  };

  // Handle settings change
  const handleSettingsChange = async (newSettings: StoredCalculationSettings) => {
    setSettings(newSettings);

    if (location) {
      setIsLoading(true);
      await fetchPrayerTimes(location, newSettings);
      setIsLoading(false);
    }
  };

  // Loading state
  if (isLoading && !prayerData) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary-500" />
          <p className="mt-4 text-surface-500 dark:text-surface-400">
            {t('location.detecting')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header locale={locale} onSettingsClick={() => setIsSettingsOpen(true)} />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          {/* Hero Section */}
          <div className="mb-8 text-center">
            <h1 className="text-gradient mb-2 text-3xl font-bold sm:text-4xl">
              {t('app.name')}
            </h1>
            <p className="text-surface-600 dark:text-surface-400">
              {t('app.tagline')}
            </p>
          </div>

          {/* Location Search */}
          <div className="mx-auto mb-8 max-w-md">
            <LocationSearch
              locale={locale}
              currentCity={location?.city}
              currentCountry={location?.country}
              onSelectCity={handleCitySelect}
              onUseCurrentLocation={handleUseCurrentLocation}
              isLoadingLocation={isLoadingLocation}
            />
          </div>

          {/* Error State */}
          {error && (
            <div className="mx-auto mb-6 max-w-md">
              <div className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-700 dark:bg-red-900/20 dark:text-red-400">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p className="text-sm">{error}</p>
                <button
                  onClick={initializeLocation}
                  className="ms-auto rounded-lg p-1 hover:bg-red-100 dark:hover:bg-red-900/30"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Main Content Grid */}
          {prayerData && (
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Prayer Card - Takes 2 columns on large screens */}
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
                {/* Qibla Compass */}
                <QiblaCompass locale={locale} direction={qiblaDirection} />

                {/* Daily Reflection */}
                <DailyReflection
                  locale={locale}
                  nextPrayer={prayerData.nextPrayer}
                />
              </div>
            </div>
          )}

          {/* AI Chat Section */}
          <div className="mt-8">
            <h2 className="mb-4 text-xl font-semibold text-surface-900 dark:text-white">
              {t('ai.title')}
            </h2>
            <ChatInterface locale={locale} />
          </div>
        </div>
      </main>

      <Footer locale={locale} onCitySelect={handleCitySelect} />

      {/* Settings Panel */}
      <SettingsPanel
        locale={locale}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSettingsChange={handleSettingsChange}
      />
    </div>
  );
}
