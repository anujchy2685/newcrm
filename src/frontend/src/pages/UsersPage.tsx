import { EmptyState } from "@/components/shared/EmptyState";
import { RelativeTime } from "@/components/shared/RelativeTime";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser, useIsAdmin } from "@/hooks/use-auth";
import { useUpdateUserRole, useUsers } from "@/hooks/use-crm";
import type { Role, User } from "@/types/crm";
import { useNavigate } from "@tanstack/react-router";
import { ChevronDown, Shield, UserCheck, Users } from "lucide-react";
import { toast } from "sonner";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function RoleBadge({ role }: { role: Role }) {
  if (role === "Admin") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
        <Shield className="size-3" />
        Admin
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
      <UserCheck className="size-3" />
      Sales Agent
    </span>
  );
}

// ─── Row ──────────────────────────────────────────────────────────────────────

function UserRow({
  user,
  index,
  isCurrentUser,
}: {
  user: User;
  index: number;
  isCurrentUser: boolean;
}) {
  const updateRole = useUpdateUserRole();

  function handleRoleChange(role: Role) {
    if (role === user.role) return;
    updateRole.mutate(
      { id: user.id, role },
      {
        onSuccess: () => {
          toast.success(
            `${user.name}'s role updated to ${role === "Admin" ? "Admin" : "Sales Agent"}`,
          );
        },
        onError: () => {
          toast.error("Failed to update role. Please try again.");
        },
      },
    );
  }

  const otherRole: Role = user.role === "Admin" ? "SalesAgent" : "Admin";
  const otherRoleLabel = otherRole === "Admin" ? "Admin" : "Sales Agent";

  return (
    <tr
      className="border-b border-border transition-colors hover:bg-muted/30 last:border-0"
      data-ocid={`users.item.${index}`}
    >
      {/* Name + Avatar */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar className="size-8 shrink-0">
            <AvatarFallback className="text-xs bg-primary/15 text-primary font-semibold">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate leading-tight">
              {user.name}
              {isCurrentUser && (
                <span className="ml-1.5 text-xs text-muted-foreground font-normal">
                  (you)
                </span>
              )}
            </p>
            {user.email && (
              <p className="text-xs text-muted-foreground truncate">
                {user.email}
              </p>
            )}
          </div>
        </div>
      </td>

      {/* Principal */}
      <td className="px-4 py-3 hidden md:table-cell">
        <span className="font-mono text-xs text-muted-foreground bg-muted rounded px-1.5 py-0.5 inline-block max-w-[160px] truncate align-middle">
          {user.principal.length > 16
            ? `${user.principal.slice(0, 8)}…${user.principal.slice(-6)}`
            : user.principal}
        </span>
      </td>

      {/* Role Badge */}
      <td className="px-4 py-3">
        <RoleBadge role={user.role} />
      </td>

      {/* Joined */}
      <td className="px-4 py-3 hidden sm:table-cell text-xs text-muted-foreground whitespace-nowrap">
        <RelativeTime timestamp={user.createdAt} />
      </td>

      {/* Action */}
      <td className="px-4 py-3 text-right">
        {isCurrentUser ? (
          <span
            className="text-xs text-muted-foreground/50 select-none"
            title="You cannot change your own role"
            data-ocid={`users.role_disabled.${index}`}
          >
            —
          </span>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-7 gap-1 px-2 text-xs"
                disabled={updateRole.isPending}
                data-ocid={`users.role_button.${index}`}
              >
                Change role
                <ChevronDown className="size-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-44"
              data-ocid={`users.role_dropdown.${index}`}
            >
              <DropdownMenuLabel className="text-xs">
                Set role for {user.name.split(" ")[0]}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => handleRoleChange(otherRole)}
                className="text-sm cursor-pointer"
                data-ocid={`users.role_option_${otherRole.toLowerCase()}.${index}`}
              >
                {otherRoleLabel}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </td>
    </tr>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function UsersPage() {
  const isAdmin = useIsAdmin();
  const navigate = useNavigate();
  const { user: currentUser } = useCurrentUser();
  const { data: users = [], isLoading } = useUsers();

  if (!isAdmin) {
    return (
      <div
        className="flex flex-col items-center gap-4 py-24 text-center"
        data-ocid="users.forbidden"
      >
        <div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10">
          <Shield className="size-7 text-destructive" />
        </div>
        <div className="max-w-xs space-y-1.5">
          <p className="font-display font-semibold text-lg text-foreground">
            Access Restricted
          </p>
          <p className="text-sm text-muted-foreground">
            Only admins can manage users and change roles.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate({ to: "/dashboard" })}
          className="text-sm text-primary hover:underline"
          data-ocid="users.back_to_dashboard_button"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  const adminCount = users.filter((u) => u.role === "Admin").length;
  const agentCount = users.filter((u) => u.role === "SalesAgent").length;

  return (
    <div className="space-y-5" data-ocid="users.page">
      {/* Header */}
      <div className="flex items-center gap-2">
        <h2 className="font-display font-bold text-xl text-foreground">
          User Management
        </h2>
        <Badge variant="secondary">{users.length}</Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard icon={Users} label="Total Users" value={users.length} />
        <StatCard
          icon={Shield}
          label="Admins"
          value={adminCount}
          accent="primary"
        />
        <StatCard
          icon={UserCheck}
          label="Sales Agents"
          value={agentCount}
          accent="accent"
        />
      </div>

      {/* Table */}
      <Card data-ocid="users.table">
        <CardHeader className="pb-3 px-4 pt-4">
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            All Users
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div
              className="space-y-0 divide-y divide-border"
              data-ocid="users.loading_state"
            >
              {["s1", "s2", "s3"].map((k) => (
                <div key={k} className="flex items-center gap-3 px-4 py-3">
                  <Skeleton className="size-8 rounded-full shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-5 w-16 rounded-md hidden md:block" />
                  <Skeleton className="h-5 w-16 rounded-md" />
                  <Skeleton className="h-5 w-20 rounded-md hidden sm:block" />
                  <Skeleton className="h-7 w-24 rounded-md" />
                </div>
              ))}
            </div>
          ) : users.length === 0 ? (
            <div className="px-4 pb-6" data-ocid="users.empty_state">
              <EmptyState
                icon={Users}
                title="No users yet"
                description="Users will appear here after they sign in for the first time."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-ocid="users.list">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                      User
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground hidden md:table-cell">
                      Principal
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                      Role
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground hidden sm:table-cell">
                      Joined
                    </th>
                    <th className="px-4 py-2.5 text-right text-xs font-medium text-muted-foreground">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, i) => (
                    <UserRow
                      key={user.id}
                      user={user}
                      index={i + 1}
                      isCurrentUser={user.id === currentUser?.id}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ─── StatCard ─────────────────────────────────────────────────────────────────

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  accent?: "primary" | "accent";
}) {
  const iconBg =
    accent === "primary"
      ? "bg-primary/15"
      : accent === "accent"
        ? "bg-accent/15"
        : "bg-muted";
  const iconColor =
    accent === "primary"
      ? "text-primary"
      : accent === "accent"
        ? "text-accent-foreground"
        : "text-muted-foreground";

  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconBg}`}
        >
          <Icon className={`size-4 ${iconColor}`} />
        </div>
        <div>
          <p className="font-display text-2xl font-bold text-foreground leading-none">
            {value}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}
