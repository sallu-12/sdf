import { useMemo } from "react";
import { DataPoint } from "@/lib/ml/linearRegression";

interface ScatterPlotProps {
  data: DataPoint[];
  regressionLine?: { slope: number; intercept: number } | null;
  width?: number;
  height?: number;
  padding?: number;
  showGrid?: boolean;
  animateLine?: boolean;
}

export function ScatterPlot({
  data,
  regressionLine,
  width = 500,
  height = 400,
  padding = 40,
  showGrid = true,
  animateLine = true,
}: ScatterPlotProps) {
  const scales = useMemo(() => {
    if (data.length === 0) {
      return { xScale: (x: number) => x, yScale: (y: number) => y, xDomain: [0, 100], yDomain: [0, 100] };
    }

    const xValues = data.map((d) => d.x);
    const yValues = data.map((d) => d.y);

    const xMin = Math.min(...xValues) - 5;
    const xMax = Math.max(...xValues) + 5;
    const yMin = Math.min(...yValues) - 5;
    const yMax = Math.max(...yValues) + 5;

    const plotWidth = width - padding * 2;
    const plotHeight = height - padding * 2;

    return {
      xScale: (x: number) => padding + ((x - xMin) / (xMax - xMin)) * plotWidth,
      yScale: (y: number) => height - padding - ((y - yMin) / (yMax - yMin)) * plotHeight,
      xDomain: [xMin, xMax],
      yDomain: [yMin, yMax],
    };
  }, [data, width, height, padding]);

  const gridLines = useMemo(() => {
    const lines = [];
    const numLines = 5;

    for (let i = 0; i <= numLines; i++) {
      const xVal = scales.xDomain[0] + (scales.xDomain[1] - scales.xDomain[0]) * (i / numLines);
      const yVal = scales.yDomain[0] + (scales.yDomain[1] - scales.yDomain[0]) * (i / numLines);

      lines.push({
        x: scales.xScale(xVal),
        y: scales.yScale(yVal),
        xLabel: xVal.toFixed(0),
        yLabel: yVal.toFixed(0),
      });
    }

    return lines;
  }, [scales]);

  const lineCoords = useMemo(() => {
    if (!regressionLine) return null;

    const x1 = scales.xDomain[0];
    const x2 = scales.xDomain[1];
    const y1 = regressionLine.slope * x1 + regressionLine.intercept;
    const y2 = regressionLine.slope * x2 + regressionLine.intercept;

    return {
      x1: scales.xScale(x1),
      y1: scales.yScale(y1),
      x2: scales.xScale(x2),
      y2: scales.yScale(y2),
    };
  }, [regressionLine, scales]);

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

      {/* Grid Lines */}
      {showGrid && gridLines.map((line, i) => (
        <g key={i}>
          {/* Vertical grid lines */}
          <line
            x1={line.x}
            y1={padding}
            x2={line.x}
            y2={height - padding}
            stroke="hsl(var(--border))"
            strokeWidth={1}
            strokeDasharray="4,4"
          />
          {/* Horizontal grid lines */}
          <line
            x1={padding}
            y1={line.y}
            x2={width - padding}
            y2={line.y}
            stroke="hsl(var(--border))"
            strokeWidth={1}
            strokeDasharray="4,4"
          />
          {/* X-axis labels */}
          <text
            x={line.x}
            y={height - padding + 20}
            textAnchor="middle"
            className="text-xs fill-muted-foreground font-mono"
          >
            {line.xLabel}
          </text>
          {/* Y-axis labels */}
          <text
            x={padding - 10}
            y={line.y + 4}
            textAnchor="end"
            className="text-xs fill-muted-foreground font-mono"
          >
            {line.yLabel}
          </text>
        </g>
      ))}

      {/* Data Points */}
      {data.map((point, i) => (
        <circle
          key={i}
          cx={scales.xScale(point.x)}
          cy={scales.yScale(point.y)}
          r={5}
          fill="hsl(var(--regression))"
          fillOpacity={0.7}
          stroke="hsl(var(--regression))"
          strokeWidth={1.5}
          className="transition-all duration-200 hover:r-7"
          style={{
            animation: `scaleIn 0.3s ease-out ${i * 10}ms forwards`,
            opacity: 0,
          }}
        />
      ))}

      {/* Regression Line */}
      {lineCoords && (
        <line
          x1={lineCoords.x1}
          y1={lineCoords.y1}
          x2={lineCoords.x2}
          y2={lineCoords.y2}
          stroke="hsl(var(--destructive))"
          strokeWidth={3}
          strokeLinecap="round"
          style={animateLine ? {
            strokeDasharray: 1000,
            strokeDashoffset: 1000,
            animation: "drawLine 1s ease-out forwards",
          } : undefined}
        />
      )}

      {/* Axis Labels */}
      <text
        x={width / 2}
        y={height - 5}
        textAnchor="middle"
        className="text-sm fill-foreground font-medium"
      >
        Feature X
      </text>
      <text
        x={15}
        y={height / 2}
        textAnchor="middle"
        transform={`rotate(-90, 15, ${height / 2})`}
        className="text-sm fill-foreground font-medium"
      >
        Target Y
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
