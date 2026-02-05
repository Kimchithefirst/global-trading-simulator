import { useState, useMemo } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  Line,
} from 'react-simple-maps';
import { useStore } from '../../store/useStore';
import { useMarketStore } from '../../store/marketStore';
import { countries } from '../../data/countries';
import { materials } from '../../data/materials';

const geoUrl = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

export default function WorldMap() {
  const { selectedProduct } = useStore();
  const { marketPrices } = useMarketStore();
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [mapStyle, setMapStyle] = useState<'light' | 'dark'>('light');

  // Get trade routes for selected product
  const tradeRoutes = useMemo(() => {
    if (!selectedProduct) return [];
    
    const routes: Array<{
      from: { lat: number; lng: number };
      to: { lat: number; lng: number };
      materialId: string;
      quantity: number;
      materialName: string;
    }> = [];

    selectedProduct.materials.forEach((pm) => {
      const sourceCountry = countries.find((c) => c.id === pm.sourceCountryId);
      const destCountry = countries.find((c) => c.id === 'usa'); // Manufacturing in USA
      const material = materials.find((m) => m.id === pm.materialId);
      
      if (sourceCountry && destCountry) {
        routes.push({
          from: sourceCountry.geoCoordinates,
          to: destCountry.geoCoordinates,
          materialId: pm.materialId,
          quantity: pm.quantity,
          materialName: material?.name || pm.materialId,
        });
      }
    });

    return routes;
  }, [selectedProduct]);

  const getCountryColor = (countryId: string) => {
    if (selectedCountry === countryId) return '#3b82f6';
    if (hoveredCountry === countryId) return '#60a5fa';
    
    const country = countries.find((c) => c.id === countryId);
    if (!country) return mapStyle === 'dark' ? '#374151' : '#e5e7eb';
    
    // Color by region with better colors
    const regionColors: Record<string, string> = {
      'Asia': '#60a5fa',
      'North America': '#34d399',
      'South America': '#fbbf24',
      'Europe': '#a78bfa',
      'Africa': '#fb923c',
      'Middle East': '#f87171',
      'Oceania': '#f472b6',
      'Europe/Asia': '#818cf8',
    };
    
    const baseColor = regionColors[country.region] || '#9ca3af';
    return mapStyle === 'dark' ? `${baseColor}80` : baseColor;
  };

  const getMaterialColor = (materialId: string) => {
    const material = materials.find((m) => m.id === materialId);
    if (!material) return '#6b7280';
    
    const typeColors: Record<string, string> = {
      metal: '#3b82f6',
      agricultural: '#10b981',
      energy: '#f59e0b',
      chemical: '#8b5cf6',
    };
    
    return typeColors[material.type] || '#6b7280';
  };

  const selectedCountryData = selectedCountry
    ? countries.find((c) => c.id === selectedCountry)
    : null;

  return (
    <div className="w-full h-full flex flex-col bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 rounded-lg overflow-hidden shadow-2xl">
      {/* Map Controls */}
      <div className="bg-white/90 backdrop-blur-sm border-b border-gray-200 p-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">World Trading Map</h2>
          <p className="text-gray-600 text-sm">
            {selectedProduct 
              ? `Viewing supply chain for ${selectedProduct.name}`
              : 'Click on countries to view market prices and materials'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setMapStyle(mapStyle === 'light' ? 'dark' : 'light')}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-sm font-medium transition-colors"
          >
            {mapStyle === 'light' ? '🌙 Dark' : '☀️ Light'}
          </button>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 relative overflow-hidden">
        <div className="map-container" style={{ width: '100%', height: '100%' }}>
        <ComposableMap
          projectionConfig={{
            scale: 180,
            center: [0, 20] as [number, number],
          }}
          style={{ width: '100%', height: '100%' }}
        >
          {/* Ocean/Background */}
          <rect
            width="100%"
            height="100%"
            fill={mapStyle === 'dark' ? '#1f2937' : '#e0f2fe'}
          />

            <Geographies geography={geoUrl}>
              {({ geographies }: { geographies: any[] }) =>
                geographies.map((geo: any) => {
                  const countryName = geo.properties?.NAME || geo.properties?.NAME_LONG;
                  if (!countryName) {
                    return (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill={mapStyle === 'dark' ? '#374151' : '#f3f4f6'}
                        stroke={mapStyle === 'dark' ? '#4b5563' : '#d1d5db'}
                        strokeWidth={0.5}
                      />
                    );
                  }
                  
                  const country = countries.find(
                    (c) => c.name === countryName || 
                           (c.name && countryName && c.name.includes(countryName)) || 
                           (c.name && countryName && countryName.includes(c.name)) ||
                           (geo.properties?.ISO_A2 && c.id && geo.properties.ISO_A2 === c.id.toUpperCase().substring(0, 2))
                  );
                  
                  if (!country) {
                    return (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill={mapStyle === 'dark' ? '#374151' : '#f3f4f6'}
                        stroke={mapStyle === 'dark' ? '#4b5563' : '#d1d5db'}
                        strokeWidth={0.5}
                      />
                    );
                  }

                  const isSelected = selectedCountry === country.id;
                  const isHovered = hoveredCountry === country.id;
                  
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={getCountryColor(country.id)}
                      stroke={isSelected ? '#1e40af' : isHovered ? '#3b82f6' : '#ffffff'}
                      strokeWidth={isSelected ? 2 : isHovered ? 1.5 : 0.5}
                      style={{
                        default: { 
                          outline: 'none',
                          transition: 'all 0.2s ease',
                        },
                        hover: { 
                          outline: 'none', 
                          fill: '#3b82f6',
                          cursor: 'pointer',
                          stroke: '#1e40af',
                          strokeWidth: 2,
                          transform: 'scale(1.02)',
                        },
                        pressed: { outline: 'none' },
                      }}
                      onMouseEnter={() => setHoveredCountry(country.id)}
                      onMouseLeave={() => setHoveredCountry(null)}
                      onClick={() => setSelectedCountry(country.id)}
                    />
                  );
                })
              }
            </Geographies>

            {/* Trade Routes with Animation */}
            {tradeRoutes.map((route, index) => {
              const color = getMaterialColor(route.materialId);
              return (
                <g key={`route-${index}`}>
                  {/* Animated line */}
                  <Line
                    from={[route.from.lng, route.from.lat] as [number, number]}
                    to={[route.to.lng, route.to.lat] as [number, number]}
                    stroke={color}
                    strokeWidth={3}
                    strokeOpacity={0.7}
                    strokeDasharray="10,5"
                  />
                  {/* Arrow marker */}
                  <Marker coordinates={[route.to.lng, route.to.lat] as [number, number]}>
                    <circle r={4} fill={color} />
                  </Marker>
                </g>
              );
            })}

            {/* Country Markers with Pulsing Animation */}
            {countries.map((country) => {
              const isSelected = selectedCountry === country.id;
              const isHovered = hoveredCountry === country.id;
              const hasActiveRoutes = tradeRoutes.some(
                r => countries.find(c => c.geoCoordinates.lat === r.from.lat && c.geoCoordinates.lng === r.from.lng)?.id === country.id
              );
              
              return (
                <Marker
                  key={country.id}
                  coordinates={[country.geoCoordinates.lng, country.geoCoordinates.lat] as [number, number]}
                >
                  <g>
                    {/* Pulsing ring for countries with active routes */}
                    {hasActiveRoutes && (
                      <circle
                        r={isSelected ? 12 : 10}
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        strokeOpacity={0.5}
                        style={{
                          animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                        }}
                      />
                    )}
                    <circle
                      r={isSelected ? 10 : isHovered ? 8 : 6}
                      fill={isSelected ? '#1e40af' : isHovered ? '#3b82f6' : '#60a5fa'}
                      stroke="#fff"
                      strokeWidth={isSelected ? 3 : 2}
                      style={{ 
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        filter: isSelected ? 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))' : 'none',
                      }}
                      onClick={() => setSelectedCountry(country.id)}
                    />
                    {isSelected && (
                      <text
                        textAnchor="middle"
                        y={-20}
                        style={{
                          fontFamily: 'system-ui, -apple-system',
                          fill: '#1e40af',
                          fontWeight: 'bold',
                          fontSize: '14px',
                          pointerEvents: 'none',
                          textShadow: '0 2px 4px rgba(255,255,255,0.8)',
                        }}
                      >
                        {country.name}
                      </text>
                    )}
                  </g>
                </Marker>
              );
            })}
        </ComposableMap>
        </div>

        {/* Custom CSS for animations */}
        <style>{`
          @keyframes dash {
            to {
              stroke-dashoffset: -15;
            }
          }
          @keyframes pulse {
            0%, 100% {
              opacity: 1;
              transform: scale(1);
            }
            50% {
              opacity: 0.5;
              transform: scale(1.2);
            }
          }
          .map-container {
            background: linear-gradient(135deg, ${mapStyle === 'dark' ? '#1f2937 0%, #111827 100%' : '#e0f2fe 0%, #dbeafe 100%'});
          }
        `}</style>
      </div>

      {/* Country Details Panel */}
      {selectedCountryData && (
        <div className="bg-white/95 backdrop-blur-sm border-t border-gray-200 p-6 max-h-96 overflow-y-auto">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{selectedCountryData.name}</h3>
              <div className="flex gap-4 text-sm text-gray-600">
                <span className="font-semibold">Region:</span>
                <span>{selectedCountryData.region}</span>
                <span className="font-semibold ml-4">Currency:</span>
                <span>{selectedCountryData.currency}</span>
                <span className="font-semibold ml-4">Exchange Rate:</span>
                <span>1 {selectedCountryData.currency} = ${selectedCountryData.exchangeRate.toFixed(4)} USD</span>
              </div>
            </div>
            <button
              onClick={() => setSelectedCountry(null)}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-lg mb-3 text-gray-900">Available Materials & Market Prices</h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {selectedCountryData.materials.map((material) => {
                  const marketKey = `${selectedCountryData.id}-${material.id}`;
                  const marketPrice = marketPrices[marketKey];
                  const price = marketPrice?.currentPrice || material.baseCost;
                  const priceChange = marketPrice 
                    ? ((price - material.baseCost) / material.baseCost) * 100 
                    : 0;
                  
                  return (
                    <div
                      key={material.id}
                      className="flex justify-between items-center p-3 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${
                          material.type === 'metal' ? 'bg-blue-500' :
                          material.type === 'agricultural' ? 'bg-green-500' :
                          material.type === 'energy' ? 'bg-yellow-500' :
                          'bg-purple-500'
                        }`} />
                        <div>
                          <span className="font-semibold text-gray-900">{material.name}</span>
                          <span className="text-xs text-gray-500 ml-2 capitalize">{material.type}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900">
                          ${price.toFixed(2)}
                          {marketPrice && (
                            <span className={`text-xs ml-1 font-normal ${
                              priceChange >= 0 ? 'text-red-600' : 'text-green-600'
                            }`}>
                              ({priceChange >= 0 ? '+' : ''}{priceChange.toFixed(1)}%)
                            </span>
                          )}
                        </div>
                        {marketPrice && (
                          <div className="text-xs text-gray-500 mt-1">
                            📊 Demand: {marketPrice.demand}% | Supply: {marketPrice.supply}%
                          </div>
                        )}
                        <div className="text-xs text-gray-400 mt-1">
                          ⭐ Quality: {material.quality}/10 | 📦 {material.availability}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-lg mb-3 text-gray-900">Trade Statistics</h4>
              <div className="space-y-3">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-sm text-blue-600 font-medium mb-1">Total Materials</div>
                  <div className="text-2xl font-bold text-blue-900">{selectedCountryData.materials.length}</div>
                </div>
                {selectedProduct && tradeRoutes.filter(r => 
                  countries.find(c => c.geoCoordinates.lat === r.from.lat && c.geoCoordinates.lng === r.from.lng)?.id === selectedCountryData.id
                ).length > 0 && (
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="text-sm text-green-600 font-medium mb-1">Active Trade Routes</div>
                    <div className="text-2xl font-bold text-green-900">
                      {tradeRoutes.filter(r => 
                        countries.find(c => c.geoCoordinates.lat === r.from.lat && c.geoCoordinates.lng === r.from.lng)?.id === selectedCountryData.id
                      ).length}
                    </div>
                  </div>
                )}
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="text-sm text-purple-600 font-medium mb-1">Market Prices Available</div>
                  <div className="text-2xl font-bold text-purple-900">
                    {selectedCountryData.marketPrices.length}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {!selectedCountry && !selectedProduct && (
        <div className="bg-blue-50/90 backdrop-blur-sm border-t border-blue-200 p-4 text-center">
          <p className="text-blue-800 font-medium">
            💡 Tip: Click on any country to view its materials and market prices, or select a product to see trade routes!
          </p>
        </div>
      )}
    </div>
  );
}
