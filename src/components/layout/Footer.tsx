'use client';

import { MapPin } from 'lucide-react';
import { useTranslations } from '@/hooks/use-translations';
import { getFeaturedCities } from '@/constants/cities';
import { type LocationSelection } from '@/types/location';

interface FooterProps {
  locale: string;
  onCitySelect: (city: LocationSelection) => void;
}

export function Footer({ locale, onCitySelect }: FooterProps) {
  const { t } = useTranslations(locale);
  const featuredCities = getFeaturedCities();

  return (
    <footer className="mt-auto border-t border-surface-200 bg-surface-50 dark:border-surface-800 dark:bg-surface-900">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Featured Cities */}
        <div className="mb-8">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-surface-900 dark:text-white">
            <MapPin className="h-4 w-4 text-primary-500" />
            {t('footer.topCities')}
          </h3>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {featuredCities.map((city) => (
              <button
                key={city.id}
                onClick={() =>
                  onCitySelect({
                    latitude: city.lat,
                    longitude: city.lng,
                    city: city.n,
                    country: city.c,
                    countryCode: city.countryCode,
                  })
                }
                className="group text-start text-sm text-surface-600 transition-colors hover:text-primary-600 dark:text-surface-400 dark:hover:text-primary-400"
              >
                <span className="border-b border-transparent group-hover:border-primary-500">
                  {city.n}
                </span>
                <span className="ms-1 text-xs text-surface-400 dark:text-surface-500">
                  {city.countryCode}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-surface-200 pt-6 dark:border-surface-800 sm:flex-row">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-white">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 3a9 9 0 0 1 9 9c0 3.9-3.1 7.1-7 7.9V21h-4v-1.1c-3.9-.8-7-4-7-7.9a9 9 0 0 1 9-9z" />
                <path d="M12 7v5l3 3" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-surface-900 dark:text-white">
                {t('app.name')}
              </p>
              <p className="text-xs text-surface-500 dark:text-surface-400">
                {t('footer.madeWith')}
              </p>
            </div>
          </div>

          <p className="text-xs text-surface-400 dark:text-surface-500">
            {t('footer.copyright', { year: new Date().getFullYear(), app: t('app.name') })}
          </p>
        </div>
      </div>
    </footer>
  );
}
