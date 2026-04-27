import { createActor } from "@/backend";
import type { User } from "@/types/crm";
import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ─── useAuthClient ────────────────────────────────────────────────────────────

export function useAuthClient() {
  const { loginStatus, identity, login, clear } = useInternetIdentity();

  const isAuthenticated = loginStatus === "success" && identity !== undefined;
  const principal = identity?.getPrincipal().toText() ?? null;

  return {
    isAuthenticated,
    principal,
    loginStatus,
    login,
    logout: clear,
  };
}

// ─── useCurrentUser ───────────────────────────────────────────────────────────

export function useCurrentUser() {
  const { isAuthenticated, principal } = useAuthClient();
  const { actor, isFetching } = useActor(createActor);
  const queryClient = useQueryClient();

  const query = useQuery<User | null>({
    queryKey: ["currentUser", principal],
    queryFn: async () => {
      if (!actor || !principal) return null;

      // Try to get existing user first
      const me = await actor.getMe();
      if (me) {
        return {
          id: me.id.toText(),
          principal,
          name: me.name,
          role: me.role as User["role"],
          createdAt: me.createdAt,
        };
      }

      // Not registered yet — register (first user becomes Admin per backend logic)
      const principalShort = principal.slice(0, 8);
      const result = await actor.registerUser(`User ${principalShort}`);
      if (result.__kind__ === "ok") {
        const u = result.ok;
        return {
          id: u.id.toText(),
          principal,
          name: u.name,
          role: u.role as User["role"],
          createdAt: u.createdAt,
        };
      }
      return null;
    },
    enabled: isAuthenticated && !!principal && !!actor && !isFetching,
    staleTime: 5 * 60 * 1000,
  });

  const updateRole = useMutation({
    mutationFn: async (_role: User["role"]) => {
      // Role updates are handled via useUpdateUserRole in use-crm
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["currentUser"] }),
  });

  return {
    user: query.data ?? null,
    isLoading: query.isLoading,
    updateRole: updateRole.mutate,
  };
}

// ─── useIsAdmin ───────────────────────────────────────────────────────────────

export function useIsAdmin() {
  const { user } = useCurrentUser();
  return user?.role === "Admin";
}
