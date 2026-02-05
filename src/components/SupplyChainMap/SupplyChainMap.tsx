import { useMemo, useCallback, useEffect } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Connection,
  addEdge,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useStore } from '../../store/useStore';
import { countries } from '../../data/countries';
import { materials } from '../../data/materials';
import CountryNode from './CountryNode';
import MaterialEdge from './MaterialEdge';
import { calculateProductCosts } from '../../utils/calculations';

const nodeTypes = {
  country: CountryNode,
};

const edgeTypes = {
  material: MaterialEdge,
};

export default function SupplyChainMap() {
  const { company, selectedProduct } = useStore();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Generate nodes and edges based on selected product
  const flowData = useMemo(() => {
    if (!selectedProduct || !company) {
      // Show all countries if no product selected
      const countryNodes: Node[] = countries.map((country) => ({
        id: country.id,
        type: 'country',
        position: country.coordinates,
        data: {
          country,
          isManufacturing: false,
        },
      }));

      return { nodes: countryNodes, edges: [] };
    }

    // Get unique countries involved in the product
    const involvedCountryIds = new Set<string>();
    selectedProduct.materials.forEach((material) => {
      involvedCountryIds.add(material.sourceCountryId);
    });
    // Add manufacturing country (default to USA for now)
    const manufacturingCountryId = 'usa';
    involvedCountryIds.add(manufacturingCountryId);

    // Create nodes for involved countries
    const countryNodes: Node[] = [];
    for (const countryId of involvedCountryIds) {
      const country = countries.find((c) => c.id === countryId);
      if (country) {
        countryNodes.push({
          id: country.id,
          type: 'country' as const,
          position: country.coordinates,
          data: {
            country,
            isManufacturing: countryId === manufacturingCountryId,
          },
        });
      }
    }

    // Create edges for material flows
    const materialEdges: Edge[] = selectedProduct.materials.map((productMaterial, index) => {
      const material = materials.find((m) => m.id === productMaterial.materialId);
      return {
        id: `edge-${productMaterial.materialId}-${productMaterial.sourceCountryId}-${index}`,
        source: productMaterial.sourceCountryId,
        target: manufacturingCountryId,
        type: 'material',
        animated: true,
        data: {
          materialId: productMaterial.materialId,
          quantity: productMaterial.quantity,
          label: material ? `${material.name} (${productMaterial.quantity})` : '',
        },
        style: {
          strokeWidth: 2,
        },
      };
    });

    return { nodes: countryNodes, edges: materialEdges };
  }, [selectedProduct, company]);

  // Update nodes and edges when flowData changes
  useEffect(() => {
    setNodes(flowData.nodes);
    setEdges(flowData.edges);
  }, [flowData, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const costBreakdown = selectedProduct
    ? calculateProductCosts(selectedProduct)
    : null;

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex-1 border border-gray-300 rounded-lg overflow-hidden">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          fitView
        >
          <Background />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>

      {selectedProduct && costBreakdown && (
        <div className="mt-4 bg-white rounded-lg shadow-md p-4">
          <h3 className="text-lg font-bold mb-2">Cost Breakdown for {selectedProduct.name}</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-gray-600">Material Costs</div>
              <div className="font-semibold">${costBreakdown.materialCosts.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-gray-600">Shipping Costs</div>
              <div className="font-semibold">${costBreakdown.shippingCosts.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-gray-600">Manufacturing</div>
              <div className="font-semibold">${costBreakdown.manufacturingCost.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-gray-600">Total Cost</div>
              <div className="font-semibold">${costBreakdown.totalCost.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-gray-600">Target Price</div>
              <div className="font-semibold">${selectedProduct.targetPrice.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-gray-600">Profit</div>
              <div className={`font-semibold ${costBreakdown.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${costBreakdown.profit.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-gray-600">Profit Margin</div>
              <div className={`font-semibold ${costBreakdown.profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {costBreakdown.profitMargin.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-gray-600">Shipping Time</div>
              <div className="font-semibold">{costBreakdown.shippingTime} days</div>
            </div>
          </div>
        </div>
      )}

      {!selectedProduct && (
        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
          <p className="text-blue-800">
            Select a product from the Product Designer to visualize its supply chain
          </p>
        </div>
      )}
    </div>
  );
}
