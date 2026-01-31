import { cn } from "@/lib/utils";
import { Info, CheckCircle2, AlertTriangle, Lightbulb } from "lucide-react";
import { ReactNode } from "react";

type PanelType = "info" | "success" | "warning" | "insight";

interface ExplanationPanelProps {
  type?: PanelType;
  title: string;
  children: ReactNode;
  className?: string;
}

const icons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  insight: Lightbulb,
};

const styles = {
  info: "border-l-accent bg-accent/5",
  success: "border-l-success bg-success/5",
  warning: "border-l-warning bg-warning/5",
  insight: "border-l-clustering bg-clustering/5",
};

const iconColors = {
  info: "text-accent",
  success: "text-success",
  warning: "text-warning",
  insight: "text-clustering",
};

export function ExplanationPanel({
  type = "info",
  title,
  children,
  className,
}: ExplanationPanelProps) {
  const Icon = icons[type];

  return (
    <div
      className={cn(
        "rounded-xl border-l-4 p-4 backdrop-blur-sm",
        styles[type],
        className
      )}
    >
      <div className="flex items-start gap-3">
        <Icon className={cn("w-5 h-5 mt-0.5 flex-shrink-0", iconColors[type])} />
        <div className="space-y-1">
          <h4 className="font-semibold text-foreground">{title}</h4>
          <div className="text-sm text-muted-foreground leading-relaxed">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
