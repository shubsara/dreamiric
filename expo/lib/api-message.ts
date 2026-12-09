import { ApiError } from "./api.gen";
import { BackendUnavailableError } from "./lovable-api";

/** The sentence to show for a failed call: the server's own for a refusal it explained, otherwise `fallback`. */
export function apiMessage(error: unknown, fallback: string): string {
  if (error instanceof BackendUnavailableError) return "Your journal isn't reachable in this preview.";
  if (error instanceof ApiError && error.status >= 400 && error.status < 500 && error.status !== 401) {
    const body = error.body as { error?: unknown } | null;
    if (body && typeof body.error === "string") return body.error;
  }
  return fallback;
}

export function formatDreamDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}
