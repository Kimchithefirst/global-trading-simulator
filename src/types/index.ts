export interface Material {
  id: string;
  name: string;
  type: 'metal' | 'agricultural' | 'energy' | 'chemical';
  baseCost: number;
  quality: number; // 1-10
  availability: 'high' | 'medium' | 'low';
}

export interface MarketPrice {
  materialId: string;
  countryId: string;
  currentPrice: number;
  basePrice: number;
  demand: number; // 0-100
  supply: number; // 0-100
  priceHistory: { time: number; price: number }[];
}

export interface Country {
  id: string;
  name: string;
  region: string;
  coordinates: { x: number; y: number }; // For map positioning
  geoCoordinates: { lat: number; lng: number }; // For world map
  materials: Material[];
  marketPrices: MarketPrice[];
  currency: string;
  exchangeRate: number; // Relative to USD
}

export interface ProductMaterial {
  materialId: string;
  quantity: number;
  sourceCountryId: string;
}

export interface Product {
  id: string;
  name: string;
  materials: ProductMaterial[];
  manufacturingCost: number;
  targetPrice: number;
  currentPrice?: number;
  demand?: number;
  inventory?: number;
  marketingBudget?: number;
  brandAwareness?: number; // 0-100
  sales?: number;
}

export interface MarketingCampaign {
  id: string;
  productId: string;
  name: string;
  channel: 'digital' | 'tv' | 'radio' | 'print' | 'social' | 'influencer' | 'event';
  budget: number;
  startDate: number;
  endDate: number;
  status: 'planned' | 'active' | 'completed' | 'cancelled';
  reach?: number; // Estimated reach
  impressions?: number;
  clicks?: number;
  conversions?: number;
  roi?: number; // Return on investment
}

export interface TradeOrder {
  id: string;
  materialId: string;
  quantity: number;
  sourceCountryId: string;
  destinationCountryId: string;
  price: number;
  status: 'pending' | 'in-transit' | 'delivered' | 'cancelled';
  orderTime: number;
  deliveryTime: number;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  budget: number;
  products: Product[];
  inventory: { materialId: string; quantity: number; location: string }[];
  orders: TradeOrder[];
  totalRevenue: number;
  totalExpenses: number;
  marketingCampaigns: MarketingCampaign[];
  totalMarketingSpend: number;
}

export interface GameState {
  currentTime: number; // Game time in days
  speed: number; // Time multiplier
  isPaused: boolean;
}
