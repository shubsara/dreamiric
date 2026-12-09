import { createFileRoute } from "@tanstack/react-router";
import { PublicOnlyRoute } from "@/components/RouteGuards";
import Auth from "@/pages/Auth";

export const Route = createFileRoute("/auth")({
  component: () => (
    <PublicOnlyRoute>
      <Auth />
    </PublicOnlyRoute>
  ),
});
