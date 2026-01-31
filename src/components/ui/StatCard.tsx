import { cn } from "@/lib/utils";
import { AnimatedNumber } from "./AnimatedNumber";
import { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  icon?: ReactNode;
  color?: "regression" | "clustering" | "tree" | "default";
  className?: string;
}

export function StatCard({
  label,
  value,
  decimals = 2,
  prefix,
  suffix,
  icon,
  color = "default",
  className,
}: StatCardProps) {
  const gradientClasses = {
    regression: "text-gradient-regression",
    clustering: "text-gradient-clustering",
    tree: "text-gradient-tree",
    default: "text-gradient-primary",
  };

  return (
    <div className={cn("glass-card p-4 text-center", className)}>
      {icon && (
        <div className="flex justify-center mb-2 text-muted-foreground">
          {icon}
        </div>
      )}
      <div className={cn("text-2xl font-bold", gradientClasses[color])}>
        <AnimatedNumber
          value={value}
          decimals={decimals}
          prefix={prefix}
          suffix={suffix}
        />
      </div>
      <div className="text-xs text-muted-foreground mt-1 font-medium uppercase tracking-wide">
        {label}
      </div>
    </div>
  );
}
