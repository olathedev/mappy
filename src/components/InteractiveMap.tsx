import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { buildMapTileUrl, MAP_TILE_TYPES, MAP_ATTRIBUTION } from '../config/apiEndpoints';
import type { GeocodeResult } from '../services/geocodeService';
import './InteractiveMap.css';

// Fix for default marker icon issue in React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  iconRetinaUrl: iconRetina,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapControllerProps {
  center: [number, number];
  zoom: number;
}

/**
 * Component to control map view programmatically
 */
function MapController({ center, zoom }: MapControllerProps) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, zoom, {
      animate: true,
      duration: 0.5,
    });
  }, [map, center, zoom]);

  return null;
}

/**
 * Logo Control Component
 * Required by Mapy.cz API terms of use
 */
function LogoControl() {
  const map = useMap();

  useEffect(() => {
    const LogoControl = L.Control.extend({
      options: {
        position: 'bottomleft',
      },
      onAdd: function () {
        const container = L.DomUtil.create('div', 'mapy-logo-control');
        const link = L.DomUtil.create('a', '', container);
        link.setAttribute('href', 'http://mapy.com/');
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
        link.innerHTML = '<img src="https://api.mapy.com/img/api/logo.svg" width="100px" alt="Mapy.cz" />';
        L.DomEvent.disableClickPropagation(link);
        return container;
      },
    });

    const logoControl = new LogoControl();
    logoControl.addTo(map);

    return () => {
      map.removeControl(logoControl);
    };
  }, [map]);

  return null;
}

interface InteractiveMapProps {
  selectedLocation?: GeocodeResult | null;
  height?: string;
  initialCenter?: [number, number]; // [lat, lon]
  initialZoom?: number;
  mapType?: 'base' | 'tourist' | 'aerial' | 'winter';
}

const InteractiveMap = ({
  selectedLocation,
  height = '600px',
  initialCenter = [50.0755, 14.4378], // Prague, Czech Republic
  initialZoom = 13,
  mapType = 'base',
}: InteractiveMapProps) => {
  const mapRef = useRef<L.Map | null>(null);
  const apiKey = import.meta.env.VITE_MAPPY_API_KEY;

  if (!apiKey) {
    console.error('VITE_MAPPY_API_KEY is not set in environment variables');
  }

  // Determine tile type based on map type prop
  const getTileType = () => {
    switch (mapType) {
      case 'tourist':
        return MAP_TILE_TYPES.TOURIST;
      case 'aerial':
        return MAP_TILE_TYPES.AERIAL;
      case 'winter':
        return MAP_TILE_TYPES.WINTER;
      default:
        return MAP_TILE_TYPES.BASIC;
    }
  };

  // Build tile URL with API key
  const tileUrl = apiKey ? buildMapTileUrl(getTileType(), apiKey) : '';

  // Get center and zoom from selected location
  const mapCenter: [number, number] = selectedLocation
    ? [selectedLocation.position.lat, selectedLocation.position.lon]
    : initialCenter;

  const mapZoom = selectedLocation ? 15 : initialZoom;

  if (!apiKey) {
    return (
      <div className="interactive-map-container" style={{ height }}>
        <div className="flex items-center justify-center h-full bg-gray-100 rounded-lg">
          <p className="text-gray-600">
            Please set VITE_MAPPY_API_KEY in your .env file
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="interactive-map-container" style={{ height }}>
      <MapContainer
        center={initialCenter}
        zoom={initialZoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
        zoomControl={true}
        ref={mapRef}
        className="interactive-map"
      >
        <TileLayer
          url={tileUrl}
          attribution={MAP_ATTRIBUTION}
          maxZoom={19}
          minZoom={0}
        />

        {/* Mapy.cz Logo Control - Required by API terms */}
        <LogoControl />

        {/* Update map view when location is selected */}
        {selectedLocation && (
          <MapController center={mapCenter} zoom={mapZoom} />
        )}

        {/* Display marker for selected location */}
        {selectedLocation && (
          <Marker
            position={[selectedLocation.position.lat, selectedLocation.position.lon]}
          >
            <Popup>
              <div className="map-popup">
                <h3 className="map-popup-title">{selectedLocation.name}</h3>
                <p className="map-popup-label">{selectedLocation.label}</p>
                <p className="map-popup-location">{selectedLocation.location}</p>
                <p className="map-popup-coords">
                  {selectedLocation.position.lat.toFixed(6)}, {selectedLocation.position.lon.toFixed(6)}
                </p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};

export default InteractiveMap;

