import { RelativeTime } from "@/components/shared/RelativeTime";
import { StageBadge } from "@/components/shared/StageBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser, useIsAdmin } from "@/hooks/use-auth";
import { useActivity, useLeads, useTasks, useUsers } from "@/hooks/use-crm";
import type { Activity, Lead, LeadStage, Task, User } from "@/types/crm";
import { Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  Circle,
  Clock,
  ListTodo,
  Plus,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// ─── Stage config ──────────────────────────────────────────────────────────────

const STAGES: { key: LeadStage; label: string; color: string }[] = [
  { key: "Prospect", label: "Prospect", color: "oklch(0.55 0.012 260)" },
  { key: "Qualified", label: "Qualified", color: "oklch(0.75 0.15 190)" },
  { key: "Negotiation", label: "Negotiation", color: "oklch(0.75 0.15 85)" },
  { key: "ClosedWon", label: "Won", color: "oklch(0.65 0.18 145)" },
  { key: "ClosedLost", label: "Lost", color: "oklch(0.55 0.2 25)" },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────

function activityDotClass(entityType: Activity["entityType"]): string {
  if (entityType === "Lead") return "bg-primary";
  if (entityType === "Task") return "bg-accent";
  return "bg-muted-foreground";
}

// ─── Sub-components ────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string | number;
  sub: string;
  icon: React.ReactNode;
  accentClass: string;
  ocid: string;
}

function StatCard({
  label,
  value,
  sub,
  icon,
  accentClass,
  ocid,
}: StatCardProps) {
  return (
    <Card data-ocid={ocid}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-1">
              {label}
            </p>
            <p className={`text-3xl font-display font-bold ${accentClass}`}>
              {value}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
          </div>
          <div
            className={`shrink-0 p-2.5 rounded-xl bg-muted/60 ${accentClass}`}
          >
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StatCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-5 flex items-start justify-between gap-3">
        <div className="space-y-2 flex-1">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-14" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
      </CardContent>
    </Card>
  );
}

interface TaskStatItemProps {
  label: string;
  count: number;
  total: number;
  icon: React.ReactNode;
  ocid: string;
}

function TaskStatItem({ label, count, total, icon, ocid }: TaskStatItemProps) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div
      className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-muted/40 hover:bg-muted/60 transition-colors"
      data-ocid={ocid}
    >
      <div className="flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg bg-muted">{icon}</div>
        <div>
          <p className="text-sm font-medium text-foreground leading-none">
            {label}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {pct}% of total
          </p>
        </div>
      </div>
      <Badge
        variant="secondary"
        className="font-mono font-bold min-w-[2rem] justify-center tabular-nums"
      >
        {count}
      </Badge>
    </div>
  );
}

interface PipelineTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; payload: { label: string } }>;
}

function PipelineTooltip({ active, payload }: PipelineTooltipProps) {
  if (!active || !payload?.length) return null;
  const { label } = payload[0].payload;
  const count = payload[0].value;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-elevated text-sm">
      <p className="font-medium text-foreground">{label}</p>
      <p className="text-muted-foreground">
        {count} lead{count !== 1 ? "s" : ""}
      </p>
    </div>
  );
}

interface AgentRow {
  user: User;
  leadCount: number;
  taskCount: number;
  wonCount: number;
}

