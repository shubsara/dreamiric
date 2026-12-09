import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { AI_GATEWAY_URL, requireEnv, requireUser } from "@/lib/supabase-auth.server";

export const transcribeDream = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    if (!(input instanceof FormData)) throw new Error("No audio file provided");
    return input;
  })
  .handler(async ({ data }): Promise<{ transcript: string }> => {
    await requireUser(getRequestHeader("Authorization"));

    const audioFile = data.get("audio");
    if (!(audioFile instanceof File)) throw new Error("No audio file provided");

    try {
      const LOVABLE_API_KEY = requireEnv("LOVABLE_API_KEY");

      const uint8Array = new Uint8Array(await audioFile.arrayBuffer());
      let binary = "";
      for (const byte of uint8Array) binary += String.fromCharCode(byte);
      const base64Audio = btoa(binary);
      const mimeType = audioFile.type || "audio/webm";

      const response = await fetch(AI_GATEWAY_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3.8-flash",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "You are an expert transcriptionist. Transcribe this dream recording exactly as spoken, preserving every detail, emotion, and nuance. Return only the transcription text with proper punctuation and paragraph breaks where natural pauses occur. Preserve the original language.",
                },
                {
                  type: "image_url",
                  image_url: { url: `data:${mimeType};base64,${base64Audio}` },
                },
              ],
            },
          ],
        }),
      });

      if (!response.ok) {
        console.error("AI gateway error:", response.status);
        throw new Error(`AI gateway error: ${response.status}`);
      }

      const result = await response.json();
      const transcript: string = result.choices?.[0]?.message?.content || "";
      return { transcript };
    } catch (e) {
      console.error("Transcription error:", e);
      throw new Error("An error occurred during transcription");
    }
  });
