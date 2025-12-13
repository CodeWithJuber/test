'use client';

import { cn } from '@/lib/utils';

export function HeroSkeleton() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-5 text-white shadow-lg">
      <div className="animate-pulse space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/30" />
          <div className="h-4 w-40 rounded-full bg-white/40" />
          <div className="h-4 w-24 rounded-full bg-white/30" />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {[...Array(3)].map((_, idx) => (
            <div key={idx} className="h-16 rounded-2xl bg-white/15" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function PrayerCardSkeleton() {
  return (
    <div className="card animate-pulse space-y-6">
      <div className="space-y-2 text-center">
        <div className="mx-auto h-4 w-48 rounded-full bg-surface-200 dark:bg-surface-700" />
        <div className="mx-auto h-3 w-36 rounded-full bg-surface-100 dark:bg-surface-800" />
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-3 w-20 rounded-full bg-white/40" />
            <div className="h-5 w-32 rounded-full bg-white/60" />
            <div className="h-4 w-16 rounded-full bg-white/50" />
          </div>
          <div className="space-y-2 text-right">
            <div className="h-3 w-24 rounded-full bg-white/40" />
            <div className="h-6 w-20 rounded-full bg-white/70" />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="h-3 w-28 rounded-full bg-surface-200 dark:bg-surface-700" />
        {[...Array(6)].map((_, idx) => (
          <div
            key={idx}
            className={cn(
              'flex items-center justify-between rounded-xl px-4 py-3',
              idx === 0 ? 'bg-primary-50 dark:bg-primary-900/30' : 'bg-surface-50 dark:bg-surface-800/50'
            )}
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-surface-200 dark:bg-surface-700" />
              <div className="h-4 w-20 rounded-full bg-surface-200 dark:bg-surface-700" />
            </div>
            <div className="h-4 w-12 rounded-full bg-surface-200 dark:bg-surface-700" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CalendarSkeleton() {
  return (
    <div className="card animate-pulse space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-5 w-32 rounded-full bg-surface-200 dark:bg-surface-700" />
        <div className="h-9 w-32 rounded-lg bg-surface-100 dark:bg-surface-800" />
      </div>
      <div className="h-14 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20" />
      <div className="grid grid-cols-3 gap-2">
        {[...Array(6)].map((_, idx) => (
          <div key={idx} className="h-12 rounded-lg bg-surface-100 dark:bg-surface-800" />
        ))}
      </div>
      <div className="space-y-2">
        {[...Array(4)].map((_, idx) => (
          <div key={idx} className="h-3 w-full rounded-full bg-surface-100 dark:bg-surface-800" />
        ))}
      </div>
    </div>
  );
}

export function ChatSkeleton() {
  return (
    <div className="card animate-pulse space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40" />
        <div className="space-y-2">
          <div className="h-4 w-32 rounded-full bg-surface-200 dark:bg-surface-700" />
          <div className="h-3 w-48 rounded-full bg-surface-100 dark:bg-surface-800" />
        </div>
      </div>
      <div className="space-y-3">
        <div className="h-3 w-40 rounded-full bg-surface-100 dark:bg-surface-800" />
        <div className="h-3 w-56 rounded-full bg-surface-100 dark:bg-surface-800" />
        <div className="h-24 rounded-2xl bg-surface-100 dark:bg-surface-800" />
      </div>
      <div className="h-11 rounded-xl bg-surface-100 dark:bg-surface-800" />
    </div>
  );
}
