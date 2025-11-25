/**
 * Panorama Script Loader Utility
 * 
 * Handles loading the Mapy.cz Panorama JavaScript library
 */

declare global {
  interface Window {
    Panorama?: {
      panoramaFromPosition: (options: PanoramaOptions) => Promise<PanoramaData>;
      panoramaExists?: (lon: number, lat: number) => Promise<boolean>;
    };
  }
}

export interface PanoramaOptions {
  parent: HTMLElement;
  lon: number;
  lat: number;
  apiKey: string;
  yaw?: number | 'auto';
  pitch?: number;
  fov?: number;
  showNavigation?: boolean;
  lang?: string;
}

export interface PanoramaError {
  code: string;
  message: string;
}

export interface PanoramaData {
  info?: unknown;
  error?: string | PanoramaError[];
  destroy: () => void;
}

let scriptLoaded = false;
let scriptLoading = false;
const loadPromise: Promise<void>[] = [];

/**
 * Load the Panorama script if not already loaded
 * @returns Promise that resolves when script is loaded
 */
export const loadPanoramaScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    // If already loaded, resolve immediately
    if (scriptLoaded && window.Panorama) {
      resolve();
      return;
    }

    // If currently loading, wait for existing load
    if (scriptLoading) {
      loadPromise.push(
        new Promise<void>((innerResolve) => {
          const checkInterval = setInterval(() => {
            if (scriptLoaded && window.Panorama) {
              clearInterval(checkInterval);
              innerResolve();
            }
          }, 100);
        })
      );
      Promise.all(loadPromise).then(() => resolve());
      return;
    }

    // Check if script already exists in DOM
    const existingScript = document.querySelector(
      'script[src="https://api.mapy.cz/js/panorama/v1/panorama.js"]'
    );

    if (existingScript) {
      existingScript.addEventListener('load', () => {
        scriptLoaded = true;
        scriptLoading = false;
        resolve();
      });
      return;
    }

    // Start loading
    scriptLoading = true;

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://api.mapy.cz/js/panorama/v1/panorama.js';
    script.async = true;

    script.onload = () => {
      scriptLoaded = true;
      scriptLoading = false;
      resolve();
    };

    script.onerror = () => {
      scriptLoading = false;
      reject(new Error('Failed to load Panorama script'));
    };

    document.head.appendChild(script);
  });
};

/**
 * Check if Panorama API is available
 */
export const isPanoramaAvailable = (): boolean => {
  return typeof window !== 'undefined' && !!window.Panorama;
};

