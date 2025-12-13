import { Skeleton } from '../ui/Skeleton';

export function PrayerCardSkeleton() {
  return (
    <div className="card space-y-4" aria-hidden="true">
      <div className="space-y-2 text-center">
        <Skeleton className="mx-auto h-4 w-40" />
        <Skeleton className="mx-auto h-3 w-32" />
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 p-5 text-white shadow-lg shadow-primary-500/25">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-3 w-24 bg-white/40" />
            <Skeleton className="h-5 w-28 bg-white/60" />
            <Skeleton className="h-4 w-16 bg-white/50" />
          </div>
          <div className="space-y-2 text-end">
            <Skeleton className="ms-auto h-3 w-24 bg-white/40" />
            <Skeleton className="ms-auto h-5 w-20 bg-white/70" />
            <Skeleton className="ms-auto h-8 w-28 bg-white/70" />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Skeleton className="h-9 w-28 bg-white/40" />
          <Skeleton className="h-9 w-24 bg-white/30" />
        </div>
      </div>

      <div className="space-y-2">
        {[...Array(6)].map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between rounded-xl border border-transparent bg-surface-50 px-4 py-3 dark:bg-surface-800/50"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="h-4 w-12" />
          </div>
        ))}
      </div>
    </div>
  );
}
