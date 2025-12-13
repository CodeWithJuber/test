'use client';

import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Search, MapPin, Loader2, X, AlertCircle, RefreshCw } from 'lucide-react';
import { useTranslations } from '@/hooks/use-translations';
import { TOP_CITIES, type City } from '@/constants/cities';
import { cn, debounce } from '@/lib/utils';
import { searchCities, type GeoSearchResult } from '@/lib/locationService';
import { type LocationSelection } from '@/types/location';

interface LocationSearchProps {
  locale: string;
  currentCity?: string;
  currentCountry?: string;
  onSelectCity: (location: LocationSelection) => void;
  onUseCurrentLocation: () => void;
  isLoadingLocation?: boolean;
  className?: string;
}

export function LocationSearch({
  locale,
  currentCity,
  currentCountry,
  onSelectCity,
  onUseCurrentLocation,
  isLoadingLocation = false,
  className,
}: LocationSearchProps) {
  const { t } = useTranslations(locale);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoSearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [searchError, setSearchError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounced search
  const handleSearch = useCallback(
    async (searchQuery: string) => {
      const trimmed = searchQuery.trim();

      if (trimmed.length < 2) {
        setResults([]);
        setStatus('idle');
        setSearchError(null);
        return;
      }

      setStatus('loading');
      setSearchError(null);

      try {
        const cities = await searchCities(trimmed, locale);
        setResults(cities);
        setStatus('success');
      } catch (error) {
        console.error('Location search failed', error);
        setStatus('error');
        setSearchError(t('location.searchError'));
      }
    },
    [locale, t]
  );

  const debouncedSearch = useMemo(() => debounce(handleSearch, 300), [handleSearch]);

  useEffect(() => {
    debouncedSearch(query);

    return () => debouncedSearch.cancel();
  }, [query, debouncedSearch]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectCity = (city: GeoSearchResult) => {
    const selectedCity = city.city || city.name;

    if (!selectedCity) return;

    onSelectCity({
      latitude: city.lat,
      longitude: city.lon,
      city: selectedCity,
      country: city.country || city.state || selectedCity,
      countryCode: city.countryCode,
      displayName: city.displayName,
    });
    setIsOpen(false);
  };

  const handleSelectPopularCity = (city: City) => {
    onSelectCity({
      latitude: city.lat,
      longitude: city.lng,
      city: city.n,
      country: city.c,
      countryCode: city.countryCode,
    });
    setIsOpen(false);
  };

  const handleUseCurrentLocation = () => {
    onUseCurrentLocation();
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {/* Current Location Display */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center gap-2 rounded-xl border border-surface-200 bg-white px-4 py-3 text-start transition-colors hover:bg-surface-50 dark:border-surface-700 dark:bg-surface-800 dark:hover:bg-surface-700"
      >
        <MapPin className="h-5 w-5 flex-shrink-0 text-primary-500" />
        <div className="min-w-0 flex-1">
          {currentCity ? (
            <>
              <p className="truncate font-medium text-surface-900 dark:text-white">
                {currentCity}
              </p>
              <p className="truncate text-sm text-surface-500 dark:text-surface-400">
                {currentCountry}
              </p>
            </>
          ) : (
            <p className="text-surface-500 dark:text-surface-400">
              {isLoadingLocation ? t('location.detecting') : t('location.changeLocation')}
            </p>
          )}
        </div>
        {isLoadingLocation && (
          <Loader2 className="h-5 w-5 animate-spin text-primary-500" />
        )}
      </button>

      {/* Search Dropdown */}
      {isOpen && (
        <div className="absolute start-0 top-full z-50 mt-2 w-full rounded-xl border border-surface-200 bg-white shadow-xl dark:border-surface-700 dark:bg-surface-800">
          {/* Search Input */}
          <div className="relative p-3">
            <Search className="absolute start-6 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('location.search')}
              className="input ps-10"
              autoFocus
              aria-label={t('location.search')}
            />
            {status === 'loading' && (
              <Loader2 className="absolute end-6 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-primary-500" />
            )}
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute end-6 top-1/2 -translate-y-1/2 rounded p-1 text-surface-400 hover:bg-surface-100 hover:text-surface-600 dark:hover:bg-surface-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Use Current Location Button */}
          <div className="border-t border-surface-100 px-3 py-2 dark:border-surface-700">
            <button
              onClick={handleUseCurrentLocation}
              disabled={isLoadingLocation}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm transition-colors hover:bg-primary-50 dark:hover:bg-primary-900/20"
            >
              {isLoadingLocation ? (
                <Loader2 className="h-4 w-4 animate-spin text-primary-500" />
              ) : (
                <MapPin className="h-4 w-4 text-primary-500" />
              )}
              <span className="font-medium text-primary-600 dark:text-primary-400">
                {t('location.useCurrentLocation')}
              </span>
            </button>
          </div>

          {/* Search Results */}
          {query.length >= 2 && (
            <div className="border-t border-surface-100 dark:border-surface-700">
              {results.length > 0 && status !== 'error' && (
                <div className="max-h-60 overflow-y-auto p-2">
                  {results.map((city) => (
                    <button
                      key={city.placeId}
                      onClick={() => handleSelectCity(city)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-surface-100 dark:hover:bg-surface-700"
                    >
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-surface-100 text-xs font-semibold text-surface-500 dark:bg-surface-700 dark:text-surface-400">
                        {(city.countryCode || city.country || city.name || '?').toString().toUpperCase().slice(0, 2)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-surface-900 dark:text-white">
                          {city.name}
                        </p>
                        <p className="truncate text-sm text-surface-500 dark:text-surface-400">
                          {[city.city, city.state, city.country]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="p-4 text-center">
                {status === 'loading' && (
                  <div className="flex items-center justify-center gap-2 text-sm text-surface-500 dark:text-surface-400">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t('location.searching')}</span>
                  </div>
                )}

                {status === 'success' && results.length === 0 && (
                  <div className="flex flex-col items-center gap-2 text-surface-500 dark:text-surface-400">
                    <AlertCircle className="h-5 w-5 text-amber-500" />
                    <p className="text-sm">{t('location.noResults', { query })}</p>
                    <p className="text-xs text-surface-400 dark:text-surface-500">
                      {t('location.tryDifferentSearch')}
                    </p>
                  </div>
                )}

                {status === 'error' && (
                  <div className="flex flex-col items-center gap-3 text-center text-surface-500 dark:text-surface-400">
                    <AlertCircle className="h-5 w-5 text-red-500" />
                    <p className="text-sm text-red-600 dark:text-red-400">
                      {searchError || t('errors.locationFailed')}
                    </p>
                    <button
                      onClick={() => handleSearch(query)}
                      className="inline-flex items-center gap-2 rounded-lg bg-primary-50 px-3 py-2 text-sm font-medium text-primary-700 transition-colors hover:bg-primary-100 dark:bg-primary-900/30 dark:text-primary-200 dark:hover:bg-primary-900/50"
                    >
                      <RefreshCw className="h-4 w-4" />
                      {t('errors.tryAgain')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Popular cities as quick shortcuts */}
          {query.length < 2 && (
            <div className="border-t border-surface-100 p-3 dark:border-surface-700">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-surface-500 dark:text-surface-400">
                {t('location.topCities')}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {TOP_CITIES.slice(0, 8).map((city) => (
                  <button
                    key={city.id}
                    onClick={() => handleSelectPopularCity(city)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-surface-100 dark:hover:bg-surface-700"
                  >
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-surface-100 text-xs font-semibold text-surface-500 dark:bg-surface-700 dark:text-surface-400">
                      {city.countryCode}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-surface-900 dark:text-white">{city.n}</p>
                      <p className="truncate text-sm text-surface-500 dark:text-surface-400">{city.c}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
