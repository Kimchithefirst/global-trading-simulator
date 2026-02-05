import { create } from 'zustand';
import { MarketPrice, GameState } from '../types';
import { countries } from '../data/countries';

interface MarketStore {
  gameState: GameState;
  marketPrices: Record<string, MarketPrice>; // key: `${countryId}-${materialId}`
  updateMarketPrices: () => void;
  setGameSpeed: (speed: number) => void;
  togglePause: () => void;
  advanceTime: (days: number) => void;
}

// Helper to generate market price key
const getMarketKey = (countryId: string, materialId: string) => 
  `${countryId}-${materialId}`;

// Initialize market prices
const initializeMarketPrices = (): Record<string, MarketPrice> => {
  const prices: Record<string, MarketPrice> = {};
  countries.forEach((country) => {
    country.marketPrices.forEach((mp) => {
      prices[getMarketKey(mp.countryId, mp.materialId)] = mp;
    });
  });
  return prices;
};

export const useMarketStore = create<MarketStore>((set, get) => ({
  gameState: {
    currentTime: 0,
    speed: 1,
    isPaused: false,
  },
  marketPrices: initializeMarketPrices(),
  
  updateMarketPrices: () => {
    const { marketPrices, gameState } = get();
    const updated: Record<string, MarketPrice> = { ...marketPrices };
    
    Object.values(marketPrices).forEach((mp) => {
      // Simulate price fluctuations based on supply/demand
      const demandFactor = mp.demand / 100;
      const supplyFactor = mp.supply / 100;
      
      // Price change: higher demand or lower supply increases price
      const priceChangeFactor = 1 + (demandFactor - supplyFactor) * 0.02;
      const volatility = 0.95 + Math.random() * 0.1; // Random volatility
      
      const newPrice = mp.currentPrice * priceChangeFactor * volatility;
      const clampedPrice = Math.max(mp.basePrice * 0.5, Math.min(mp.basePrice * 2, newPrice));
      
      // Update demand/supply (simulate market dynamics)
      const newDemand = Math.max(10, Math.min(100, mp.demand + (Math.random() - 0.5) * 5));
      const newSupply = Math.max(10, Math.min(100, mp.supply + (Math.random() - 0.5) * 5));
      
      // Add to price history (keep last 50 entries)
      const priceHistory = [
        ...mp.priceHistory.slice(-49),
        { time: gameState.currentTime, price: clampedPrice },
      ];
      
      updated[getMarketKey(mp.countryId, mp.materialId)] = {
        ...mp,
        currentPrice: clampedPrice,
        demand: Math.round(newDemand),
        supply: Math.round(newSupply),
        priceHistory,
      };
    });
    
    set({ marketPrices: updated });
  },
  
  setGameSpeed: (speed) => {
    set((state) => ({
      gameState: { ...state.gameState, speed },
    }));
  },
  
  togglePause: () => {
    set((state) => ({
      gameState: { ...state.gameState, isPaused: !state.gameState.isPaused },
    }));
  },
  
  advanceTime: (days) => {
    set((state) => ({
      gameState: {
        ...state.gameState,
        currentTime: state.gameState.currentTime + days,
      },
    }));
  },
}));
