import { Product } from '../types';

// This file contains example/template products
// Users will create their own products through the UI
export const exampleProducts: Product[] = [
  {
    id: 'example-smartphone',
    name: 'Smartphone',
    materials: [
      { materialId: 'silicon', quantity: 2, sourceCountryId: 'china' },
      { materialId: 'copper', quantity: 1, sourceCountryId: 'usa' },
      { materialId: 'plastic', quantity: 3, sourceCountryId: 'china' },
      { materialId: 'glass', quantity: 1, sourceCountryId: 'germany' },
      { materialId: 'gold', quantity: 0.1, sourceCountryId: 'australia' },
    ],
    manufacturingCost: 150,
    targetPrice: 800,
  },
  {
    id: 'example-car',
    name: 'Car',
    materials: [
      { materialId: 'steel', quantity: 50, sourceCountryId: 'germany' },
      { materialId: 'aluminum', quantity: 20, sourceCountryId: 'usa' },
      { materialId: 'plastic', quantity: 15, sourceCountryId: 'china' },
      { materialId: 'rubber', quantity: 5, sourceCountryId: 'indonesia' },
      { materialId: 'glass', quantity: 3, sourceCountryId: 'germany' },
      { materialId: 'copper', quantity: 2, sourceCountryId: 'canada' },
    ],
    manufacturingCost: 5000,
    targetPrice: 25000,
  },
];
