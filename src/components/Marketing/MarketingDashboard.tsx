import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { useMarketStore } from '../../store/marketStore';
import { MarketingCampaign } from '../../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function MarketingDashboard() {
  const { company } = useStore();
  const { gameState } = useMarketStore();
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [campaignName, setCampaignName] = useState('');
  const [campaignChannel, setCampaignChannel] = useState<MarketingCampaign['channel']>('digital');
  const [campaignBudget, setCampaignBudget] = useState<string>('1000');
  const [campaignDuration, setCampaignDuration] = useState<string>('30');

  if (!company) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 text-center text-gray-500">
        Create a company first to access marketing features
      </div>
    );
  }

  const { addMarketingCampaign } = useStore();

  const handleCreateCampaign = () => {
    if (!selectedProduct || !campaignName || !campaignBudget) {
      alert('Please fill in all fields');
      return;
    }

    const budget = parseFloat(campaignBudget);
    if (budget > company.budget) {
      alert('Insufficient funds');
      return;
    }

    const duration = parseInt(campaignDuration);
    const campaign: MarketingCampaign = {
      id: `campaign-${Date.now()}`,
      productId: selectedProduct,
      name: campaignName,
      channel: campaignChannel,
      budget,
      startDate: gameState.currentTime,
      endDate: gameState.currentTime + duration,
      status: 'active',
      reach: Math.floor(budget * (campaignChannel === 'social' ? 100 : campaignChannel === 'tv' ? 50 : 75)),
      impressions: 0,
      clicks: 0,
      conversions: 0,
      roi: 0,
    };

    addMarketingCampaign(campaign);
    
    // Reset form
    setSelectedProduct('');
    setCampaignName('');
    setCampaignBudget('1000');
    setCampaignDuration('30');
  };

  // Calculate marketing stats
  const campaigns = company.marketingCampaigns || [];
  const totalMarketingSpend = campaigns.reduce(
    (sum, c) => sum + (c.status === 'active' || c.status === 'completed' ? c.budget : 0),
    0
  );

  const activeCampaigns = campaigns.filter((c) => c.status === 'active');
  const completedCampaigns = campaigns.filter((c) => c.status === 'completed');

  // Marketing performance by channel
  const channelPerformance = [
    'digital',
    'tv',
    'radio',
    'print',
    'social',
    'influencer',
    'event',
  ].map((channel) => {
    const channelCampaigns = campaigns.filter(
      (c) => c.channel === channel && c.status === 'completed'
    );
    const totalSpend = channelCampaigns.reduce((sum, c) => sum + c.budget, 0);
    const totalRevenue = channelCampaigns.reduce((sum, c) => sum + (c.roi || 0) * c.budget, 0);
    return {
      channel: channel.charAt(0).toUpperCase() + channel.slice(1),
      spend: totalSpend,
      revenue: totalRevenue,
      roi: totalSpend > 0 ? ((totalRevenue - totalSpend) / totalSpend) * 100 : 0,
    };
  });

  // Product marketing performance
  const productMarketingData = company.products.map((product) => ({
    name: product.name,
    marketingBudget: product.marketingBudget || 0,
    brandAwareness: product.brandAwareness || 0,
    sales: product.sales || 0,
    revenue: (product.sales || 0) * (product.currentPrice || product.targetPrice),
  }));

  return (
    <div className="space-y-6">
      {/* Create Campaign */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4">Create Marketing Campaign</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Product
            </label>
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select product...</option>
              {company.products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Campaign Name
            </label>
            <input
              type="text"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              placeholder="e.g., Summer Sale 2024"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Channel
              </label>
              <select
                value={campaignChannel}
                onChange={(e) => setCampaignChannel(e.target.value as MarketingCampaign['channel'])}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="digital">Digital Advertising</option>
                <option value="tv">TV Commercials</option>
                <option value="radio">Radio Ads</option>
                <option value="print">Print Media</option>
                <option value="social">Social Media</option>
                <option value="influencer">Influencer Marketing</option>
                <option value="event">Events & Sponsorships</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Budget ($)
              </label>
              <input
                type="number"
                value={campaignBudget}
                onChange={(e) => setCampaignBudget(e.target.value)}
                min="100"
                step="100"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Duration (days)
            </label>
            <input
              type="number"
              value={campaignDuration}
              onChange={(e) => setCampaignDuration(e.target.value)}
              min="7"
              max="365"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={handleCreateCampaign}
            disabled={!selectedProduct || !campaignName || parseFloat(campaignBudget) > company.budget}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Launch Campaign
          </button>
        </div>
      </div>

      {/* Marketing Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="text-sm text-gray-600">Total Marketing Spend</div>
          <div className="text-2xl font-bold">${totalMarketingSpend.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="text-sm text-gray-600">Active Campaigns</div>
          <div className="text-2xl font-bold">{activeCampaigns.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4">
          <div className="text-sm text-gray-600">Completed Campaigns</div>
          <div className="text-2xl font-bold">{completedCampaigns.length}</div>
        </div>
      </div>

      {/* Active Campaigns */}
      {activeCampaigns.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold mb-4">Active Campaigns</h3>
          <div className="space-y-3">
            {activeCampaigns.map((campaign) => {
              const product = company.products.find((p) => p.id === campaign.productId);
              const progress = ((gameState.currentTime - campaign.startDate) / (campaign.endDate - campaign.startDate)) * 100;
              
              return (
                <div key={campaign.id} className="p-4 border rounded-lg bg-blue-50">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-semibold">{campaign.name}</span>
                      <span className="text-sm text-gray-600 ml-2">for {product?.name}</span>
                      <div className="text-sm text-gray-500 mt-1 capitalize">
                        {campaign.channel} • ${campaign.budget.toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">Progress</div>
                      <div className="font-semibold">{Math.min(100, Math.max(0, progress)).toFixed(0)}%</div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Channel Performance */}
      {channelPerformance.some((c) => c.spend > 0) && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold mb-4">Performance by Channel</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={channelPerformance.filter((c) => c.spend > 0)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="channel" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="spend" fill="#3b82f6" name="Spend" />
              <Bar dataKey="revenue" fill="#10b981" name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Product Marketing Performance */}
      {productMarketingData.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold mb-4">Product Marketing Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={productMarketingData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="marketingBudget" fill="#8b5cf6" name="Marketing Budget" />
              <Bar dataKey="brandAwareness" fill="#f59e0b" name="Brand Awareness %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
