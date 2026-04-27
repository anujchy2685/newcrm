import { cn } from "@/lib/utils";
import type { Priority } from "@/types/crm";

const priorityConfig: Record<
  Priority,
  { label: string; className: string; dot: string }
> = {
  Low: {
    label: "Low",
    className: "bg-muted text-muted-foreground border-border",
    dot: "bg-muted-foreground",
  },
  Medium: {
    label: "Medium",
    className:
      "bg-warning/15 text-yellow-700 dark:text-yellow-300 border-warning/40",
    dot: "bg-warning",
  },
  High: {
    label: "High",
    className: "bg-destructive/10 text-destructive border-destructive/30",
    dot: "bg-destructive",
  },
};

interface PriorityBadgeProps {
  priority: Priority;
  className?: string;
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const config = priorityConfig[priority];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        config.className,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full shrink-0", config.dot)} />
      {config.label}
    </span>
  );
}
