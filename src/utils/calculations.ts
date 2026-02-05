import { Product, ProductMaterial } from '../types';
import { countries } from '../data/countries';
import { materials } from '../data/materials';

export interface CostBreakdown {
  materialCosts: number;
  shippingCosts: number;
  manufacturingCost: number;
  totalCost: number;
  profit: number;
  profitMargin: number;
  shippingTime: number; // in days
}

/**
 * Calculate distance between two countries (simplified - using coordinate distance)
 */
function calculateDistance(countryId1: string, countryId2: string): number {
  const country1 = countries.find((c) => c.id === countryId1);
  const country2 = countries.find((c) => c.id === countryId2);

  if (!country1 || !country2) return 0;

  const dx = country1.coordinates.x - country2.coordinates.x;
  const dy = country1.coordinates.y - country2.coordinates.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Calculate shipping cost based on distance and material quantity
 */
function calculateShippingCost(
  material: ProductMaterial,
  destinationCountryId: string
): number {
  const distance = calculateDistance(material.sourceCountryId, destinationCountryId);
  const materialData = materials.find((m) => m.id === material.materialId);
  if (!materialData) return 0;

  // Base shipping cost per unit distance per material unit
  const baseShippingRate = 0.5;
  const weightMultiplier = materialData.type === 'metal' ? 1.5 : 1;
  
  return distance * baseShippingRate * material.quantity * weightMultiplier;
}

/**
 * Calculate shipping time based on distance
 */
function calculateShippingTime(
  sourceCountryId: string,
  destinationCountryId: string
): number {
  const distance = calculateDistance(sourceCountryId, destinationCountryId);
  // Assume 1 day per 50 units of distance, minimum 1 day
  return Math.max(1, Math.ceil(distance / 50));
}

/**
 * Calculate total costs for a product
 */
export function calculateProductCosts(
  product: Product,
  manufacturingCountryId: string = 'usa'
): CostBreakdown {
  let materialCosts = 0;
  let shippingCosts = 0;
  let maxShippingTime = 0;

  for (const productMaterial of product.materials) {
    const material = materials.find((m) => m.id === productMaterial.materialId);
    if (!material) continue;

    // Material cost
    const materialCost = material.baseCost * productMaterial.quantity;
    materialCosts += materialCost;

    // Shipping cost (from source country to manufacturing country)
    const shippingCost = calculateShippingCost(productMaterial, manufacturingCountryId);
    shippingCosts += shippingCost;

    // Shipping time
    const shippingTime = calculateShippingTime(
      productMaterial.sourceCountryId,
      manufacturingCountryId
    );
    maxShippingTime = Math.max(maxShippingTime, shippingTime);
  }

  const totalCost = materialCosts + shippingCosts + product.manufacturingCost;
  const profit = product.targetPrice - totalCost;
  const profitMargin = product.targetPrice > 0 ? (profit / product.targetPrice) * 100 : 0;

  return {
    materialCosts,
    shippingCosts,
    manufacturingCost: product.manufacturingCost,
    totalCost,
    profit,
    profitMargin,
    shippingTime: maxShippingTime,
  };
}

/**
 * Get material cost for a specific material from a specific country
 */
export function getMaterialCost(materialId: string, countryId: string): number {
  const material = materials.find((m) => m.id === materialId);
  const country = countries.find((c) => c.id === countryId);
  
  if (!material || !country) return 0;
  
  // Check if country has this material
  const countryMaterial = country.materials.find((m) => m.id === materialId);
  if (!countryMaterial) return 0;
  
  return material.baseCost;
}
