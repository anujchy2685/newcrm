import { cn } from "@/lib/utils";
import type { LeadStage } from "@/types/crm";

const stageConfig: Record<LeadStage, { label: string; className: string }> = {
  Prospect: {
    label: "Prospect",
    className: "bg-muted text-muted-foreground border-border",
  },
  Qualified: {
    label: "Qualified",
    className: "bg-primary/10 text-primary border-primary/30",
  },
  Negotiation: {
    label: "Negotiation",
    className:
      "bg-warning/15 text-yellow-700 dark:text-yellow-300 border-warning/40",
  },
  ClosedWon: {
    label: "Closed Won",
    className:
      "bg-success/15 text-green-700 dark:text-green-300 border-success/40",
  },
  ClosedLost: {
    label: "Closed Lost",
    className: "bg-destructive/10 text-destructive border-destructive/30",
  },
};

interface StageBadgeProps {
  stage: LeadStage;
  className?: string;
}

export function StageBadge({ stage, className }: StageBadgeProps) {
  const config = stageConfig[stage];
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
