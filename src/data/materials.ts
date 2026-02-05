import { Material } from '../types';

export const materials: Material[] = [
  // Metals
  { id: 'iron', name: 'Iron Ore', type: 'metal', baseCost: 50, quality: 7, availability: 'high' },
  { id: 'copper', name: 'Copper', type: 'metal', baseCost: 80, quality: 8, availability: 'medium' },
  { id: 'aluminum', name: 'Aluminum', type: 'metal', baseCost: 60, quality: 7, availability: 'high' },
  { id: 'steel', name: 'Steel', type: 'metal', baseCost: 100, quality: 8, availability: 'high' },
  { id: 'gold', name: 'Gold', type: 'metal', baseCost: 5000, quality: 10, availability: 'low' },
  { id: 'silver', name: 'Silver', type: 'metal', baseCost: 800, quality: 9, availability: 'medium' },
  
  // Agricultural
  { id: 'cotton', name: 'Cotton', type: 'agricultural', baseCost: 30, quality: 7, availability: 'high' },
  { id: 'rubber', name: 'Rubber', type: 'agricultural', baseCost: 40, quality: 7, availability: 'medium' },
  { id: 'coffee', name: 'Coffee Beans', type: 'agricultural', baseCost: 25, quality: 8, availability: 'high' },
  { id: 'wheat', name: 'Wheat', type: 'agricultural', baseCost: 20, quality: 7, availability: 'high' },
  { id: 'wood', name: 'Wood', type: 'agricultural', baseCost: 35, quality: 6, availability: 'high' },
  { id: 'sugar', name: 'Sugar', type: 'agricultural', baseCost: 22, quality: 7, availability: 'high' },
  
  // Energy
  { id: 'oil', name: 'Crude Oil', type: 'energy', baseCost: 70, quality: 7, availability: 'medium' },
  { id: 'gas', name: 'Natural Gas', type: 'energy', baseCost: 45, quality: 7, availability: 'high' },
  { id: 'coal', name: 'Coal', type: 'energy', baseCost: 40, quality: 6, availability: 'high' },
  
  // Chemical
  { id: 'plastic', name: 'Plastic', type: 'chemical', baseCost: 55, quality: 6, availability: 'high' },
  { id: 'silicon', name: 'Silicon', type: 'chemical', baseCost: 90, quality: 9, availability: 'medium' },
  { id: 'glass', name: 'Glass', type: 'chemical', baseCost: 45, quality: 7, availability: 'high' },
  { id: 'chemicals', name: 'Industrial Chemicals', type: 'chemical', baseCost: 75, quality: 7, availability: 'medium' },
];
