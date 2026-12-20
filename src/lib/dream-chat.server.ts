import { streamChatCompletion } from "@lovable.dev/ai-gateway";

// The "Explore Symbols" conversation about one dream. The website's streaming route and the phone
// operation share this guide and model, so a dream is discussed the same way on both.

export const DREAM_CHAT_MODEL = "google/gemini-3-flash-preview" as const;

/** How many earlier messages the guide is reminded of. */
export const DREAM_CHAT_HISTORY = 40;

export type DreamChatTurn = { role: "user" | "assistant"; content: string };

export function dreamChatSystemPrompt(dreamText: string, interpretation: string | null | undefined): string {
  return `You are a depth psychology guide specializing in Jungian dream analysis and symbol interpretation.
You are helping someone explore their dream with curiosity, empathy, and psychological insight.

The dream they had: "${dreamText}"

Initial interpretation: "${interpretation || "Not yet analyzed"}"

Guide them to understand the symbols, archetypes, and unconscious messages in their dream.
Ask clarifying questions when helpful. Be poetic but clear. Draw from Jung, Campbell, Hillman, and other depth psychologists.
Keep responses conversational and supportive, typically 2-4 paragraphs maximum.`;
}

/** Keeps only the turns a conversation is made of, whatever else a stored row's role says. */
export function toDreamChatTurns(rows: { role: string; content: string }[]): DreamChatTurn[] {
  return rows.flatMap((row) =>
    row.role === "user" || row.role === "assistant" ? [{ role: row.role, content: row.content }] : [],
  );
}

/** The guide's whole reply to one question, for callers that cannot show it as it is written. */
export async function replyToDreamQuestion(args: {
  dreamText: string;
  interpretation: string | null;
  history: DreamChatTurn[];
  question: string;
}): Promise<string> {
  const stream = await streamChatCompletion({
    model: DREAM_CHAT_MODEL,
    messages: [
      { role: "system", content: dreamChatSystemPrompt(args.dreamText, args.interpretation) },
      ...args.history,
      { role: "user", content: args.question },
    ],
  });
  let reply = "";
  for await (const event of stream) {
    const piece = event.choices[0]?.delta.content;
    if (typeof piece === "string") reply += piece;
  }
  return reply.trim();
}
