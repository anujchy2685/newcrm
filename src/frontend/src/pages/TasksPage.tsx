import { EmptyState } from "@/components/shared/EmptyState";
import { PriorityBadge } from "@/components/shared/PriorityBadge";
import { RelativeTime } from "@/components/shared/RelativeTime";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentUser, useIsAdmin } from "@/hooks/use-auth";
import {
  useCreateTask,
  useDeleteTask,
  useLeads,
  useTasks,
  useUpdateTaskStatus,
  useUsers,
} from "@/hooks/use-crm";
import type { CreateTaskInput, Priority, Task, TaskStatus } from "@/types/crm";
import { useNavigate } from "@tanstack/react-router";
import {
  CheckSquare,
  Filter,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const STATUSES: TaskStatus[] = ["Open", "InProgress", "Completed"];
const PRIORITIES: Priority[] = ["Low", "Medium", "High"];

const STATUS_LABELS: Record<TaskStatus, string> = {
  Open: "Open",
  InProgress: "In Progress",
  Completed: "Completed",
};

export function TasksPage() {
  const isAdmin = useIsAdmin();
  const { user: currentUser } = useCurrentUser();
  const { data: tasks = [], isLoading } = useTasks();
  const { data: users = [] } = useUsers();
  const createTask = useCreateTask();
  const deleteTask = useDeleteTask();
  const updateStatus = useUpdateTaskStatus();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  // Admin sees all, SalesAgent sees only assigned
  const visibleTasks = isAdmin
    ? tasks
    : tasks.filter(
        (t) =>
          t.assignedTo === currentUser?.id || t.createdBy === currentUser?.id,
      );

  const filtered = visibleTasks.filter((t) => {
    const q = search.toLowerCase();
    const matchesSearch = !q || t.title.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesPriority =
      priorityFilter === "all" || t.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  function getUserName(id?: string) {
    if (!id) return "—";
    return users.find((u) => u.id === id)?.name ?? id;
  }

  function formatDueDate(ts?: bigint) {
    if (!ts) return "—";
    const ms = Number(ts / BigInt(1_000_000));
    const d = new Date(ms);
    const now = Date.now();
    const isOverdue = ms < now;
    return {
      text: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      overdue: isOverdue,
    };
  }

  function handleMarkComplete(e: React.MouseEvent, task: Task) {
    e.stopPropagation();
    if (task.status === "Completed") return;
    updateStatus.mutate(
      { id: task.id, status: "Completed" },
      {
        onSuccess: () => toast.success("Task marked complete"),
        onError: () => toast.error("Failed to update task"),
      },
    );
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteTask.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Task deleted");
        setDeleteTarget(null);
      },
      onError: () => toast.error("Failed to delete task"),
    });
  }

  const hasFilters =
    search || statusFilter !== "all" || priorityFilter !== "all";

  return (
    <div className="space-y-5" data-ocid="tasks.page">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative flex-1 min-w-0 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search tasks…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-ocid="tasks.search_input"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger
              className="w-36"
              data-ocid="tasks.status_filter.select"
            >
              <Filter className="size-3.5 text-muted-foreground" />
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger
              className="w-36"
              data-ocid="tasks.priority_filter.select"
            >
              <SelectValue placeholder="All priorities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              {PRIORITIES.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={() => setShowCreate(true)}
            data-ocid="tasks.add_button"
          >
            <Plus className="size-4" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="bg-muted/40 px-4 py-3 grid grid-cols-[1.5fr_1fr_0.8fr_0.8fr_0.8fr_2rem] gap-4">
            {["c1", "c2", "c3", "c4", "c5", "c6"].map((k) => (
              <Skeleton key={k} className="h-4 w-full" />
            ))}
          </div>
          {["r1", "r2", "r3", "r4"].map((k) => (
            <div
              key={k}
              className="px-4 py-3 grid grid-cols-[1.5fr_1fr_0.8fr_0.8fr_0.8fr_2rem] gap-4 border-t border-border"
            >
              {["c1", "c2", "c3", "c4", "c5", "c6"].map((c) => (
                <Skeleton key={c} className="h-4 w-full" />
              ))}
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={hasFilters ? "No tasks match your filters" : "No tasks yet"}
          description={
            hasFilters
              ? "Try adjusting your search or filter criteria."
              : "Create your first task to start tracking work."
          }
          actionLabel={!hasFilters ? "Add Task" : undefined}
          onAction={() => setShowCreate(true)}
          data-ocid="tasks.empty_state"
        />
      ) : (
        <div
          className="rounded-xl border border-border overflow-hidden bg-card"
          data-ocid="tasks.list"
        >
          {/* Table header */}
          <div className="bg-muted/40 border-b border-border px-4 py-2.5 hidden md:grid grid-cols-[2rem_1.5fr_1fr_0.9fr_0.8fr_0.9fr_2.5rem] gap-3 items-center">
            <span />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Title
            </span>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Assigned To
            </span>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Due Date
            </span>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Priority
            </span>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Status
            </span>
            <span />
          </div>

          {/* Table rows */}
          {filtered.map((task, i) => {
            const due = formatDueDate(task.dueDate);
            const isCompleted = task.status === "Completed";
            return (
              <button
                key={task.id}
                type="button"
                className="w-full text-left border-b border-border last:border-0 px-4 py-3 grid grid-cols-[2rem_1fr_2.5rem] md:grid-cols-[2rem_1.5fr_1fr_0.9fr_0.8fr_0.9fr_2.5rem] gap-3 items-center cursor-pointer hover:bg-muted/30 transition-colors group"
                onClick={() =>
                  navigate({
                    to: "/tasks/$taskId",
                    params: { taskId: task.id },
                  })
                }
                data-ocid={`tasks.item.${i + 1}`}
              >
                {/* Complete checkbox */}
                <div className="flex items-center justify-center">
                  <Checkbox
                    checked={isCompleted}
                    disabled={isCompleted}
                    onCheckedChange={() => {}}
                    onClick={(e) => handleMarkComplete(e, task)}
                    className="rounded"
                    aria-label="Mark complete"
                    data-ocid={`tasks.checkbox.${i + 1}`}
                  />
                </div>

                {/* Title + description */}
                <div className="min-w-0">
                  <p
                    className={`text-sm font-medium truncate transition-colors group-hover:text-primary ${isCompleted ? "line-through text-muted-foreground" : "text-foreground"}`}
                  >
                    {task.title}
                  </p>
                  {task.description && (
                    <p className="text-xs text-muted-foreground line-clamp-1 hidden sm:block mt-0.5">
                      {task.description}
                    </p>
                  )}
                </div>

                {/* Mobile badges */}
                <div className="flex items-center gap-1 md:hidden justify-end flex-wrap">
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />
                </div>

                {/* Assigned To — desktop */}
                <span className="hidden md:block text-sm text-muted-foreground truncate">
                  {getUserName(task.assignedTo)}
                </span>

                {/* Due Date — desktop */}
                <span
                  className={`hidden md:block text-sm truncate ${
                    typeof due === "object" && due.overdue && !isCompleted
                      ? "text-destructive font-medium"
                      : "text-muted-foreground"
                  }`}
                >
                  {typeof due === "object" ? due.text : due}
                </span>

                {/* Priority — desktop */}
                <div className="hidden md:flex">
                  <PriorityBadge priority={task.priority} />
                </div>

                {/* Status — desktop */}
                <div className="hidden md:flex">
                  <StatusBadge status={task.status} />
                </div>

                {/* Action menu */}
                <div className="flex items-center justify-end">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => e.stopPropagation()}
                        aria-label="Task actions"
                        data-ocid={`tasks.action_menu.${i + 1}`}
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate({
                            to: "/tasks/$taskId",
                            params: { taskId: task.id },
                          });
                        }}
                      >
                        <CheckSquare className="size-4" />
                        View details
                      </DropdownMenuItem>
                      {!isCompleted && (
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            updateStatus.mutate(
                              { id: task.id, status: "Completed" },
                              {
                                onSuccess: () =>
                                  toast.success("Task completed"),
                              },
                            );
                          }}
                        >
                          <CheckSquare className="size-4" />
                          Mark complete
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(task);
                        }}
                        data-ocid={`tasks.delete_button.${i + 1}`}
                      >
                        <Trash2 className="size-4" />
                        Delete task
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Create dialog */}
      <CreateTaskDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={(input) => {
          createTask.mutate(input, {
            onSuccess: () => {
              toast.success("Task created");
              setShowCreate(false);
            },
            onError: () => toast.error("Failed to create task"),
          });
        }}
        isPending={createTask.isPending}
      />

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent data-ocid="tasks.delete_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this task?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove "{deleteTarget?.title}". This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="tasks.delete_dialog.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="tasks.delete_dialog.confirm_button"
            >
              Delete Task
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── Create Task Dialog ────────────────────────────────────────────────────────

interface CreateTaskDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: CreateTaskInput) => void;
  isPending: boolean;
}

function CreateTaskDialog({
  open,
  onClose,
  onCreate,
  isPending,
}: CreateTaskDialogProps) {
  const { data: users = [] } = useUsers();
  const { data: leads = [] } = useLeads();

  const [form, setForm] = useState<Partial<CreateTaskInput>>({
    status: "Open",
    priority: "Medium",
  });
  const [dueDateStr, setDueDateStr] = useState("");
  const [titleError, setTitleError] = useState(false);

  function set<K extends keyof CreateTaskInput>(k: K, v: CreateTaskInput[K]) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title?.trim()) {
      setTitleError(true);
      return;
    }
    const input: CreateTaskInput = {
      title: form.title.trim(),
      description: form.description?.trim() || undefined,
      status: form.status ?? "Open",
      priority: form.priority ?? "Medium",
      dueDate: dueDateStr
        ? BigInt(new Date(dueDateStr).getTime()) * BigInt(1_000_000)
        : undefined,
      leadId: form.leadId || undefined,
      assignedTo: form.assignedTo || undefined,
    };
    onCreate(input);
  }

  function handleClose() {
    setForm({ status: "Open", priority: "Medium" });
    setDueDateStr("");
    setTitleError(false);
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="sm:max-w-md" data-ocid="tasks.create_dialog">
        <DialogHeader>
          <DialogTitle className="font-display">New Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="task-title">
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="task-title"
              placeholder="e.g. Send proposal to client"
              value={form.title ?? ""}
              onChange={(e) => {
                set("title", e.target.value);
                if (e.target.value.trim()) setTitleError(false);
              }}
              onBlur={() => {
                if (!form.title?.trim()) setTitleError(true);
              }}
              data-ocid="tasks.title.input"
            />
            {titleError && (
              <p
                className="text-xs text-destructive"
                data-ocid="tasks.title.field_error"
              >
                Title is required
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="task-desc">Description</Label>
            <Textarea
              id="task-desc"
              placeholder="Optional details or context…"
              value={form.description ?? ""}
              onChange={(e) => set("description", e.target.value)}
              rows={2}
              data-ocid="tasks.description.textarea"
            />
          </div>

          {/* Priority + Status */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select
                value={form.priority}
                onValueChange={(v) => set("priority", v as Priority)}
              >
                <SelectTrigger data-ocid="tasks.priority.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => set("status", v as TaskStatus)}
              >
                <SelectTrigger data-ocid="tasks.status.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Due date */}
          <div className="space-y-1.5">
            <Label htmlFor="task-due">Due Date</Label>
            <Input
              id="task-due"
              type="date"
              value={dueDateStr}
              onChange={(e) => setDueDateStr(e.target.value)}
              data-ocid="tasks.due_date.input"
            />
          </div>

          {/* Assign to */}
          <div className="space-y-1.5">
            <Label>Assign To</Label>
            <Select
              value={form.assignedTo ?? "unassigned"}
              onValueChange={(v) =>
                set("assignedTo", v === "unassigned" ? undefined : v)
              }
            >
              <SelectTrigger data-ocid="tasks.assign_to.select">
                <SelectValue placeholder="Unassigned" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned">Unassigned</SelectItem>
                {users.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Link to lead (optional) */}
          {leads.length > 0 && (
            <div className="space-y-1.5">
              <Label>Related Lead</Label>
              <Select
                value={form.leadId ?? "none"}
                onValueChange={(v) =>
                  set("leadId", v === "none" ? undefined : v)
                }
              >
                <SelectTrigger data-ocid="tasks.lead_id.select">
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {leads.map((lead) => (
                    <SelectItem key={lead.id} value={lead.id}>
                      {lead.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              data-ocid="tasks.create_dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              data-ocid="tasks.create_dialog.submit_button"
            >
              {isPending ? "Creating…" : "Create Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
