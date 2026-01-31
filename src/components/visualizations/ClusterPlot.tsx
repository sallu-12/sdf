import { useMemo } from "react";
import { ClusterPoint, Centroid, CLUSTER_COLORS } from "@/lib/ml/kMeans";

interface ClusterPlotProps {
  points: ClusterPoint[];
  centroids: Centroid[];
  width?: number;
  height?: number;
  padding?: number;
  showCentroidHistory?: boolean;
  centroidHistory?: Centroid[][];
}

export function ClusterPlot({
  points,
  centroids,
  width = 500,
  height = 400,
  padding = 40,
  showCentroidHistory = false,
  centroidHistory = [],
}: ClusterPlotProps) {
  const scales = useMemo(() => {
    const plotWidth = width - padding * 2;
    const plotHeight = height - padding * 2;

    return {
      xScale: (x: number) => padding + (x / 100) * plotWidth,
      yScale: (y: number) => height - padding - (y / 100) * plotHeight,
    };
  }, [width, height, padding]);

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

      {/* Centroid Movement Trails */}
      {showCentroidHistory && centroidHistory.length > 1 && centroids.map((_, centroidIdx) => {
        const pathPoints = centroidHistory
          .map((step) => step[centroidIdx])
          .filter(Boolean)
          .map((c) => `${scales.xScale(c.x)},${scales.yScale(c.y)}`);

        if (pathPoints.length < 2) return null;

        return (
          <path
            key={`trail-${centroidIdx}`}
            d={`M ${pathPoints.join(" L ")}`}
            fill="none"
            stroke={CLUSTER_COLORS[centroidIdx % CLUSTER_COLORS.length]}
            strokeWidth={2}
            strokeDasharray="4,4"
            opacity={0.5}
          />
        );
      })}

      {/* Data Points */}
      {points.map((point, i) => (
        <circle
          key={i}
          cx={scales.xScale(point.x)}
          cy={scales.yScale(point.y)}
          r={5}
          fill={point.cluster !== undefined 
            ? CLUSTER_COLORS[point.cluster % CLUSTER_COLORS.length]
            : "hsl(var(--muted-foreground))"
          }
          fillOpacity={0.7}
          stroke={point.cluster !== undefined 
            ? CLUSTER_COLORS[point.cluster % CLUSTER_COLORS.length]
            : "hsl(var(--muted-foreground))"
          }
          strokeWidth={1.5}
          className="transition-all duration-300"
          style={{
            animation: `scaleIn 0.2s ease-out ${i * 5}ms forwards`,
            opacity: 0,
          }}
        />
      ))}

      {/* Centroids */}
      {centroids.map((centroid, i) => (
        <g key={`centroid-${i}`}>
          {/* Centroid outer ring */}
          <circle
            cx={scales.xScale(centroid.x)}
            cy={scales.yScale(centroid.y)}
            r={15}
            fill="none"
            stroke={CLUSTER_COLORS[i % CLUSTER_COLORS.length]}
            strokeWidth={2}
            opacity={0.5}
            className="animate-pulse-soft"
          />
          {/* Centroid inner */}
          <circle
            cx={scales.xScale(centroid.x)}
            cy={scales.yScale(centroid.y)}
            r={8}
            fill={CLUSTER_COLORS[i % CLUSTER_COLORS.length]}
            stroke="hsl(var(--background))"
            strokeWidth={3}
            className="transition-all duration-500"
          />
          {/* Centroid cross */}
          <path
            d={`M ${scales.xScale(centroid.x) - 4} ${scales.yScale(centroid.y)} 
                L ${scales.xScale(centroid.x) + 4} ${scales.yScale(centroid.y)}
                M ${scales.xScale(centroid.x)} ${scales.yScale(centroid.y) - 4}
                L ${scales.xScale(centroid.x)} ${scales.yScale(centroid.y) + 4}`}
            stroke="white"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </g>
      ))}

      {/* Legend */}
      <g transform={`translate(${width - padding - 80}, ${padding + 10})`}>
        {centroids.map((_, i) => (
          <g key={i} transform={`translate(0, ${i * 20})`}>
            <circle
              cx={8}
              cy={0}
              r={5}
              fill={CLUSTER_COLORS[i % CLUSTER_COLORS.length]}
            />
            <text
              x={20}
              y={4}
              className="text-xs fill-foreground font-medium"
            >
              Cluster {i + 1}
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
      `}</style>
    </svg>
  );
}
