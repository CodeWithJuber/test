import { getApproxLocationFromIP } from './api/geolocation';

export interface LocationResult {
  city: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  label?: string;
}

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';

function buildUserAgent() {
  return typeof window !== 'undefined'
    ? `${window.location.hostname} - deenSphere`
    : 'deensphere-local-bot';
}

export async function searchCities(
  query: string,
  signal?: AbortSignal
): Promise<LocationResult[]> {
  if (!query || query.trim().length < 2) return [];

  const params = new URLSearchParams({
    q: query,
    format: 'json',
    addressdetails: '1',
    limit: '8',
  });

  const response = await fetch(`${NOMINATIM_BASE}/search?${params.toString()}`, {
    headers: {
      'Accept-Language': 'en',
      'User-Agent': buildUserAgent(),
    },
    signal,
  });

  if (!response.ok) {
    throw new Error('Search failed');
  }

  const data: Array<{
    display_name: string;
    lat: string;
    lon: string;
    address?: {
      city?: string;
      town?: string;
      village?: string;
      state?: string;
      country?: string;
      country_code?: string;
    };
  }> = await response.json();

  return data.map((item) => {
    const city =
      item.address?.city ||
      item.address?.town ||
      item.address?.village ||
      item.address?.state ||
      item.display_name.split(',')[0];

    return {
      city,
      country: item.address?.country ?? 'Unknown',
      countryCode: (item.address?.country_code ?? '').toUpperCase(),
      latitude: Number(item.lat),
      longitude: Number(item.lon),
      label: item.display_name,
    } satisfies LocationResult;
  });
}

export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<LocationResult | null> {
  const params = new URLSearchParams({
    lat: latitude.toString(),
    lon: longitude.toString(),
    format: 'json',
    addressdetails: '1',
  });

  try {
    const response = await fetch(`${NOMINATIM_BASE}/reverse?${params.toString()}`, {
      headers: {
        'Accept-Language': 'en',
        'User-Agent': buildUserAgent(),
      },
    });

    if (!response.ok) return null;

    const data: {
      display_name?: string;
      address?: {
        city?: string;
        town?: string;
        village?: string;
        county?: string;
        state?: string;
        country?: string;
        country_code?: string;
      };
    } = await response.json();

    const city =
      data.address?.city ||
      data.address?.town ||
      data.address?.village ||
      data.address?.county ||
      data.address?.state ||
      'Unknown';

    return {
      city,
      country: data.address?.country ?? 'Unknown',
      countryCode: (data.address?.country_code ?? '').toUpperCase(),
      latitude,
      longitude,
      label: data.display_name,
    } satisfies LocationResult;
  } catch (error) {
    console.error('Reverse geocode failed', error);
    return null;
  }
}

export async function getCurrentLocation(): Promise<LocationResult> {
  const position = await new Promise<GeolocationPosition>((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    const controller = new AbortController();

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        controller.abort();
        resolve(pos);
      },
      reject,
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  });

  const { latitude, longitude } = position.coords;
  const geocoded = await reverseGeocode(latitude, longitude);
  if (!geocoded) {
    throw new Error('Unable to determine location from coordinates');
  }
  return geocoded;
}

export async function getFallbackLocation(): Promise<LocationResult | null> {
  try {
    const ipLocation = await getApproxLocationFromIP();
    if (!ipLocation) return null;

    return {
      city: ipLocation.city,
      country: ipLocation.country,
      countryCode: ipLocation.countryCode,
      latitude: ipLocation.latitude,
      longitude: ipLocation.longitude,
    };
  } catch (error) {
    console.error('IP fallback failed', error);
    return null;
  }
}
