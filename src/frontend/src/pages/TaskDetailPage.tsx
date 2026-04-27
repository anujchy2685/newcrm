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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  useDeleteTask,
  useLeads,
  useTask,
  useUpdateTask,
  useUpdateTaskStatus,
  useUsers,
} from "@/hooks/use-crm";
import type { Priority, TaskStatus } from "@/types/crm";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  Pencil,
  Tag,
  Trash2,
  User,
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

const STATUS_ICONS: Record<TaskStatus, React.ReactNode> = {
  Open: <Circle className="size-4 text-muted-foreground" />,
  InProgress: <Clock className="size-4 text-primary" />,
  Completed: <CheckCircle2 className="size-4 text-primary" />,
};

export function TaskDetailPage() {
  const { taskId } = useParams({ from: "/auth/tasks/$taskId" });
  const navigate = useNavigate();
  const { data: task, isLoading } = useTask(taskId);
  const { data: users = [] } = useUsers();
  const { data: leads = [] } = useLeads();
  const updateTask = useUpdateTask();
  const updateStatus = useUpdateTaskStatus();
  const deleteTask = useDeleteTask();

  const [showDelete, setShowDelete] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPriority, setEditPriority] = useState<Priority>("Medium");
  const [editDueDate, setEditDueDate] = useState("");

  function startEdit() {
    if (!task) return;
    setEditTitle(task.title);
    setEditDesc(task.description ?? "");
    setEditPriority(task.priority);
    setEditDueDate(
      task.dueDate
        ? new Date(Number(task.dueDate / BigInt(1_000_000)))
            .toISOString()
            .slice(0, 10)
        : "",
    );
    setIsEditing(true);
  }

  function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!task || !editTitle.trim()) return;
    updateTask.mutate(
      {
        id: task.id,
        title: editTitle.trim(),
        description: editDesc.trim() || undefined,
        priority: editPriority,
        dueDate: editDueDate
          ? BigInt(new Date(editDueDate).getTime()) * BigInt(1_000_000)
          : undefined,
      },
      {
        onSuccess: () => {
          toast.success("Task updated");
          setIsEditing(false);
        },
        onError: () => toast.error("Failed to update task"),
      },
    );
  }

  function handleStatusChange(status: TaskStatus) {
    if (!task) return;
    updateStatus.mutate(
      { id: task.id, status },
      {
        onSuccess: () =>
          toast.success(`Status changed to ${STATUS_LABELS[status]}`),
        onError: () => toast.error("Failed to update status"),
      },
    );
  }

  function handleDelete() {
    if (!task) return;
    deleteTask.mutate(task.id, {
      onSuccess: () => {
        toast.success("Task deleted");
        navigate({ to: "/tasks" });
      },
      onError: () => toast.error("Failed to delete task"),
    });
  }

  function getUserName(id?: string) {
    if (!id) return "Unassigned";
    return users.find((u) => u.id === id)?.name ?? id;
  }

  function getLeadTitle(id?: string) {
    if (!id) return null;
    return leads.find((l) => l.id === id)?.title ?? `Lead ${id}`;
  }

  if (isLoading) {
    return (
      <div
        className="space-y-4 max-w-2xl"
        data-ocid="task_detail.loading_state"
      >
        <div className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-7 w-64" />
        </div>
        <Skeleton className="h-32 w-full rounded-xl" />
        <div className="grid sm:grid-cols-2 gap-4">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-lg font-semibold text-foreground">Task not found</p>
        <p className="text-sm text-muted-foreground">
          This task may have been deleted or doesn't exist.
        </p>
        <Button
          variant="outline"
          onClick={() => navigate({ to: "/tasks" })}
          data-ocid="task_detail.back_button"
        >
          <ArrowLeft className="size-4" />
          Back to Tasks
        </Button>
      </div>
    );
  }

  const relatedLead = getLeadTitle(task.leadId);

  return (
    <div className="space-y-6 max-w-2xl" data-ocid="task_detail.page">
      {/* Header row */}
      <div className="flex items-start gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate({ to: "/tasks" })}
          aria-label="Back to tasks"
          data-ocid="task_detail.back_button"
          className="shrink-0 mt-0.5"
        >
          <ArrowLeft className="size-4" />
        </Button>
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="text-xl font-bold font-display h-auto py-1 px-2 -ml-2"
              autoFocus
              data-ocid="task_detail.title.input"
            />
          ) : (
            <h2
              className={`font-display font-bold text-xl text-foreground break-words ${task.status === "Completed" ? "line-through text-muted-foreground" : ""}`}
            >
              {task.title}
            </h2>
          )}
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {!isEditing ? (
            <Button
              variant="outline"
              size="sm"
              onClick={startEdit}
              data-ocid="task_detail.edit_button"
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(false)}
              data-ocid="task_detail.cancel_edit_button"
            >
              Cancel
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDelete(true)}
            className="text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/10"
            data-ocid="task_detail.delete_button"
          >
            <Trash2 className="size-3.5" />
            Delete
          </Button>
        </div>
      </div>

      {/* Edit form */}
      {isEditing && (
        <Card data-ocid="task_detail.edit_form">
          <CardContent className="pt-5">
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-desc">Description</Label>
                <Textarea
                  id="edit-desc"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder="Add a description…"
                  rows={3}
                  data-ocid="task_detail.description.textarea"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Priority</Label>
                  <Select
                    value={editPriority}
                    onValueChange={(v) => setEditPriority(v as Priority)}
                  >
                    <SelectTrigger data-ocid="task_detail.priority.select">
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
                  <Label htmlFor="edit-due">Due Date</Label>
                  <Input
                    id="edit-due"
                    type="date"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                    data-ocid="task_detail.due_date.input"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(false)}
                  data-ocid="task_detail.edit_cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={updateTask.isPending}
                  data-ocid="task_detail.edit_save_button"
                >
                  {updateTask.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    "Save changes"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Status selector */}
      <Card data-ocid="task_detail.status_card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
            {STATUS_ICONS[task.status]}
            Change Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select
            value={task.status}
            onValueChange={(v) => handleStatusChange(v as TaskStatus)}
          >
            <SelectTrigger
              className="w-full"
              data-ocid="task_detail.status.select"
            >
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
        </CardContent>
      </Card>

      {/* Task details grid */}
      <div className="grid sm:grid-cols-2 gap-4">
        {/* Description */}
        <Card
          className={`${task.description ? "" : "opacity-60"} sm:col-span-2`}
          data-ocid="task_detail.description_card"
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Description
            </CardTitle>
          </CardHeader>
          <CardContent>
            {task.description ? (
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                {task.description}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No description provided.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Assigned To */}
        <Card data-ocid="task_detail.assigned_card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
              <User className="size-3.5" />
              Assigned To
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-medium text-foreground">
              {getUserName(task.assignedTo)}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Created by {getUserName(task.createdBy)}
            </p>
          </CardContent>
        </Card>

        {/* Due Date */}
        <Card data-ocid="task_detail.due_date_card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
              <Calendar className="size-3.5" />
              Due Date
            </CardTitle>
          </CardHeader>
          <CardContent>
            {task.dueDate ? (
              <>
                <p className="text-sm font-medium text-foreground">
                  {new Date(
                    Number(task.dueDate / BigInt(1_000_000)),
                  ).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  <RelativeTime timestamp={task.dueDate} />
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No due date
              </p>
            )}
          </CardContent>
        </Card>

        {/* Related Lead */}
        {relatedLead && (
          <Card data-ocid="task_detail.lead_card">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                <Tag className="size-3.5" />
                Related Lead
              </CardTitle>
            </CardHeader>
            <CardContent>
              <button
                type="button"
                className="text-sm font-medium text-primary hover:underline text-left"
                onClick={() =>
                  navigate({
                    to: "/leads/$leadId",
                    params: { leadId: task.leadId ?? "" },
                  })
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    navigate({
                      to: "/leads/$leadId",
                      params: { leadId: task.leadId ?? "" },
                    });
                  }
                }}
                data-ocid="task_detail.lead_link"
              >
                {relatedLead}
              </button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Timestamps */}
      <Separator />
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground pb-2">
        <span>
          Created <RelativeTime timestamp={task.createdAt} />
        </span>
        <span>
          Updated <RelativeTime timestamp={task.updatedAt} />
        </span>
      </div>

      {/* Delete confirmation */}
      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
        <AlertDialogContent data-ocid="task_detail.delete_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this task?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove "{task.title}". This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="task_detail.delete_dialog.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="task_detail.delete_dialog.confirm_button"
            >
              {deleteTask.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                "Delete Task"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
