import { GatewayError, RateLimitError } from "@lovable.dev/ai-gateway";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { DREAM_MESSAGE_COLUMNS, DreamMessage, toDreamMessage } from "@/lib/api-schemas/dream-message";
import { DREAM_CHAT_HISTORY, replyToDreamQuestion, toDreamChatTurns } from "@/lib/dream-chat.server";

/** How many messages of a conversation the phone shows: the newest ones. */
const SHOWN_MESSAGES = 200;

// The conversation about one dream's symbols: the same one the website shows under "Explore Symbols".
export const Route = createFileRoute("/api/public/dreams/$id/messages")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listDreamMessages",
        input: z.object({ id: z.uuid() }),
        output: z.object({ messages: z.array(DreamMessage) }),
        handler: async ({ input, supabase, userId }) => {
          const { data: dream, error: dreamError } = await supabase
            .from("dreams")
            .select("id")
            .eq("id", input.id)
            .eq("user_id", userId)
            .maybeSingle();
          if (dreamError) throw dreamError;
          if (!dream) throw apiError(404, "Dream not found");

          const { data, error } = await supabase
            .from("dream_messages")
            .select(DREAM_MESSAGE_COLUMNS)
            .eq("dream_id", dream.id)
            .order("created_at", { ascending: false })
            .order("id", { ascending: false })
            .limit(SHOWN_MESSAGES);
          if (error) throw error;
          return { messages: data.reverse().map(toDreamMessage) };
        },
      }),
      apiPost({
        name: "sendDreamMessage",
        input: z.object({ id: z.uuid(), message: z.string().trim().min(1).max(2000) }),
        output: z.object({ question: DreamMessage, reply: DreamMessage }),
        handler: async ({ input, supabase, userId }) => {
          const askedAt = new Date();
          const { data: dream, error: dreamError } = await supabase
            .from("dreams")
            .select("id, dream_text, interpretation")
            .eq("id", input.id)
            .eq("user_id", userId)
            .maybeSingle();
          if (dreamError) throw dreamError;
          if (!dream) throw apiError(404, "Dream not found");

          const { data: earlier, error: historyError } = await supabase
            .from("dream_messages")
            .select("role, content")
            .eq("dream_id", dream.id)
            .order("created_at", { ascending: false })
            .order("id", { ascending: false })
            .limit(DREAM_CHAT_HISTORY);
          if (historyError) throw historyError;

          let reply: string;
          try {
            reply = await replyToDreamQuestion({
              dreamText: dream.dream_text,
              interpretation: dream.interpretation,
              history: toDreamChatTurns(earlier.reverse()),
              question: input.message,
            });
          } catch (error) {
            if (error instanceof RateLimitError) {
              throw apiError(429, "Too many questions at once. Wait a moment, then ask again.");
            }
            if (error instanceof GatewayError) console.error("Dream chat reply failed:", error.code, error.ids);
            else console.error("Dream chat reply failed:", error);
            throw apiError(502, "The reply could not be written. Try again in a moment.");
          }
          if (!reply) throw apiError(502, "The reply could not be written. Try again in a moment.");

          // Saved together once the reply exists, so a failed question never sits unanswered in the conversation.
          const answeredAt = new Date(Math.max(Date.now(), askedAt.getTime() + 1));
          const { data: saved, error: saveError } = await supabase
            .from("dream_messages")
            .insert([
              { dream_id: dream.id, role: "user", content: input.message, created_at: askedAt.toISOString() },
              { dream_id: dream.id, role: "assistant", content: reply, created_at: answeredAt.toISOString() },
            ])
            .select(DREAM_MESSAGE_COLUMNS);
          if (saveError) throw saveError;
          const question = saved.find((row) => row.role === "user");
          const answer = saved.find((row) => row.role === "assistant");
          if (!question || !answer) throw new Error("Dream messages were not saved");
          return { question: toDreamMessage(question), reply: toDreamMessage(answer) };
        },
      }),
    ),
  },
});
