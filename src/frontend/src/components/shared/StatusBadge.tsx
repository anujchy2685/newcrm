import { cn } from "@/lib/utils";
import type { TaskStatus } from "@/types/crm";

const statusConfig: Record<TaskStatus, { label: string; className: string }> = {
  Open: {
    label: "Open",
    className: "bg-muted text-muted-foreground border-border",
  },
  InProgress: {
    label: "In Progress",
    className: "bg-primary/10 text-primary border-primary/30",
  },
  Completed: {
    label: "Completed",
    className:
      "bg-success/15 text-green-700 dark:text-green-300 border-success/40",
  },
};

interface StatusBadgeProps {
  status: TaskStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        config.className,
        className,
      )}
    >
      {config.label}
    </span>
  );
}
