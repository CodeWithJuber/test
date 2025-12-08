export interface City {
  id: string;
  n: string; // name
  c: string; // country
  lat: number;
  lng: number;
  countryCode: string;
}

// Top 100 major cities worldwide, especially Muslim-majority and diaspora hubs
export const TOP_CITIES: City[] = [
  // Middle East
  { id: 'makkah', n: 'Makkah', c: 'Saudi Arabia', lat: 21.4225, lng: 39.8262, countryCode: 'SA' },
  { id: 'madinah', n: 'Madinah', c: 'Saudi Arabia', lat: 24.5247, lng: 39.5692, countryCode: 'SA' },
  { id: 'riyadh', n: 'Riyadh', c: 'Saudi Arabia', lat: 24.7136, lng: 46.6753, countryCode: 'SA' },
  { id: 'jeddah', n: 'Jeddah', c: 'Saudi Arabia', lat: 21.5433, lng: 39.1728, countryCode: 'SA' },
  { id: 'dubai', n: 'Dubai', c: 'UAE', lat: 25.2048, lng: 55.2708, countryCode: 'AE' },
  { id: 'abu-dhabi', n: 'Abu Dhabi', c: 'UAE', lat: 24.4539, lng: 54.3773, countryCode: 'AE' },
  { id: 'doha', n: 'Doha', c: 'Qatar', lat: 25.2854, lng: 51.531, countryCode: 'QA' },
  { id: 'kuwait', n: 'Kuwait City', c: 'Kuwait', lat: 29.3759, lng: 47.9774, countryCode: 'KW' },
  { id: 'manama', n: 'Manama', c: 'Bahrain', lat: 26.2285, lng: 50.5860, countryCode: 'BH' },
  { id: 'muscat', n: 'Muscat', c: 'Oman', lat: 23.5880, lng: 58.3829, countryCode: 'OM' },
  { id: 'amman', n: 'Amman', c: 'Jordan', lat: 31.9454, lng: 35.9284, countryCode: 'JO' },
  { id: 'beirut', n: 'Beirut', c: 'Lebanon', lat: 33.8938, lng: 35.5018, countryCode: 'LB' },
  { id: 'jerusalem', n: 'Jerusalem', c: 'Palestine', lat: 31.7683, lng: 35.2137, countryCode: 'PS' },
  { id: 'gaza', n: 'Gaza', c: 'Palestine', lat: 31.5, lng: 34.47, countryCode: 'PS' },
  { id: 'damascus', n: 'Damascus', c: 'Syria', lat: 33.5138, lng: 36.2765, countryCode: 'SY' },
  { id: 'baghdad', n: 'Baghdad', c: 'Iraq', lat: 33.3152, lng: 44.3661, countryCode: 'IQ' },
  { id: 'sanaa', n: "Sana'a", c: 'Yemen', lat: 15.3694, lng: 44.191, countryCode: 'YE' },

  // South Asia
  { id: 'karachi', n: 'Karachi', c: 'Pakistan', lat: 24.8607, lng: 67.0011, countryCode: 'PK' },
  { id: 'lahore', n: 'Lahore', c: 'Pakistan', lat: 31.5497, lng: 74.3436, countryCode: 'PK' },
  { id: 'islamabad', n: 'Islamabad', c: 'Pakistan', lat: 33.6844, lng: 73.0479, countryCode: 'PK' },
  { id: 'peshawar', n: 'Peshawar', c: 'Pakistan', lat: 34.0151, lng: 71.5249, countryCode: 'PK' },
  { id: 'faisalabad', n: 'Faisalabad', c: 'Pakistan', lat: 31.4504, lng: 73.135, countryCode: 'PK' },
  { id: 'multan', n: 'Multan', c: 'Pakistan', lat: 30.1575, lng: 71.5249, countryCode: 'PK' },
  { id: 'delhi', n: 'Delhi', c: 'India', lat: 28.7041, lng: 77.1025, countryCode: 'IN' },
  { id: 'mumbai', n: 'Mumbai', c: 'India', lat: 19.076, lng: 72.8777, countryCode: 'IN' },
  { id: 'hyderabad-in', n: 'Hyderabad', c: 'India', lat: 17.385, lng: 78.4867, countryCode: 'IN' },
  { id: 'lucknow', n: 'Lucknow', c: 'India', lat: 26.8467, lng: 80.9462, countryCode: 'IN' },
  { id: 'kolkata', n: 'Kolkata', c: 'India', lat: 22.5726, lng: 88.3639, countryCode: 'IN' },
  { id: 'dhaka', n: 'Dhaka', c: 'Bangladesh', lat: 23.8103, lng: 90.4125, countryCode: 'BD' },
  { id: 'chittagong', n: 'Chittagong', c: 'Bangladesh', lat: 22.3569, lng: 91.7832, countryCode: 'BD' },
  { id: 'kabul', n: 'Kabul', c: 'Afghanistan', lat: 34.5553, lng: 69.2075, countryCode: 'AF' },

  // Southeast Asia
  { id: 'jakarta', n: 'Jakarta', c: 'Indonesia', lat: -6.2088, lng: 106.8456, countryCode: 'ID' },
  { id: 'surabaya', n: 'Surabaya', c: 'Indonesia', lat: -7.2575, lng: 112.7521, countryCode: 'ID' },
  { id: 'bandung', n: 'Bandung', c: 'Indonesia', lat: -6.9175, lng: 107.6191, countryCode: 'ID' },
  { id: 'kuala-lumpur', n: 'Kuala Lumpur', c: 'Malaysia', lat: 3.139, lng: 101.6869, countryCode: 'MY' },
  { id: 'singapore', n: 'Singapore', c: 'Singapore', lat: 1.3521, lng: 103.8198, countryCode: 'SG' },
  { id: 'bangkok', n: 'Bangkok', c: 'Thailand', lat: 13.7563, lng: 100.5018, countryCode: 'TH' },
  { id: 'manila', n: 'Manila', c: 'Philippines', lat: 14.5995, lng: 120.9842, countryCode: 'PH' },

  // North Africa
  { id: 'cairo', n: 'Cairo', c: 'Egypt', lat: 30.0444, lng: 31.2357, countryCode: 'EG' },
  { id: 'alexandria', n: 'Alexandria', c: 'Egypt', lat: 31.2001, lng: 29.9187, countryCode: 'EG' },
  { id: 'casablanca', n: 'Casablanca', c: 'Morocco', lat: 33.5731, lng: -7.5898, countryCode: 'MA' },
  { id: 'rabat', n: 'Rabat', c: 'Morocco', lat: 34.0209, lng: -6.8416, countryCode: 'MA' },
  { id: 'marrakech', n: 'Marrakech', c: 'Morocco', lat: 31.6295, lng: -7.9811, countryCode: 'MA' },
  { id: 'algiers', n: 'Algiers', c: 'Algeria', lat: 36.7538, lng: 3.0588, countryCode: 'DZ' },
  { id: 'tunis', n: 'Tunis', c: 'Tunisia', lat: 36.8065, lng: 10.1815, countryCode: 'TN' },
  { id: 'tripoli', n: 'Tripoli', c: 'Libya', lat: 32.8872, lng: 13.1913, countryCode: 'LY' },
  { id: 'khartoum', n: 'Khartoum', c: 'Sudan', lat: 15.5007, lng: 32.5599, countryCode: 'SD' },

  // Sub-Saharan Africa
  { id: 'lagos', n: 'Lagos', c: 'Nigeria', lat: 6.5244, lng: 3.3792, countryCode: 'NG' },
  { id: 'abuja', n: 'Abuja', c: 'Nigeria', lat: 9.0765, lng: 7.3986, countryCode: 'NG' },
  { id: 'kano', n: 'Kano', c: 'Nigeria', lat: 12.0022, lng: 8.592, countryCode: 'NG' },
  { id: 'dakar', n: 'Dakar', c: 'Senegal', lat: 14.7167, lng: -17.4677, countryCode: 'SN' },
  { id: 'addis-ababa', n: 'Addis Ababa', c: 'Ethiopia', lat: 9.145, lng: 40.4897, countryCode: 'ET' },
  { id: 'nairobi', n: 'Nairobi', c: 'Kenya', lat: -1.2921, lng: 36.8219, countryCode: 'KE' },
  { id: 'johannesburg', n: 'Johannesburg', c: 'South Africa', lat: -26.2041, lng: 28.0473, countryCode: 'ZA' },
  { id: 'cape-town', n: 'Cape Town', c: 'South Africa', lat: -33.9249, lng: 18.4241, countryCode: 'ZA' },

  // Turkey & Central Asia
  { id: 'istanbul', n: 'Istanbul', c: 'Turkey', lat: 41.0082, lng: 28.9784, countryCode: 'TR' },
  { id: 'ankara', n: 'Ankara', c: 'Turkey', lat: 39.9334, lng: 32.8597, countryCode: 'TR' },
  { id: 'izmir', n: 'Izmir', c: 'Turkey', lat: 38.4237, lng: 27.1428, countryCode: 'TR' },
  { id: 'tehran', n: 'Tehran', c: 'Iran', lat: 35.6892, lng: 51.389, countryCode: 'IR' },
  { id: 'mashhad', n: 'Mashhad', c: 'Iran', lat: 36.2605, lng: 59.6168, countryCode: 'IR' },
  { id: 'isfahan', n: 'Isfahan', c: 'Iran', lat: 32.6546, lng: 51.668, countryCode: 'IR' },
  { id: 'baku', n: 'Baku', c: 'Azerbaijan', lat: 40.4093, lng: 49.8671, countryCode: 'AZ' },
  { id: 'tashkent', n: 'Tashkent', c: 'Uzbekistan', lat: 41.2995, lng: 69.2401, countryCode: 'UZ' },
  { id: 'almaty', n: 'Almaty', c: 'Kazakhstan', lat: 43.2551, lng: 76.9126, countryCode: 'KZ' },
  { id: 'ashgabat', n: 'Ashgabat', c: 'Turkmenistan', lat: 37.9601, lng: 58.3261, countryCode: 'TM' },
  { id: 'dushanbe', n: 'Dushanbe', c: 'Tajikistan', lat: 38.5598, lng: 68.774, countryCode: 'TJ' },
  { id: 'bishkek', n: 'Bishkek', c: 'Kyrgyzstan', lat: 42.8746, lng: 74.5698, countryCode: 'KG' },

  // Europe
  { id: 'london', n: 'London', c: 'United Kingdom', lat: 51.5074, lng: -0.1278, countryCode: 'GB' },
  { id: 'birmingham', n: 'Birmingham', c: 'United Kingdom', lat: 52.4862, lng: -1.8904, countryCode: 'GB' },
  { id: 'paris', n: 'Paris', c: 'France', lat: 48.8566, lng: 2.3522, countryCode: 'FR' },
  { id: 'berlin', n: 'Berlin', c: 'Germany', lat: 52.52, lng: 13.405, countryCode: 'DE' },
  { id: 'frankfurt', n: 'Frankfurt', c: 'Germany', lat: 50.1109, lng: 8.6821, countryCode: 'DE' },
  { id: 'amsterdam', n: 'Amsterdam', c: 'Netherlands', lat: 52.3676, lng: 4.9041, countryCode: 'NL' },
  { id: 'brussels', n: 'Brussels', c: 'Belgium', lat: 50.8503, lng: 4.3517, countryCode: 'BE' },
  { id: 'vienna', n: 'Vienna', c: 'Austria', lat: 48.2082, lng: 16.3738, countryCode: 'AT' },
  { id: 'moscow', n: 'Moscow', c: 'Russia', lat: 55.7558, lng: 37.6173, countryCode: 'RU' },
  { id: 'rome', n: 'Rome', c: 'Italy', lat: 41.9028, lng: 12.4964, countryCode: 'IT' },
  { id: 'madrid', n: 'Madrid', c: 'Spain', lat: 40.4168, lng: -3.7038, countryCode: 'ES' },
  { id: 'barcelona', n: 'Barcelona', c: 'Spain', lat: 41.3851, lng: 2.1734, countryCode: 'ES' },
  { id: 'athens', n: 'Athens', c: 'Greece', lat: 37.9838, lng: 23.7275, countryCode: 'GR' },
  { id: 'stockholm', n: 'Stockholm', c: 'Sweden', lat: 59.3293, lng: 18.0686, countryCode: 'SE' },
  { id: 'oslo', n: 'Oslo', c: 'Norway', lat: 59.9139, lng: 10.7522, countryCode: 'NO' },
  { id: 'copenhagen', n: 'Copenhagen', c: 'Denmark', lat: 55.6761, lng: 12.5683, countryCode: 'DK' },

  // North America
  { id: 'new-york', n: 'New York', c: 'United States', lat: 40.7128, lng: -74.006, countryCode: 'US' },
  { id: 'los-angeles', n: 'Los Angeles', c: 'United States', lat: 34.0522, lng: -118.2437, countryCode: 'US' },
  { id: 'chicago', n: 'Chicago', c: 'United States', lat: 41.8781, lng: -87.6298, countryCode: 'US' },
  { id: 'houston', n: 'Houston', c: 'United States', lat: 29.7604, lng: -95.3698, countryCode: 'US' },
  { id: 'detroit', n: 'Detroit', c: 'United States', lat: 42.3314, lng: -83.0458, countryCode: 'US' },
  { id: 'toronto', n: 'Toronto', c: 'Canada', lat: 43.6532, lng: -79.3832, countryCode: 'CA' },
  { id: 'vancouver', n: 'Vancouver', c: 'Canada', lat: 49.2827, lng: -123.1207, countryCode: 'CA' },
  { id: 'montreal', n: 'Montreal', c: 'Canada', lat: 45.5017, lng: -73.5673, countryCode: 'CA' },

  // Australia & Oceania
  { id: 'sydney', n: 'Sydney', c: 'Australia', lat: -33.8688, lng: 151.2093, countryCode: 'AU' },
  { id: 'melbourne', n: 'Melbourne', c: 'Australia', lat: -37.8136, lng: 144.9631, countryCode: 'AU' },
  { id: 'auckland', n: 'Auckland', c: 'New Zealand', lat: -36.8485, lng: 174.7633, countryCode: 'NZ' },

  // East Asia
  { id: 'beijing', n: 'Beijing', c: 'China', lat: 39.9042, lng: 116.4074, countryCode: 'CN' },
  { id: 'shanghai', n: 'Shanghai', c: 'China', lat: 31.2304, lng: 121.4737, countryCode: 'CN' },
  { id: 'hong-kong', n: 'Hong Kong', c: 'China', lat: 22.3193, lng: 114.1694, countryCode: 'HK' },
  { id: 'tokyo', n: 'Tokyo', c: 'Japan', lat: 35.6762, lng: 139.6503, countryCode: 'JP' },
  { id: 'seoul', n: 'Seoul', c: 'South Korea', lat: 37.5665, lng: 126.978, countryCode: 'KR' },
];

/**
 * Search cities by name or country
 */
export function searchCities(query: string): City[] {
  if (!query || query.length < 2) {
    return [];
  }

  const normalizedQuery = query.toLowerCase().trim();

  return TOP_CITIES.filter(
    (city) =>
      city.n.toLowerCase().includes(normalizedQuery) ||
      city.c.toLowerCase().includes(normalizedQuery)
  ).slice(0, 10);
}

/**
 * Get city by ID
 */
export function getCityById(id: string): City | undefined {
  return TOP_CITIES.find((city) => city.id === id);
}

/**
 * Get featured cities for footer display
 */
export function getFeaturedCities(): City[] {
  const featuredIds = [
    'makkah',
    'madinah',
    'dubai',
    'istanbul',
    'cairo',
    'karachi',
    'london',
    'new-york',
    'kuala-lumpur',
    'jakarta',
    'toronto',
    'paris',
  ];

  return featuredIds
    .map((id) => getCityById(id))
    .filter((city): city is City => city !== undefined);
}
