import { NextRequest, NextResponse } from 'next/server';

interface NominatimResult {
  place_id?: number;
  display_name?: string;
  lat: string;
  lon: string;
  name?: string;
  address?: {
    country?: string;
    country_code?: string;
    state?: string;
    region?: string;
    city?: string;
    town?: string;
    village?: string;
    hamlet?: string;
    municipality?: string;
    suburb?: string;
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get('q');

  if (!query || query.trim().length < 2) {
    return NextResponse.json({ results: [] });
  }

  const locale = request.headers.get('accept-language')?.split(',')[0] || 'en';

  const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=8&q=${encodeURIComponent(
    query
  )}`;

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'DeenSphere/1.0 (contact: your@email.com)',
        'Accept-Language': locale,
      },
      next: { revalidate: 0 },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to search locations' },
        { status: response.status }
      );
    }

    const results: NominatimResult[] = await response.json();
    const normalized = results.map((result) => {
      const address = result.address || {};
      const city =
        address.city ||
        address.town ||
        address.village ||
        address.hamlet ||
        address.municipality ||
        address.suburb;

      return {
        placeId: result.place_id?.toString() || `${result.lat},${result.lon}`,
        name: result.name || city || address.state || address.country || result.display_name || query,
        displayName: result.display_name || result.name || city || query,
        lat: parseFloat(result.lat),
        lon: parseFloat(result.lon),
        country: address.country,
        countryCode: address.country_code?.toUpperCase(),
        state: address.state || address.region,
        city,
      };
    });

    return NextResponse.json({ results: normalized });
  } catch (error) {
    console.error('Geo search error:', error);
    return NextResponse.json(
      { error: 'Failed to search locations' },
      { status: 500 }
    );
  }
}
