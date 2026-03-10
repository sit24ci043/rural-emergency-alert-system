import { cn } from "@/lib/utils";
import type { EmergencyStatus } from "../backend.d";

export function StatusBadge({ status }: { status: EmergencyStatus }) {
  const isActive = status === "active";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold",
        isActive
          ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
          : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
      )}
    >
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full",
          isActive ? "bg-red-500 animate-status-pulse" : "bg-green-500",
        )}
      />
      {isActive ? "Active" : "Resolved"}
    </span>
  );
}
