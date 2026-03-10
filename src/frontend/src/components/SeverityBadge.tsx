import { cn } from "@/lib/utils";
import type { Severity } from "../backend.d";

const config: Record<Severity, { label: string; classes: string }> = {
  low: {
    label: "Low",
    classes:
      "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  },
  medium: {
    label: "Medium",
    classes:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  },
  high: {
    label: "High",
    classes:
      "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  },
  critical: {
    label: "Critical",
    classes: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  },
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  const { label, classes } = config[severity] ?? config.medium;
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold",
        classes,
      )}
    >
      {label}
    </span>
  );
}
