// Pure JavaScript Linear Regression with Gradient Descent

export interface DataPoint {
  x: number;
  y: number;
}

export interface RegressionState {
  slope: number;
  intercept: number;
  loss: number;
  iteration: number;
  lossHistory: number[];
  predictions: DataPoint[];
}

export interface RegressionParams {
  learningRate: number;
  iterations: number;
}

// Generate sample dataset
export function generateSampleData(
  numPoints: number = 50,
  noise: number = 10,
  trueSlope: number = 2,
  trueIntercept: number = 10
): DataPoint[] {
  const data: DataPoint[] = [];
  for (let i = 0; i < numPoints; i++) {
    const x = Math.random() * 100;
    const noiseValue = (Math.random() - 0.5) * noise * 2;
    const y = trueSlope * x + trueIntercept + noiseValue;
    data.push({ x, y });
  }
  return data;
}

// Mean Squared Error Loss
export function calculateLoss(data: DataPoint[], slope: number, intercept: number): number {
  const n = data.length;
  let totalError = 0;
  
  for (const point of data) {
    const predicted = slope * point.x + intercept;
    const error = predicted - point.y;
    totalError += error * error;
  }
  
  return totalError / n;
}

// Single gradient descent step
export function gradientDescentStep(
  data: DataPoint[],
  slope: number,
  intercept: number,
  learningRate: number
): { slope: number; intercept: number } {
  const n = data.length;
  let slopeGradient = 0;
  let interceptGradient = 0;
  
  for (const point of data) {
    const predicted = slope * point.x + intercept;
    const error = predicted - point.y;
    slopeGradient += error * point.x;
    interceptGradient += error;
  }
  
  slopeGradient = (2 / n) * slopeGradient;
  interceptGradient = (2 / n) * interceptGradient;
  
  return {
    slope: slope - learningRate * slopeGradient,
    intercept: intercept - learningRate * interceptGradient,
  };
}

// Full training with step-by-step history
export function trainLinearRegression(
  data: DataPoint[],
  params: RegressionParams,
  onStep?: (state: RegressionState) => void
): RegressionState[] {
  const history: RegressionState[] = [];
  let slope = 0;
  let intercept = 0;
  const lossHistory: number[] = [];
  
  for (let i = 0; i <= params.iterations; i++) {
    const loss = calculateLoss(data, slope, intercept);
    lossHistory.push(loss);
    
    const predictions = data.map(point => ({
      x: point.x,
      y: slope * point.x + intercept,
    }));
    
    const state: RegressionState = {
      slope,
      intercept,
      loss,
      iteration: i,
      lossHistory: [...lossHistory],
      predictions,
    };
    
    history.push(state);
    onStep?.(state);
    
    if (i < params.iterations) {
      const updated = gradientDescentStep(data, slope, intercept, params.learningRate);
      slope = updated.slope;
      intercept = updated.intercept;
    }
  }
  
  return history;
}

// Get prediction line endpoints for visualization
export function getPredictionLine(
  data: DataPoint[],
  slope: number,
  intercept: number
): { start: DataPoint; end: DataPoint } {
  const xValues = data.map(d => d.x);
  const minX = Math.min(...xValues);
  const maxX = Math.max(...xValues);
  
  return {
    start: { x: minX, y: slope * minX + intercept },
    end: { x: maxX, y: slope * maxX + intercept },
  };
}

// Calculate R-squared
export function calculateRSquared(data: DataPoint[], slope: number, intercept: number): number {
  const meanY = data.reduce((sum, p) => sum + p.y, 0) / data.length;
  
  let ssRes = 0; // Residual sum of squares
  let ssTot = 0; // Total sum of squares
  
  for (const point of data) {
    const predicted = slope * point.x + intercept;
    ssRes += Math.pow(point.y - predicted, 2);
    ssTot += Math.pow(point.y - meanY, 2);
  }
  
  return 1 - (ssRes / ssTot);
}
