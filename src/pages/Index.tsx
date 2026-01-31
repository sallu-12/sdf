import { PageLayout } from "@/components/layout/PageLayout";
import { Link } from "react-router-dom";
import { ArrowRight, TrendingUp, Layers, GitBranch, Sparkles, Play, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

const algorithms = [
  {
    id: "regression",
    title: "Linear Regression",
    description: "Learn how gradient descent minimizes loss to find the best-fit line",
    icon: TrendingUp,
    color: "regression",
    href: "/regression",
    concepts: ["Gradient Descent", "MSE Loss", "Learning Rate"],
    cardClass: "algo-card-regression",
  },
  {
    id: "clustering",
    title: "K-Means Clustering",
    description: "Watch centroids move and clusters form in real-time",
    icon: Layers,
    color: "clustering",
    href: "/clustering",
    concepts: ["Centroids", "Cluster Assignment", "Convergence"],
    cardClass: "algo-card-clustering",
  },
  {
    id: "tree",
    title: "Decision Tree",
    description: "Visualize how trees split data to make classifications",
    icon: GitBranch,
    color: "tree",
    href: "/tree",
    concepts: ["Gini Impurity", "Splits", "Tree Depth"],
    cardClass: "algo-card-tree",
  },
];

export default function Index() {
  return (
    <PageLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-clustering/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />
        </div>

        <div className="container mx-auto px-4 py-24 md:py-32 relative">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 mb-8 animate-fade-in">
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-accent">Interactive ML Education</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 animate-slide-up">
              See Machine Learning
              <span className="text-gradient-primary block mt-2">Come to Life</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up stagger-2">
              Understand how ML algorithms work through real-time visualizations, 
              interactive parameter tuning, and step-by-step explanations.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up stagger-3">
              <Link to="/regression">
                <Button size="lg" className="btn-primary-gradient text-white px-8 gap-2">
                  <Play className="w-4 h-4" />
                  Start Learning
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="gap-2">
                <BookOpen className="w-4 h-4" />
                Read the Docs
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Algorithm Cards Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Choose Your Algorithm
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Each simulator provides hands-on experience with core ML concepts through interactive visualizations.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {algorithms.map((algo, index) => {
            const Icon = algo.icon;
            return (
              <Link
                key={algo.id}
                to={algo.href}
                className={`${algo.cardClass} p-6 group animate-slide-up`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="relative z-10">
                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-xl bg-${algo.color}/10 flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}>
                    <Icon className={`w-6 h-6 text-${algo.color}`} />
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-xl font-semibold mb-2 group-hover:text-accent transition-colors">
                    {algo.title}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                    {algo.description}
                  </p>

                  {/* Concepts */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {algo.concepts.map((concept) => (
                      <span
                        key={concept}
                        className="px-2 py-1 text-xs font-medium rounded-md bg-muted text-muted-foreground"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>

                  {/* Link */}
                  <div className="flex items-center gap-1 text-sm font-medium text-accent opacity-0 group-hover:opacity-100 transition-opacity">
                    Start simulation
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16 md:py-24 border-t border-border/50">
        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {[
            {
              title: "Real-time Visualization",
              description: "Watch algorithms process data step by step with smooth animations",
            },
            {
              title: "Interactive Parameters",
              description: "Adjust learning rates, iterations, and see instant results",
            },
            {
              title: "Clear Explanations",
              description: "Understand why each change affects the outcome",
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="text-center animate-slide-up"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent/20 to-clustering/20 mx-auto mb-4 flex items-center justify-center">
                <span className="text-xl font-bold text-gradient-primary">{i + 1}</span>
              </div>
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 border-t border-border/50">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>ML Simulator — Interactive Machine Learning Education</p>
          <p>Built with React, TypeScript & Pure JS ML Logic</p>
        </div>
      </footer>
    </PageLayout>
  );
}
