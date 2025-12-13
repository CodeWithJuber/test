export interface GeoSearchResult {
  placeId: string;
  name: string;
  displayName: string;
  lat: number;
  lon: number;
  country?: string;
  state?: string;
  city?: string;
  countryCode?: string;
}

export async function searchCities(
  query: string,
  locale: string
): Promise<GeoSearchResult[]> {
  const trimmedQuery = query.trim();

  if (trimmedQuery.length < 2) {
    return [];
  }

  const params = new URLSearchParams({ q: trimmedQuery });

  const response = await fetch(`/api/geo/search?${params.toString()}`, {
    headers: {
      'Accept-Language': locale,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to search locations');
  }

  const data = await response.json();
  return (data.results ?? []) as GeoSearchResult[];
}
