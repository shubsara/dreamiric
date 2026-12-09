import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { DREAM_COLUMNS, Dream, toDream } from "@/lib/api-schemas/dream";

export const Route = createFileRoute("/api/public/dreams/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getDream",
        input: z.object({ id: z.uuid() }),
        output: Dream,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("dreams")
            .select(DREAM_COLUMNS)
            .eq("id", input.id)
            .eq("user_id", userId)
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Dream not found");
          return toDream(data);
        },
      }),
    ),
  },
});
