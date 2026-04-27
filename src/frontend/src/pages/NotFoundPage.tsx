import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, MapPin } from "lucide-react";

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-6 p-8 bg-background"
      data-ocid="not_found.page"
    >
      <div className="flex size-20 items-center justify-center rounded-3xl bg-muted">
        <MapPin className="size-10 text-muted-foreground" strokeWidth={1.5} />
      </div>
      <div className="text-center space-y-2 max-w-sm">
        <p className="font-display text-4xl font-bold text-foreground">404</p>
        <p className="text-lg font-semibold text-foreground">Page not found</p>
        <p className="text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
      </div>
      <Button
        onClick={() => navigate({ to: "/dashboard" })}
        data-ocid="not_found.go_home_button"
      >
        <ArrowLeft className="size-4" />
        Back to Dashboard
      </Button>
    </div>
  );
}
