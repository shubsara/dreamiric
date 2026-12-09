import { createFileRoute } from "@tanstack/react-router";
import { PublicOnlyRoute } from "@/components/RouteGuards";
import Landing from "@/pages/Landing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ property: "og:url", content: "https://dreamiric.lovable.app/" }],
    links: [{ rel: "canonical", href: "https://dreamiric.lovable.app/" }],
  }),
  component: () => (
    <PublicOnlyRoute>
      <Landing />
    </PublicOnlyRoute>
  ),
});
