import { cn } from "@/lib/utils";
import type { VolunteerStatus } from "../backend.d";

const config: Record<VolunteerStatus, { label: string; classes: string }> = {
  available: {
    label: "Available",
    classes:
      "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  },
  busy: {
    label: "Busy",
    classes:
      "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  },
  unavailable: {
    label: "Unavailable",
    classes: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
  },
};

export function VolunteerStatusBadge({ status }: { status: VolunteerStatus }) {
  const { label, classes } = config[status] ?? config.unavailable;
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
