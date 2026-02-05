import { useEffect } from 'react';
import { useMarketStore } from '../../store/marketStore';
import { useStore } from '../../store/useStore';
import { simulateCampaignPerformance, calculateProductDemand, calculateSales } from '../../utils/marketing';

export default function GameControls() {
  const { gameState, updateMarketPrices, setGameSpeed, togglePause, advanceTime } = useMarketStore();
  const { company, updateMarketingCampaign, updateProductMarketing, updateCompanyStats } = useStore();

  // Auto-update market prices when not paused
  useEffect(() => {
    if (gameState.isPaused) return;

    const interval = setInterval(() => {
      updateMarketPrices();
      advanceTime(gameState.speed);
      
      // Update marketing campaigns and product sales
      if (company && company.marketingCampaigns) {
        company.marketingCampaigns.forEach((campaign) => {
          if (campaign.status === 'active') {
            const updates = simulateCampaignPerformance(campaign, gameState.currentTime);
            if (Object.keys(updates).length > 0) {
              updateMarketingCampaign(campaign.id, updates);
              
              // If campaign completed, calculate ROI and update product sales
              if (updates.status === 'completed') {
                const product = company.products.find((p) => p.id === campaign.productId);
                if (product && updates.conversions) {
                  const revenue = updates.conversions * (product.currentPrice || product.targetPrice);
                  const roi = ((revenue - campaign.budget) / campaign.budget) * 100;
                  updateMarketingCampaign(campaign.id, { roi });
                  updateCompanyStats(revenue, 0);
                }
              }
            }
          }
        });
        
        // Update product demand and sales based on marketing
        company.products.forEach((product) => {
          const demand = calculateProductDemand(product);
          const sales = calculateSales(product, demand);
          const revenue = sales * (product.currentPrice || product.targetPrice);
          
          updateProductMarketing(product.id, {
            demand,
            sales: (product.sales || 0) + sales,
          });
          
          if (sales > 0) {
            updateCompanyStats(revenue, 0);
          }
        });
      }
    }, 1000); // Update every second

    return () => clearInterval(interval);
  }, [gameState.isPaused, gameState.speed, gameState.currentTime, updateMarketPrices, advanceTime, company, updateMarketingCampaign, updateProductMarketing, updateCompanyStats]);

  const formatTime = (days: number) => {
    const years = Math.floor(days / 365);
    const remainingDays = days % 365;
    const months = Math.floor(remainingDays / 30);
    const finalDays = remainingDays % 30;
    
    if (years > 0) {
      return `${years}y ${months}m ${finalDays}d`;
    } else if (months > 0) {
      return `${months}m ${finalDays}d`;
    }
    return `${finalDays}d`;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <span className="text-sm text-gray-600">Game Time:</span>
            <span className="ml-2 font-semibold">{formatTime(gameState.currentTime)}</span>
          </div>
          
          <button
            onClick={togglePause}
            className={`px-4 py-2 rounded ${
              gameState.isPaused
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-red-600 text-white hover:bg-red-700'
            }`}
          >
            {gameState.isPaused ? '▶ Resume' : '⏸ Pause'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Speed:</span>
          {[1, 2, 5, 10].map((speed) => (
            <button
              key={speed}
              onClick={() => setGameSpeed(speed)}
              className={`px-3 py-1 rounded text-sm ${
                gameState.speed === speed
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
