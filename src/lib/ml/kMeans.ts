// Pure JavaScript K-Means Clustering

export interface ClusterPoint {
  x: number;
  y: number;
  cluster?: number;
}

export interface Centroid {
  x: number;
  y: number;
  id: number;
}

export interface KMeansState {
  points: ClusterPoint[];
  centroids: Centroid[];
  iteration: number;
  converged: boolean;
  inertia: number; // Within-cluster sum of squares
}

// Generate sample clustered data
export function generateClusteredData(
  numClusters: number = 3,
  pointsPerCluster: number = 30,
  spread: number = 15
): ClusterPoint[] {
  const data: ClusterPoint[] = [];
  const clusterCenters = [
    { x: 25, y: 25 },
    { x: 75, y: 25 },
    { x: 50, y: 75 },
    { x: 25, y: 75 },
    { x: 75, y: 75 },
  ];

  for (let c = 0; c < Math.min(numClusters, clusterCenters.length); c++) {
    const center = clusterCenters[c];
    for (let i = 0; i < pointsPerCluster; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * spread;
      data.push({
        x: center.x + Math.cos(angle) * radius,
        y: center.y + Math.sin(angle) * radius,
      });
    }
  }

  return data;
}

// Initialize centroids randomly from data points
export function initializeCentroids(data: ClusterPoint[], k: number): Centroid[] {
  const shuffled = [...data].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, k).map((point, idx) => ({
    x: point.x,
    y: point.y,
    id: idx,
  }));
}

// Calculate Euclidean distance
function distance(p1: { x: number; y: number }, p2: { x: number; y: number }): number {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

// Assign points to nearest centroid
export function assignClusters(points: ClusterPoint[], centroids: Centroid[]): ClusterPoint[] {
  return points.map(point => {
    let minDist = Infinity;
    let cluster = 0;

    centroids.forEach((centroid, idx) => {
      const dist = distance(point, centroid);
      if (dist < minDist) {
        minDist = dist;
        cluster = idx;
      }
    });

    return { ...point, cluster };
  });
}

// Update centroids based on cluster assignments
export function updateCentroids(points: ClusterPoint[], k: number): Centroid[] {
  const centroids: Centroid[] = [];

  for (let i = 0; i < k; i++) {
    const clusterPoints = points.filter(p => p.cluster === i);
    
    if (clusterPoints.length > 0) {
      const sumX = clusterPoints.reduce((sum, p) => sum + p.x, 0);
      const sumY = clusterPoints.reduce((sum, p) => sum + p.y, 0);
      centroids.push({
        x: sumX / clusterPoints.length,
        y: sumY / clusterPoints.length,
        id: i,
      });
    } else {
      // If cluster is empty, reinitialize randomly
      centroids.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        id: i,
      });
    }
  }

  return centroids;
}

// Calculate within-cluster sum of squares (inertia)
export function calculateInertia(points: ClusterPoint[], centroids: Centroid[]): number {
  return points.reduce((sum, point) => {
    const centroid = centroids[point.cluster ?? 0];
    return sum + Math.pow(distance(point, centroid), 2);
  }, 0);
}

// Check if centroids have converged
function centroidsConverged(old: Centroid[], current: Centroid[], threshold: number = 0.01): boolean {
  for (let i = 0; i < old.length; i++) {
    if (distance(old[i], current[i]) > threshold) {
      return false;
    }
  }
  return true;
}

// Single K-Means step
export function kMeansStep(state: KMeansState, k: number): KMeansState {
  // Assign points to clusters
  const assignedPoints = assignClusters(state.points, state.centroids);
  
  // Update centroids
  const newCentroids = updateCentroids(assignedPoints, k);
  
  // Check convergence
  const converged = centroidsConverged(state.centroids, newCentroids);
  
  // Calculate inertia
  const inertia = calculateInertia(assignedPoints, newCentroids);

  return {
    points: assignedPoints,
    centroids: newCentroids,
    iteration: state.iteration + 1,
    converged,
    inertia,
  };
}

// Run full K-Means algorithm with step history
export function runKMeans(
  data: ClusterPoint[],
  k: number,
  maxIterations: number = 20,
  onStep?: (state: KMeansState) => void
): KMeansState[] {
  const history: KMeansState[] = [];
  
  // Initialize
  const initialCentroids = initializeCentroids(data, k);
  let state: KMeansState = {
    points: data.map(p => ({ ...p })),
    centroids: initialCentroids,
    iteration: 0,
    converged: false,
    inertia: Infinity,
  };
  
  // Initial assignment
  state.points = assignClusters(state.points, state.centroids);
  state.inertia = calculateInertia(state.points, state.centroids);
  history.push({ ...state });
  onStep?.(state);

  // Iterate
  while (!state.converged && state.iteration < maxIterations) {
    state = kMeansStep(state, k);
    history.push({ ...state });
    onStep?.(state);
  }

  return history;
}

// Cluster colors for visualization
export const CLUSTER_COLORS = [
  '#3B82F6', // Blue
  '#8B5CF6', // Purple
  '#10B981', // Green
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#84CC16', // Lime
];
