import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Company } from '../../types';

const industries = [
  'Electronics',
  'Automotive',
  'Textiles',
  'Food & Beverage',
  'Furniture',
  'Energy',
  'Chemicals',
  'Other',
];

export default function CompanySetup() {
  const { company, setCompany } = useStore();
  const [name, setName] = useState(company?.name || '');
  const [industry, setIndustry] = useState(company?.industry || '');
  const [budget, setBudget] = useState(company?.budget.toString() || '100000');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !industry) return;

    const newCompany: Company = {
      id: company?.id || `company-${Date.now()}`,
      name,
      industry,
      budget: parseFloat(budget) || 100000,
      products: company?.products || [],
      inventory: company?.inventory || [],
      orders: company?.orders || [],
      totalRevenue: company?.totalRevenue || 0,
      totalExpenses: company?.totalExpenses || 0,
      marketingCampaigns: company?.marketingCampaigns || [],
      totalMarketingSpend: company?.totalMarketingSpend || 0,
    };

    setCompany(newCompany);
    // Save to localStorage
    localStorage.setItem('supplyChainCompany', JSON.stringify(newCompany));
  };

  if (company) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-2xl font-bold mb-4">Your Company</h2>
        <div className="space-y-2">
          <p><span className="font-semibold">Name:</span> {company.name}</p>
          <p><span className="font-semibold">Industry:</span> {company.industry}</p>
          <p><span className="font-semibold">Budget:</span> ${company.budget.toLocaleString()}</p>
          <p><span className="font-semibold">Products:</span> {company.products.length}</p>
        </div>
        <button
          onClick={() => {
            localStorage.removeItem('supplyChainCompany');
            window.location.reload();
          }}
          className="mt-4 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Reset Company
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-2xl font-bold mb-4">Create Your Company</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Company Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label htmlFor="industry" className="block text-sm font-medium text-gray-700 mb-1">
            Industry
          </label>
          <select
            id="industry"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Select an industry</option>
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="budget" className="block text-sm font-medium text-gray-700 mb-1">
            Initial Budget ($)
          </label>
          <input
            id="budget"
            type="number"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            min="1000"
            step="1000"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Create Company
        </button>
      </form>
    </div>
  );
}
