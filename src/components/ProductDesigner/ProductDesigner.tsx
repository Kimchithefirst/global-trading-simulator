import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Product, ProductMaterial } from '../../types';
import { materials } from '../../data/materials';
import { countries } from '../../data/countries';
import MaterialSelector from '../MaterialSelector/MaterialSelector';

export default function ProductDesigner() {
  const { company, addProduct, updateProduct, selectedProduct, setSelectedProduct } = useStore();
  const [productName, setProductName] = useState(selectedProduct?.name || '');
  const [manufacturingCost, setManufacturingCost] = useState(
    selectedProduct?.manufacturingCost.toString() || '0'
  );
  const [targetPrice, setTargetPrice] = useState(
    selectedProduct?.targetPrice.toString() || '0'
  );
  const [selectedMaterials, setSelectedMaterials] = useState<ProductMaterial[]>(
    selectedProduct?.materials || []
  );

  const handleAddMaterial = (materialId: string, countryId: string) => {
    const existingIndex = selectedMaterials.findIndex(
      (m) => m.materialId === materialId && m.sourceCountryId === countryId
    );

    if (existingIndex >= 0) {
      // Update quantity if already exists
      const updated = [...selectedMaterials];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: updated[existingIndex].quantity + 1,
      };
      setSelectedMaterials(updated);
    } else {
      // Add new material
      setSelectedMaterials([
        ...selectedMaterials,
        {
          materialId,
          quantity: 1,
          sourceCountryId: countryId,
        },
      ]);
    }
  };

  const handleRemoveMaterial = (index: number) => {
    setSelectedMaterials(selectedMaterials.filter((_, i) => i !== index));
  };

  const handleUpdateMaterialQuantity = (index: number, quantity: number) => {
    const updated = [...selectedMaterials];
    updated[index] = { ...updated[index], quantity };
    setSelectedMaterials(updated);
  };

  const handleSaveProduct = () => {
    if (!productName || selectedMaterials.length === 0) {
      alert('Please provide a product name and select at least one material.');
      return;
    }

    const product: Product = {
      id: selectedProduct?.id || `product-${Date.now()}`,
      name: productName,
      materials: selectedMaterials,
      manufacturingCost: parseFloat(manufacturingCost) || 0,
      targetPrice: parseFloat(targetPrice) || 0,
    };

    if (selectedProduct) {
      updateProduct(selectedProduct.id, product);
    } else {
      addProduct(product);
    }

    // Reset form
    setProductName('');
    setManufacturingCost('0');
    setTargetPrice('0');
    setSelectedMaterials([]);
    setSelectedProduct(null);
  };

  const handleCancel = () => {
    setProductName('');
    setManufacturingCost('0');
    setTargetPrice('0');
    setSelectedMaterials([]);
    setSelectedProduct(null);
  };

  const getMaterialName = (materialId: string) => {
    return materials.find((m) => m.id === materialId)?.name || materialId;
  };

  const getCountryName = (countryId: string) => {
    return countries.find((c) => c.id === countryId)?.name || countryId;
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4">
          {selectedProduct ? 'Edit Product' : 'Design New Product'}
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Product Name
            </label>
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Smartphone, Car, Furniture"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Manufacturing Cost ($)
              </label>
              <input
                type="number"
                value={manufacturingCost}
                onChange={(e) => setManufacturingCost(e.target.value)}
                min="0"
                step="10"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Price ($)
              </label>
              <input
                type="number"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                min="0"
                step="10"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-2">Selected Materials</h3>
            {selectedMaterials.length === 0 ? (
              <p className="text-gray-500 text-sm">No materials selected yet.</p>
            ) : (
              <div className="space-y-2">
                {selectedMaterials.map((material, index) => (
                  <div
                    key={`${material.materialId}-${material.sourceCountryId}-${index}`}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded border"
                  >
                    <div className="flex-1">
                      <span className="font-semibold">{getMaterialName(material.materialId)}</span>
                      <span className="text-gray-600 ml-2">
                        from {getCountryName(material.sourceCountryId)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={material.quantity}
                        onChange={(e) =>
                          handleUpdateMaterialQuantity(index, parseFloat(e.target.value) || 0)
                        }
                        min="0.1"
                        step="0.1"
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                      />
                      <button
                        onClick={() => handleRemoveMaterial(index)}
                        className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSaveProduct}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              {selectedProduct ? 'Update Product' : 'Save Product'}
            </button>
            {selectedProduct && (
              <button
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>

      <MaterialSelector
        onSelectMaterial={handleAddMaterial}
        selectedMaterials={selectedMaterials.map((m) => ({
          materialId: m.materialId,
          countryId: m.sourceCountryId,
        }))}
      />

      {company && company.products.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-bold mb-4">Your Products</h3>
          <div className="space-y-2">
            {company.products.map((product) => (
              <div
                key={product.id}
                className={`p-3 border rounded hover:bg-gray-50 cursor-pointer ${
                  selectedProduct?.id === product.id ? 'border-blue-500 bg-blue-50' : ''
                }`}
                onClick={() => {
                  setSelectedProduct(product);
                  setProductName(product.name);
                  setManufacturingCost(product.manufacturingCost.toString());
                  setTargetPrice(product.targetPrice.toString());
                  setSelectedMaterials(product.materials);
                }}
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold">{product.name}</span>
                  <div className="flex gap-2 items-center">
                    <span className="text-sm text-gray-600">
                      {product.materials.length} materials
                    </span>
                    {selectedProduct?.id === product.id && (
                      <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded">
                        Selected for Map
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
