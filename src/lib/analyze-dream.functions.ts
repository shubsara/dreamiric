import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { type DreamAnalysis, runDreamAnalysis } from "@/lib/analyze-dream.server";
import { requireUser } from "@/lib/supabase-auth.server";

const InputSchema = z.object({
  dreamText: z.string().min(1),
  dreamId: z.string().uuid(),
  analysisLanguage: z.string().default("auto"),
});

export type { DreamAnalysis, DreamSymbol } from "./analyze-dream.server";

export const analyzeDream = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }): Promise<DreamAnalysis> => {
    const { userId, db } = await requireUser(getRequestHeader("Authorization"));
    return runDreamAnalysis({ db, userId, ...data });
  });
