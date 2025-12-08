/**
 * Qibla direction calculation utilities
 *
 * The Qibla is the direction of the Kaaba in Makkah that Muslims face during prayer.
 */

// Kaaba coordinates in Makkah
const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

/**
 * Convert degrees to radians
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Convert radians to degrees
 */
function toDegrees(radians: number): number {
  return radians * (180 / Math.PI);
}

/**
 * Calculate Qibla direction from given coordinates
 * Uses the great circle bearing formula (spherical trigonometry)
 *
 * @param latitude - User's latitude in degrees
 * @param longitude - User's longitude in degrees
 * @returns Qibla direction in degrees from true north (0-360)
 */
export function calculateQiblaDirection(
  latitude: number,
  longitude: number
): number {
  const lat1 = toRadians(latitude);
  const lat2 = toRadians(KAABA_LAT);
  const deltaLng = toRadians(KAABA_LNG - longitude);

  // Calculate bearing using the forward azimuth formula
  const x = Math.sin(deltaLng);
  const y =
    Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(deltaLng);

  let bearing = toDegrees(Math.atan2(x, y));

  // Normalize to 0-360 range
  bearing = (bearing + 360) % 360;

  return Math.round(bearing * 100) / 100; // Round to 2 decimal places
}

/**
 * Calculate distance to Kaaba in kilometers
 * Uses the Haversine formula
 */
export function calculateDistanceToKaaba(
  latitude: number,
  longitude: number
): number {
  const R = 6371; // Earth's radius in kilometers

  const lat1 = toRadians(latitude);
  const lat2 = toRadians(KAABA_LAT);
  const deltaLat = toRadians(KAABA_LAT - latitude);
  const deltaLng = toRadians(KAABA_LNG - longitude);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/**
 * Fetch Qibla direction from Aladhan API
 * Falls back to local calculation if API fails
 */
export async function getQiblaDirection(
  latitude: number,
  longitude: number
): Promise<number> {
  try {
    const url = `https://api.aladhan.com/v1/qibla/${latitude}/${longitude}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('API request failed');
    }

    const data = await response.json();

    if (data.code === 200 && data.data?.direction) {
      return Math.round(data.data.direction * 100) / 100;
    }

    throw new Error('Invalid API response');
  } catch (error) {
    // Fall back to local calculation
    console.log('Falling back to local Qibla calculation');
    return calculateQiblaDirection(latitude, longitude);
  }
}

/**
 * Get cardinal direction label for the Qibla bearing
 */
export function getCardinalDirection(degrees: number): string {
  const directions = [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW',
  ];

  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
}
