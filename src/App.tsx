import { useState } from 'react'
import GeocodeSearch from './components/GeocodeSearch'
import InteractiveMap from './components/InteractiveMap'
import StaticPanorama from './components/StaticPanorama'
import NavigationalPanorama from './components/NavigationalPanorama'
import type { GeocodeResult } from './services/geocodeService'

type PanoramaMode = 'static' | 'navigational'

function App() {
  const [selectedLocation, setSelectedLocation] = useState<GeocodeResult | null>(null)
  const [panoramaMode, setPanoramaMode] = useState<PanoramaMode>('static')

  const handleLocationSelect = (result: GeocodeResult) => {
    console.log('Selected location:', result)
    console.log(`Coordinates: ${result.position.lat}, ${result.position.lon}`)
    console.log(`Name: ${result.name}`)
    console.log(`Label: ${result.label}`)
    console.log(`Location: ${result.location}`)
    console.log(`Type: ${result.type}`)
    
    setSelectedLocation(result)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Mapy.cz Interactive Map & Panorama
          </h1>
          <p className="text-gray-600">
            Search for locations and explore them on an interactive map with 360° panorama views
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Search Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Search Location
              </h2>
              <GeocodeSearch
                onLocationSelect={handleLocationSelect}
                placeholder="Search for a location in Czech Republic..."
                lang="cs"
                limit={10}
              />
              
              {selectedLocation && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Selected Location
                  </h3>
                  <p className="text-sm text-gray-700 font-medium">
                    {selectedLocation.name}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    {selectedLocation.label}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    {selectedLocation.location}
                  </p>
                  <p className="text-xs text-gray-400 mt-1 font-mono">
                    {selectedLocation.position.lat.toFixed(6)}, {selectedLocation.position.lon.toFixed(6)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Map and Panorama Panels */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Map Panel */}
              <div className="bg-white rounded-lg shadow-sm p-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Interactive Map
                </h2>
                <InteractiveMap
                  selectedLocation={selectedLocation}
                  height="500px"
                  initialCenter={[50.0755, 14.4378]} // Prague
                  initialZoom={13}
                  mapType="base"
                />
              </div>

              {/* Panorama Panel */}
              <div className="bg-white rounded-lg shadow-sm p-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    360° Panorama
                  </h2>
                  {/* Panorama Mode Toggle */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPanoramaMode('static')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        panoramaMode === 'static'
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Static
                    </button>
                    <button
                      onClick={() => setPanoramaMode('navigational')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        panoramaMode === 'navigational'
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Navigational
                    </button>
                  </div>
                </div>
                
                {selectedLocation ? (
                  panoramaMode === 'static' ? (
                    <StaticPanorama
                      position={{
                        lat: selectedLocation.position.lat,
                        lon: selectedLocation.position.lon,
                      }}
                      height="500px"
                      onError={(error) => {
                        console.error('Panorama error:', error)
                      }}
                      onLoad={() => {
                        console.log('Panorama loaded')
                      }}
                    />
                  ) : (
                    <NavigationalPanorama
                      position={{
                        lat: selectedLocation.position.lat,
                        lon: selectedLocation.position.lon,
                      }}
                      height="500px"
                      onError={(error) => {
                        console.error('Panorama error:', error)
                      }}
                      onLoad={() => {
                        console.log('Panorama loaded')
                      }}
                    />
                  )
                ) : (
                  <div className="flex items-center justify-center h-[500px] bg-gray-100 rounded-lg">
                    <p className="text-gray-600 text-center px-4">
                      Select a location to view 360° panorama
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
   </div>
  )
}

export default App
