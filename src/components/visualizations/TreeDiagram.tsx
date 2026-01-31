import { useMemo } from "react";
import { TreeNode, CLASS_COLORS } from "@/lib/ml/decisionTree";

interface TreeDiagramProps {
  tree: TreeNode | null;
  width?: number;
  height?: number;
}

interface NodePosition {
  node: TreeNode;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

export function TreeDiagram({
  tree,
  width = 600,
  height = 300,
}: TreeDiagramProps) {
  const nodePositions = useMemo(() => {
    if (!tree) return [];

    const positions: NodePosition[] = [];
    const levelHeight = 70;
    const nodeSpacing = 50;

    function calculateWidth(node: TreeNode): number {
      if (node.isLeaf) return 1;
      const leftWidth = node.left ? calculateWidth(node.left) : 0;
      const rightWidth = node.right ? calculateWidth(node.right) : 0;
      return leftWidth + rightWidth;
    }

    function traverse(
      node: TreeNode,
      x: number,
      y: number,
      availableWidth: number,
      parentX?: number,
      parentY?: number
    ) {
      positions.push({ node, x, y, parentX, parentY });

      const childY = y + levelHeight;
      
      if (node.left) {
        const leftWidth = calculateWidth(node.left);
        const totalChildren = leftWidth + (node.right ? calculateWidth(node.right) : 0);
        const leftX = x - (availableWidth / 2) * (1 - leftWidth / totalChildren);
        traverse(node.left, leftX, childY, availableWidth / 2, x, y);
      }

      if (node.right) {
        const rightWidth = calculateWidth(node.right);
        const totalChildren = (node.left ? calculateWidth(node.left) : 0) + rightWidth;
        const rightX = x + (availableWidth / 2) * (1 - rightWidth / totalChildren);
        traverse(node.right, rightX, childY, availableWidth / 2, x, y);
      }
    }

    traverse(tree, width / 2, 40, width - 100);

    return positions;
  }, [tree, width]);

  if (!tree) {
    return (
      <div className="flex items-center justify-center h-[300px] text-muted-foreground">
        No tree to display
      </div>
    );
  }

  return (
    <svg width={width} height={height} className="overflow-visible">
      {/* Edges */}
      {nodePositions.map((pos, i) => 
        pos.parentX !== undefined && pos.parentY !== undefined && (
          <line
            key={`edge-${i}`}
            x1={pos.parentX}
            y1={pos.parentY + 20}
            x2={pos.x}
            y2={pos.y - 20}
            stroke="hsl(var(--border))"
            strokeWidth={2}
            style={{
              strokeDasharray: 100,
              strokeDashoffset: 100,
              animation: `drawLine 0.3s ease-out ${i * 50}ms forwards`,
            }}
          />
        )
      )}

      {/* Nodes */}
      {nodePositions.map((pos, i) => {
        const { node, x, y } = pos;
        const nodeWidth = node.isLeaf ? 60 : 80;
        const nodeHeight = 40;

        return (
          <g
            key={`node-${i}`}
            style={{
              animation: `scaleIn 0.3s ease-out ${i * 50}ms forwards`,
              opacity: 0,
            }}
          >
            {/* Node Background */}
            <rect
              x={x - nodeWidth / 2}
              y={y - nodeHeight / 2}
              width={nodeWidth}
              height={nodeHeight}
              rx={node.isLeaf ? 20 : 8}
              fill={node.isLeaf 
                ? CLASS_COLORS[node.label! % CLASS_COLORS.length]
                : "hsl(var(--card))"
              }
              stroke={node.isLeaf 
                ? CLASS_COLORS[node.label! % CLASS_COLORS.length]
                : "hsl(var(--tree))"
              }
              strokeWidth={2}
              className="transition-all duration-200"
            />

            {/* Node Content */}
            {node.isLeaf ? (
              <text
                x={x}
                y={y + 5}
                textAnchor="middle"
                className="text-sm fill-white font-semibold"
              >
                Class {node.label}
              </text>
            ) : (
              <>
                <text
                  x={x}
                  y={y - 2}
                  textAnchor="middle"
                  className="text-xs fill-foreground font-medium"
                >
                  X{node.featureIndex! + 1}
                </text>
                <text
                  x={x}
                  y={y + 12}
                  textAnchor="middle"
                  className="text-xs fill-muted-foreground font-mono"
                >
                  ≤ {node.threshold?.toFixed(1)}
                </text>
              </>
            )}

            {/* Sample count */}
            <text
              x={x}
              y={y + nodeHeight / 2 + 12}
              textAnchor="middle"
              className="text-[10px] fill-muted-foreground"
            >
              n={node.samples}
            </text>
          </g>
        );
      })}

      {/* Edge Labels */}
      {nodePositions.slice(1).map((pos, i) => {
        const isLeft = pos.x < pos.parentX!;
        const midX = (pos.x + pos.parentX!) / 2 + (isLeft ? -15 : 15);
        const midY = (pos.y + pos.parentY!) / 2;

        return (
          <text
            key={`label-${i}`}
            x={midX}
            y={midY}
            textAnchor="middle"
            className="text-xs fill-muted-foreground font-medium"
            style={{
              animation: `fadeIn 0.3s ease-out ${(i + 1) * 50 + 200}ms forwards`,
              opacity: 0,
            }}
          >
            {isLeft ? "Yes" : "No"}
          </text>
        );
      })}

      <style>{`
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes drawLine {
          to { stroke-dashoffset: 0; }
        }
        @keyframes fadeIn {
          to { opacity: 1; }
        }
      `}</style>
    </svg>
  );
}
