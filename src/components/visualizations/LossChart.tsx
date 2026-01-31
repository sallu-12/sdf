import { useMemo } from "react";

interface LossChartProps {
  lossHistory: number[];
  currentIteration: number;
  width?: number;
  height?: number;
  padding?: number;
}

export function LossChart({
  lossHistory,
  currentIteration,
  width = 400,
  height = 200,
  padding = 40,
}: LossChartProps) {
  const pathData = useMemo(() => {
    if (lossHistory.length < 2) return "";

    const plotWidth = width - padding * 2;
    const plotHeight = height - padding * 2;

    const maxLoss = Math.max(...lossHistory) * 1.1;
    const minLoss = 0;

    const points = lossHistory.map((loss, i) => {
      const x = padding + (i / (lossHistory.length - 1)) * plotWidth;
      const y = height - padding - ((loss - minLoss) / (maxLoss - minLoss)) * plotHeight;
      return `${x},${y}`;
    });

    return `M ${points.join(" L ")}`;
  }, [lossHistory, width, height, padding]);

  const areaPath = useMemo(() => {
    if (lossHistory.length < 2) return "";

    const plotWidth = width - padding * 2;
    const plotHeight = height - padding * 2;

    const maxLoss = Math.max(...lossHistory) * 1.1;
    const minLoss = 0;

    const points = lossHistory.map((loss, i) => {
      const x = padding + (i / (lossHistory.length - 1)) * plotWidth;
      const y = height - padding - ((loss - minLoss) / (maxLoss - minLoss)) * plotHeight;
      return `${x},${y}`;
    });

    const firstX = padding;
    const lastX = padding + plotWidth;
    const bottomY = height - padding;

    return `M ${firstX},${bottomY} L ${points.join(" L ")} L ${lastX},${bottomY} Z`;
  }, [lossHistory, width, height, padding]);

  const currentPoint = useMemo(() => {
    if (lossHistory.length === 0) return null;

    const plotWidth = width - padding * 2;
    const plotHeight = height - padding * 2;

    const maxLoss = Math.max(...lossHistory) * 1.1;
    const minLoss = 0;

    const idx = Math.min(currentIteration, lossHistory.length - 1);
    const x = padding + (idx / Math.max(lossHistory.length - 1, 1)) * plotWidth;
    const y = height - padding - ((lossHistory[idx] - minLoss) / (maxLoss - minLoss)) * plotHeight;

    return { x, y, loss: lossHistory[idx] };
  }, [lossHistory, currentIteration, width, height, padding]);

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

      {/* Gradient Definition */}
      <defs>
        <linearGradient id="lossGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="hsl(var(--warning))" stopOpacity="0.3" />
          <stop offset="100%" stopColor="hsl(var(--warning))" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Area under curve */}
      {areaPath && (
        <path
          d={areaPath}
          fill="url(#lossGradient)"
          className="transition-all duration-300"
        />
      )}

      {/* Loss curve */}
      {pathData && (
        <path
          d={pathData}
          fill="none"
          stroke="hsl(var(--warning))"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-300"
        />
      )}

      {/* Current point indicator */}
      {currentPoint && (
        <g>
          <circle
            cx={currentPoint.x}
            cy={currentPoint.y}
            r={6}
            fill="hsl(var(--warning))"
            stroke="hsl(var(--background))"
            strokeWidth={2}
            className="animate-pulse-soft"
          />
          {/* Tooltip */}
          <g transform={`translate(${currentPoint.x}, ${currentPoint.y - 20})`}>
            <rect
              x={-35}
              y={-12}
              width={70}
              height={20}
              rx={4}
              fill="hsl(var(--foreground))"
            />
            <text
              textAnchor="middle"
              y={3}
              className="text-xs fill-background font-mono font-medium"
            >
              {currentPoint.loss.toFixed(2)}
            </text>
          </g>
        </g>
      )}

      {/* Axes Labels */}
      <text
        x={width / 2}
        y={height - 5}
        textAnchor="middle"
        className="text-xs fill-muted-foreground font-medium"
      >
        Iteration
      </text>
      <text
        x={10}
        y={height / 2}
        textAnchor="middle"
        transform={`rotate(-90, 10, ${height / 2})`}
        className="text-xs fill-muted-foreground font-medium"
      >
        Loss (MSE)
      </text>

      {/* Title */}
      <text
        x={width / 2}
        y={20}
        textAnchor="middle"
        className="text-sm fill-foreground font-semibold"
      >
        Loss Curve
      </text>
    </svg>
  );
}
