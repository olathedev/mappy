/**
 * Mapy.cz API Endpoints Documentation
 * Base URL: https://api.mapy.cz/v1
 * Documentation: https://api.mapy.cz/v1/docs/geocode/
 */

export const BASE_URL = 'https://api.mapy.cz/v1';

/**
 * API Endpoints
 * 
 * All endpoints require authentication via API key
 * API key should be stored in environment variable: VITE_MAPPY_API_KEY
 */
export const ENDPOINTS = {
  /**
   * Geocoding Endpoint
   * 
   * Converts addresses and place names to geographic coordinates
   * 
   * GET /geocode
   * 
   * Query Parameters:
   * - query (required): The address or place name to geocode
   * - lang (optional): Language code (e.g., 'cs', 'en'). Default: 'cs'
   * - limit (optional): Maximum number of results. Default: 10, Max: 50
   * - bounds (optional): Bounding box to limit search area (format: "lat1,lon1,lat2,lon2")
   * - proximity (optional): Prioritize results near a point (format: "lat,lon")
   * 
   * Response Format:
   * {
   *   features: [
   *     {
   *       type: "Feature",
   *       geometry: {
   *         type: "Point",
   *         coordinates: [lon, lat]
   *       },
   *       properties: {
   *         name: string,
   *         label: string,
   *         // ... other properties
   *       }
   *     }
   *   ]
   * }
   */
  GEOCODE: `${BASE_URL}/geocode`,

  /**
   * Reverse Geocoding Endpoint
   * 
   * Converts geographic coordinates to addresses
   * 
   * GET /reverse
   * 
   * Query Parameters:
   * - lat (required): Latitude
   * - lon (required): Longitude
   * - lang (optional): Language code
   */
  REVERSE_GEOCODE: `${BASE_URL}/reverse`,

  // Add more endpoints as needed:
  // ROUTING: `${BASE_URL}/routing`,
  // PLACES: `${BASE_URL}/places`,
  // etc.
} as const;

/**
 * Map Tiles Configuration
 * 
 * Mapy.cz REST API provides various map tile sets:
 * - basic: Basic map (standard street map)
 * - tourist: Tourist map
 * - aerial: Aerial/satellite imagery
 * - winter: Winter map
 * - etc.
 * 
 * Tile URL format: https://api.mapy.com/v1/maptiles/{type}/256/{z}/{x}/{y}?apikey={API_KEY}
 * Where:
 * - {type}: Map type identifier (e.g., 'basic', 'tourist', 'aerial')
 * - {z}: Zoom level (0-19)
 * - {x}: Tile X coordinate
 * - {y}: Tile Y coordinate
 * - apikey: API key as query parameter
 * 
 * Documentation: https://developer.mapy.com/cs/rest-api/funkce/mapove-dlazdice/
 * Swagger: https://api.mapy.com/v1/docs/maptiles/
 */
export const MAP_TILES_BASE = 'https://api.mapy.com/v1/maptiles';

export const MAP_TILE_TYPES = {
  BASIC: 'basic',
  TOURIST: 'tourist',
  AERIAL: 'aerial',
  WINTER: 'winter',
} as const;

/**
 * Build map tile URL with API key
 */
export const buildMapTileUrl = (type: string, apiKey: string): string => {
  return `${MAP_TILES_BASE}/${type}/256/{z}/{x}/{y}?apikey=${apiKey}`;
};

export const MAP_ATTRIBUTION = '<a href="https://api.mapy.com/copyright" target="_blank">&copy; Seznam.cz a.s. a další</a>';

/**
 * Panorama Configuration
 * 
 * JS Panorama API for 360° street view
 * Documentation: https://developer.mapy.com/cs/js-panorama/
 * 
 * Script URL: https://api.mapy.cz/js/panorama/v1/panorama.js
 */
export const PANORAMA_SCRIPT_URL = 'https://api.mapy.cz/js/panorama/v1/panorama.js';

/**
 * Helper function to build API URL with query parameters
 */
export const buildApiUrl = (
  endpoint: string,
  params: Record<string, string | number | undefined>
): string => {
  const url = new URL(endpoint);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.append(key, String(value));
    }
  });
  return url.toString();
};

