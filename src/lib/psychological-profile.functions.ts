import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { AI_GATEWAY_URL, requireEnv, requireUser } from "@/lib/supabase-auth.server";

export type PsychologicalProfile = {
  dominantArchetypes: Array<{ name: string; description: string; evidence: string }>;
  shadowAspects: string;
  animaAnimus: string | null;
  selfJourney: string;
  recurringThemes: Array<{ theme: string; psychologicalMeaning: string }>;
  unconsciousMessages: string;
  growthEdges: string[];
  overallTone: string;
  summary: string;
};

export const psychologicalProfile = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ profile: PsychologicalProfile; dreamCount: number }> => {
    const { userId, db } = await requireUser(getRequestHeader("Authorization"));
    const LOVABLE_API_KEY = requireEnv("LOVABLE_API_KEY");

    // Only fetch THIS user's dreams
    const { data: dreams, error: dreamsError } = await db
      .from("dreams")
      .select("id, title, dream_text, emotional_theme, interpretation, symbols, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (dreamsError) {
      console.error("Psychological profile error:", dreamsError);
      throw new Error("An error occurred");
    }
    if (!dreams || dreams.length === 0) throw new Error("No dreams found");

    const dreamIds = dreams.map((d) => d.id);
    const { data: messages } = await db
      .from("dream_messages")
      .select("dream_id, role, content, created_at")
      .in("dream_id", dreamIds)
      .order("created_at", { ascending: true });

    // Build a compact context string
    const dreamsContext = dreams.map((d) => {
      const date = d.created_at.slice(0, 10);
      const symbols = Array.isArray(d.symbols)
        ? (d.symbols as Array<{ name: string }>).map((s) => s.name).join(", ")
        : "";
      const chatMessages = (messages || [])
        .filter((m) => m.dream_id === d.id)
        .map((m) => `  [${m.role}]: ${m.content}`)
        .join("\n");

      return `--- Dream (${date}): "${d.title}" ---
Emotional theme: ${d.emotional_theme || "unknown"}
Dream text: ${d.dream_text.slice(0, 400)}${d.dream_text.length > 400 ? "..." : ""}
Symbols: ${symbols || "none"}
Analysis: ${(d.interpretation || "").slice(0, 300)}${(d.interpretation || "").length > 300 ? "..." : ""}
${chatMessages ? `Dream chat:\n${chatMessages.slice(0, 600)}` : ""}`;
    }).join("\n\n");

    const systemPrompt = `You are a depth psychologist specializing in Jungian analysis, dream work, and the psychology of the unconscious. 
You will be given a person's complete dream journal — including dream texts, emotional themes, symbols, AI analyses, and their own chat conversations exploring symbols.

Your task is to synthesize all of this into a holistic psychological profile of the dreamer from a Jungian perspective.

Return a JSON object with EXACTLY this structure (no markdown, no code fences, raw JSON only):
{
  "dominantArchetypes": [
    { "name": "string (archetype name)", "description": "string (2-3 sentences about how this archetype manifests)", "evidence": "string (specific dreams or symbols that point to this)" }
  ],
  "shadowAspects": "string (paragraph about shadow material appearing in dreams)",
  "animaAnimus": "string (paragraph about the anima/animus, or null if not evident)",
  "selfJourney": "string (paragraph about the individuation process and where the dreamer is on their journey)",
  "recurringThemes": [
    { "theme": "string", "psychologicalMeaning": "string (1-2 sentences)" }
  ],
  "unconsciousMessages": "string (paragraph - what the unconscious seems to be communicating most urgently)",
  "growthEdges": ["string", "string", "string"],
  "overallTone": "string (one of: integrating, shadow-confronting, transforming, seeking, wounded-healer, ascending)",
  "summary": "string (2-3 sentence overall psychological portrait)"
}

Be specific, drawing from actual content in their dreams. Be empathetic yet psychologically precise. Write in clear, accessible language — not academic jargon.`;

    let response: Response;
    try {
      response = await fetch(AI_GATEWAY_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3.8-flash",
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `Here is the complete dream journal (${dreams.length} dreams):\n\n${dreamsContext}\n\nPlease generate the psychological profile JSON.`,
            },
          ],
          temperature: 0.7,
        }),
      });
    } catch (e) {
      console.error("Psychological profile error:", e);
      throw new Error("An error occurred");
    }

    if (!response.ok) {
      if (response.status === 429) throw new Error("Rate limits exceeded, please try again later.");
      console.error(`AI gateway error: ${response.status}`);
      throw new Error("An error occurred");
    }

    const aiData = await response.json();
    const rawContent: string = aiData.choices?.[0]?.message?.content || "";
    const jsonStr = rawContent
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    let profile: PsychologicalProfile;
    try {
      profile = JSON.parse(jsonStr);
    } catch {
      throw new Error("Failed to parse AI response");
    }

    return { profile, dreamCount: dreams.length };
  },
);
