'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { useTranslations } from '@/hooks/use-translations';
import { cn } from '@/lib/utils';
import type { StoredLocation } from '@/lib/storage';
import type { PrayerDate } from '@/types/prayer';
import { Skeleton } from '../ui/Skeleton';

interface HijriCalendarProps {
  locale: string;
  currentDate: PrayerDate;
  location: StoredLocation | null;
}

interface MonthlyPrayerTime {
  date: string;
  hijriDay: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

const HIJRI_MONTHS = [
  { en: 'Muharram', ar: 'محرم' },
  { en: 'Safar', ar: 'صفر' },
  { en: "Rabi' al-Awwal", ar: 'ربيع الأول' },
  { en: "Rabi' al-Thani", ar: 'ربيع الثاني' },
  { en: 'Jumada al-Awwal', ar: 'جمادى الأولى' },
  { en: 'Jumada al-Thani', ar: 'جمادى الثانية' },
  { en: 'Rajab', ar: 'رجب' },
  { en: "Sha'ban", ar: 'شعبان' },
  { en: 'Ramadan', ar: 'رمضان' },
  { en: 'Shawwal', ar: 'شوال' },
  { en: "Dhul Qi'dah", ar: 'ذو القعدة' },
  { en: 'Dhul Hijjah', ar: 'ذو الحجة' },
];

export function HijriCalendar({ locale, currentDate, location }: HijriCalendarProps) {
  const { t } = useTranslations(locale);
  const [viewMode, setViewMode] = useState<'calendar' | 'monthly'>('calendar');
  const [selectedMonth, setSelectedMonth] = useState(currentDate.gregorian.month.number - 1);
  const [selectedYear, setSelectedYear] = useState(parseInt(currentDate.gregorian.year));
  const [monthlyTimes, setMonthlyTimes] = useState<MonthlyPrayerTime[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const currentHijriDay = parseInt(currentDate.hijri.day);
  const currentHijriMonth = currentDate.hijri.month.number;

  // Fetch monthly prayer times
  useEffect(() => {
    const fetchMonthlyTimes = async () => {
      if (!location || viewMode !== 'monthly') return;

      setIsLoading(true);
      try {
        const response = await fetch(
          `https://api.aladhan.com/v1/calendar/${selectedYear}/${selectedMonth + 1}?latitude=${location.latitude}&longitude=${location.longitude}&method=2`
        );
        const data = await response.json();

        if (data.code === 200 && data.data) {
          const times: MonthlyPrayerTime[] = data.data.map((day: { date: { gregorian: { date: string }; hijri: { day: string } }; timings: { Fajr: string; Sunrise: string; Dhuhr: string; Asr: string; Maghrib: string; Isha: string } }) => ({
            date: day.date.gregorian.date,
            hijriDay: day.date.hijri.day,
            fajr: day.timings.Fajr.split(' ')[0],
            sunrise: day.timings.Sunrise.split(' ')[0],
            dhuhr: day.timings.Dhuhr.split(' ')[0],
            asr: day.timings.Asr.split(' ')[0],
            maghrib: day.timings.Maghrib.split(' ')[0],
            isha: day.timings.Isha.split(' ')[0],
          }));
          setMonthlyTimes(times);
        }
      } catch (error) {
        console.error('Failed to fetch monthly times:', error);
      }
      setIsLoading(false);
    };

    fetchMonthlyTimes();
  }, [location, selectedMonth, selectedYear, viewMode]);

  const goToPrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  const GREGORIAN_MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-surface-900 dark:text-white flex items-center gap-2">
          <Calendar className="h-5 w-5 text-emerald-500" />
          {t('calendar.title')}
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('calendar')}
            className={cn(
              'px-4 py-2 text-xs rounded-lg transition-colors min-h-[44px]',
              viewMode === 'calendar'
                ? 'bg-emerald-500 text-white'
                : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400'
            )}
          >
            {t('calendar.hijri')}
          </button>
          <button
            onClick={() => setViewMode('monthly')}
            className={cn(
              'px-4 py-2 text-xs rounded-lg transition-colors min-h-[44px]',
              viewMode === 'monthly'
                ? 'bg-emerald-500 text-white'
                : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400'
            )}
          >
            {t('calendar.monthly')}
          </button>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        // Hijri Calendar View
        <div>
          {/* Current Hijri Month */}
          <div className="text-center mb-4 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl">
            <p className="font-arabic text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {currentDate.hijri.month.ar || HIJRI_MONTHS[currentDate.hijri.month.number - 1]?.ar}
            </p>
            <p className="text-surface-600 dark:text-surface-400">
              {currentDate.hijri.month.en} {currentDate.hijri.year} AH
            </p>
          </div>

          {/* Hijri Months Grid */}
          <div className="grid grid-cols-3 gap-2">
            {HIJRI_MONTHS.map((month, index) => (
              <div
                key={month.en}
                className={cn(
                  'p-2 rounded-lg text-center transition-colors',
                  index + 1 === currentHijriMonth
                    ? 'bg-emerald-500 text-white'
                    : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400'
                )}
              >
                <p className="font-arabic text-sm font-medium">{month.ar}</p>
                <p className="text-[10px] mt-0.5">{month.en}</p>
              </div>
            ))}
          </div>

          {/* Today's Hijri Date */}
          <div className="mt-4 text-center p-3 bg-surface-100 dark:bg-surface-800 rounded-xl">
            <p className="text-xs text-surface-500 mb-1">{t('calendar.today')}</p>
            <p className="font-arabic text-lg font-bold text-surface-900 dark:text-white">
              {currentDate.hijri.day} {currentDate.hijri.month.ar || HIJRI_MONTHS[currentDate.hijri.month.number - 1]?.ar} {currentDate.hijri.year} هـ
            </p>
          </div>
        </div>
      ) : (
        // Monthly Prayer Times View
        <div>
          {/* Month Navigation */}
          <div className="mb-4 flex items-center justify-between">
            <button
              onClick={goToPrevMonth}
              className="flex h-11 w-11 items-center justify-center rounded-lg transition-colors hover:bg-surface-100 dark:hover:bg-surface-800"
              aria-label={t('calendar.previousMonth')}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="text-center">
              <p className="font-semibold text-surface-900 dark:text-white">
                {GREGORIAN_MONTHS[selectedMonth]} {selectedYear}
              </p>
            </div>
            <button
              onClick={goToNextMonth}
              className="flex h-11 w-11 items-center justify-center rounded-lg transition-colors hover:bg-surface-100 dark:hover:bg-surface-800"
              aria-label={t('calendar.nextMonth')}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <div className="space-y-2 rounded-xl border border-surface-100 p-3 dark:border-surface-800">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-3 flex-1" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 px-4">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-surface-200 dark:border-surface-700">
                    <th className="py-2 px-1 text-left font-medium text-surface-500">{t('calendar.date')}</th>
                    <th className="py-2 px-1 text-center font-medium text-surface-500">{t('prayers.fajr')}</th>
                    <th className="py-2 px-1 text-center font-medium text-surface-500">{t('prayers.dhuhr')}</th>
                    <th className="py-2 px-1 text-center font-medium text-surface-500">{t('prayers.asr')}</th>
                    <th className="py-2 px-1 text-center font-medium text-surface-500">{t('prayers.maghrib')}</th>
                    <th className="py-2 px-1 text-center font-medium text-surface-500">{t('prayers.isha')}</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyTimes.slice(0, 10).map((day, index) => (
                    <tr
                      key={index}
                      className={cn(
                        'border-b border-surface-100 dark:border-surface-800',
                        day.date === `${currentDate.gregorian.day}-${String(currentDate.gregorian.month.number).padStart(2, '0')}-${currentDate.gregorian.year}`
                          ? 'bg-emerald-50 dark:bg-emerald-900/20'
                          : ''
                      )}
                    >
                      <td className="py-2 px-1">
                        <span className="font-medium">{day.date.split('-')[0]}</span>
                        <span className="text-surface-400 mx-1">/</span>
                        <span className="text-surface-500">{day.hijriDay}</span>
                      </td>
                      <td className="py-2 px-1 text-center">{day.fajr}</td>
                      <td className="py-2 px-1 text-center">{day.dhuhr}</td>
                      <td className="py-2 px-1 text-center">{day.asr}</td>
                      <td className="py-2 px-1 text-center">{day.maghrib}</td>
                      <td className="py-2 px-1 text-center">{day.isha}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {monthlyTimes.length > 10 && (
                <p className="text-center text-xs text-surface-500 mt-2">
                  {t('calendar.showingFirst')} 10 {t('calendar.days')}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
