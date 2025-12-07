export interface PrayerTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Sunset?: string;
  Maghrib: string;
  Isha: string;
  Imsak?: string;
  Midnight?: string;
  Firstthird?: string;
  Lastthird?: string;
  [key: string]: string | undefined;
  /** Optional timezone injected from meta to simplify calculations */
  timezone?: string;
}

export interface PrayerMethodParams {
  Fajr?: number;
  Isha?: number;
  Maghrib?: number;
  Midnight?: string;
}

export interface PrayerMethodLocation {
  latitude?: number;
  longitude?: number;
}

export interface PrayerMethod {
  id: number;
  name: string;
  params: PrayerMethodParams;
  location?: PrayerMethodLocation;
}

export interface PrayerMeta {
  latitude: number;
  longitude: number;
  timezone: string;
  method: PrayerMethod;
  latitudeAdjustmentMethod: string | number;
  midnightMode?: string | number;
  school?: string | number;
  offset: Record<string, number>;
}

export interface CalendarDateDesignation {
  abbreviated: string;
  expanded: string;
}

export interface CalendarWeekday {
  en: string;
  ar?: string;
}

export interface CalendarMonth {
  number: number;
  en: string;
  ar?: string;
}

export interface CalendarDate {
  date: string;
  format: string;
  day: string;
  weekday: CalendarWeekday;
  month: CalendarMonth;
  year: string;
  designation: CalendarDateDesignation;
}

export interface HijriDate extends CalendarDate {
  holidays: string[];
}

export interface PrayerDate {
  readable: string;
  timestamp: string;
  gregorian: CalendarDate;
  hijri: HijriDate;
}

export interface AladhanTimingsData {
  timings: PrayerTimings;
  date: PrayerDate;
  meta: PrayerMeta;
}

export interface AladhanTimingsResponse {
  code: number;
  status: string;
  data: AladhanTimingsData;
}
