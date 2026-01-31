// Pure JavaScript Decision Tree (Classification)

export interface TreeDataPoint {
  features: number[];
  label: number;
}

export interface TreeNode {
  id: string;
  featureIndex?: number;
  threshold?: number;
  label?: number;
  left?: TreeNode;
  right?: TreeNode;
  samples: number;
  depth: number;
  gini?: number;
  isLeaf: boolean;
}

export interface DecisionTreeState {
  root: TreeNode | null;
  maxDepth: number;
  totalNodes: number;
  accuracy: number;
}

// Generate 2D classification data
export function generateClassificationData(
  numPoints: number = 100,
  numClasses: number = 2
): TreeDataPoint[] {
  const data: TreeDataPoint[] = [];
  
  // Create separable clusters
  const clusterCenters = [
    { x: 30, y: 70 }, // Class 0
    { x: 70, y: 30 }, // Class 1
    { x: 70, y: 70 }, // Class 2
  ];

  const pointsPerClass = Math.floor(numPoints / numClasses);

  for (let c = 0; c < numClasses; c++) {
    const center = clusterCenters[c % clusterCenters.length];
    for (let i = 0; i < pointsPerClass; i++) {
      const x = center.x + (Math.random() - 0.5) * 40;
      const y = center.y + (Math.random() - 0.5) * 40;
      data.push({
        features: [x, y],
        label: c,
      });
    }
  }

  return data;
}

// Calculate Gini impurity
function giniImpurity(labels: number[]): number {
  if (labels.length === 0) return 0;
  
  const counts: Record<number, number> = {};
  labels.forEach(label => {
    counts[label] = (counts[label] || 0) + 1;
  });

  let gini = 1;
  Object.values(counts).forEach(count => {
    const prob = count / labels.length;
    gini -= prob * prob;
  });

  return gini;
}

// Find best split for a node
function findBestSplit(
  data: TreeDataPoint[],
  featureIndex: number
): { threshold: number; gain: number } | null {
  if (data.length < 2) return null;

  const values = data.map(d => d.features[featureIndex]).sort((a, b) => a - b);
  const labels = data.map(d => d.label);
  const parentGini = giniImpurity(labels);

  let bestGain = 0;
  let bestThreshold = values[0];

  // Try thresholds between consecutive unique values
  const uniqueValues = [...new Set(values)];
  
  for (let i = 0; i < uniqueValues.length - 1; i++) {
    const threshold = (uniqueValues[i] + uniqueValues[i + 1]) / 2;
    
    const leftLabels: number[] = [];
    const rightLabels: number[] = [];
    
    data.forEach(d => {
      if (d.features[featureIndex] <= threshold) {
        leftLabels.push(d.label);
      } else {
        rightLabels.push(d.label);
      }
    });

    if (leftLabels.length === 0 || rightLabels.length === 0) continue;

    const leftGini = giniImpurity(leftLabels);
    const rightGini = giniImpurity(rightLabels);
    
    const weightedGini = 
      (leftLabels.length / labels.length) * leftGini +
      (rightLabels.length / labels.length) * rightGini;
    
    const gain = parentGini - weightedGini;

    if (gain > bestGain) {
      bestGain = gain;
      bestThreshold = threshold;
    }
  }

  return bestGain > 0 ? { threshold: bestThreshold, gain: bestGain } : null;
}

// Get majority class label
function getMajorityLabel(labels: number[]): number {
  const counts: Record<number, number> = {};
  labels.forEach(label => {
    counts[label] = (counts[label] || 0) + 1;
  });
  
  return Number(Object.entries(counts).reduce((a, b) => 
    a[1] > b[1] ? a : b
  )[0]);
}

