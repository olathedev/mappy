import { ENDPOINTS, buildApiUrl } from '../config/apiEndpoints';

/**
 * Regional Structure Item
 */
export interface RegionalStructure {
  name: string;
  type: string;
  isoCode?: string;
}

/**
 * Geocode Result Interface
 * Matches the actual Mapy.cz API response structure
 */
export interface GeocodeResult {
  name: string;
  label: string;
  position: {
    lon: number;
    lat: number;
  };
  bbox?: [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]
  type: string;
  location: string;
  regionalStructure: RegionalStructure[];
  zip?: string;
}

/**
 * Geocode Response Interface
 * Matches the actual Mapy.cz API response structure
 */
export interface GeocodeResponse {
  items: GeocodeResult[];
  locality: unknown[]; // Array of locality items (structure may vary)
}

/**
 * Geocoding Options
 */
export interface GeocodeOptions {
  query: string;
  lang?: 'cs' | 'en' | 'de' | 'sk' | 'pl';
  limit?: number; // Max 50
  bounds?: string; // Format: "lat1,lon1,lat2,lon2"
  proximity?: string; // Format: "lat,lon"
}

/**
 * Geocode a query string (address or place name)
 * 
 * @param options - Geocoding options
 * @returns Promise with array of geocode results
 */
export const geocode = async (
  options: GeocodeOptions
): Promise<GeocodeResult[]> => {
  const apiKey = "huCgnjFH0Fi9lDpARNSmHHyhAhkik9i3QhfYIriJ1SU";

  if (!apiKey) {
    throw new Error('MAPPY_API_KEY is not set in environment variables');
  }

  const { query, lang = 'cs', limit = 10, bounds, proximity } = options;

  if (!query || query.trim().length === 0) {
    return [];
  }

  // Build URL with query parameters
  const params: Record<string, string | number> = {
    query: query.trim(),
    lang,
    limit: Math.min(limit, 50), // Cap at 50
  };

  if (bounds) {
    params.bounds = bounds;
  }

  if (proximity) {
    params.proximity = proximity;
  }

  const url = buildApiUrl(ENDPOINTS.GEOCODE, params);

  try {
    const response = await fetch(url, {
      headers: {
        'X-Mapy-Api-Key': apiKey,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Geocoding request failed: ${response.status} ${response.statusText}. ${errorText}`
      );
    }

    const data: GeocodeResponse = await response.json();

    if (!data.items || !Array.isArray(data.items)) {
      return [];
    }

    return data.items;
  } catch (error) {
    console.error('Geocoding error:', error);
    throw error;
  }
};

/**
 * Reverse geocode coordinates to get address
 * 
 * @param lat - Latitude
 * @param lon - Longitude
 * @param lang - Language code
 * @returns Promise with geocode result
 */
export const reverseGeocode = async (
  lat: number,
  lon: number,
  lang: 'cs' | 'en' | 'de' | 'sk' | 'pl' = 'cs'
): Promise<GeocodeResult | null> => {
  const apiKey = import.meta.env.VITE_MAPPY_API_KEY;

  if (!apiKey) {
    throw new Error('MAPPY_API_KEY is not set in environment variables');
  }

  const url = buildApiUrl(ENDPOINTS.REVERSE_GEOCODE, { lat, lon, lang });

  try {
    const response = await fetch(url, {
      headers: {
        'X-API-Key': apiKey,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(
        `Reverse geocoding request failed: ${response.status} ${response.statusText}`
      );
    }

    const data: GeocodeResponse = await response.json();

    return data.items?.[0] || null;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    throw error;
  }
};

