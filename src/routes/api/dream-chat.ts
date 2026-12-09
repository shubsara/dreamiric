import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AI_GATEWAY_URL, HttpError, requireEnv, requireUser } from "@/lib/supabase-auth.server";

// Streams the "Explore Symbols" chat reply. Replaces the dream-chat edge function.

const BodySchema = z.object({
  dreamId: z.string().uuid(),
  message: z.string().min(1),
  dreamText: z.string().optional().default(""),
  interpretation: z.string().nullish(),
});

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export const Route = createFileRoute("/api/dream-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { userId, db } = await requireUser(request.headers.get("Authorization"));

          const parsed = BodySchema.safeParse(await request.json());
          if (!parsed.success) return json({ error: "Invalid request" }, 400);
          const { dreamId, message, dreamText, interpretation } = parsed.data;

          const LOVABLE_API_KEY = requireEnv("LOVABLE_API_KEY");

          // Verify user owns this dream
          const { data: dream, error: dreamError } = await db
            .from("dreams")
            .select("id")
            .eq("id", dreamId)
            .eq("user_id", userId)
            .single();

          if (dreamError || !dream) {
            return json({ error: "Dream not found or access denied" }, 403);
          }

          // Get conversation history
          const { data: history } = await db
            .from("dream_messages")
            .select("*")
            .eq("dream_id", dreamId)
            .order("created_at", { ascending: true });

          const messages = [
            {
              role: "system",
              content: `You are a depth psychology guide specializing in Jungian dream analysis and symbol interpretation. 
        You are helping someone explore their dream with curiosity, empathy, and psychological insight.
        
        The dream they had: "${dreamText}"
        
        Initial interpretation: "${interpretation || "Not yet analyzed"}"
        
        Guide them to understand the symbols, archetypes, and unconscious messages in their dream. 
        Ask clarifying questions when helpful. Be poetic but clear. Draw from Jung, Campbell, Hillman, and other depth psychologists.
        Keep responses conversational and supportive, typically 2-4 paragraphs maximum.`,
            },
            ...(history || []).map((msg) => ({ role: msg.role, content: msg.content })),
            { role: "user", content: message },
          ];

          // Save user message
          await db.from("dream_messages").insert({
            dream_id: dreamId,
            role: "user",
            content: message,
          });

          // Stream response
          const aiResponse = await fetch(AI_GATEWAY_URL, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${LOVABLE_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "google/gemini-3-flash-preview",
              messages,
              stream: true,
            }),
          });

          if (!aiResponse.ok || !aiResponse.body) {
            if (aiResponse.status === 429) {
              return json({ error: "Rate limits exceeded, please try again later." }, 429);
            }
            if (aiResponse.status === 402) {
              return json({ error: "Payment required, please add funds to your workspace." }, 402);
            }
            throw new Error(`AI gateway error: ${aiResponse.status}`);
          }

          const reader = aiResponse.body.getReader();
          const decoder = new TextDecoder();
          const encoder = new TextEncoder();
          let fullContent = "";

          const stream = new ReadableStream<Uint8Array>({
            async start(controller) {
              try {
                let buffer = "";
                while (true) {
                  const { done, value } = await reader.read();
                  if (done) break;
                  buffer += decoder.decode(value, { stream: true });
                  let newlineIndex: number;
                  while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
                    const line = buffer.slice(0, newlineIndex).trim();
                    buffer = buffer.slice(newlineIndex + 1);
                    if (!line || line.startsWith(":")) continue;
                    if (!line.startsWith("data: ")) continue;
                    const jsonStr = line.slice(6).trim();
                    if (jsonStr === "[DONE]") {
                      await db.from("dream_messages").insert({
                        dream_id: dreamId,
                        role: "assistant",
                        content: fullContent,
                      });
                      controller.close();
                      return;
                    }
                    try {
                      const chunk = JSON.parse(jsonStr);
                      const content = chunk.choices?.[0]?.delta?.content;
                      if (content) {
                        fullContent += content;
                        controller.enqueue(encoder.encode(`data: ${jsonStr}\n\n`));
                      }
                    } catch {
                      /* ignore parse errors */
                    }
                  }
                }
                controller.close();
              } catch (e) {
                controller.error(e);
              }
            },
          });

          return new Response(stream, {
            headers: { "Content-Type": "text/event-stream" },
          });
        } catch (e) {
          if (e instanceof HttpError) return json({ error: e.message }, e.status);
          console.error("Dream chat error:", e);
          return json({ error: "An error occurred" }, 500);
        }
      },
    },
  },
});
