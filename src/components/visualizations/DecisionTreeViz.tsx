import { useMemo } from "react";
import { TreeDataPoint, TreeNode, CLASS_COLORS, getSplitLines } from "@/lib/ml/decisionTree";

interface DecisionTreeVizProps {
  data: TreeDataPoint[];
  tree: TreeNode | null;
  width?: number;
  height?: number;
  padding?: number;
  showBoundaries?: boolean;
}

export function DecisionTreeViz({
  data,
  tree,
  width = 500,
  height = 400,
  padding = 40,
  showBoundaries = true,
}: DecisionTreeVizProps) {
  const scales = useMemo(() => {
    const plotWidth = width - padding * 2;
    const plotHeight = height - padding * 2;

    return {
      xScale: (x: number) => padding + (x / 100) * plotWidth,
      yScale: (y: number) => height - padding - (y / 100) * plotHeight,
    };
  }, [width, height, padding]);

  const splitLines = useMemo(() => {
    if (!tree) return [];
    return getSplitLines(tree, { minX: 0, maxX: 100, minY: 0, maxY: 100 });
  }, [tree]);

  return (
    <svg width={width} height={height} className="overflow-visible">
      {/* Background */}
      <rect
        x={padding}
        y={padding}
        width={width - padding * 2}
        height={height - padding * 2}
        fill="hsl(var(--muted) / 0.3)"
        rx={8}
      />

      {/* Grid */}
      {[0, 25, 50, 75, 100].map((val) => (
        <g key={val}>
          <line
            x1={scales.xScale(val)}
            y1={padding}
            x2={scales.xScale(val)}
            y2={height - padding}
            stroke="hsl(var(--border))"
            strokeWidth={1}
            strokeDasharray="4,4"
          />
          <line
            x1={padding}
            y1={scales.yScale(val)}
            x2={width - padding}
            y2={scales.yScale(val)}
            stroke="hsl(var(--border))"
            strokeWidth={1}
            strokeDasharray="4,4"
          />
        </g>
      ))}

      {/* Decision Boundaries */}
      {showBoundaries && splitLines.map((line, i) => (
        <line
          key={i}
          x1={scales.xScale(line.x1)}
          y1={scales.yScale(line.y1)}
          x2={scales.xScale(line.x2)}
          y2={scales.yScale(line.y2)}
          stroke="hsl(var(--tree))"
          strokeWidth={2}
          strokeDasharray={line.depth > 0 ? "8,4" : undefined}
          opacity={1 - line.depth * 0.2}
          style={{
            strokeDasharray: 200,
            strokeDashoffset: 200,
            animation: `drawLine 0.5s ease-out ${i * 100}ms forwards`,
          }}
        />
      ))}

      {/* Data Points */}
      {data.map((point, i) => (
        <g key={i}>
          <circle
            cx={scales.xScale(point.features[0])}
            cy={scales.yScale(point.features[1])}
            r={6}
            fill={CLASS_COLORS[point.label % CLASS_COLORS.length]}
            fillOpacity={0.8}
            stroke={CLASS_COLORS[point.label % CLASS_COLORS.length]}
            strokeWidth={2}
            className="transition-all duration-200"
            style={{
              animation: `scaleIn 0.2s ease-out ${i * 10}ms forwards`,
              opacity: 0,
            }}
          />
        </g>
      ))}

      {/* Legend */}
      <g transform={`translate(${width - padding - 70}, ${padding + 10})`}>
        {Array.from(new Set(data.map(d => d.label))).map((label, i) => (
          <g key={label} transform={`translate(0, ${i * 22})`}>
            <circle
              cx={8}
              cy={0}
              r={6}
              fill={CLASS_COLORS[label % CLASS_COLORS.length]}
            />
            <text
              x={22}
              y={4}
              className="text-xs fill-foreground font-medium"
            >
              Class {label}
            </text>
          </g>
        ))}
      </g>

      {/* Axis Labels */}
      <text
        x={width / 2}
        y={height - 5}
        textAnchor="middle"
        className="text-sm fill-foreground font-medium"
      >
        Feature 1
      </text>
      <text
        x={15}
        y={height / 2}
        textAnchor="middle"
        transform={`rotate(-90, 15, ${height / 2})`}
        className="text-sm fill-foreground font-medium"
      >
        Feature 2
      </text>

      <style>{`
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes drawLine {
          to { stroke-dashoffset: 0; }
        }
      `}</style>
    </svg>
  );
}
