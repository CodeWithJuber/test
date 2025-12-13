'use client';

import { useState, useEffect, useCallback } from 'react';
import { Sparkles, RefreshCw, Loader2 } from 'lucide-react';
import { useTranslations } from '@/hooks/use-translations';
import { getStoredReflection, setStoredReflection } from '@/lib/storage';
import { cn } from '@/lib/utils';

interface DailyReflectionProps {
  locale: string;
  nextPrayer: string;
  className?: string;
}

export function DailyReflection({
  locale,
  nextPrayer,
  className,
}: DailyReflectionProps) {
  const { t } = useTranslations(locale);
  const [reflection, setReflection] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReflection = useCallback(async (force = false) => {
    // Check cache first (unless forced)
    if (!force) {
      const cached = getStoredReflection(locale);
      if (cached) {
        setReflection(cached.content);
        return;
      }
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: `Please provide a brief spiritual reflection for today as Muslims prepare for ${nextPrayer} prayer. The reflection should be inspiring and practical.`,
            },
          ],
          mode: 'reflection',
          locale,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch reflection');
      }

      const data = await response.json();
      const content = data.content;

      setReflection(content);
      setStoredReflection(locale, content);
    } catch (err) {
      console.error('Reflection error:', err);
      setError(t('errors.reflectionFailed'));
    } finally {
      setIsLoading(false);
    }
  }, [locale, nextPrayer, t]);

  useEffect(() => {
    fetchReflection();
  }, [fetchReflection]);

  return (
    <div
      className={cn(
        'card bg-gradient-to-br from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20',
        className
      )}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent-500" />
          <h3 className="font-semibold text-surface-900 dark:text-white">
            {t('ai.todayReflection')}
          </h3>
        </div>
        <button
          onClick={() => fetchReflection(true)}
          disabled={isLoading}
          className="btn-ghost btn-icon h-8 w-8"
          title={t('ai.refresh')}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
        </button>
      </div>

      {isLoading && !reflection ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
        </div>
      ) : error ? (
        <p className="text-sm text-surface-500 dark:text-surface-400">{error}</p>
      ) : reflection ? (
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-surface-700 dark:text-surface-300">
          {reflection}
        </p>
      ) : null}
    </div>
  );
}
