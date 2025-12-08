/**
 * Geolocation utilities for reverse geocoding and IP-based location
 */

export interface GeocodedLocation {
  city: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
}

/**
 * Reverse geocode coordinates to get city/country information
 * Uses BigDataCloud's free reverse geocoding API
 */
export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<GeocodedLocation | null> {
  try {
    const url = new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
    url.searchParams.set('latitude', lat.toString());
    url.searchParams.set('longitude', lng.toString());
    url.searchParams.set('localityLanguage', 'en');

    const response = await fetch(url.toString(), {
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    return {
      city: data.city || data.locality || data.principalSubdivision || 'Unknown',
      country: data.countryName || 'Unknown',
      countryCode: data.countryCode || '',
      latitude: lat,
      longitude: lng,
    };
  } catch (error) {
    console.error('Reverse geocoding failed:', error);
    return null;
  }
}

/**
 * Get approximate location from IP address
 * Uses ip-api.com's free endpoint (non-commercial use)
 */
export async function getApproxLocationFromIP(): Promise<GeocodedLocation | null> {
  try {
    // Using ip-api.com's free endpoint
    const response = await fetch('http://ip-api.com/json/?fields=status,city,country,countryCode,lat,lon', {
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    if (data.status !== 'success') {
      return null;
    }

    return {
      city: data.city || 'Unknown',
      country: data.country || 'Unknown',
      countryCode: data.countryCode || '',
      latitude: data.lat,
      longitude: data.lon,
    };
  } catch (error) {
    console.error('IP geolocation failed:', error);
    return null;
  }
}

/**
 * Get location using browser's Geolocation API
 * Returns a Promise that resolves with coordinates or rejects with an error
 */
export function getBrowserLocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000, // 5 minutes cache
    });
  });
}

/**
 * Combined location fetcher that tries multiple methods
 * Priority: Browser geolocation -> IP-based -> null
 */
export async function getLocation(): Promise<GeocodedLocation | null> {
  // Try browser geolocation first
  try {
    const position = await getBrowserLocation();
    const { latitude, longitude } = position.coords;
    const geocoded = await reverseGeocode(latitude, longitude);

    if (geocoded) {
      return geocoded;
    }
  } catch (error) {
    console.log('Browser geolocation unavailable, falling back to IP');
  }

  // Fall back to IP-based location
  try {
    const ipLocation = await getApproxLocationFromIP();
    if (ipLocation) {
      return ipLocation;
    }
  } catch (error) {
    console.error('IP-based location failed:', error);
  }

  return null;
}