// Build decision tree recursively
function buildTree(
  data: TreeDataPoint[],
  depth: number,
  maxDepth: number,
  minSamples: number,
  nodeId: string
): TreeNode {
  const labels = data.map(d => d.label);
  const gini = giniImpurity(labels);
  
  // Check stopping conditions
  if (
    depth >= maxDepth ||
    data.length < minSamples ||
    gini === 0 ||
    new Set(labels).size === 1
  ) {
    return {
      id: nodeId,
      label: getMajorityLabel(labels),
      samples: data.length,
      depth,
      gini,
      isLeaf: true,
    };
  }

  // Find best split across all features
  let bestSplit: { featureIndex: number; threshold: number; gain: number } | null = null;

  for (let f = 0; f < data[0].features.length; f++) {
    const split = findBestSplit(data, f);
    if (split && (!bestSplit || split.gain > bestSplit.gain)) {
      bestSplit = { featureIndex: f, ...split };
    }
  }

  // If no good split found, make leaf
  if (!bestSplit) {
    return {
      id: nodeId,
      label: getMajorityLabel(labels),
      samples: data.length,
      depth,
      gini,
      isLeaf: true,
    };
  }

  // Split data
  const leftData = data.filter(d => d.features[bestSplit!.featureIndex] <= bestSplit!.threshold);
  const rightData = data.filter(d => d.features[bestSplit!.featureIndex] > bestSplit!.threshold);

  // Build children
  const left = buildTree(leftData, depth + 1, maxDepth, minSamples, `${nodeId}-L`);
  const right = buildTree(rightData, depth + 1, maxDepth, minSamples, `${nodeId}-R`);

  return {
    id: nodeId,
    featureIndex: bestSplit.featureIndex,
    threshold: bestSplit.threshold,
    left,
    right,
    samples: data.length,
    depth,
    gini,
    isLeaf: false,
  };
}

// Count total nodes in tree
function countNodes(node: TreeNode): number {
  if (node.isLeaf) return 1;
  return 1 + (node.left ? countNodes(node.left) : 0) + (node.right ? countNodes(node.right) : 0);
}

// Predict label for a single point
export function predict(node: TreeNode, features: number[]): number {
  if (node.isLeaf) return node.label!;
  
  if (features[node.featureIndex!] <= node.threshold!) {
    return node.left ? predict(node.left, features) : node.label!;
  } else {
    return node.right ? predict(node.right, features) : node.label!;
  }
}

// Calculate accuracy
function calculateAccuracy(tree: TreeNode, data: TreeDataPoint[]): number {
  let correct = 0;
  data.forEach(point => {
    if (predict(tree, point.features) === point.label) {
      correct++;
    }
  });
  return correct / data.length;
}

// Build and train decision tree
export function trainDecisionTree(
  data: TreeDataPoint[],
  maxDepth: number = 4,
  minSamples: number = 5
): DecisionTreeState {
  const root = buildTree(data, 0, maxDepth, minSamples, 'root');
  
  return {
    root,
    maxDepth,
    totalNodes: countNodes(root),
    accuracy: calculateAccuracy(root, data),
  };
}

// Get decision boundaries for visualization
export function getDecisionBoundaries(
  tree: TreeNode,
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  resolution: number = 50
): { x: number; y: number; label: number }[] {
  const grid: { x: number; y: number; label: number }[] = [];
  
  const stepX = (bounds.maxX - bounds.minX) / resolution;
  const stepY = (bounds.maxY - bounds.minY) / resolution;

  for (let x = bounds.minX; x <= bounds.maxX; x += stepX) {
    for (let y = bounds.minY; y <= bounds.maxY; y += stepY) {
      grid.push({
        x,
        y,
        label: predict(tree, [x, y]),
      });
    }
  }

  return grid;
}

// Get all split lines for visualization
export function getSplitLines(
  node: TreeNode,
  bounds: { minX: number; maxX: number; minY: number; maxY: number }
): { x1: number; y1: number; x2: number; y2: number; depth: number }[] {
  const lines: { x1: number; y1: number; x2: number; y2: number; depth: number }[] = [];
  
  function traverse(
    node: TreeNode,
    currentBounds: { minX: number; maxX: number; minY: number; maxY: number }
  ) {
    if (node.isLeaf) return;

    const { featureIndex, threshold } = node;
    
    if (featureIndex === 0) {
      // Vertical split (x)
      lines.push({
        x1: threshold!,
        y1: currentBounds.minY,
        x2: threshold!,
        y2: currentBounds.maxY,
        depth: node.depth,
      });
      
      if (node.left) {
        traverse(node.left, { ...currentBounds, maxX: threshold! });
      }
      if (node.right) {
        traverse(node.right, { ...currentBounds, minX: threshold! });
      }
    } else {
      // Horizontal split (y)
      lines.push({
        x1: currentBounds.minX,
        y1: threshold!,
        x2: currentBounds.maxX,
        y2: threshold!,
        depth: node.depth,
      });
      
      if (node.left) {
        traverse(node.left, { ...currentBounds, maxY: threshold! });
      }
      if (node.right) {
        traverse(node.right, { ...currentBounds, minY: threshold! });
      }
    }
  }

  traverse(node, bounds);
  return lines;
}

// Class colors for visualization
export const CLASS_COLORS = [
  '#3B82F6', // Blue - Class 0
  '#EF4444', // Red - Class 1
  '#10B981', // Green - Class 2
  '#F59E0B', // Amber - Class 3
];
