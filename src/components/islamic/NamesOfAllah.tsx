'use client';

import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslations } from '@/hooks/use-translations';
import { ASMA_AL_HUSNA, getTodaysName, type Name } from '@/constants/asma-al-husna';

interface NamesOfAllahProps {
  locale: string;
}

export function NamesOfAllah({ locale }: NamesOfAllahProps) {
  const { t } = useTranslations(locale);
  const [isExpanded, setIsExpanded] = useState(false);
  const [todaysName, setTodaysName] = useState<Name | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setTodaysName(getTodaysName());
  }, []);

  if (!mounted || !todaysName) {
    return (
      <div className="card animate-pulse">
        <div className="h-32 bg-surface-200 dark:bg-surface-700 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="card">
      {/* Today's Name */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-5 w-5 text-gold-500" />
          <h3 className="text-sm font-semibold text-surface-900 dark:text-white">
            {t('names.todaysName')}
          </h3>
        </div>

        <div className="text-center p-4 rounded-xl bg-gradient-to-br from-primary-50 to-gold-50 dark:from-primary-900/20 dark:to-gold-900/20">
          <p className="text-3xl font-arabic text-primary-700 dark:text-primary-300 mb-2">
            {todaysName.arabic}
          </p>
          <p className="text-lg font-semibold text-surface-900 dark:text-white">
            {todaysName.transliteration}
          </p>
          <p className="text-sm text-surface-600 dark:text-surface-400">
            {todaysName.english}
          </p>
          <p className="text-xs text-surface-500 dark:text-surface-500 mt-2 italic">
            {todaysName.meaning}
          </p>
        </div>
      </div>

      {/* Expand/Collapse All Names */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-center gap-2 w-full py-2 text-sm font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
      >
        {isExpanded ? (
          <>
            <ChevronUp className="h-4 w-4" />
            {t('names.hideAll')}
          </>
        ) : (
          <>
            <ChevronDown className="h-4 w-4" />
            {t('names.showAll')}
          </>
        )}
      </button>

      {/* All 99 Names */}
      {isExpanded && (
        <div className="mt-4 max-h-96 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ASMA_AL_HUSNA.map((name) => (
              <div
                key={name.number}
                className={cn(
                  'p-3 rounded-lg border transition-colors',
                  name.number === todaysName.number
                    ? 'border-primary-300 bg-primary-50 dark:border-primary-700 dark:bg-primary-900/30'
                    : 'border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-800'
                )}
              >
                <div className="flex items-start justify-between">
                  <span className="text-xs text-surface-400 dark:text-surface-500">
                    #{name.number}
                  </span>
                  <p className="text-xl font-arabic text-primary-600 dark:text-primary-400">
                    {name.arabic}
                  </p>
                </div>
                <p className="text-sm font-medium text-surface-900 dark:text-white mt-1">
                  {name.transliteration}
                </p>
                <p className="text-xs text-surface-500 dark:text-surface-400">
                  {name.english}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
