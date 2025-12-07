import { addDays, differenceInMilliseconds, isValid, parse } from 'date-fns';
import { getDailyTimingsByCoords } from './api/aladhan';
import {
  AladhanTimingsResponse,
  PrayerDate,
  PrayerMeta,
  PrayerTimings,
} from '../types/prayer';
import {
  AsrSchool,
  CalculationMethod,
  HighLatitudeMethod,
  DEFAULT_ASR_SCHOOL,
  DEFAULT_CALCULATION_METHOD,
  DEFAULT_HIGH_LATITUDE_METHOD,
} from './prayer-settings';

const PRAYER_SEQUENCE = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

function getTimezoneFromTimings(timings: PrayerTimings): string {
  return timings.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function getDatePartsForTimeZone(reference: Date, timeZone: string): {
  year: string;
  month: string;
  day: string;
} {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = formatter.formatToParts(reference);

  const lookup = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

  return {
    year: lookup.year,
    month: lookup.month,
    day: lookup.day,
  };
}

function getOffsetString(reference: Date, timeZone: string): string {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    timeZoneName: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const parts = formatter.formatToParts(reference);
  const zoneName = parts.find((part) => part.type === 'timeZoneName')?.value ?? 'UTC';
  const match = zoneName.match(/GMT([+-]\d{1,2})(?::?(\d{2}))?/i);

  if (!match) {
    return '+00:00';
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  const sign = hours >= 0 ? '+' : '-';
  const normalizedHours = Math.abs(hours).toString().padStart(2, '0');
  const normalizedMinutes = Math.abs(minutes).toString().padStart(2, '0');

  return `${sign}${normalizedHours}:${normalizedMinutes}`;
}

function parsePrayerTime(
  time: string,
  timeZone: string,
  referenceDate: Date,
): Date | null {
  const cleanedTime = time.split(' ')[0];
  const { year, month, day } = getDatePartsForTimeZone(referenceDate, timeZone);
  const offset = getOffsetString(referenceDate, timeZone);
  const dateTimeString = `${year}-${month}-${day}T${cleanedTime}${offset}`;
  const parsed = parse(dateTimeString, "yyyy-MM-dd'T'HH:mmxxx", referenceDate);

  return isValid(parsed) ? parsed : null;
}

export function getSortedPrayerTimes(timings: PrayerTimings): Array<{ key: string; time: Date }> {
  const timeZone = getTimezoneFromTimings(timings);
  const referenceDate = new Date();

  const parsedTimes = PRAYER_SEQUENCE.map((key) => {
    const value = timings[key];
    if (!value) {
      return null;
    }

    const parsed = parsePrayerTime(value, timeZone, referenceDate);
    if (!parsed) {
      return null;
    }

    return { key, time: parsed };
  }).filter(Boolean) as Array<{ key: string; time: Date }>;

  return parsedTimes.sort((a, b) => a.time.getTime() - b.time.getTime());
}

export function getCurrentAndNextPrayer(
  now: Date,
  timings: PrayerTimings,
): { current?: string; next: string; remainingMs: number } {
  const sorted = getSortedPrayerTimes(timings);

  if (!sorted.length) {
    return { next: '', remainingMs: 0 };
  }

  for (let i = 0; i < sorted.length; i += 1) {
    const currentPrayer = sorted[i];
    const nextPrayer = sorted[(i + 1) % sorted.length];
    const nextPrayerTime = i + 1 < sorted.length ? nextPrayer.time : addDays(nextPrayer.time, 1);

    if (now >= currentPrayer.time && now < nextPrayerTime) {
      return {
        current: currentPrayer.key,
        next: nextPrayer.key,
        remainingMs: differenceInMilliseconds(nextPrayerTime, now),
      };
    }
  }

  const firstPrayer = sorted[0];
  if (now < firstPrayer.time) {
    return {
      next: firstPrayer.key,
      remainingMs: differenceInMilliseconds(firstPrayer.time, now),
    };
  }

  const lastPrayer = sorted[sorted.length - 1];
  const nextDayFajr = addDays(firstPrayer.time, 1);

  return {
    current: lastPrayer.key,
    next: firstPrayer.key,
    remainingMs: differenceInMilliseconds(nextDayFajr, now),
  };
}

export interface PrayerContextOptions {
  method?: CalculationMethod;
  school?: AsrSchool;
  highLatitudeMethod?: HighLatitudeMethod;
  date?: number;
  now?: Date;
}

export interface PrayerContextResult {
  timings: PrayerTimings;
  meta: PrayerMeta;
  date: PrayerDate;
  currentPrayer?: string;
  nextPrayer: string;
  remainingMs: number;
  response?: AladhanTimingsResponse;
}

export async function getPrayerContextForCoordinates(
  latitude: number,
  longitude: number,
  options: PrayerContextOptions = {},
): Promise<PrayerContextResult | null> {
  const response = await getDailyTimingsByCoords(
    latitude,
    longitude,
    options.method ?? DEFAULT_CALCULATION_METHOD,
    options.school ?? DEFAULT_ASR_SCHOOL,
    options.highLatitudeMethod ?? DEFAULT_HIGH_LATITUDE_METHOD,
    options.date ?? Math.floor(Date.now() / 1000),
  );

  if (!response) {
    return null;
  }

  const { timings, meta, date } = response.data;
  const now = options.now ?? new Date();
  const timingsWithZone: PrayerTimings = { ...timings, timezone: meta.timezone };
  const { current, next, remainingMs } = getCurrentAndNextPrayer(now, timingsWithZone);

  return {
    timings: timingsWithZone,
    meta,
    date,
    currentPrayer: current,
    nextPrayer: next,
    remainingMs,
    response,
  };
}
