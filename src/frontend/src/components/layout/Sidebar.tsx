import { useIsAdmin } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Activity,
  CheckSquare,
  LayoutDashboard,
  TrendingUp,
  Users,
  Users2,
  X,
} from "lucide-react";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/leads", label: "Leads", icon: TrendingUp },
  { to: "/tasks", label: "Tasks", icon: CheckSquare },
];

const adminNavItems = [
  { to: "/activity", label: "Activity Log", icon: Activity },
  { to: "/users", label: "User Management", icon: Users },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const isAdmin = useIsAdmin();
  const isMobile = useIsMobile();
  const location = useLocation();

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary shrink-0">
            <Users2 className="size-4 text-primary-foreground" />
          </div>
          <span className="font-display font-semibold text-sidebar-foreground text-[15px] truncate">
            CRM Pro
          </span>
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={onClose}
            onKeyDown={(e) => e.key === "Enter" && onClose()}
            aria-label="Close sidebar"
            className="flex size-7 items-center justify-center rounded-md text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/40 mb-1">
          Main
        </p>
        {navItems.map((item) => (
          <SidebarLink
            key={item.to}
            to={item.to}
            label={item.label}
            icon={item.icon}
            active={location.pathname.startsWith(item.to)}
            onClick={isMobile ? onClose : undefined}
          />
        ))}

        {isAdmin && (
          <>
            <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/40 mt-4 mb-1">
              Admin
            </p>
            {adminNavItems.map((item) => (
              <SidebarLink
                key={item.to}
                to={item.to}
                label={item.label}
                icon={item.icon}
                active={location.pathname.startsWith(item.to)}
                onClick={isMobile ? onClose : undefined}
              />
            ))}
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-sidebar-border">
        <p className="text-xs text-sidebar-foreground/40 text-center">
          &copy; {new Date().getFullYear()} CRM Pro
        </p>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        {/* Backdrop */}
        <div
          role="presentation"
          className={cn(
            "fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm transition-opacity duration-300",
            open
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none",
          )}
          onClick={onClose}
          onKeyDown={(e) => e.key === "Escape" && onClose()}
        />
        {/* Drawer */}
        <aside
          className={cn(
            "fixed left-0 top-0 bottom-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-300 ease-in-out shadow-elevated",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          {sidebarContent}
        </aside>
      </>
    );
  }

  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-sidebar border-r border-sidebar-border">
      {sidebarContent}
    </aside>
  );
}

interface SidebarLinkProps {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
  onClick?: () => void;
}

function SidebarLink({
  to,
  label,
  icon: Icon,
  active,
  onClick,
}: SidebarLinkProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      data-ocid={`nav.${label.toLowerCase().replace(/\s+/g, "_")}.link`}
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150",
        active
          ? "bg-sidebar-accent text-sidebar-primary font-semibold"
          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
      )}
    >
      <Icon
        className={cn("size-4 shrink-0", active ? "text-sidebar-primary" : "")}
      />
      {label}
    </Link>
  );
}
