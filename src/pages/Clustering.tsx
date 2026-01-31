import { useState, useCallback, useEffect, useRef } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { ClusterPlot } from "@/components/visualizations/ClusterPlot";
import { ParameterSlider } from "@/components/ui/ParameterSlider";
import { ExplanationPanel } from "@/components/ui/ExplanationPanel";
import { StatCard } from "@/components/ui/StatCard";
import { Button } from "@/components/ui/button";
import { Play, Pause, RotateCcw, Shuffle, Layers, Target, BarChart3, CheckCircle2 } from "lucide-react";
import {
  generateClusteredData,
  runKMeans,
  ClusterPoint,
  Centroid,
  KMeansState,
} from "@/lib/ml/kMeans";

export default function Clustering() {
  // Data & State
  const [k, setK] = useState(3);
  const [data, setData] = useState<ClusterPoint[]>(() => generateClusteredData(3, 30));
  const [currentState, setCurrentState] = useState<KMeansState | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [history, setHistory] = useState<KMeansState[]>([]);
  const [centroidHistory, setCentroidHistory] = useState<Centroid[][]>([]);
  const animationRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  // Generate new data
  const handleNewData = useCallback(() => {
    setData(generateClusteredData(k, 30));
    setCurrentState(null);
    setHistory([]);
    setCentroidHistory([]);
    setIsRunning(false);
  }, [k]);

  // Reset clustering
  const handleReset = useCallback(() => {
    setCurrentState(null);
    setHistory([]);
    setCentroidHistory([]);
    setIsRunning(false);
    stepRef.current = 0;
  }, []);

  // Run clustering
  const runClustering = useCallback(() => {
    const states = runKMeans(data, k, 20);
    setHistory(states);
    setCentroidHistory(states.map(s => s.centroids));
    stepRef.current = 0;
    setIsRunning(true);
  }, [data, k]);

  // Animation loop
  useEffect(() => {
    if (!isRunning || history.length === 0) return;

    const animate = () => {
      if (stepRef.current < history.length) {
        setCurrentState(history[stepRef.current]);
        stepRef.current++;
        animationRef.current = requestAnimationFrame(() => {
          setTimeout(animate, 500); // Slower animation for clustering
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
  }, [isRunning, history]);

  // Pause/Resume
  const toggleRunning = () => {
    if (history.length === 0) {
      runClustering();
    } else {
      setIsRunning(!isRunning);
    }
  };

  // When K changes, generate new data
  useEffect(() => {
    handleNewData();
  }, [k]);

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-clustering/10 flex items-center justify-center">
              <Layers className="w-5 h-5 text-clustering" />
            </div>
            <h1 className="text-3xl font-bold">K-Means Clustering</h1>
          </div>
          <p className="text-muted-foreground max-w-2xl">
            Watch centroids move and clusters form as the algorithm iteratively assigns points to the nearest center.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Visualization */}
          <div className="lg:col-span-2 space-y-6">
            {/* Cluster Plot */}
            <div className="viz-container">
              <h3 className="text-lg font-semibold mb-4">Cluster Visualization</h3>
              <div className="flex justify-center">
                <ClusterPlot
                  points={currentState?.points ?? data}
                  centroids={currentState?.centroids ?? []}
                  width={560}
                  height={450}
                  showCentroidHistory={true}
                  centroidHistory={centroidHistory.slice(0, stepRef.current)}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                label="Iteration"
                value={currentState?.iteration ?? 0}
                decimals={0}
                color="clustering"
                icon={<BarChart3 className="w-4 h-4" />}
              />
              <StatCard
                label="Clusters (K)"
                value={k}
                decimals={0}
                color="clustering"
                icon={<Layers className="w-4 h-4" />}
              />
              <StatCard
                label="Inertia"
                value={currentState?.inertia ?? 0}
                decimals={1}
                color="clustering"
                icon={<Target className="w-4 h-4" />}
              />
              <StatCard
                label="Converged"
                value={currentState?.converged ? 1 : 0}
                decimals={0}
                color="clustering"
                icon={<CheckCircle2 className="w-4 h-4" />}
              />
            </div>

            {/* Algorithm Steps */}
            <div className="glass-card p-5">
              <h3 className="font-semibold mb-4">Algorithm Steps</h3>
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  { step: 1, title: "Initialize", desc: "Place K centroids randomly", active: !currentState },
                  { step: 2, title: "Assign", desc: "Assign each point to nearest centroid", active: currentState && !currentState.converged },
                  { step: 3, title: "Update", desc: "Move centroids to cluster centers", active: currentState?.converged },
                ].map((item) => (
                  <div
                    key={item.step}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      item.active 
                        ? "border-clustering bg-clustering/10" 
                        : "border-border bg-muted/30"
                    }`}
                  >
                    <div className={`text-2xl font-bold mb-1 ${item.active ? "text-clustering" : "text-muted-foreground"}`}>
                      {item.step}
                    </div>
                    <div className="font-medium text-sm">{item.title}</div>
                    <div className="text-xs text-muted-foreground">{item.desc}</div>
                  </div>
                ))}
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
                  {isRunning ? "Pause" : "Cluster"}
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
                label="Number of Clusters (K)"
                value={k}
                min={2}
                max={5}
                step={1}
                onChange={setK}
                formatValue={(v) => v.toString()}
                description="How many clusters to form"
                color="clustering"
              />
            </div>

            {/* Explanation */}
            <ExplanationPanel type="info" title="How It Works">
              <p className="mb-2">
                K-Means partitions data into K clusters by minimizing within-cluster variance.
              </p>
              <p>
                The algorithm alternates between <strong>assigning points</strong> to the nearest centroid 
                and <strong>updating centroids</strong> to the mean of assigned points.
              </p>
            </ExplanationPanel>

            {currentState && (
              <ExplanationPanel 
                type={currentState.converged ? "success" : "insight"} 
                title={currentState.converged ? "Converged!" : "What's Happening?"}
              >
                {currentState.converged ? (
                  <p>The centroids stopped moving! The algorithm found stable clusters.</p>
                ) : currentState.iteration === 0 ? (
                  <p>Centroids initialized randomly. Points are being assigned to their nearest centroid.</p>
                ) : (
                  <p>Centroids are adjusting based on their cluster members. Watch them move toward the center of their clusters.</p>
                )}
              </ExplanationPanel>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
