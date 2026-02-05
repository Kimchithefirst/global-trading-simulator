import { useState, useMemo } from 'react';
import { useMarketStore } from '../../store/marketStore';
import { countries } from '../../data/countries';
import { materials } from '../../data/materials';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function MarketData() {
  const { marketPrices } = useMarketStore();
  const [selectedMaterial, setSelectedMaterial] = useState<string>('');

  // Get price history for selected material
  const priceHistory = useMemo(() => {
    if (!selectedMaterial) return [];
    
    const histories: Array<{ country: string; data: { time: number; price: number }[] }> = [];
    
    countries.forEach((country) => {
      const marketKey = `${country.id}-${selectedMaterial}`;
      const marketPrice = marketPrices[marketKey];
      if (marketPrice && marketPrice.priceHistory.length > 0) {
        histories.push({
          country: country.name,
          data: marketPrice.priceHistory,
        });
      }
    });

    return histories;
  }, [selectedMaterial, marketPrices]);

  // Get top price changes
  const topPriceChanges = useMemo(() => {
    const changes: Array<{
      country: string;
      material: string;
      change: number;
      currentPrice: number;
    }> = [];

    Object.values(marketPrices).forEach((mp) => {
      if (mp.priceHistory.length < 2) return;
      
      const latest = mp.priceHistory[mp.priceHistory.length - 1].price;
      const previous = mp.priceHistory[mp.priceHistory.length - 2].price;
      const change = ((latest - previous) / previous) * 100;
      
      const country = countries.find((c) => c.id === mp.countryId);
      const material = materials.find((m) => m.id === mp.materialId);
      
      if (country && material) {
        changes.push({
          country: country.name,
          material: material.name,
          change,
          currentPrice: latest,
        });
      }
    });

    return changes.sort((a, b) => Math.abs(b.change) - Math.abs(a.change)).slice(0, 10);
  }, [marketPrices]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4">Market Data</h2>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Material to View Price History
          </label>
          <select
            value={selectedMaterial}
            onChange={(e) => setSelectedMaterial(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select material...</option>
            {materials.map((material) => (
              <option key={material.id} value={material.id}>
                {material.name}
              </option>
            ))}
          </select>
        </div>

        {selectedMaterial && priceHistory.length > 0 && (
          <div className="mt-4">
            <h3 className="font-semibold mb-2">Price History by Country</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="time" 
                  type="number"
                  scale="linear"
                  domain={['dataMin', 'dataMax']}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                {priceHistory.map((history, index) => (
                  <Line
                    key={history.country}
                    type="monotone"
                    dataKey="price"
                    data={history.data}
                    name={history.country}
                    stroke={`hsl(${index * 60}, 70%, 50%)`}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-bold mb-4">Top Price Movements</h3>
        <div className="space-y-2">
          {topPriceChanges.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No price data available</p>
          ) : (
            topPriceChanges.map((change, index) => (
              <div
                key={index}
                className="flex justify-between items-center p-3 bg-gray-50 rounded border"
              >
                <div>
                  <span className="font-semibold">{change.material}</span>
                  <span className="text-sm text-gray-600 ml-2">in {change.country}</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold">${change.currentPrice.toFixed(2)}</div>
                  <div
                    className={`text-sm ${
                      change.change >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {change.change >= 0 ? '+' : ''}
                    {change.change.toFixed(2)}%
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
