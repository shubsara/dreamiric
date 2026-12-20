/** How long after an account is created it still counts as a new signup. */
export const NEW_SIGNUP_WINDOW_MS = 24 * 60 * 60 * 1000;

/**
 * Whether to show the welcome screens: only to an account created in the last day, and only once per account
 * on this phone. Someone who has had a Dreamiric account for a while goes straight to their journal.
 */
export function shouldWelcome(input: { createdAt: string | null | undefined; now: number; alreadyWelcomed: boolean }): boolean {
  if (input.alreadyWelcomed || !input.createdAt) return false;
  const created = Date.parse(input.createdAt);
  if (Number.isNaN(created)) return false;
  const age = input.now - created;
  return age >= 0 && age < NEW_SIGNUP_WINDOW_MS;
}
