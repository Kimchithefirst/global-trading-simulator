import { MarketingCampaign, Product } from '../types';

/**
 * Calculate marketing ROI based on campaign performance
 */
export function calculateMarketingROI(
  campaign: MarketingCampaign,
  product: Product
): number {
  if (!campaign.conversions || campaign.budget === 0) return 0;
  
  const revenue = campaign.conversions * (product.currentPrice || product.targetPrice);
  const profit = revenue - campaign.budget;
  return (profit / campaign.budget) * 100;
}

/**
 * Simulate campaign performance based on budget and channel
 */
export function simulateCampaignPerformance(
  campaign: MarketingCampaign,
  currentTime: number
): Partial<MarketingCampaign> {
  if (campaign.status !== 'active' || currentTime < campaign.startDate) {
    return {};
  }

  if (currentTime >= campaign.endDate) {
    // Campaign completed
    const channelMultipliers: Record<string, number> = {
      digital: 0.15,
      tv: 0.25,
      radio: 0.10,
      print: 0.08,
      social: 0.20,
      influencer: 0.30,
      event: 0.12,
    };

    const multiplier = channelMultipliers[campaign.channel] || 0.15;
    const impressions = Math.floor(campaign.reach! * (0.5 + Math.random() * 0.5));
    const clicks = Math.floor(impressions * multiplier);
    const conversions = Math.floor(clicks * (0.02 + Math.random() * 0.03)); // 2-5% conversion

    return {
      status: 'completed' as const,
      impressions,
      clicks,
      conversions,
    };
  }

  // Campaign still active - update progress
  const progress = (currentTime - campaign.startDate) / (campaign.endDate - campaign.startDate);
  const impressions = Math.floor(campaign.reach! * progress * (0.5 + Math.random() * 0.5));
  const clicks = Math.floor(impressions * 0.15);
  const conversions = Math.floor(clicks * 0.03);

  return {
    impressions,
    clicks,
    conversions,
  };
}

/**
 * Calculate product demand based on marketing
 */
export function calculateProductDemand(product: Product): number {
  const baseDemand = 50; // Base demand without marketing
  const awarenessBonus = (product.brandAwareness || 0) * 0.5; // Each awareness point adds 0.5% demand
  const marketingBonus = Math.min(30, (product.marketingBudget || 0) / 1000); // Up to 30% bonus from marketing budget
  
  return Math.min(100, baseDemand + awarenessBonus + marketingBonus);
}

/**
 * Calculate sales based on demand and price
 */
export function calculateSales(
  product: Product,
  demand: number
): number {
  const priceFactor = product.currentPrice 
    ? Math.max(0.5, 1 - (product.currentPrice / product.targetPrice - 1) * 0.5)
    : 1;
  
  const baseSales = Math.floor(demand * priceFactor * 10); // Scale to realistic numbers
  return Math.max(0, baseSales);
}
