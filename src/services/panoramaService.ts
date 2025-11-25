import { loadPanoramaScript, isPanoramaAvailable } from '../utils/panoramaLoader';
import type { PanoramaOptions, PanoramaData, PanoramaError } from '../utils/panoramaLoader';

/**
 * Panorama Service
 * 
 * Handles all panorama-related operations
 */

export interface PanoramaPosition {
  lat: number;
  lon: number;
}

export interface PanoramaViewOptions {
  position: PanoramaPosition;
  yaw?: number | 'auto';
  pitch?: number;
  fov?: number;
  showNavigation?: boolean;
  lang?: string;
}

/**
 * Parse panorama error message from API response
 * Handles both string errors and error objects with arrays
 */
export const parsePanoramaError = (error: string | PanoramaError[] | undefined): string => {
  if (!error) {
    return 'Unknown error occurred';
  }

  // If it's already a string, return it
  if (typeof error === 'string') {
    return error;
  }

  // If it's an array of error objects
  if (Array.isArray(error) && error.length > 0) {
    const firstError = error[0];
    if (typeof firstError === 'object' && firstError.message) {
      // Return the English message from the API
      return firstError.message;
    }
  }

  return 'Failed to load panorama';
};

/**
 * Check if error is a "not found" error
 */
export const isPanoramaNotFoundError = (error: string | PanoramaError[] | undefined): boolean => {
  if (!error) return false;
  
  const errorMessage = parsePanoramaError(error);
  return errorMessage.toLowerCase().includes('not found') || 
         errorMessage.toLowerCase().includes('no best panorama');
};

/**
 * Create a panorama view from a position
 * 
 * @param container - HTML element to render panorama in
 * @param options - Panorama view options
 * @param apiKey - Mapy.cz API key
 * @returns Promise with panorama data
 */
export const createPanorama = async (
  container: HTMLElement,
  options: PanoramaViewOptions,
  apiKey: string
): Promise<PanoramaData> => {
  // Ensure script is loaded
  await loadPanoramaScript();

  if (!isPanoramaAvailable()) {
    throw new Error('Panorama API is not available');
  }

  const panoramaOptions: PanoramaOptions = {
    parent: container,
    lon: options.position.lon,
    lat: options.position.lat,
    apiKey,
    yaw: options.yaw ?? 'auto',
    pitch: options.pitch,
    fov: options.fov,
    showNavigation: options.showNavigation ?? false,
    lang: options.lang ?? 'en', // Use English for error messages
  };

  const panoramaData = await window.Panorama!.panoramaFromPosition(panoramaOptions);

  return panoramaData;
};

/**
 * Check if panorama exists at a given position
 * 
 * @param position - Position to check
 * @returns Promise with boolean indicating if panorama exists
 */
export const checkPanoramaExists = async (
  position: PanoramaPosition
): Promise<boolean> => {
  await loadPanoramaScript();

  if (!isPanoramaAvailable() || !window.Panorama?.panoramaExists) {
    return false;
  }

  return window.Panorama.panoramaExists(position.lon, position.lat);
};

