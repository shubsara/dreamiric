import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { runDreamAnalysis } from "@/lib/analyze-dream.server";
import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { DREAM_COLUMNS, Dream, toDream } from "@/lib/api-schemas/dream";

// Interprets a saved dream and paints its image, exactly as the website does.
export const Route = createFileRoute("/api/public/dreams/$id/interpret")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "interpretDream",
        input: z.object({ id: z.uuid() }),
        output: Dream,
        handler: async ({ input, supabase, userId }) => {
          const { data: dream, error } = await supabase
            .from("dreams")
            .select("id, dream_text")
            .eq("id", input.id)
            .eq("user_id", userId)
            .maybeSingle();
          if (error) throw error;
          if (!dream) throw apiError(404, "Dream not found");

          try {
            await runDreamAnalysis({
              db: supabase,
              userId,
              dreamId: dream.id,
              dreamText: dream.dream_text,
              analysisLanguage: "auto",
            });
          } catch {
            throw apiError(502, "The interpretation could not be finished. Try again in a moment.");
          }

          const { data: updated, error: readError } = await supabase
            .from("dreams")
            .select(DREAM_COLUMNS)
            .eq("id", dream.id)
            .eq("user_id", userId)
            .single();
          if (readError) throw readError;
          return toDream(updated);
        },
      }),
    ),
  },
});
