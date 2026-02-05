import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Country } from '../../types';

interface CountryNodeData {
  country: Country;
  isManufacturing: boolean;
}

function CountryNode({ data }: NodeProps<CountryNodeData>) {
  const { country, isManufacturing } = data;

  const regionColors: Record<string, string> = {
    'Asia': 'bg-blue-500',
    'North America': 'bg-green-500',
    'South America': 'bg-yellow-500',
    'Europe': 'bg-purple-500',
    'Africa': 'bg-orange-500',
    'Middle East': 'bg-red-500',
    'Oceania': 'bg-pink-500',
    'Europe/Asia': 'bg-indigo-500',
  };

  const bgColor = regionColors[country.region] || 'bg-gray-500';

  return (
    <div
      className={`${bgColor} text-white rounded-lg shadow-lg p-4 min-w-[150px] ${
        isManufacturing ? 'ring-4 ring-yellow-400' : ''
      }`}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3" />
      <div className="text-center">
        <div className="font-bold text-lg mb-1">{country.name}</div>
        <div className="text-xs opacity-90">{country.region}</div>
        {isManufacturing && (
          <div className="text-xs mt-1 bg-yellow-500 px-2 py-1 rounded">
            Manufacturing
          </div>
        )}
        <div className="text-xs mt-2 opacity-75">
          {country.materials.length} materials
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3" />
    </div>
  );
}

export default memo(CountryNode);