function AgentSummaryTable({ rows }: { rows: AgentRow[] }) {
  return (
    <Card data-ocid="dashboard.agent_summary_table">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          Team Performance
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="text-left px-5 py-2.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Agent
              </th>
              <th className="text-right px-4 py-2.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Leads
              </th>
              <th className="text-right px-4 py-2.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Tasks
              </th>
              <th className="text-right px-5 py-2.5 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                Won
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={row.user.id}
                className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                data-ocid={`dashboard.agent_summary_table.item.${i + 1}`}
              >
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-primary">
                        {row.user.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground leading-none">
                        {row.user.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {row.user.role === "Admin" ? "Admin" : "Sales Agent"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold text-foreground tabular-nums">
                  {row.leadCount}
                </td>
                <td className="px-4 py-3 text-right font-mono font-semibold text-foreground tabular-nums">
                  {row.taskCount}
                </td>
                <td className="px-5 py-3 text-right font-mono font-semibold text-foreground tabular-nums">
                  {row.wonCount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

// ─── DashboardPage ─────────────────────────────────────────────────────────────

export function DashboardPage() {
  const isAdmin = useIsAdmin();
  const { user: currentUser } = useCurrentUser();

  const { data: allLeads = [], isLoading: leadsLoading } = useLeads();
  const { data: allTasks = [], isLoading: tasksLoading } = useTasks();
  const { data: allUsers = [], isLoading: usersLoading } = useUsers();
  const { data: recentActivity = [], isLoading: activityLoading } =
    useActivity(10);

  // Scope data per role
  const leads: Lead[] = isAdmin
    ? allLeads
    : allLeads.filter((l) => l.assignedTo === currentUser?.id);

  const tasks: Task[] = isAdmin
    ? allTasks
    : allTasks.filter(
        (t) =>
          t.assignedTo === currentUser?.id || t.createdBy === currentUser?.id,
      );

  // Pipeline chart data
  const pipelineData = STAGES.map(({ key, label }) => ({
    key,
    label,
    count: leads.filter((l) => l.stage === key).length,
  }));

  // Task counts
  const openCount = tasks.filter((t) => t.status === "Open").length;
  const inProgressCount = tasks.filter((t) => t.status === "InProgress").length;
  const completedCount = tasks.filter((t) => t.status === "Completed").length;
  const totalTasks = tasks.length;
  const completionPct =
    totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  // Pipeline value (exclude lost)
  const pipelineValue = leads
    .filter((l) => l.stage !== "ClosedLost")
    .reduce((s, l) => s + l.value, 0);

  // Agent rows (admin only)
  const agentRows: AgentRow[] = allUsers.map((u) => ({
    user: u,
    leadCount: allLeads.filter((l) => l.assignedTo === u.id).length,
    taskCount: allTasks.filter((t) => t.assignedTo === u.id).length,
    wonCount: allLeads.filter(
      (l) => l.assignedTo === u.id && l.stage === "ClosedWon",
    ).length,
  }));

  const statsLoading = leadsLoading || tasksLoading;

  return (
    <div
      className="flex flex-col gap-6 p-6 max-w-[1400px] mx-auto"
      data-ocid="dashboard.page"
    >
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            {isAdmin ? "Sales Dashboard" : "My Dashboard"}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isAdmin
              ? "Team performance overview"
              : "Your pipeline & tasks at a glance"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            data-ocid="dashboard.new_task_button"
            className="gap-1.5"
          >
            <Link to="/tasks">
              <Plus className="h-3.5 w-3.5" />
              New Task
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            data-ocid="dashboard.new_lead_button"
            className="gap-1.5"
          >
            <Link to="/leads">
              <Plus className="h-3.5 w-3.5" />
              New Lead
            </Link>
          </Button>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <motion.div
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        {statsLoading ? (
          ["s1", "s2", "s3", "s4"].map((k) => <StatCardSkeleton key={k} />)
        ) : (
          <>
            <StatCard
              label="Total Leads"
              value={leads.length}
              sub={`$${(pipelineValue / 1000).toFixed(0)}k pipeline`}
              icon={<TrendingUp className="h-5 w-5" />}
              accentClass="text-primary"
              ocid="dashboard.total_leads_card"
            />
            <StatCard
              label="Open Tasks"
              value={openCount}
              sub={`${inProgressCount} in progress`}
              icon={<Circle className="h-5 w-5" />}
              accentClass="text-warning"
              ocid="dashboard.open_tasks_card"
            />
            <StatCard
              label="Completed Tasks"
              value={completedCount}
              sub={`${completionPct}% completion`}
              icon={<CheckCircle2 className="h-5 w-5" />}
              accentClass="text-accent"
              ocid="dashboard.completed_tasks_card"
            />
            <StatCard
              label="Deals Won"
              value={leads.filter((l) => l.stage === "ClosedWon").length}
              sub={`${leads.filter((l) => l.stage === "ClosedLost").length} lost`}
              icon={<Zap className="h-5 w-5" />}
              accentClass="text-primary"
              ocid="dashboard.deals_won_card"
            />
          </>
        )}
      </motion.div>

      {/* ── Pipeline chart + Task stats ── */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-3 gap-4"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.08 }}
      >
        {/* Recharts bar chart */}
        <Card className="lg:col-span-2" data-ocid="dashboard.pipeline_chart">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Sales Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4 pt-0">
            {leadsLoading ? (
              <Skeleton className="h-52 w-full rounded-lg" />
            ) : (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart
                    data={pipelineData}
                    barCategoryGap="28%"
                    margin={{ top: 8, right: 4, left: -22, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                      allowDecimals={false}
                      width={30}
                    />
                    <Tooltip
                      content={<PipelineTooltip />}
                      cursor={{ fill: "oklch(0.5 0.01 260 / 0.15)" }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={52}>
                      {pipelineData.map((entry) => {
                        const stage = STAGES.find((s) => s.key === entry.key);
                        return (
                          <Cell
                            key={entry.key}
                            fill={stage?.color ?? "oklch(0.75 0.15 190)"}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                {/* Legend */}
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-2">
                  {STAGES.map((s) => (
                    <div
                      key={s.key}
                      className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: s.color }}
                      />
                      {s.label}
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Task status panel */}
        <Card data-ocid="dashboard.task_stats_panel">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ListTodo className="h-4 w-4 text-primary" />
              Task Status
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5 pt-0">
            {tasksLoading ? (
              ["t1", "t2", "t3"].map((k) => (
                <Skeleton key={k} className="h-[60px] w-full rounded-lg" />
              ))
            ) : (
              <>
                <TaskStatItem
                  label="Open"
                  count={openCount}
                  total={totalTasks}
                  icon={<Circle className="h-4 w-4 text-muted-foreground" />}
                  ocid="dashboard.task_open_card"
                />
                <TaskStatItem
                  label="In Progress"
                  count={inProgressCount}
                  total={totalTasks}
                  icon={<Clock className="h-4 w-4 text-warning" />}
                  ocid="dashboard.task_inprogress_card"
                />
                <TaskStatItem
                  label="Completed"
                  count={completedCount}
                  total={totalTasks}
                  icon={<CheckCircle2 className="h-4 w-4 text-accent" />}
                  ocid="dashboard.task_completed_card"
                />
                {/* Progress bar */}
                <div className="mt-2 pt-3 border-t border-border/50">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                    <span>Overall completion</span>
                    <span className="font-semibold text-foreground tabular-nums">
                      {completionPct}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700 bg-accent"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* ── Activity feed + Agent table ── */}
      <motion.div
        className={`grid grid-cols-1 gap-4 ${isAdmin ? "lg:grid-cols-2" : ""}`}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.16 }}
      >
        {/* Activity feed */}
        <Card data-ocid="dashboard.activity_feed">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 divide-y divide-border/40">
            {activityLoading ? (
              ["ac1", "ac2", "ac3", "ac4", "ac5"].map((k) => (
                <div key={k} className="flex gap-3 py-3">
                  <Skeleton className="h-2 w-2 rounded-full mt-2 shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3 w-3/4" />
                    <Skeleton className="h-3 w-2/5" />
                  </div>
                  <Skeleton className="h-3 w-12 shrink-0" />
                </div>
              ))
            ) : recentActivity.length === 0 ? (
              <div
                className="py-12 text-center text-sm text-muted-foreground"
                data-ocid="dashboard.activity_feed.empty_state"
              >
                No activity yet
              </div>
            ) : (
              recentActivity.map((item, i) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 py-3"
                  data-ocid={`dashboard.activity_feed.item.${i + 1}`}
                >
                  <div
                    className={`h-2 w-2 rounded-full mt-1.5 shrink-0 ${activityDotClass(item.entityType)}`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground leading-snug">
                      <span className="font-medium">{item.actorName}</span>{" "}
                      <span className="text-muted-foreground">
                        {item.action.toLowerCase()}
                      </span>{" "}
                      <span className="font-medium truncate">
                        {item.entityName}
                      </span>
                    </p>
                    {item.details && (
                      <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                        {item.details}
                      </p>
                    )}
                  </div>
                  <RelativeTime
                    timestamp={item.timestamp}
                    className="text-[11px] text-muted-foreground shrink-0 tabular-nums"
                  />
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Admin: agent summary table */}
        {isAdmin &&
          (usersLoading ? (
            <Card>
              <CardHeader className="pb-3">
                <Skeleton className="h-4 w-36" />
              </CardHeader>
              <CardContent className="space-y-3">
                {["au1", "au2", "au3"].map((k) => (
                  <Skeleton key={k} className="h-12 w-full rounded-lg" />
                ))}
              </CardContent>
            </Card>
          ) : (
            <AgentSummaryTable rows={agentRows} />
          ))}
      </motion.div>

      {/* Personal leads snapshot (non-admin only) */}
      {!isAdmin && leads.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.24 }}
        >
          <Card data-ocid="dashboard.my_leads_panel">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  My Leads
                </CardTitle>
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="text-xs text-muted-foreground h-7 px-2"
                  data-ocid="dashboard.my_leads_view_all_button"
                >
                  <Link to="/leads">View all →</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0 divide-y divide-border/40">
              {(leads as Lead[]).slice(0, 5).map((lead, i) => (
                <div
                  key={lead.id}
                  className="flex items-center justify-between py-3 gap-3"
                  data-ocid={`dashboard.my_leads_panel.item.${i + 1}`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {lead.title}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {lead.company}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono text-muted-foreground">
                      ${(lead.value / 1000).toFixed(0)}k
                    </span>
                    <StageBadge stage={lead.stage} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
