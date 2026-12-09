import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { AI_GATEWAY_URL, requireEnv, requireUser } from "@/lib/supabase-auth.server";

const InputSchema = z.object({
  dreamText: z.string().min(1),
  dreamId: z.string().uuid(),
  analysisLanguage: z.string().default("auto"),
});

export type DreamSymbol = { name: string; meaning: string };

export type DreamAnalysis = {
  title: string;
  emotional_theme: string;
  interpretation: string;
  symbols: DreamSymbol[];
  image_url: string | null;
};

export const analyzeDream = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }): Promise<DreamAnalysis> => {
    const { userId, db } = await requireUser(getRequestHeader("Authorization"));
    const { dreamText, dreamId, analysisLanguage } = data;
    const LOVABLE_API_KEY = requireEnv("LOVABLE_API_KEY");

    // Verify user owns this dream
    const { data: dream, error: dreamError } = await db
      .from("dreams")
      .select("id")
      .eq("id", dreamId)
      .eq("user_id", userId)
      .single();
    if (dreamError || !dream) throw new Error("Dream not found or access denied");

    try {
      // Determine output language instruction
      const langInstruction =
        analysisLanguage === "auto" || analysisLanguage === "dream"
          ? "Detect the language of the dream text and write ALL output fields (title, emotional_theme, interpretation, symbol names and meanings) in that same language."
          : `Write ALL output fields (title, emotional_theme, interpretation, symbol names and meanings) in ${analysisLanguage}, regardless of the language the dream was written in.`;

      const imagePromptInstruction =
        "IMPORTANT: The image_prompt field must always be written in English regardless of output language.";

      // Step 1: Get psychological interpretation
      const interpretationResponse = await fetch(AI_GATEWAY_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            {
              role: "system",
              content: `You are a depth psychology analyst specializing in dream analysis through Jungian archetypes, the collective unconscious, shadow work, anima/animus, and individuation. 
            Be profound, empathetic, and insightful. Use poetic but accessible language.
            ${langInstruction}
            ${imagePromptInstruction}
            Always structure your response as valid JSON.`,
            },
            {
              role: "user",
              content: `Analyze this dream and return a JSON object with these exact fields:
            {
              "title": "A poetic 3-5 word title for this dream (in the output language)",
              "emotional_theme": "The core emotional theme in 1-3 words (in the output language)",
              "image_prompt": "A vivid surrealist art prompt IN ENGLISH for generating an image that captures the emotional essence of this dream. Describe the visual style as: dreamlike, surrealist painting, ethereal, melting reality, reminiscent of Salvador Dali or Remedios Varo, rich in symbolic imagery, cinematic lighting. Include the main symbolic elements.",
              "interpretation": "A structured 3-paragraph psychological interpretation covering: 1) The archetypal themes and figures present, 2) What the unconscious might be communicating about the dreamer's individuation journey, 3) Practical insights for waking life integration. Use empathetic, insightful language. Write in the output language.",
              "symbols": [
                {"name": "symbol name in output language", "meaning": "brief Jungian meaning in output language"}
              ]
            }
            
            Dream to analyze: "${dreamText}"`,
            },
          ],
        }),
      });

      if (!interpretationResponse.ok) {
        throw new Error(`Analysis failed: ${interpretationResponse.status}`);
      }

      const interpretationData = await interpretationResponse.json();
      let analysisText: string = interpretationData.choices?.[0]?.message?.content || "";
      analysisText = analysisText
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();
      const analysis = JSON.parse(analysisText) as {
        title: string;
        emotional_theme: string;
        image_prompt: string;
        interpretation: string;
        symbols: DreamSymbol[];
      };

      // Step 2: Generate surrealist image
      const imageResponse = await fetch(AI_GATEWAY_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-pro-image",
          messages: [
            {
              role: "user",
              content:
                analysis.image_prompt +
                ", masterpiece quality, ultra high resolution, rich detail, cinematic lighting, no text, no words, no letters, no watermarks",
            },
          ],
          modalities: ["image", "text"],
        }),
      });

      let imageUrl: string | null = null;
      if (imageResponse.ok) {
        const imageData = await imageResponse.json();
        const base64Image: string | undefined =
          imageData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
        if (base64Image) {
          const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");
          const binaryStr = atob(base64Data);
          const bytes = new Uint8Array(binaryStr.length);
          for (let i = 0; i < binaryStr.length; i++) bytes[i] = binaryStr.charCodeAt(i);
          // Stored under the owner's folder, which the storage upload rules require.
          const fileName = `${userId}/dream-${dreamId}-${Date.now()}.png`;
          const { data: uploadData, error: uploadError } = await db.storage
            .from("dream-images")
            .upload(fileName, bytes.buffer, { contentType: "image/png" });
          if (!uploadError && uploadData) {
            const { data: publicUrl } = db.storage.from("dream-images").getPublicUrl(fileName);
            imageUrl = publicUrl.publicUrl;
          }
        }
      }

      // Step 3: Update dream record
      const { error: updateError } = await db
        .from("dreams")
        .update({
          title: analysis.title,
          emotional_theme: analysis.emotional_theme,
          interpretation: analysis.interpretation,
          symbols: analysis.symbols,
          image_url: imageUrl,
        })
        .eq("id", dreamId)
        .eq("user_id", userId);

      if (updateError) throw updateError;

      return {
        title: analysis.title,
        emotional_theme: analysis.emotional_theme,
        interpretation: analysis.interpretation,
        symbols: analysis.symbols,
        image_url: imageUrl,
      };
    } catch (e) {
      console.error("Dream analysis error:", e);
      throw new Error("An error occurred during analysis");
    }
  });
