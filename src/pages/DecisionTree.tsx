import { useState, useCallback, useEffect } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { DecisionTreeViz } from "@/components/visualizations/DecisionTreeViz";
import { TreeDiagram } from "@/components/visualizations/TreeDiagram";
import { ParameterSlider } from "@/components/ui/ParameterSlider";
import { ExplanationPanel } from "@/components/ui/ExplanationPanel";
import { StatCard } from "@/components/ui/StatCard";
import { Button } from "@/components/ui/button";
import { Play, RotateCcw, Shuffle, GitBranch, Target, BarChart3, Layers } from "lucide-react";
import {
  generateClassificationData,
  trainDecisionTree,
  TreeDataPoint,
  DecisionTreeState,
} from "@/lib/ml/decisionTree";

export default function DecisionTree() {
  // Data & State
  const [maxDepth, setMaxDepth] = useState(3);
  const [numClasses, setNumClasses] = useState(2);
  const [data, setData] = useState<TreeDataPoint[]>(() => generateClassificationData(100, 2));
  const [treeState, setTreeState] = useState<DecisionTreeState | null>(null);
  const [isTraining, setIsTraining] = useState(false);

  // Generate new data
  const handleNewData = useCallback(() => {
    setData(generateClassificationData(100, numClasses));
    setTreeState(null);
  }, [numClasses]);

  // Reset tree
  const handleReset = useCallback(() => {
    setTreeState(null);
  }, []);

  // Train tree
  const handleTrain = useCallback(async () => {
    setIsTraining(true);
    
    // Simulate async training with delay for visual effect
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const state = trainDecisionTree(data, maxDepth, 5);
    setTreeState(state);
    setIsTraining(false);
  }, [data, maxDepth]);

  // When numClasses changes, generate new data
  useEffect(() => {
    handleNewData();
  }, [numClasses]);

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-tree/10 flex items-center justify-center">
              <GitBranch className="w-5 h-5 text-tree" />
            </div>
            <h1 className="text-3xl font-bold">Decision Tree</h1>
          </div>
          <p className="text-muted-foreground max-w-2xl">
            See how decision trees split feature space to classify data points using Gini impurity.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Visualization */}
          <div className="lg:col-span-2 space-y-6">
            {/* Data Visualization */}
            <div className="viz-container">
              <h3 className="text-lg font-semibold mb-4">Decision Boundaries</h3>
              <div className="flex justify-center">
                <DecisionTreeViz
                  data={data}
                  tree={treeState?.root ?? null}
                  width={560}
                  height={400}
                  showBoundaries={true}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                label="Max Depth"
                value={maxDepth}
                decimals={0}
                color="tree"
                icon={<Layers className="w-4 h-4" />}
              />
              <StatCard
                label="Total Nodes"
                value={treeState?.totalNodes ?? 0}
                decimals={0}
                color="tree"
                icon={<GitBranch className="w-4 h-4" />}
              />
              <StatCard
                label="Classes"
                value={numClasses}
                decimals={0}
                color="tree"
                icon={<BarChart3 className="w-4 h-4" />}
              />
              <StatCard
                label="Accuracy"
                value={(treeState?.accuracy ?? 0) * 100}
                decimals={1}
                suffix="%"
                color="tree"
                icon={<Target className="w-4 h-4" />}
              />
            </div>

            {/* Tree Structure */}
            <div className="viz-container">
              <h3 className="text-lg font-semibold mb-4">Tree Structure</h3>
              <div className="flex justify-center overflow-x-auto">
                <TreeDiagram
                  tree={treeState?.root ?? null}
                  width={600}
                  height={280}
                />
              </div>
            </div>
          </div>

          {/* Controls Sidebar */}
          <div className="space-y-6">
            {/* Control Buttons */}
            <div className="glass-card p-5 space-y-4">
              <h3 className="font-semibold">Controls</h3>
              <Button 
                onClick={handleTrain}
                disabled={isTraining}
                className="w-full btn-primary-gradient text-white"
              >
                {isTraining ? (
                  <>
                    <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Training...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Build Tree
                  </>
                )}
              </Button>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={handleReset}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
                <Button variant="secondary" onClick={handleNewData}>
                  <Shuffle className="w-4 h-4 mr-2" />
                  New Data
                </Button>
              </div>
            </div>

            {/* Parameters */}
            <div className="glass-card p-5 space-y-6">
              <h3 className="font-semibold">Parameters</h3>
              
              <ParameterSlider
                label="Max Tree Depth"
                value={maxDepth}
                min={1}
                max={6}
                step={1}
                onChange={setMaxDepth}
                formatValue={(v) => v.toString()}
                description="Limits how deep the tree can grow"
                color="tree"
              />

              <ParameterSlider
                label="Number of Classes"
                value={numClasses}
                min={2}
                max={3}
                step={1}
                onChange={setNumClasses}
                formatValue={(v) => v.toString()}
                description="Categories to classify"
                color="tree"
              />
            </div>

            {/* Explanation */}
            <ExplanationPanel type="info" title="How It Works">
              <p className="mb-2">
                Decision trees recursively split the data based on features that best separate classes.
              </p>
              <p>
                At each node, we find the split that minimizes <strong>Gini impurity</strong> — 
                a measure of how mixed the classes are.
              </p>
            </ExplanationPanel>

            {treeState && (
              <ExplanationPanel type="success" title="Tree Built!">
                <p className="mb-2">
                  The tree has <strong>{treeState.totalNodes} nodes</strong> with 
                  accuracy of <strong>{(treeState.accuracy * 100).toFixed(1)}%</strong>.
                </p>
                <p>
                  {maxDepth <= 2 
                    ? "Shallow trees are simple but may underfit complex patterns."
                    : maxDepth >= 5
                    ? "Deep trees can overfit — they memorize training data."
                    : "This depth provides a good balance of complexity and generalization."
                  }
                </p>
              </ExplanationPanel>
            )}

            {/* Split Legend */}
            {treeState && (
              <div className="glass-card p-5">
                <h3 className="font-semibold mb-3">Reading the Tree</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-card border-2 border-tree" />
                    <span className="text-muted-foreground">Decision node (X1 ≤ value)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-regression" />
                    <span className="text-muted-foreground">Leaf node (final class)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-0.5 bg-tree" />
                    <span className="text-muted-foreground">Decision boundary</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
