// Words for the conversation about a dream. Pure, so it is tested without the phone.

/** The guide's reply as plain reading text: the phone shows no bold, headings or list marks. */
export function plainReply(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^(\s*)[*-]\s+/gm, "$1• ")
    .replace(/\*\*(.+?)\*\*/gs, "$1")
    .replace(/__(.+?)__/gs, "$1")
    .replace(/(^|[^*\w])\*(?!\s)([^*\n]+?)\*(?![*\w])/g, "$1$2")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const GENERAL_QUESTION = "Why did this dream feel the way it did?";

/** First questions to offer: one per symbol the interpretation found (at most three), then a general one. */
export function starterQuestions(symbols: { name: string }[]): string[] {
  const names = [...new Set(symbols.map((symbol) => symbol.name.trim()).filter((name) => name.length > 0))];
  return [...names.slice(0, 3).map((name) => `What does “${name}” mean in this dream?`), GENERAL_QUESTION];
}
