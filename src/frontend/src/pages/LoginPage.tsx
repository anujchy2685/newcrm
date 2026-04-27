import { Button } from "@/components/ui/button";
import { useAuthClient } from "@/hooks/use-auth";
import { useRouter } from "@tanstack/react-router";
import { ArrowRight, Loader2, Users2 } from "lucide-react";
import { useState } from "react";

export function LoginPage() {
  const { login, loginStatus, isAuthenticated } = useAuthClient();
  const router = useRouter();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  if (isAuthenticated) {
    router.navigate({ to: "/dashboard" });
    return null;
  }

  async function handleLogin() {
    setIsLoggingIn(true);
    try {
      await login();
      router.navigate({ to: "/dashboard" });
    } catch {
      setIsLoggingIn(false);
    }
  }

  const isPending = isLoggingIn || loginStatus === "logging-in";

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-primary p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-primary opacity-95" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary-foreground/20 backdrop-blur">
            <Users2 className="size-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-xl text-primary-foreground">
            CRM Pro
          </span>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="space-y-3">
            <h1 className="font-display text-4xl font-bold text-primary-foreground leading-tight">
              Streamline your
              <br />
              sales pipeline
            </h1>
            <p className="text-primary-foreground/70 text-lg leading-relaxed max-w-sm">
              Track leads, manage tasks, and close deals faster with a CRM built
              for modern sales teams.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { value: "5 stages", label: "Pipeline stages" },
              { value: "Real-time", label: "Activity feed" },
              { value: "Role-based", label: "Access control" },
              { value: "Team", label: "Collaboration" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-primary-foreground/10 rounded-xl p-4 backdrop-blur"
              >
                <p className="font-display font-bold text-primary-foreground text-xl">
                  {stat.value}
                </p>
                <p className="text-primary-foreground/60 text-sm mt-0.5">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-primary-foreground/40 text-sm">
          &copy; {new Date().getFullYear()} CRM Pro. Built with{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-primary-foreground/70 transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>

      {/* Right panel — login form */}
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-8">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary">
              <Users2 className="size-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg text-foreground">
              CRM Pro
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="font-display font-bold text-2xl text-foreground">
              Welcome back
            </h2>
            <p className="text-muted-foreground text-sm">
              Sign in with Internet Identity to access your workspace.
            </p>
          </div>

          <div className="space-y-4">
            <Button
              onClick={handleLogin}
              disabled={isPending}
              className="w-full h-11 text-sm font-semibold"
              data-ocid="login.submit_button"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Connecting…
                </>
              ) : (
                <>
                  Sign in with Internet Identity
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>

            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              Internet Identity provides secure, privacy-preserving
              authentication. No passwords required.
            </p>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              &copy; {new Date().getFullYear()}. Built with{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
