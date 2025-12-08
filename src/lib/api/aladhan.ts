import { AladhanTimingsResponse } from '../../types/prayer';
import {
  AsrSchool,
  CalculationMethod,
  HighLatitudeMethod,
  DEFAULT_ASR_SCHOOL,
  DEFAULT_CALCULATION_METHOD,
  DEFAULT_HIGH_LATITUDE_METHOD,
  resolveCalculationMethodId,
} from '../prayer-settings';

const ALADHAN_TIMINGS_URL = 'https://api.aladhan.com/v1/timings';

type NullableTimingsResponse = AladhanTimingsResponse | null;

function buildTimingsUrl(
  latitude: number,
  longitude: number,
  method: CalculationMethod,
  school: AsrSchool,
  highLatitudeMethod: HighLatitudeMethod,
  date: number,
): string {
  const url = new URL(ALADHAN_TIMINGS_URL);
  url.search = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    method: resolveCalculationMethodId(method).toString(),
    school: school.toString(),
    latitudeAdjustmentMethod: highLatitudeMethod.toString(),
    date: date.toString(),
  }).toString();

  return url.toString();
}

export async function getDailyTimingsByCoords(
  latitude: number,
  longitude: number,
  method: CalculationMethod = DEFAULT_CALCULATION_METHOD,
  school: AsrSchool = DEFAULT_ASR_SCHOOL,
  highLatitudeMethod: HighLatitudeMethod = DEFAULT_HIGH_LATITUDE_METHOD,
  date: number = Math.floor(Date.now() / 1000),
): Promise<NullableTimingsResponse> {
  try {
    const url = buildTimingsUrl(latitude, longitude, method, school, highLatitudeMethod, date);
    const response = await fetch(url);

    if (!response.ok) {
      return null;
    }

    const payload: AladhanTimingsResponse = await response.json();

    if (!payload?.data || payload.code !== 200) {
      return null;
    }

    return payload;
  } catch (error) {
    return null;
  }
}
