import { useState } from 'react';
import { countries } from '../../data/countries';
import { Material, Country } from '../../types';

interface MaterialSelectorProps {
  onSelectMaterial: (materialId: string, countryId: string) => void;
  selectedMaterials?: { materialId: string; countryId: string }[];
}

export default function MaterialSelector({ onSelectMaterial, selectedMaterials = [] }: MaterialSelectorProps) {
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [filterType, setFilterType] = useState<string>('all');

  const materialTypes: Material['type'][] = ['metal', 'agricultural', 'energy', 'chemical'];

  const filteredMaterials = selectedCountry
    ? selectedCountry.materials.filter((m) => filterType === 'all' || m.type === filterType)
    : [];

  const isSelected = (materialId: string, countryId: string) => {
    return selectedMaterials.some(
      (sm) => sm.materialId === materialId && sm.countryId === countryId
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-4">Select Raw Materials</h2>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Country
        </label>
        <select
          value={selectedCountry?.id || ''}
          onChange={(e) => {
            const country = countries.find((c) => c.id === e.target.value);
            setSelectedCountry(country || null);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Choose a country...</option>
          {countries.map((country) => (
            <option key={country.id} value={country.id}>
              {country.name} ({country.region})
            </option>
          ))}
        </select>
      </div>

      {selectedCountry && (
        <>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Type
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilterType('all')}
                className={`px-3 py-1 rounded ${
                  filterType === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All
              </button>
              {materialTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-3 py-1 rounded capitalize ${
                    filterType === type
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-lg">
              Available Materials in {selectedCountry.name}
            </h3>
            {filteredMaterials.length === 0 ? (
              <p className="text-gray-500">No materials available for this filter.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredMaterials.map((material) => {
                  const isMatSelected = isSelected(material.id, selectedCountry.id);
                  return (
                    <div
                      key={material.id}
                      className={`border rounded-lg p-3 cursor-pointer transition-all ${
                        isMatSelected
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 hover:border-blue-300 hover:bg-gray-50'
                      }`}
                      onClick={() => onSelectMaterial(material.id, selectedCountry.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{material.name}</h4>
                          <p className="text-sm text-gray-600 capitalize">{material.type}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">${material.baseCost}</p>
                          <p className="text-xs text-gray-500">
                            Quality: {material.quality}/10
                          </p>
                          <p className="text-xs text-gray-500 capitalize">
                            {material.availability}
                          </p>
                        </div>
                      </div>
                      {isMatSelected && (
                        <div className="mt-2 text-sm text-blue-600 font-medium">
                          ✓ Selected
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
