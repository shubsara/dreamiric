import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/RouteGuards";
import Index from "@/pages/Index";

export const Route = createFileRoute("/journal")({
  component: () => (
    <ProtectedRoute>
      <Index />
    </ProtectedRoute>
  ),
});
