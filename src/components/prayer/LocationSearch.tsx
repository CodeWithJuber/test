'use client';

import { useState, useEffect, useRef, useCallback, type KeyboardEvent } from 'react';
import { Search, MapPin, Loader2, X, AlertCircle, Navigation } from 'lucide-react';
import { useTranslations } from '@/hooks/use-translations';
import { cn } from '@/lib/utils';
import { searchCities, type LocationResult } from '@/lib/locationService';
import { type StoredLocation } from '@/lib/storage';

interface LocationSearchProps {
  locale: string;
  isOpen: boolean;
  currentLocation?: StoredLocation | null;
  onClose: () => void;
  onSelectLocation: (location: LocationResult) => void;
  onUseCurrentLocation: () => void;
  isLoadingLocation?: boolean;
  geolocationError?: string | null;
}

type SearchStatus = 'idle' | 'loading' | 'results' | 'no-results' | 'error';

export function LocationSearch({
  locale,
  isOpen,
  currentLocation,
  onClose,
  onSelectLocation,
  onUseCurrentLocation,
  isLoadingLocation = false,
  geolocationError,
}: LocationSearchProps) {
  const { t } = useTranslations(locale);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationResult[]>([]);
  const [status, setStatus] = useState<SearchStatus>('idle');
  const [focusedIndex, setFocusedIndex] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const resetAbortController = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;
    return controller;
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();
  }, [isOpen]);

  // Debounced search with abort support
  useEffect(() => {
    if (!isOpen) return;

    if (query.trim().length < 2) {
      setResults([]);
      setStatus('idle');
      return;
    }

    setStatus('loading');
    const controller = resetAbortController();
    const handle = setTimeout(() => {
      searchCities(query, controller.signal)
        .then((cities) => {
          if (controller.signal.aborted) return;
          setResults(cities);
          setStatus(cities.length ? 'results' : 'no-results');
          setFocusedIndex(0);
        })
        .catch((error) => {
          if (controller.signal.aborted) return;
          console.error('Search error', error);
          setStatus('error');
        });
    }, 300);

    return () => {
      clearTimeout(handle);
      controller.abort();
    };
  }, [query, isOpen, resetAbortController]);

  // Close on outside click (desktop)
  useEffect(() => {
    if (!isOpen) return;

    const handleClick = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen, onClose]);

  const handleSelect = (result: LocationResult) => {
    onSelectLocation(result);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!results.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setFocusedIndex((prev) => Math.min(prev + 1, results.length - 1));
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setFocusedIndex((prev) => Math.max(prev - 1, 0));
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      const target = results[focusedIndex];
      if (target) handleSelect(target);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-0 lg:p-4">
      <div
        ref={modalRef}
        className="relative flex h-full w-full max-w-3xl flex-col overflow-hidden bg-white shadow-2xl dark:bg-surface-900 lg:h-auto lg:max-h-[90vh] lg:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-surface-200 px-4 py-3 dark:border-surface-800">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary-500" />
            <div>
              <p className="text-sm font-semibold text-surface-900 dark:text-white">
                {t('location.title')}
              </p>
              {currentLocation && (
                <p className="text-xs text-surface-500 dark:text-surface-400">
                  {currentLocation.city}, {currentLocation.country}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="btn-ghost btn-icon"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="sticky top-0 z-10 bg-white/90 backdrop-blur dark:bg-surface-900/90">
            <div className="relative mx-4 my-3">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t('location.search')}
                aria-label={t('location.search')}
                className="input ps-10"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-surface-400 hover:bg-surface-100 hover:text-surface-600 dark:hover:bg-surface-800"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mx-4 mb-3 grid gap-2 sm:grid-cols-2">
              <button
                onClick={onUseCurrentLocation}
                className="flex items-center justify-center gap-2 rounded-xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm font-semibold text-primary-600 transition-colors hover:border-primary-200 hover:bg-primary-50 dark:border-surface-700 dark:bg-surface-800 dark:text-primary-300 dark:hover:border-primary-800"
                disabled={isLoadingLocation}
              >
                {isLoadingLocation ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Navigation className="h-4 w-4" />
                )}
                <span>{t('location.useCurrentLocation')}</span>
              </button>
              {currentLocation && (
                <div className="flex items-center gap-3 rounded-xl border border-surface-200 px-4 py-3 text-sm dark:border-surface-700">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-200">
                    {currentLocation.countryCode}
                  </div>
                  <div>
                    <p className="font-semibold text-surface-900 dark:text-white">{currentLocation.city}</p>
                    <p className="text-xs text-surface-500 dark:text-surface-400">{currentLocation.country}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 pb-6">
            {geolocationError && (
              <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-800 dark:border-amber-800/60 dark:bg-amber-900/20 dark:text-amber-100">
                <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-semibold">{t('location.permissionDenied')}</p>
                  <p className="text-xs text-amber-700 dark:text-amber-200">
                    {geolocationError || t('location.enableLocationHelp')}
                  </p>
                </div>
              </div>
            )}

            {status === 'idle' && (
              <div className="flex h-32 flex-col items-center justify-center text-center text-surface-500 dark:text-surface-400">
                <Search className="mb-2 h-5 w-5" />
                <p className="text-sm">Start typing to search for your city.</p>
              </div>
            )}

            {status === 'loading' && (
              <div className="flex h-32 items-center justify-center gap-2 text-surface-500 dark:text-surface-400">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="text-sm">{t('location.searching')}</span>
              </div>
            )}

            {status === 'error' && (
              <div className="flex h-32 flex-col items-center justify-center gap-2 text-center text-surface-500 dark:text-surface-400">
                <AlertCircle className="h-5 w-5 text-red-500" />
                <p className="text-sm">Something went wrong. Please try again.</p>
              </div>
            )}

            {status === 'no-results' && (
              <div className="flex h-32 flex-col items-center justify-center gap-2 text-center text-surface-500 dark:text-surface-400">
                <AlertCircle className="h-5 w-5 text-amber-500" />
                <p className="text-sm">{t('location.noResults', { query })}</p>
                <p className="text-xs text-surface-400 dark:text-surface-500">{t('location.tryDifferentSearch')}</p>
              </div>
            )}

            {status === 'results' && (
              <div role="listbox" aria-label="Search results" className="space-y-2">
                {results.map((city, index) => (
                  <button
                    key={`${city.latitude}-${city.longitude}-${index}`}
                    role="option"
                    aria-selected={index === focusedIndex}
                    onClick={() => handleSelect(city)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl border border-surface-200 px-4 py-3 text-left transition-colors dark:border-surface-700',
                      index === focusedIndex
                        ? 'border-primary-200 bg-primary-50/70 dark:border-primary-800 dark:bg-primary-900/30'
                        : 'hover:border-primary-100 hover:bg-surface-50 dark:hover:border-primary-800/50 dark:hover:bg-surface-800'
                    )}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-100 text-sm font-semibold text-surface-600 dark:bg-surface-800 dark:text-surface-200">
                      {city.countryCode || '—'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-surface-900 dark:text-white">{city.city}</p>
                      <p className="truncate text-sm text-surface-500 dark:text-surface-400">
                        {city.country}
                        {city.label ? ` • ${city.label}` : ''}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
