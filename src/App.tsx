import { useEffect, useState } from 'react';
import { useStore } from './store/useStore';
import { Company } from './types';
import CompanySetup from './components/CompanySetup/CompanySetup';
import ProductDesigner from './components/ProductDesigner/ProductDesigner';
import SupplyChainMap from './components/SupplyChainMap/SupplyChainMap';
import WorldMap from './components/WorldMap/WorldMap';
import TradingInterface from './components/Trading/TradingInterface';
import MarketData from './components/MarketData/MarketData';
import GameControls from './components/GameControls/GameControls';
import MarketingDashboard from './components/Marketing/MarketingDashboard';

function App() {
  const { company, setCompany } = useStore();
  const [activeTab, setActiveTab] = useState<'setup' | 'design' | 'trading' | 'world-map' | 'market' | 'map' | 'marketing'>('setup');

  // Load company from localStorage on mount
  useEffect(() => {
    const savedCompany = localStorage.getItem('supplyChainCompany');
    if (savedCompany) {
      try {
        const parsedCompany: Company = JSON.parse(savedCompany);
        // Ensure all required fields have default values for backward compatibility
        const companyWithDefaults: Company = {
          ...parsedCompany,
          inventory: parsedCompany.inventory || [],
          orders: parsedCompany.orders || [],
          totalRevenue: parsedCompany.totalRevenue || 0,
          totalExpenses: parsedCompany.totalExpenses || 0,
          marketingCampaigns: parsedCompany.marketingCampaigns || [],
          totalMarketingSpend: parsedCompany.totalMarketingSpend || 0,
          products: parsedCompany.products.map(p => ({
            ...p,
            marketingBudget: p.marketingBudget || 0,
            brandAwareness: p.brandAwareness || 0,
            sales: p.sales || 0,
            demand: p.demand || 0,
          })),
        };
        setCompany(companyWithDefaults);
        setActiveTab('design');
      } catch (error) {
        console.error('Failed to load company from localStorage:', error);
      }
    }
  }, [setCompany]);

  // Save company to localStorage whenever it changes
  useEffect(() => {
    if (company) {
      localStorage.setItem('supplyChainCompany', JSON.stringify(company));
    }
  }, [company]);

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-3xl font-bold text-gray-900">Global Trading Simulator</h1>
          <p className="text-gray-600 mt-1">Comprehensive supply chain and international trading simulation</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!company ? (
          <div className="max-w-2xl mx-auto">
            <CompanySetup />
          </div>
        ) : (
          <>
            {/* Game Controls */}
            <div className="mb-6">
              <GameControls />
            </div>

            {/* Company Stats */}
            <div className="mb-6 bg-white rounded-lg shadow-md p-4">
              <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Budget</div>
                  <div className="text-xl font-bold">${(company.budget || 0).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Total Revenue</div>
                  <div className="text-xl font-bold text-green-600">${(company.totalRevenue || 0).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Total Expenses</div>
                  <div className="text-xl font-bold text-red-600">${(company.totalExpenses || 0).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Active Orders</div>
                  <div className="text-xl font-bold">{(company.orders || []).length}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Marketing Spend</div>
                  <div className="text-xl font-bold text-purple-600">${(company.totalMarketingSpend || 0).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Active Campaigns</div>
                  <div className="text-xl font-bold">{(company.marketingCampaigns || []).filter(c => c.status === 'active').length}</div>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="mb-6 border-b border-gray-200">
              <nav className="-mb-px flex space-x-8 overflow-x-auto">
                <button
                  onClick={() => setActiveTab('design')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === 'design'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Product Designer
                </button>
                <button
                  onClick={() => setActiveTab('trading')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === 'trading'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Trading
                </button>
                <button
                  onClick={() => setActiveTab('world-map')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === 'world-map'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  World Map
                </button>
                <button
                  onClick={() => setActiveTab('market')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === 'market'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Market Data
                </button>
                <button
                  onClick={() => setActiveTab('marketing')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === 'marketing'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Marketing
                </button>
                <button
                  onClick={() => setActiveTab('map')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === 'map'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Supply Chain
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'design' && (
              <div className="max-w-4xl mx-auto">
                <CompanySetup />
                <div className="mt-6">
                  <ProductDesigner />
                </div>
              </div>
            )}

            {activeTab === 'trading' && (
              <div className="max-w-4xl mx-auto">
                <TradingInterface />
              </div>
            )}

            {activeTab === 'world-map' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div style={{ height: 'calc(100vh - 300px)', minHeight: '800px' }}>
                  <WorldMap />
                </div>
              </div>
            )}

            {activeTab === 'market' && (
              <div className="max-w-6xl mx-auto">
                <MarketData />
              </div>
            )}

            {activeTab === 'marketing' && (
              <div className="max-w-6xl mx-auto">
                <MarketingDashboard />
              </div>
            )}

            {activeTab === 'map' && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold mb-4">Supply Chain Visualization</h2>
                <div style={{ height: '600px' }}>
                  <SupplyChainMap />
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-gray-500 text-sm">
            Global Trading Simulator - Comprehensive Supply Chain & International Trading
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
