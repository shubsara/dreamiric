import { z } from "zod/v4";

// The phone app's view of a dream. Installed builds depend on these field names: add fields, never rename them.

export const DreamSymbol = z.object({ name: z.string(), meaning: z.string() });

export const Dream = z.object({
  id: z.uuid(),
  title: z.string(),
  dreamText: z.string(),
  emotionalTheme: z.string().nullable(),
  imageUrl: z.string().nullable(),
  interpretation: z.string().nullable(),
  symbols: z.array(DreamSymbol),
  createdAt: z.iso.datetime({ offset: true }),
});

export const DreamSummary = z.object({
  id: z.uuid(),
  title: z.string(),
  excerpt: z.string(),
  emotionalTheme: z.string().nullable(),
  imageUrl: z.string().nullable(),
  interpreted: z.boolean(),
  createdAt: z.iso.datetime({ offset: true }),
});

export const DREAM_COLUMNS = "id, title, dream_text, emotional_theme, image_url, interpretation, symbols, created_at";

export type DreamRow = {
  id: string;
  title: string;
  dream_text: string;
  emotional_theme: string | null;
  image_url: string | null;
  interpretation: string | null;
  symbols: unknown;
  created_at: string;
};

function toSymbols(value: unknown): { name: string; meaning: string }[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const { name, meaning } = item as { name?: unknown; meaning?: unknown };
    return typeof name === "string" ? [{ name, meaning: typeof meaning === "string" ? meaning : "" }] : [];
  });
}

export function toDream(row: DreamRow): z.input<typeof Dream> {
  return {
    id: row.id,
    title: row.title,
    dreamText: row.dream_text,
    emotionalTheme: row.emotional_theme,
    imageUrl: row.image_url,
    interpretation: row.interpretation,
    symbols: toSymbols(row.symbols),
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export function toDreamSummary(row: DreamRow): z.input<typeof DreamSummary> {
  const text = row.dream_text.replace(/\s+/g, " ").trim();
  return {
    id: row.id,
    title: row.title,
    excerpt: text.length > 160 ? `${text.slice(0, 159)}…` : text,
    emotionalTheme: row.emotional_theme,
    imageUrl: row.image_url,
    interpreted: row.interpretation !== null,
    createdAt: new Date(row.created_at).toISOString(),
  };
}
