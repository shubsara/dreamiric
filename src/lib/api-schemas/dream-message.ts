import { z } from "zod/v4";

// One message of the conversation about a dream, as the phone app sees it.
// Installed builds depend on these field names: add fields, never rename them.

export const DreamMessage = z.object({
  id: z.uuid(),
  role: z.enum(["user", "assistant"]),
  content: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
});

export const DREAM_MESSAGE_COLUMNS = "id, role, content, created_at";

export type DreamMessageRow = { id: string; role: string; content: string; created_at: string };

export function toDreamMessage(row: DreamMessageRow): z.input<typeof DreamMessage> {
  return {
    id: row.id,
    role: row.role === "user" ? "user" : "assistant",
    content: row.content,
    createdAt: new Date(row.created_at).toISOString(),
  };
}
