import { EmptyState } from "@/components/shared/EmptyState";
import { RelativeTime } from "@/components/shared/RelativeTime";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsAdmin } from "@/hooks/use-auth";
import { useActivity, useUsers } from "@/hooks/use-crm";
import type { Activity } from "@/types/crm";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity as ActivityIcon,
  ChevronDown,
  ChevronUp,
  Filter,
  LogIn,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 15;

const ACTION_TYPE_OPTIONS = [
  { value: "", label: "All Actions" },
  { value: "Created", label: "Created" },
  { value: "Updated", label: "Updated" },
  { value: "Deleted", label: "Deleted" },
  { value: "Stage Updated", label: "Stage Updated" },
  { value: "Task Completed", label: "Task Completed" },
  { value: "Lead Won", label: "Lead Won" },
  { value: "Assigned", label: "Assigned" },
  { value: "Login", label: "Login" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getActionIcon(action: string) {
  const a = action.toLowerCase();
  if (a.includes("delete")) return Trash2;
  if (a.includes("update") || a.includes("stage") || a.includes("assigned"))
    return Pencil;
  if (a.includes("create") || a.includes("won")) return Plus;
  if (a.includes("login")) return LogIn;
  if (a.includes("task")) return ActivityIcon;
  return User;
}

function getActionColors(action: string): { bg: string; text: string } {
  const a = action.toLowerCase();
  if (a.includes("delete"))
    return {
      bg: "bg-destructive/10 border-destructive/20",
      text: "text-destructive",
    };
  if (a.includes("create") || a.includes("won"))
    return {
      bg: "bg-primary/10 border-primary/20",
      text: "text-primary",
    };
  if (a.includes("update") || a.includes("stage"))
    return {
      bg: "bg-accent/10 border-accent/20",
      text: "text-accent-foreground",
    };
  if (a.includes("task"))
    return {
      bg: "bg-muted border-border",
      text: "text-muted-foreground",
    };
  return {
    bg: "bg-secondary border-border",
    text: "text-secondary-foreground",
  };
}

function getEntityBadgeClass(entityType: string): string {
  switch (entityType) {
    case "Lead":
      return "bg-primary/10 text-primary border-primary/20";
    case "Task":
      return "bg-accent/10 text-accent-foreground border-accent/20";
    case "User":
      return "bg-muted text-muted-foreground border-border";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

function humanReadableAction(action: string): string {
  const map: Record<string, string> = {
    Created: "Created",
    Updated: "Updated",
    Deleted: "Deleted",
    "Stage Updated": "Stage Updated",
    "Task Completed": "Marked Complete",
    "Lead Won": "Deal Won",
    Assigned: "Assigned",
    Login: "Logged In",
  };
  return map[action] ?? action;
}

function tsToMs(ts: bigint): number {
  return Number(ts / BigInt(1_000_000));
}

// ─── Subcomponents ────────────────────────────────────────────────────────────

interface ActivityItemProps {
  item: Activity;
  index: number;
  isLast: boolean;
}

function ActivityItem({ item, index, isLast }: ActivityItemProps) {
  const [expanded, setExpanded] = useState(false);
  const Icon = getActionIcon(item.action);
  const { bg, text } = getActionColors(item.action);
  const isUpdateAction =
    item.action.toLowerCase().includes("update") ||
    item.action.toLowerCase().includes("stage");
  const hasDetails = !!item.details;

  return (
    <div
      className="relative flex gap-4"
      data-ocid={`activity.item.${index + 1}`}
    >
      {/* Timeline line */}
      {!isLast && (
        <div className="absolute left-5 top-10 bottom-0 w-px bg-border/60" />
      )}

      {/* Icon bubble */}
      <div
        className={`flex size-10 shrink-0 items-center justify-center rounded-xl border ${bg} z-10`}
      >
        <Icon className={`size-4 ${text}`} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pb-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-foreground font-display">
                {humanReadableAction(item.action)}
              </span>
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${getEntityBadgeClass(item.entityType)}`}
              >
                {item.entityType}
              </span>
            </div>
            <p className="text-sm text-foreground/80 min-w-0">
              <span className="font-medium text-foreground">
                {item.entityName}
              </span>
              {hasDetails && !isUpdateAction && (
                <span className="text-muted-foreground"> — {item.details}</span>
              )}
            </p>
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <User className="size-3 shrink-0" />
              <span className="font-medium">{item.actorName}</span>
              <span>·</span>
              <RelativeTime
                timestamp={item.timestamp}
                className="text-muted-foreground"
              />
              <span>·</span>
              <span>
                {new Date(tsToMs(item.timestamp)).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </p>
          </div>
        </div>

        {/* Expandable update details */}
        {isUpdateAction && hasDetails && (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors duration-150"
              data-ocid={`activity.expand_button.${index + 1}`}
            >
              {expanded ? (
                <>
                  <ChevronUp className="size-3" />
                  Hide details
                </>
              ) : (
                <>
                  <ChevronDown className="size-3" />
                  View details
                </>
              )}
            </button>
            {expanded && (
              <div
                className="mt-2 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground font-mono space-y-1"
                data-ocid={`activity.details_panel.${index + 1}`}
              >
                <p className="font-sans text-foreground font-medium text-xs mb-1">
                  Change details
                </p>
                <p>{item.details}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function ActivitySkeleton() {
  return (
    <div className="space-y-1" data-ocid="activity.loading_state">
      {["sk-a", "sk-b", "sk-c", "sk-d", "sk-e", "sk-f", "sk-g", "sk-h"].map(
        (k) => (
          <div key={k} className="flex gap-4 pb-5">
            <Skeleton className="size-10 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="flex gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-14 rounded-md" />
              </div>
              <Skeleton className="h-3.5 w-48" />
              <Skeleton className="h-3 w-64" />
            </div>
          </div>
        ),
      )}
    </div>
  );
}

// ─── Filter bar ───────────────────────────────────────────────────────────────

interface Filters {
  actorId: string;
  actionType: string;
  dateFrom: string;
  dateTo: string;
}

interface FilterBarProps {
  filters: Filters;
  users: Array<{ id: string; name: string }>;
  onChange: (f: Filters) => void;
  onReset: () => void;
  hasActive: boolean;
}

function FilterBar({
  filters,
  users,
  onChange,
  onReset,
  hasActive,
}: FilterBarProps) {
  return (
    <div
      className="rounded-xl border border-border bg-card p-4 shadow-subtle"
      data-ocid="activity.filter_bar"
    >
      <div className="flex items-center gap-2 mb-3">
        <Filter className="size-4 text-muted-foreground" />
        <span className="text-sm font-semibold text-foreground font-display">
          Filters
        </span>
        {hasActive && (
          <button
            type="button"
            onClick={onReset}
            className="ml-auto flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors duration-150"
            data-ocid="activity.reset_filters_button"
          >
            <X className="size-3" />
            Reset
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Actor filter */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Actor</Label>
          <select
            value={filters.actorId}
            onChange={(e) => onChange({ ...filters, actorId: e.target.value })}
            className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-smooth"
            data-ocid="activity.actor_filter"
          >
            <option value="">All Users</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>

        {/* Action type filter */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Action Type</Label>
          <select
            value={filters.actionType}
            onChange={(e) =>
              onChange({ ...filters, actionType: e.target.value })
            }
            className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-smooth"
            data-ocid="activity.action_type_filter"
          >
            {ACTION_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Date from */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">From Date</Label>
          <Input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onChange({ ...filters, dateFrom: e.target.value })}
            className="text-sm"
            data-ocid="activity.date_from_input"
          />
        </div>

        {/* Date to */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">To Date</Label>
          <Input
            type="date"
            value={filters.dateTo}
            onChange={(e) => onChange({ ...filters, dateTo: e.target.value })}
            className="text-sm"
            data-ocid="activity.date_to_input"
          />
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const DEFAULT_FILTERS: Filters = {
  actorId: "",
  actionType: "",
  dateFrom: "",
  dateTo: "",
};

export function ActivityPage() {
  const isAdmin = useIsAdmin();
  const navigate = useNavigate();
  const { data: allActivity = [], isLoading, refetch } = useActivity(500);
  const { data: users = [] } = useUsers();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  // ── Filtering ─────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return allActivity.filter((item) => {
      if (filters.actorId && item.actorId !== filters.actorId) return false;
      if (
        filters.actionType &&
        !item.action.toLowerCase().includes(filters.actionType.toLowerCase()) &&
        item.action !== filters.actionType
      )
        return false;
      const ms = tsToMs(item.timestamp);
      if (filters.dateFrom) {
        const from = new Date(filters.dateFrom).getTime();
        if (ms < from) return false;
      }
      if (filters.dateTo) {
        const to = new Date(filters.dateTo).getTime() + 86400000;
        if (ms > to) return false;
      }
      return true;
    });
  }, [allActivity, filters]);

  const hasActiveFilters = Object.values(filters).some((v) => v !== "");
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleFilterChange(f: Filters) {
    setFilters(f);
    setPage(1);
  }

  function handleReset() {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  }

  // ── Admin guard ───────────────────────────────────────────────────────────
  if (!isAdmin) {
    return (
      <div
        className="flex flex-col items-center gap-5 py-24 text-center"
        data-ocid="activity.forbidden"
      >
        <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 border border-destructive/20">
          <ShieldAlert className="size-7 text-destructive" />
        </div>
        <div className="space-y-2 max-w-sm">
          <p className="font-display font-bold text-xl text-foreground">
            Access Restricted
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The activity log is only accessible to administrators. Contact your
            admin if you need access to this section.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate({ to: "/dashboard" })}
          data-ocid="activity.back_to_dashboard_button"
        >
          Go to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-ocid="activity.page">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
            <ActivityIcon className="size-5 text-primary" />
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-foreground">
              Activity Log
            </h2>
            <p className="text-xs text-muted-foreground">
              Audit trail of all system events
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isLoading && (
            <Badge variant="secondary" className="font-mono text-xs">
              {filtered.length} events
            </Badge>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="gap-1.5"
            data-ocid="activity.refresh_button"
          >
            <RefreshCw className="size-3.5" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Filter bar */}
      <FilterBar
        filters={filters}
        users={users}
        onChange={handleFilterChange}
        onReset={handleReset}
        hasActive={hasActiveFilters}
      />

      {/* Timeline */}
      {isLoading ? (
        <ActivitySkeleton />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ActivityIcon}
          title={
            hasActiveFilters
              ? "No matching activities"
              : "No activity recorded yet"
          }
          description={
            hasActiveFilters
              ? "Try adjusting your filters to see more results."
              : "System events and CRUD operations will appear here as they occur."
          }
          data-ocid="activity.empty_state"
        />
      ) : (
        <>
          {/* Active filter chips */}
          {hasActiveFilters && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-muted-foreground">
                Filtering by:
              </span>
              {filters.actorId && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs text-primary">
                  Actor: {users.find((u) => u.id === filters.actorId)?.name}
                  <button
                    type="button"
                    onClick={() =>
                      handleFilterChange({ ...filters, actorId: "" })
                    }
                    className="ml-0.5 hover:opacity-70"
                  >
                    <X className="size-2.5" />
                  </button>
                </span>
              )}
              {filters.actionType && (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 border border-accent/20 px-2.5 py-0.5 text-xs text-accent-foreground">
                  Action: {filters.actionType}
                  <button
                    type="button"
                    onClick={() =>
                      handleFilterChange({ ...filters, actionType: "" })
                    }
                    className="ml-0.5 hover:opacity-70"
                  >
                    <X className="size-2.5" />
                  </button>
                </span>
              )}
              {(filters.dateFrom || filters.dateTo) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-muted border border-border px-2.5 py-0.5 text-xs text-muted-foreground">
                  {filters.dateFrom && `From ${filters.dateFrom}`}
                  {filters.dateFrom && filters.dateTo && " — "}
                  {filters.dateTo && `To ${filters.dateTo}`}
                  <button
                    type="button"
                    onClick={() =>
                      handleFilterChange({
                        ...filters,
                        dateFrom: "",
                        dateTo: "",
                      })
                    }
                    className="ml-0.5 hover:opacity-70"
                  >
                    <X className="size-2.5" />
                  </button>
                </span>
              )}
            </div>
          )}

          {/* Timeline list */}
          <div
            className="rounded-xl border border-border bg-card shadow-subtle p-5"
            data-ocid="activity.list"
          >
            {paged.map((item, i) => (
              <ActivityItem
                key={item.id}
                item={item}
                index={(page - 1) * PAGE_SIZE + i}
                isLast={i === paged.length - 1}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 pt-1">
              <p className="text-xs text-muted-foreground">
                Showing{" "}
                <span className="font-medium text-foreground">
                  {(page - 1) * PAGE_SIZE + 1}–
                  {Math.min(page * PAGE_SIZE, filtered.length)}
                </span>{" "}
                of{" "}
                <span className="font-medium text-foreground">
                  {filtered.length}
                </span>{" "}
                events
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  data-ocid="activity.pagination_prev"
                >
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    const pageNum =
                      totalPages <= 5
                        ? i + 1
                        : page <= 3
                          ? i + 1
                          : page >= totalPages - 2
                            ? totalPages - 4 + i
                            : page - 2 + i;
                    return (
                      <button
                        key={`page-${pageNum}`}
                        type="button"
                        onClick={() => setPage(pageNum)}
                        className={`min-w-8 h-8 rounded-md text-xs font-medium transition-colors duration-150 ${
                          page === pageNum
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`}
                        data-ocid={`activity.page_button.${pageNum}`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  data-ocid="activity.pagination_next"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
