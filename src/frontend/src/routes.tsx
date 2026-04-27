import { Layout } from "@/components/layout/Layout";
import { LoginPage } from "@/pages/LoginPage";
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";

// ─── Lazy page imports ────────────────────────────────────────────────────────

import { ActivityPage } from "@/pages/ActivityPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { LeadDetailPage } from "@/pages/LeadDetailPage";
import { LeadsPage } from "@/pages/LeadsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { TaskDetailPage } from "@/pages/TaskDetailPage";
import { TasksPage } from "@/pages/TasksPage";
import { UsersPage } from "@/pages/UsersPage";

// ─── Router context type ──────────────────────────────────────────────────────

export interface RouterContext {
  isAuthenticated: boolean;
}

// ─── Root route ───────────────────────────────────────────────────────────────

export const rootRoute = createRootRouteWithContext<RouterContext>()({
  notFoundComponent: NotFoundPage,
});

// ─── Unauthenticated routes ───────────────────────────────────────────────────

export const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

// ─── Index redirect ───────────────────────────────────────────────────────────

export const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: ({ context }) => {
    if (!context.isAuthenticated) {
      throw redirect({ to: "/login" });
    }
    throw redirect({ to: "/dashboard" });
  },
});

// ─── Authenticated layout route ───────────────────────────────────────────────

export const authLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "auth",
  component: Layout,
  beforeLoad: ({ context }) => {
    if (!context.isAuthenticated) {
      throw redirect({ to: "/login" });
    }
  },
});

// ─── App routes (children of authLayout) ─────────────────────────────────────

export const dashboardRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: "/dashboard",
  component: DashboardPage,
});

export const leadsRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: "/leads",
  component: LeadsPage,
});

export const leadDetailRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: "/leads/$leadId",
  component: LeadDetailPage,
});

export const tasksRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: "/tasks",
  component: TasksPage,
});

export const taskDetailRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: "/tasks/$taskId",
  component: TaskDetailPage,
});

export const activityRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: "/activity",
  component: ActivityPage,
});

export const usersRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: "/users",
  component: UsersPage,
});

// ─── Route tree ───────────────────────────────────────────────────────────────

const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  authLayoutRoute.addChildren([
    dashboardRoute,
    leadsRoute,
    leadDetailRoute,
    tasksRoute,
    taskDetailRoute,
    activityRoute,
    usersRoute,
  ]),
]);

// ─── Router ───────────────────────────────────────────────────────────────────

export const router = createRouter({
  routeTree,
  context: { isAuthenticated: false } satisfies RouterContext,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
