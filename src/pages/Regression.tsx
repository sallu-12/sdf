import { useState, useCallback, useEffect, useRef } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { ScatterPlot } from "@/components/visualizations/ScatterPlot";
import { LossChart } from "@/components/visualizations/LossChart";
import { ParameterSlider } from "@/components/ui/ParameterSlider";
import { ExplanationPanel } from "@/components/ui/ExplanationPanel";
import { StatCard } from "@/components/ui/StatCard";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw, Shuffle, TrendingUp, Target, Zap, BarChart3 } from "lucide-react";
import {
  generateSampleData,
  trainLinearRegression,
  calculateRSquared,
  DataPoint,
  RegressionState,
} from "@/lib/ml/linearRegression";

export default function Regression() {
  // Data & State
  const [data, setData] = useState<DataPoint[]>(() => generateSampleData(50, 15));
  const [learningRate, setLearningRate] = useState(0.0001);
  const [iterations, setIterations] = useState(100);
  const [currentState, setCurrentState] = useState<RegressionState | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [trainingHistory, setTrainingHistory] = useState<RegressionState[]>([]);
  const animationRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  // Generate new data
  const handleNewData = useCallback(() => {
    setData(generateSampleData(50, 15));
    setCurrentState(null);
    setTrainingHistory([]);
    setIsRunning(false);
  }, []);

  // Reset training
  const handleReset = useCallback(() => {
    setCurrentState(null);
    setTrainingHistory([]);
    setIsRunning(false);
    stepRef.current = 0;
  }, []);

  // Run training animation
  const runTraining = useCallback(() => {
    const history = trainLinearRegression(data, { learningRate, iterations });
    setTrainingHistory(history);
    stepRef.current = 0;
    setIsRunning(true);
  }, [data, learningRate, iterations]);

  // Animation loop
  useEffect(() => {
    if (!isRunning || trainingHistory.length === 0) return;

    const animate = () => {
      if (stepRef.current < trainingHistory.length) {
        setCurrentState(trainingHistory[stepRef.current]);
        stepRef.current++;
        animationRef.current = requestAnimationFrame(() => {
          setTimeout(animate, 50); // Control animation speed
        });
      } else {
        setIsRunning(false);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRunning, trainingHistory]);

  // Pause/Resume
  const toggleRunning = () => {
    if (trainingHistory.length === 0) {
      runTraining();
    } else {
      setIsRunning(!isRunning);
    }
  };

  // Calculate R-squared if we have a model
  const rSquared = currentState 
    ? calculateRSquared(data, currentState.slope, currentState.intercept)
    : 0;

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-regression/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-regression" />
            </div>
            <h1 className="text-3xl font-bold">Linear Regression</h1>
          </div>
          <p className="text-muted-foreground max-w-2xl">
            Watch gradient descent minimize the loss function to find the optimal line that fits the data.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Visualization Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Scatter Plot */}
            <div className="viz-container">
              <h3 className="text-lg font-semibold mb-4">Data & Regression Line</h3>
              <div className="flex justify-center">
                <ScatterPlot
                  data={data}
                  regressionLine={currentState ? { slope: currentState.slope, intercept: currentState.intercept } : null}
                  width={560}
                  height={400}
                />
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                label="Iteration"
                value={currentState?.iteration ?? 0}
                decimals={0}
                color="regression"
                icon={<BarChart3 className="w-4 h-4" />}
              />
              <StatCard
                label="Loss (MSE)"
                value={currentState?.loss ?? 0}
                decimals={2}
                color="regression"
                icon={<Target className="w-4 h-4" />}
              />
              <StatCard
                label="Slope"
                value={currentState?.slope ?? 0}
                decimals={4}
                color="regression"
                icon={<TrendingUp className="w-4 h-4" />}
              />
              <StatCard
                label="R² Score"
                value={rSquared * 100}
                decimals={1}
                suffix="%"
                color="regression"
                icon={<Zap className="w-4 h-4" />}
              />
            </div>

            {/* Loss Chart */}
            <div className="viz-container">
              <h3 className="text-lg font-semibold mb-4">Loss Over Time</h3>
              <div className="flex justify-center">
                <LossChart
                  lossHistory={currentState?.lossHistory ?? []}
                  currentIteration={currentState?.iteration ?? 0}
                  width={560}
                  height={200}
                />
              </div>
            </div>
          </div>

          {/* Controls Sidebar */}
          <div className="space-y-6">
            {/* Control Buttons */}
            <div className="glass-card p-5 space-y-4">
              <h3 className="font-semibold">Controls</h3>
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  onClick={toggleRunning}
                  className={isRunning ? "bg-warning hover:bg-warning/90" : "btn-primary-gradient text-white"}
                >
                  {isRunning ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                  {isRunning ? "Pause" : "Train"}
                </Button>
                <Button variant="outline" onClick={handleReset}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </div>
              <Button variant="secondary" className="w-full" onClick={handleNewData}>
                <Shuffle className="w-4 h-4 mr-2" />
                New Dataset
              </Button>
            </div>

            {/* Parameters */}
            <div className="glass-card p-5 space-y-6">
              <h3 className="font-semibold">Parameters</h3>
              
              <ParameterSlider
                label="Learning Rate"
                value={learningRate}
                min={0.00001}
                max={0.001}
                step={0.00001}
                onChange={setLearningRate}
                formatValue={(v) => v.toFixed(5)}
                description="How big each step is during training"
                color="regression"
              />

              <ParameterSlider
                label="Iterations"
                value={iterations}
                min={10}
                max={500}
                step={10}
                onChange={setIterations}
                formatValue={(v) => v.toString()}
                description="Number of training steps"
                color="regression"
              />
            </div>

            {/* Explanation */}
            <ExplanationPanel type="info" title="How It Works">
              <p className="mb-2">
                Linear regression finds the best line <code className="font-mono text-xs bg-muted px-1 rounded">y = mx + b</code> by minimizing the Mean Squared Error (MSE).
              </p>
              <p>
                <strong>Gradient descent</strong> iteratively adjusts the slope and intercept, moving in the direction that reduces the loss most quickly.
              </p>
            </ExplanationPanel>

            {currentState && currentState.iteration > 0 && (
              <ExplanationPanel type="insight" title="What Changed?">
                {currentState.iteration < 20 ? (
                  <p>The line is rapidly adjusting. Notice how the loss drops quickly at first.</p>
                ) : currentState.iteration < 50 ? (
                  <p>Convergence is slowing down as we get closer to the optimal solution.</p>
                ) : (
                  <p>The model has largely converged. Further iterations yield diminishing improvements.</p>
                )}
              </ExplanationPanel>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
