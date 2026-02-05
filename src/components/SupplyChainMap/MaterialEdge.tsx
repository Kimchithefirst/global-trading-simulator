import { memo } from 'react';
import { EdgeProps, getBezierPath } from 'reactflow';
import { materials } from '../../data/materials';

interface MaterialEdgeData {
  materialId: string;
  quantity: number;
  label?: string;
}

function MaterialEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  markerEnd,
}: EdgeProps<MaterialEdgeData>) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const material = data?.materialId ? materials.find((m) => m.id === data.materialId) : null;
  const materialTypeColors: Record<string, string> = {
    metal: '#3b82f6', // blue
    agricultural: '#10b981', // green
    energy: '#f59e0b', // amber
    chemical: '#8b5cf6', // purple
  };

  const edgeColor = material ? materialTypeColors[material.type] || '#6b7280' : '#6b7280';
  const label = data?.label || (material ? `${material.name} (${data?.quantity || 1})` : '');

  return (
    <>
      <path
        id={id}
        style={{
          stroke: edgeColor,
          strokeWidth: 2,
        }}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={markerEnd}
      />
      {label && (
        <text
          x={labelX}
          y={labelY}
          className="react-flow__edge-text"
          textAnchor="middle"
          alignmentBaseline="middle"
          style={{
            fontSize: '10px',
            fill: edgeColor,
            fontWeight: 'bold',
            pointerEvents: 'none',
            background: 'white',
          }}
        >
          {label}
        </text>
      )}
    </>
  );
}

export default memo(MaterialEdge);
