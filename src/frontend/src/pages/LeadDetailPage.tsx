import { RelativeTime } from "@/components/shared/RelativeTime";
import { StageBadge } from "@/components/shared/StageBadge";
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
import { Badge } from "@/components/ui/badge";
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
  useActivity,
  useDeleteLead,
  useLead,
  useUpdateLead,
  useUsers,
} from "@/hooks/use-crm";
import type { LeadStage, UpdateLeadInput } from "@/types/crm";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  Activity,
  ArrowLeft,
  Building2,
  Check,
  DollarSign,
  Edit2,
  Loader2,
  Mail,
  Phone,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const STAGES: LeadStage[] = [
  "Prospect",
  "Qualified",
  "Negotiation",
  "ClosedWon",
  "ClosedLost",
];

function stageLabel(s: LeadStage) {
  if (s === "ClosedWon") return "Closed Won";
  if (s === "ClosedLost") return "Closed Lost";
  return s;
}

interface EditForm {
  title: string;
  company: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  notes: string;
  value: number;
}

export function LeadDetailPage() {
  const { leadId } = useParams({ from: "/auth/leads/$leadId" });
  const navigate = useNavigate();
  const { data: lead, isLoading } = useLead(leadId);
  const { data: users = [] } = useUsers();
  const { data: allActivity = [] } = useActivity(100);
  const updateLead = useUpdateLead();
  const deleteLead = useDeleteLead();

  const [showDelete, setShowDelete] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<EditForm>({
    title: "",
    company: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    notes: "",
    value: 0,
  });
  const [pendingStage, setPendingStage] = useState<LeadStage | null>(null);

  const leadActivity = allActivity.filter(
    (a) => a.entityType === "Lead" && a.entityId === leadId,
  );

  function startEditing() {
    if (!lead) return;
    setEditForm({
      title: lead.title,
      company: lead.company,
      contactName: lead.contactName,
      contactEmail: lead.contactEmail,
      contactPhone: lead.contactPhone ?? "",
      notes: lead.notes ?? "",
      value: lead.value,
    });
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
  }

  function handleSaveEdit() {
    if (!lead) return;
    const input: UpdateLeadInput = {
      id: lead.id,
      title: editForm.title,
      company: editForm.company,
      contactName: editForm.contactName,
      contactEmail: editForm.contactEmail,
      contactPhone: editForm.contactPhone || undefined,
      notes: editForm.notes || undefined,
      value: editForm.value,
    };
    updateLead.mutate(input, {
      onSuccess: () => {
        toast.success("Lead updated");
        setIsEditing(false);
      },
      onError: () => toast.error("Failed to update lead"),
    });
  }

  function handleStageChange(stage: LeadStage) {
    if (!lead || stage === lead.stage) return;
    setPendingStage(stage);
  }

  function confirmStageChange() {
    if (!lead || !pendingStage) return;
    updateLead.mutate(
      { id: lead.id, stage: pendingStage },
      {
        onSuccess: () => {
          toast.success(`Stage changed to ${stageLabel(pendingStage)}`);
          setPendingStage(null);
        },
        onError: () => {
          toast.error("Failed to update stage");
          setPendingStage(null);
        },
      },
    );
  }

  function handleDelete() {
    if (!lead) return;
    deleteLead.mutate(lead.id, {
      onSuccess: () => {
        toast.success("Lead deleted");
        navigate({ to: "/leads" });
      },
      onError: () => toast.error("Failed to delete lead"),
    });
  }

  function ownerName(assignedTo?: string) {
    if (!assignedTo) return "Unassigned";
    const u = users.find((u) => u.id === assignedTo);
    return u?.name ?? assignedTo;
  }

  // ─── Loading ───────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div
        className="space-y-4 max-w-3xl"
        data-ocid="lead_detail.loading_state"
      >
        <div className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-lg" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-3.5 w-32" />
          </div>
          <Skeleton className="h-8 w-20" />
        </div>
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!lead) {
    return (
      <div
        className="flex flex-col items-center gap-4 py-16 text-center"
        data-ocid="lead_detail.error_state"
      >
        <div className="flex size-16 items-center justify-center rounded-2xl bg-muted">
          <TrendingUpIcon className="size-8 text-muted-foreground" />
        </div>
        <p className="text-base font-semibold text-foreground">
          Lead not found
        </p>
        <p className="text-sm text-muted-foreground max-w-xs">
          This lead may have been deleted or the link is invalid.
        </p>
        <Button
          variant="outline"
          onClick={() => navigate({ to: "/leads" })}
          data-ocid="lead_detail.back_button"
        >
          <ArrowLeft className="size-4" />
          Back to Leads
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl" data-ocid="lead_detail.page">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate({ to: "/leads" })}
          aria-label="Back to Leads"
          data-ocid="lead_detail.back_button"
        >
          <ArrowLeft className="size-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-display font-bold text-xl text-foreground truncate">
              {lead.title}
            </h2>
            <StageBadge stage={lead.stage} />
          </div>
          <p className="text-sm text-muted-foreground">{lead.company}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {!isEditing && (
            <Button
              variant="outline"
              size="sm"
              onClick={startEditing}
              data-ocid="lead_detail.edit_button"
            >
              <Edit2 className="size-3.5" />
              Edit
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDelete(true)}
            className="text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/5"
            data-ocid="lead_detail.delete_button"
          >
            <Trash2 className="size-3.5" />
            Delete
          </Button>
        </div>
      </div>

      {/* Stage selector */}
      <Card data-ocid="lead_detail.stage_card">
        <CardHeader className="pb-2 pt-4">
          <CardTitle className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
            Pipeline Stage
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-4">
          <div className="flex items-center gap-3 flex-wrap">
            {STAGES.map((s) => {
              const isActive = lead.stage === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleStageChange(s)}
                  disabled={isActive || updateLead.isPending}
                  className={`text-xs px-3 py-1.5 rounded-md border font-medium transition-all ${
                    isActive
                      ? "cursor-default opacity-100"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground hover:bg-muted/40 disabled:opacity-50"
                  }`}
                  data-ocid={`lead_detail.stage.${s.toLowerCase()}_button`}
                >
                  {isActive ? <StageBadge stage={s} /> : stageLabel(s)}
                </button>
              );
            })}
            {updateLead.isPending && (
              <Loader2 className="size-4 animate-spin text-muted-foreground" />
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Click a stage to move this lead forward or backward in the pipeline.
          </p>
        </CardContent>
      </Card>

      {/* Edit form or Contact info */}
      {isEditing ? (
        <Card data-ocid="lead_detail.edit_form">
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
              Edit Lead Details
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edit-title">Deal Title</Label>
                <Input
                  id="edit-title"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, title: e.target.value }))
                  }
                  data-ocid="lead_detail.edit.title.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-company">Company</Label>
                <Input
                  id="edit-company"
                  value={editForm.company}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, company: e.target.value }))
                  }
                  data-ocid="lead_detail.edit.company.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-value">Deal Value ($)</Label>
                <Input
                  id="edit-value"
                  type="number"
                  min={0}
                  value={editForm.value}
                  onChange={(e) =>
                    setEditForm((p) => ({
                      ...p,
                      value: Number(e.target.value),
                    }))
                  }
                  data-ocid="lead_detail.edit.value.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-contact-name">Contact Name</Label>
                <Input
                  id="edit-contact-name"
                  value={editForm.contactName}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, contactName: e.target.value }))
                  }
                  data-ocid="lead_detail.edit.contact_name.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-contact-email">Contact Email</Label>
                <Input
                  id="edit-contact-email"
                  type="email"
                  value={editForm.contactEmail}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, contactEmail: e.target.value }))
                  }
                  data-ocid="lead_detail.edit.contact_email.input"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  value={editForm.contactPhone}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, contactPhone: e.target.value }))
                  }
                  data-ocid="lead_detail.edit.phone.input"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="edit-notes">Notes</Label>
                <Textarea
                  id="edit-notes"
                  value={editForm.notes}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, notes: e.target.value }))
                  }
                  rows={3}
                  data-ocid="lead_detail.edit.notes.textarea"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                onClick={cancelEditing}
                data-ocid="lead_detail.edit.cancel_button"
              >
                <X className="size-3.5" />
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSaveEdit}
                disabled={updateLead.isPending}
                data-ocid="lead_detail.edit.save_button"
              >
                {updateLead.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Check className="size-3.5" />
                )}
                Save Changes
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {/* Contact info */}
          <Card className="sm:col-span-2" data-ocid="lead_detail.contact_card">
            <CardHeader className="pb-2 pt-4">
              <CardTitle className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                Contact & Deal Info
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <InfoRow
                  icon={Building2}
                  label="Company"
                  value={lead.company}
                />
                <InfoRow
                  icon={Building2}
                  label="Contact"
                  value={lead.contactName}
                />
                <InfoRow
                  icon={Mail}
                  label="Email"
                  value={lead.contactEmail}
                  href={`mailto:${lead.contactEmail}`}
                />
                {lead.contactPhone && (
                  <InfoRow
                    icon={Phone}
                    label="Phone"
                    value={lead.contactPhone}
                    href={`tel:${lead.contactPhone}`}
                  />
                )}
                <InfoRow
                  icon={DollarSign}
                  label="Deal Value"
                  value={`$${lead.value.toLocaleString()}`}
                />
                <InfoRow
                  icon={Building2}
                  label="Owner"
                  value={ownerName(lead.assignedTo)}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Notes (view mode only) */}
      {!isEditing && lead.notes && (
        <Card data-ocid="lead_detail.notes_card">
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
              Notes
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4">
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
              {lead.notes}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Metadata */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground px-1">
        <span>
          Created <RelativeTime timestamp={lead.createdAt} />
        </span>
        <Separator orientation="vertical" className="h-3" />
        <span>
          Updated <RelativeTime timestamp={lead.updatedAt} />
        </span>
      </div>

      {/* Activity history */}
      <Card data-ocid="lead_detail.activity_card">
        <CardHeader className="pb-2 pt-4">
          <CardTitle className="text-sm font-display flex items-center gap-2">
            <Activity className="size-4 text-primary" />
            Activity History
            {leadActivity.length > 0 && (
              <Badge variant="secondary" className="ml-auto text-xs">
                {leadActivity.length}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-4">
          {leadActivity.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No activity recorded for this lead yet.
            </p>
          ) : (
            <div className="space-y-3">
              {leadActivity.map((a, i) => (
                <div
                  key={a.id}
                  className="flex gap-3"
                  data-ocid={`lead_detail.activity.item.${i + 1}`}
                >
                  <div className="mt-0.5 size-7 shrink-0 flex items-center justify-center rounded-full bg-primary/10">
                    <Activity className="size-3.5 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1 pb-3 border-b border-border last:border-0 last:pb-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-foreground">
                        {a.action}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        by {a.actorName}
                      </span>
                      <span className="text-xs text-muted-foreground ml-auto">
                        <RelativeTime timestamp={a.timestamp} />
                      </span>
                    </div>
                    {a.details && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {a.details}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stage change confirmation */}
      <AlertDialog
        open={!!pendingStage}
        onOpenChange={(o) => !o && setPendingStage(null)}
      >
        <AlertDialogContent data-ocid="lead_detail.stage_change_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Change stage?</AlertDialogTitle>
            <AlertDialogDescription>
              Move "{lead.title}" from <strong>{stageLabel(lead.stage)}</strong>{" "}
              to <strong>{pendingStage ? stageLabel(pendingStage) : ""}</strong>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="lead_detail.stage_change_dialog.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmStageChange}
              data-ocid="lead_detail.stage_change_dialog.confirm_button"
            >
              {updateLead.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                "Confirm"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete confirmation */}
      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
        <AlertDialogContent data-ocid="lead_detail.delete_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this lead?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove "{lead.title}". This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="lead_detail.delete_dialog.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="lead_detail.delete_dialog.confirm_button"
            >
              {deleteLead.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                "Delete Lead"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── Info Row ─────────────────────────────────────────────────────────────────

function InfoRow({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-7 items-center justify-center rounded-md bg-muted shrink-0">
        <Icon className="size-3.5 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        {href ? (
          <a
            href={href}
            className="text-sm font-medium text-primary hover:underline truncate block"
            onClick={(e) => e.stopPropagation()}
          >
            {value}
          </a>
        ) : (
          <p className="text-sm font-medium text-foreground truncate">
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Icon alias (avoid unused import) ────────────────────────────────────────

function TrendingUpIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941"
      />
    </svg>
  );
}
