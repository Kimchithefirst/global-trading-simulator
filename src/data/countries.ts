import { Country, MarketPrice } from '../types';
import { materials } from './materials';

// Helper function to get materials by IDs
const getMaterials = (...ids: string[]) => {
  return materials.filter(m => ids.includes(m.id));
};

// Helper function to create market prices for materials
const createMarketPrices = (countryId: string, materialIds: string[]): MarketPrice[] => {
  return materialIds.map((materialId) => {
    const material = materials.find((m) => m.id === materialId);
    if (!material) return null;
    
    // Add some randomness to prices (80-120% of base)
    const priceVariation = 0.8 + Math.random() * 0.4;
    const currentPrice = material.baseCost * priceVariation;
    
    // Random demand and supply (30-90)
    const demand = 30 + Math.random() * 60;
    const supply = 30 + Math.random() * 60;
    
    return {
      materialId,
      countryId,
      currentPrice,
      basePrice: material.baseCost,
      demand: Math.round(demand),
      supply: Math.round(supply),
      priceHistory: [{ time: 0, price: currentPrice }],
    };
  }).filter((mp): mp is MarketPrice => mp !== null);
};

export const countries: Country[] = [
  {
    id: 'china',
    name: 'China',
    region: 'Asia',
    coordinates: { x: 500, y: 200 },
    geoCoordinates: { lat: 35.8617, lng: 104.1954 },
    currency: 'CNY',
    exchangeRate: 0.14,
    materials: getMaterials('iron', 'steel', 'aluminum', 'coal', 'cotton', 'silicon', 'plastic', 'glass'),
    marketPrices: [],
  },
  {
    id: 'usa',
    name: 'United States',
    region: 'North America',
    coordinates: { x: 200, y: 250 },
    geoCoordinates: { lat: 37.0902, lng: -95.7129 },
    currency: 'USD',
    exchangeRate: 1.0,
    materials: getMaterials('oil', 'gas', 'copper', 'aluminum', 'wheat', 'corn', 'steel', 'silicon'),
    marketPrices: [],
  },
  {
    id: 'brazil',
    name: 'Brazil',
    region: 'South America',
    coordinates: { x: 350, y: 400 },
    geoCoordinates: { lat: -14.2350, lng: -51.9253 },
    currency: 'BRL',
    exchangeRate: 0.20,
    materials: getMaterials('iron', 'coffee', 'sugar', 'cotton', 'oil', 'wood', 'aluminum'),
    marketPrices: [],
  },
  {
    id: 'india',
    name: 'India',
    region: 'Asia',
    coordinates: { x: 450, y: 300 },
    geoCoordinates: { lat: 20.5937, lng: 78.9629 },
    currency: 'INR',
    exchangeRate: 0.012,
    materials: getMaterials('cotton', 'wheat', 'sugar', 'iron', 'steel', 'coal', 'chemicals'),
    marketPrices: [],
  },
  {
    id: 'russia',
    name: 'Russia',
    region: 'Europe/Asia',
    coordinates: { x: 500, y: 100 },
    geoCoordinates: { lat: 61.5240, lng: 105.3188 },
    currency: 'RUB',
    exchangeRate: 0.011,
    materials: getMaterials('oil', 'gas', 'coal', 'iron', 'steel', 'gold', 'aluminum', 'wood'),
    marketPrices: [],
  },
  {
    id: 'australia',
    name: 'Australia',
    region: 'Oceania',
    coordinates: { x: 600, y: 450 },
    geoCoordinates: { lat: -25.2744, lng: 133.7751 },
    currency: 'AUD',
    exchangeRate: 0.66,
    materials: getMaterials('iron', 'coal', 'gold', 'aluminum', 'copper', 'wheat', 'wool'),
    marketPrices: [],
  },
  {
    id: 'saudi',
    name: 'Saudi Arabia',
    region: 'Middle East',
    coordinates: { x: 450, y: 250 },
    geoCoordinates: { lat: 23.8859, lng: 45.0792 },
    currency: 'SAR',
    exchangeRate: 0.27,
    materials: getMaterials('oil', 'gas', 'chemicals'),
    marketPrices: [],
  },
  {
    id: 'canada',
    name: 'Canada',
    region: 'North America',
    coordinates: { x: 200, y: 150 },
    geoCoordinates: { lat: 56.1304, lng: -106.3468 },
    currency: 'CAD',
    exchangeRate: 0.74,
    materials: getMaterials('oil', 'gas', 'wood', 'wheat', 'copper', 'gold', 'aluminum'),
    marketPrices: [],
  },
  {
    id: 'germany',
    name: 'Germany',
    region: 'Europe',
    coordinates: { x: 400, y: 150 },
    geoCoordinates: { lat: 51.1657, lng: 10.4515 },
    currency: 'EUR',
    exchangeRate: 1.09,
    materials: getMaterials('steel', 'chemicals', 'coal', 'gas', 'copper'),
    marketPrices: [],
  },
  {
    id: 'japan',
    name: 'Japan',
    region: 'Asia',
    coordinates: { x: 600, y: 200 },
    geoCoordinates: { lat: 36.2048, lng: 138.2529 },
    currency: 'JPY',
    exchangeRate: 0.0067,
    materials: getMaterials('steel', 'silicon', 'chemicals', 'copper', 'aluminum'),
    marketPrices: [],
  },
  {
    id: 'south-africa',
    name: 'South Africa',
    region: 'Africa',
    coordinates: { x: 450, y: 450 },
    geoCoordinates: { lat: -30.5595, lng: 22.9375 },
    currency: 'ZAR',
    exchangeRate: 0.053,
    materials: getMaterials('gold', 'platinum', 'coal', 'iron', 'copper'),
    marketPrices: [],
  },
  {
    id: 'indonesia',
    name: 'Indonesia',
    region: 'Asia',
    coordinates: { x: 550, y: 350 },
    geoCoordinates: { lat: -0.7893, lng: 113.9213 },
    currency: 'IDR',
    exchangeRate: 0.000064,
    materials: getMaterials('rubber', 'oil', 'gas', 'coal', 'copper', 'gold', 'wood'),
    marketPrices: [],
  },
];

// Initialize market prices for all countries
countries.forEach((country) => {
  country.marketPrices = createMarketPrices(
    country.id,
    country.materials.map((m) => m.id)
  );
});

// Add missing materials referenced above
if (!materials.find(m => m.id === 'corn')) {
  materials.push({ id: 'corn', name: 'Corn', type: 'agricultural', baseCost: 18, quality: 7, availability: 'high' });
}
if (!materials.find(m => m.id === 'wool')) {
  materials.push({ id: 'wool', name: 'Wool', type: 'agricultural', baseCost: 50, quality: 8, availability: 'medium' });
}
if (!materials.find(m => m.id === 'platinum')) {
  materials.push({ id: 'platinum', name: 'Platinum', type: 'metal', baseCost: 3000, quality: 10, availability: 'low' });
}
