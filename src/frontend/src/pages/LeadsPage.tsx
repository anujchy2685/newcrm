import { EmptyState } from "@/components/shared/EmptyState";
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
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  useCreateLead,
  useDeleteLead,
  useLeads,
  useUsers,
} from "@/hooks/use-crm";
import type { CreateLeadInput, Lead, LeadStage } from "@/types/crm";
import { useNavigate } from "@tanstack/react-router";
import {
  ExternalLink,
  Filter,
  Loader2,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  TrendingUp,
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

const SKELETON_ROWS = ["sk-1", "sk-2", "sk-3", "sk-4", "sk-5"];

export function LeadsPage() {
  const { data: allLeads = [], isLoading } = useLeads();
  const { data: users = [] } = useUsers();
  const isAdmin = useIsAdmin();
  const { user: currentUser } = useCurrentUser();
  const createLead = useCreateLead();
  const deleteLead = useDeleteLead();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);

  // Role-based visibility: Admin sees all, SalesAgent sees only their own
  const visibleLeads = isAdmin
    ? allLeads
    : allLeads.filter((l) => l.assignedTo === currentUser?.id || !l.assignedTo);

  const filtered = visibleLeads.filter((l) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      l.title.toLowerCase().includes(q) ||
      l.company.toLowerCase().includes(q) ||
      l.contactName.toLowerCase().includes(q) ||
      l.contactEmail.toLowerCase().includes(q);
    const matchesStage = stageFilter === "all" || l.stage === stageFilter;
    return matchesSearch && matchesStage;
  });

  function ownerName(assignedTo?: string) {
    if (!assignedTo) return "—";
    const u = users.find((u) => u.id === assignedTo);
    return u?.name ?? assignedTo;
  }

  function handleDelete(lead: Lead) {
    deleteLead.mutate(lead.id, {
      onSuccess: () => {
        toast.success(`"${lead.title}" deleted`);
        setDeleteTarget(null);
      },
      onError: () => toast.error("Failed to delete lead"),
    });
  }

  return (
    <div className="space-y-5" data-ocid="leads.page">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative flex-1 min-w-0 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search by name, company, email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-ocid="leads.search_input"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Select value={stageFilter} onValueChange={setStageFilter}>
            <SelectTrigger
              className="w-44 gap-2"
              data-ocid="leads.stage_filter.select"
            >
              <Filter className="size-3.5 text-muted-foreground" />
              <SelectValue placeholder="All stages" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All stages</SelectItem>
              {STAGES.map((s) => (
                <SelectItem key={s} value={s}>
                  {stageLabel(s)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={() => setShowCreate(true)}
            data-ocid="leads.add_button"
          >
            <Plus className="size-4" />
            Add Lead
          </Button>
        </div>
      </div>

      {/* Stage summary pills */}
      <div className="flex flex-wrap gap-2">
        {STAGES.map((stage) => {
          const count = visibleLeads.filter((l) => l.stage === stage).length;
          const isActive = stageFilter === stage;
          return (
            <button
              key={stage}
              type="button"
              onClick={() => setStageFilter(isActive ? "all" : stage)}
              className={`flex items-center gap-1.5 text-xs rounded-full px-2 py-1 transition-all border ${
                isActive
                  ? "bg-primary/10 border-primary/30"
                  : "border-transparent hover:bg-muted/60"
              }`}
              data-ocid={`leads.stage_pill.${stage.toLowerCase()}`}
            >
              <StageBadge stage={stage} />
              <span className="text-muted-foreground tabular-nums">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table */}
      {isLoading ? (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {SKELETON_ROWS.map((k) => (
                <div key={k} className="flex items-center gap-4 px-4 py-3.5">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-4 w-24 hidden sm:block" />
                  <Skeleton className="h-4 w-32 hidden md:block" />
                  <Skeleton className="h-5 w-20 ml-auto" />
                  <Skeleton className="h-4 w-20 hidden lg:block" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={TrendingUp}
          title={
            search || stageFilter !== "all" ? "No leads found" : "No leads yet"
          }
          description={
            search || stageFilter !== "all"
              ? "Try adjusting your search or stage filter."
              : "Add your first lead to start tracking your pipeline."
          }
          actionLabel={
            !search && stageFilter === "all" ? "Add Lead" : undefined
          }
          onAction={() => setShowCreate(true)}
          data-ocid="leads.empty_state"
        />
      ) : (
        <Card data-ocid="leads.table">
          <CardContent className="p-0">
            {/* Table header */}
            <div className="hidden md:grid grid-cols-[2fr_1.5fr_1.5fr_1fr_1.2fr_1fr_auto] gap-3 px-4 py-2.5 border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground uppercase tracking-wide">
              <span>Deal / Contact</span>
              <span>Company</span>
              <span>Email</span>
              <span>Phone</span>
              <span>Stage</span>
              <span>Last Updated</span>
              <span className="w-8" />
            </div>

            {/* Table rows */}
            <div className="divide-y divide-border">
              {filtered.map((lead, i) => (
                <LeadRow
                  key={lead.id}
                  lead={lead}
                  ownerName={ownerName(lead.assignedTo)}
                  index={i + 1}
                  onView={() =>
                    navigate({
                      to: "/leads/$leadId",
                      params: { leadId: lead.id },
                    })
                  }
                  onDelete={() => setDeleteTarget(lead)}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create dialog */}
      <CreateLeadDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={(input) => {
          createLead.mutate(input, {
            onSuccess: () => {
              toast.success("Lead created");
              setShowCreate(false);
            },
            onError: () => toast.error("Failed to create lead"),
          });
        }}
        isPending={createLead.isPending}
      />

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent data-ocid="leads.delete_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this lead?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove "{deleteTarget?.title}". This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="leads.delete_dialog.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && handleDelete(deleteTarget)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="leads.delete_dialog.confirm_button"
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

// ─── Lead Row ─────────────────────────────────────────────────────────────────

interface LeadRowProps {
  lead: Lead;
  ownerName: string;
  index: number;
  onView: () => void;
  onDelete: () => void;
}

function LeadRow({ lead, ownerName, index, onView, onDelete }: LeadRowProps) {
  return (
    <button
      type="button"
      className="group w-full grid md:grid-cols-[2fr_1.5fr_1.5fr_1fr_1.2fr_1fr_auto] grid-cols-[1fr_auto] items-center gap-3 px-4 py-3.5 hover:bg-muted/30 transition-colors cursor-pointer text-left"
      onClick={onView}
      data-ocid={`leads.item.${index}`}
    >
      {/* Deal / Contact */}
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
          {lead.title}
        </p>
        <p className="text-xs text-muted-foreground truncate">
          {lead.contactName}
        </p>
      </div>

      {/* Company */}
      <div className="hidden md:block min-w-0">
        <p className="text-sm text-foreground truncate">{lead.company}</p>
        {ownerName !== "—" && (
          <p className="text-xs text-muted-foreground truncate">
            Owner: {ownerName}
          </p>
        )}
      </div>

      {/* Email */}
      <div className="hidden md:block min-w-0">
        <p className="text-xs text-muted-foreground truncate">
          {lead.contactEmail}
        </p>
      </div>

      {/* Phone */}
      <div className="hidden md:block min-w-0">
        <p className="text-xs text-muted-foreground">
          {lead.contactPhone ?? "—"}
        </p>
      </div>

      {/* Stage */}
      <div className="hidden md:flex items-center">
        <StageBadge stage={lead.stage} />
      </div>

      {/* Last updated */}
      <div className="hidden md:block">
        <span className="text-xs text-muted-foreground">
          <RelativeTime timestamp={lead.updatedAt} />
        </span>
      </div>

      {/* Mobile stage + action menu side-by-side */}
      <div className="flex items-center gap-2 md:hidden">
        <StageBadge stage={lead.stage} />
      </div>

      {/* Action menu */}
      <DropdownMenu>
        <DropdownMenuTrigger onClick={(e) => e.stopPropagation()} asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Row actions"
            data-ocid={`leads.item.${index}.open_modal_button`}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          data-ocid={`leads.item.${index}.dropdown_menu`}
          onClick={(e) => e.stopPropagation()}
        >
          <DropdownMenuItem
            onClick={onView}
            data-ocid={`leads.item.${index}.link`}
          >
            <ExternalLink className="size-3.5 mr-2" />
            View Detail
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={onDelete}
            className="text-destructive focus:text-destructive"
            data-ocid={`leads.item.${index}.delete_button`}
          >
            <Trash2 className="size-3.5 mr-2" />
            Delete Lead
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </button>
  );
}

// ─── Create Lead Dialog ───────────────────────────────────────────────────────

interface CreateLeadDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: CreateLeadInput) => void;
  isPending: boolean;
}

function CreateLeadDialog({
  open,
  onClose,
  onCreate,
  isPending,
}: CreateLeadDialogProps) {
  const [form, setForm] = useState<Partial<CreateLeadInput>>({
    stage: "Prospect",
    value: 0,
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof CreateLeadInput, string>>
  >({});

  function set(k: keyof CreateLeadInput, v: string | number) {
    setForm((prev) => ({ ...prev, [k]: v }));
    setErrors((prev) => ({ ...prev, [k]: undefined }));
  }

  function validate(): boolean {
    const e: Partial<Record<keyof CreateLeadInput, string>> = {};
    if (!form.title?.trim()) e.title = "Required";
    if (!form.company?.trim()) e.company = "Required";
    if (!form.contactName?.trim()) e.contactName = "Required";
    if (!form.contactEmail?.trim()) e.contactEmail = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onCreate(form as CreateLeadInput);
  }

  function handleClose() {
    setForm({ stage: "Prospect", value: 0 });
    setErrors({});
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="sm:max-w-lg" data-ocid="leads.create_dialog">
        <DialogHeader>
          <DialogTitle className="font-display">New Lead</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="ld-title">Deal Title *</Label>
              <Input
                id="ld-title"
                placeholder="Enterprise SaaS Deal"
                value={form.title ?? ""}
                onChange={(e) => set("title", e.target.value)}
                data-ocid="leads.title.input"
              />
              {errors.title && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="leads.title.field_error"
                >
                  {errors.title}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ld-company">Company *</Label>
              <Input
                id="ld-company"
                placeholder="Acme Corp"
                value={form.company ?? ""}
                onChange={(e) => set("company", e.target.value)}
                data-ocid="leads.company.input"
              />
              {errors.company && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="leads.company.field_error"
                >
                  {errors.company}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ld-value">Deal Value ($)</Label>
              <Input
                id="ld-value"
                type="number"
                placeholder="0"
                min={0}
                value={form.value ?? ""}
                onChange={(e) => set("value", Number(e.target.value))}
                data-ocid="leads.value.input"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ld-contact-name">Contact Name *</Label>
              <Input
                id="ld-contact-name"
                placeholder="Jane Smith"
                value={form.contactName ?? ""}
                onChange={(e) => set("contactName", e.target.value)}
                data-ocid="leads.contact_name.input"
              />
              {errors.contactName && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="leads.contact_name.field_error"
                >
                  {errors.contactName}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ld-contact-email">Contact Email *</Label>
              <Input
                id="ld-contact-email"
                type="email"
                placeholder="jane@acme.com"
                value={form.contactEmail ?? ""}
                onChange={(e) => set("contactEmail", e.target.value)}
                data-ocid="leads.contact_email.input"
              />
              {errors.contactEmail && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="leads.contact_email.field_error"
                >
                  {errors.contactEmail}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ld-phone">Phone</Label>
              <Input
                id="ld-phone"
                placeholder="+1 555-0100"
                value={form.contactPhone ?? ""}
                onChange={(e) => set("contactPhone", e.target.value)}
                data-ocid="leads.contact_phone.input"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Initial Stage</Label>
              <Select value={form.stage} onValueChange={(v) => set("stage", v)}>
                <SelectTrigger data-ocid="leads.stage.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STAGES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {stageLabel(s)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="ld-notes">Notes</Label>
              <Textarea
                id="ld-notes"
                placeholder="Any context or notes…"
                value={form.notes ?? ""}
                onChange={(e) => set("notes", e.target.value)}
                rows={3}
                data-ocid="leads.notes.textarea"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              data-ocid="leads.create_dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              data-ocid="leads.create_dialog.submit_button"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Creating…
                </>
              ) : (
                "Create Lead"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
