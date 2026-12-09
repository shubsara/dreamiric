/** How many dreams a free account may keep; the database enforces the same number on insert. */
export const FREE_DREAM_LIMIT = 10;

export type SubscriptionRow = { plan: string; status: string; expires_at: string | null };

/** Pro holds while a subscription is active and has not passed its end date; one without an end date never lapses. */
export function isProSubscription(row: SubscriptionRow | null | undefined, now: Date = new Date()): boolean {
  if (!row || row.status !== "active") return false;
  return row.expires_at === null || new Date(row.expires_at).getTime() > now.getTime();
}
