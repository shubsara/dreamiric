import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { DREAM_COLUMNS, Dream, DreamSummary, toDream, toDreamSummary } from "@/lib/api-schemas/dream";
import { FREE_DREAM_LIMIT } from "@/lib/pro-status";

// The phone app's journal: the same dreams the website shows, newest first.
export const Route = createFileRoute("/api/public/dreams")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listDreams",
        output: z.object({ dreams: z.array(DreamSummary) }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("dreams")
            .select(DREAM_COLUMNS)
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .limit(500);
          if (error) throw error;
          return { dreams: data.map(toDreamSummary) };
        },
      }),
      apiPost({
        name: "createDream",
        input: z.object({ dreamText: z.string().trim().min(1).max(20000) }),
        output: Dream,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("dreams")
            .insert({ user_id: userId, dream_text: input.dreamText })
            .select(DREAM_COLUMNS)
            .single();
          // The database refuses the insert once a free account holds its limit.
          if (error?.code === "23514") {
            throw apiError(403, `Your ${FREE_DREAM_LIMIT} free dreams are used. Dreamiric Pro keeps every dream.`);
          }
          if (error) throw error;
          return toDream(data);
        },
      }),
    ),
  },
});
