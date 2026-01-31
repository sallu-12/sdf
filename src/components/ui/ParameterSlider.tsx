import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

interface ParameterSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  formatValue?: (value: number) => string;
  description?: string;
  color?: "regression" | "clustering" | "tree" | "default";
}

export function ParameterSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  formatValue,
  description,
  color = "default",
}: ParameterSliderProps) {
  const colorClasses = {
    regression: "text-regression",
    clustering: "text-clustering",
    tree: "text-tree",
    default: "text-accent",
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <span className={cn("text-sm font-mono font-semibold", colorClasses[color])}>
          {formatValue ? formatValue(value) : value}
        </span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(values) => onChange(values[0])}
        className="w-full"
      />
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
