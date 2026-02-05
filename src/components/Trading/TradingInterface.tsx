import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { useMarketStore } from '../../store/marketStore';
import { countries } from '../../data/countries';
import { materials } from '../../data/materials';
import { TradeOrder } from '../../types';

export default function TradingInterface() {
  const { company, placeOrder } = useStore();
  const { marketPrices } = useMarketStore();
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('1');
  const [destinationCountry, setDestinationCountry] = useState<string>('usa');

  if (!company) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 text-center text-gray-500">
        Create a company first to start trading
      </div>
    );
  }

  const availableMaterials = selectedCountry
    ? countries.find((c) => c.id === selectedCountry)?.materials || []
    : [];

  const selectedMaterialData = materials.find((m) => m.id === selectedMaterial);
  const marketKey = `${selectedCountry}-${selectedMaterial}`;
  const marketPrice = marketPrices[marketKey];
  const unitPrice = marketPrice?.currentPrice || selectedMaterialData?.baseCost || 0;
  const totalPrice = parseFloat(quantity) * unitPrice;

  const handlePlaceOrder = () => {
    if (!selectedCountry || !selectedMaterial || !quantity || parseFloat(quantity) <= 0) {
      alert('Please fill in all fields');
      return;
    }

    if (totalPrice > company.budget) {
      alert('Insufficient funds');
      return;
    }

    const order: TradeOrder = {
      id: `order-${Date.now()}`,
      materialId: selectedMaterial,
      quantity: parseFloat(quantity),
      sourceCountryId: selectedCountry,
      destinationCountryId: destinationCountry,
      price: unitPrice,
      status: 'pending',
      orderTime: Date.now(),
      deliveryTime: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    };

    placeOrder(order);
    
    // Reset form
    setSelectedCountry('');
    setSelectedMaterial('');
    setQuantity('1');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4">Place Trade Order</h2>
        
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source Country
              </label>
              <select
                value={selectedCountry}
                onChange={(e) => {
                  setSelectedCountry(e.target.value);
                  setSelectedMaterial('');
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select country...</option>
                {countries.map((country) => (
                  <option key={country.id} value={country.id}>
                    {country.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Destination Country
              </label>
              <select
                value={destinationCountry}
                onChange={(e) => setDestinationCountry(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {countries.map((country) => (
                  <option key={country.id} value={country.id}>
                    {country.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Material
            </label>
            <select
              value={selectedMaterial}
              onChange={(e) => setSelectedMaterial(e.target.value)}
              disabled={!selectedCountry}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
            >
              <option value="">Select material...</option>
              {availableMaterials.map((material) => (
                <option key={material.id} value={material.id}>
                  {material.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min="0.1"
              step="0.1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {selectedMaterial && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700">Unit Price:</span>
                <span className="font-semibold">${unitPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700">Quantity:</span>
                <span className="font-semibold">{quantity}</span>
              </div>
              <div className="flex justify-between items-center border-t border-blue-300 pt-2">
                <span className="text-gray-700 font-semibold">Total Cost:</span>
                <span className="font-bold text-lg">${totalPrice.toFixed(2)}</span>
              </div>
              {marketPrice && (
                <div className="mt-2 text-xs text-gray-600">
                  Market: Demand {marketPrice.demand}% | Supply {marketPrice.supply}%
                </div>
              )}
            </div>
          )}

          <button
            onClick={handlePlaceOrder}
            disabled={!selectedCountry || !selectedMaterial || totalPrice > company.budget}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Place Order (${totalPrice.toFixed(2)})
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-bold mb-4">Active Orders</h3>
        {company.orders.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No active orders</p>
        ) : (
          <div className="space-y-2">
            {company.orders.map((order) => {
              const material = materials.find((m) => m.id === order.materialId);
              const sourceCountry = countries.find((c) => c.id === order.sourceCountryId);
              const destCountry = countries.find((c) => c.id === order.destinationCountryId);
              
              return (
                <div
                  key={order.id}
                  className="p-3 border rounded-lg bg-gray-50"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-semibold">{material?.name}</span>
                      <span className="text-sm text-gray-600 ml-2">
                        {order.quantity} units
                      </span>
                      <div className="text-sm text-gray-500 mt-1">
                        {sourceCountry?.name} → {destCountry?.name}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">${(order.price * order.quantity).toFixed(2)}</div>
                      <div className={`text-xs px-2 py-1 rounded mt-1 ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'in-transit' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.status}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
