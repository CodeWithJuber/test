'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X, AlertCircle } from 'lucide-react';
import { useTranslations } from '@/hooks/use-translations';
import { searchCities, type City } from '@/constants/cities';
import { cn, debounce } from '@/lib/utils';

interface LocationSearchProps {
  locale: string;
  currentCity?: string;
  currentCountry?: string;
  onSelectCity: (city: City) => void;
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
  const [results, setResults] = useState<City[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounced search
  const debouncedSearch = useCallback(
    debounce((searchQuery: string) => {
      const cities = searchCities(searchQuery);
      setResults(cities);
      setIsSearching(false);
    }, 200),
    []
  );

  useEffect(() => {
    if (query.length >= 2) {
      setIsSearching(true);
      debouncedSearch(query);
    } else {
      setResults([]);
      setIsSearching(false);
    }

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

  const handleSelectCity = (city: City) => {
    onSelectCity(city);
    setQuery('');
    setResults([]);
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
        className="flex w-full items-center gap-2 rounded-xl border border-surface-200 bg-white px-4 py-3 text-start transition-colors hover:bg-surface-50 dark:border-surface-700 dark:bg-surface-800 dark:hover:bg-surface-700 min-h-[56px]"
        aria-label={t('location.changeLocation')}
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
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute end-5 top-1/2 -translate-y-1/2 rounded-full p-2 text-surface-400 hover:bg-surface-100 hover:text-surface-600 dark:hover:bg-surface-700"
                aria-label={t('location.clearSearch') || 'Clear search'}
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
              className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-start text-sm transition-colors hover:bg-primary-50 dark:hover:bg-primary-900/20 min-h-[48px]"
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
          {results.length > 0 && (
            <div className="max-h-60 overflow-y-auto border-t border-surface-100 p-2 dark:border-surface-700">
              {results.map((city) => (
                <button
                  key={city.id}
                  onClick={() => handleSelectCity(city)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-start transition-colors hover:bg-surface-100 dark:hover:bg-surface-700 min-h-[52px]"
                >
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-surface-100 text-xs font-semibold text-surface-500 dark:bg-surface-700 dark:text-surface-400">
                    {city.countryCode}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-surface-900 dark:text-white">
                      {city.n}
                    </p>
                    <p className="truncate text-sm text-surface-500 dark:text-surface-400">
                      {city.c}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Status states */}
          {query.length >= 2 && (
            <div className="border-t border-surface-100 p-4 text-center dark:border-surface-700">
              {isSearching && (
                <div className="flex items-center justify-center gap-2 text-sm text-surface-500 dark:text-surface-400">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t('location.searching')}</span>
                </div>
              )}

              {!isSearching && results.length === 0 && (
                <div className="flex flex-col items-center gap-2 text-surface-500 dark:text-surface-400">
                  <AlertCircle className="h-5 w-5 text-amber-500" />
                  <p className="text-sm">{t('location.noResults', { query })}</p>
                  <p className="text-xs text-surface-400 dark:text-surface-500">
                    {t('location.tryDifferentSearch')}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
