import { useEffect, useRef, useState } from 'react';
import { createPanorama, parsePanoramaError, isPanoramaNotFoundError } from '../services/panoramaService';
import type { PanoramaViewOptions } from '../services/panoramaService';
import './Panorama.css';

interface StaticPanoramaProps {
  position: { lat: number; lon: number };
  yaw?: number | 'auto';
  pitch?: number;
  fov?: number;
  height?: string;
  onError?: (error: string) => void;
  onLoad?: () => void;
}

/**
 * Static Panorama Component
 * 
 * Displays a panorama view without navigation (no movement between panoramas)
 */
const StaticPanorama = ({
  position,
  yaw = 'auto',
  pitch,
  fov,
  height = '500px',
  onError,
  onLoad,
}: StaticPanoramaProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const panoramaRef = useRef<{ destroy: () => void } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const apiKey = import.meta.env.VITE_MAPPY_API_KEY;

  useEffect(() => {
    if (!containerRef.current || !apiKey) {
      if (!apiKey) {
        const errorMsg = 'API key is not set';
        setError(errorMsg);
        onError?.(errorMsg);
      }
      return;
    }

    let isMounted = true;

    const loadPanorama = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const options: PanoramaViewOptions = {
          position,
          yaw,
          pitch,
          fov,
          showNavigation: false, // Static view - no navigation
        };

        const panoramaData = await createPanorama(
          containerRef.current!,
          options,
          apiKey
        );

        if (!isMounted) {
          panoramaData.destroy();
          return;
        }

        panoramaRef.current = panoramaData;
        
        // Log panorama info if available
        if (panoramaData.info) {
          console.log('Panorama info:', panoramaData.info);
        }

        // Handle errors from API
        if (panoramaData.error) {
          const errorMessage = parsePanoramaError(panoramaData.error);
          
          if (isPanoramaNotFoundError(panoramaData.error)) {
            // Friendly message for not found errors
            const friendlyMessage = 'No panorama available at this location. Panorama coverage is primarily in the Czech Republic and some European cities.';
            setError(friendlyMessage);
            setIsLoading(false);
            onError?.(friendlyMessage);
          } else {
            // Show the actual API error message (should be in English)
            setError(errorMessage);
            setIsLoading(false);
            onError?.(errorMessage);
          }
        } else {
          // Success - no error
          setIsLoading(false);
          setError(null);
          onLoad?.();
        }
      } catch (err) {
        if (!isMounted) return;

        const errorMessage =
          err instanceof Error ? err.message : 'Failed to load panorama';
        setError(errorMessage);
        setIsLoading(false);
        onError?.(errorMessage);
      }
    };

    loadPanorama();

    return () => {
      isMounted = false;
      if (panoramaRef.current) {
        panoramaRef.current.destroy();
        panoramaRef.current = null;
      }
    };
  }, [position.lat, position.lon, yaw, pitch, fov, apiKey, onError, onLoad]);

  if (!apiKey) {
    return (
      <div className="panorama-container" style={{ height }}>
        <div className="panorama-error">
          Please set VITE_MAPPY_API_KEY in your .env file
        </div>
      </div>
    );
  }

  return (
    <div className="panorama-container" style={{ height }}>
      {isLoading && (
        <div className="panorama-loading">
          <div className="panorama-spinner"></div>
          <p>Loading panorama...</p>
        </div>
      )}
      {error && (
        <div className="panorama-error">
          <div className="panorama-error-icon">⚠️</div>
          <p className="panorama-error-message">{error}</p>
        </div>
      )}
      <div
        ref={containerRef}
        className="panorama-view"
        style={{ height: '100%', width: '100%' }}
      />
    </div>
  );
};

export default StaticPanorama;

