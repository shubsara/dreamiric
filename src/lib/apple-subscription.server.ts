import type { AppleSubscriptionRow } from "./apple-subscription";

export type RecordOutcome = "saved" | "unchanged" | "other-account";

/**
 * Saves what a verified App Store transaction grants. One Apple subscription belongs to one Dreamiric account:
 * a record already linked to someone else is left alone. An older transaction never shortens a newer end date.
 */
export async function recordAppleSubscription(row: AppleSubscriptionRow, callerId: string | null): Promise<RecordOutcome> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: existing, error: readError } = await supabaseAdmin
    .from("subscriptions")
    .select("id, user_id, status, expires_at")
    .eq("apple_original_transaction_id", row.apple_original_transaction_id)
    .maybeSingle();
  if (readError) throw readError;

  if (!existing) {
    const { error } = await supabaseAdmin.from("subscriptions").insert(row);
    // Two reports of the same purchase can race; the second finds the record on its next pass.
    if (error && error.code !== "23505") throw error;
    return "saved";
  }
  if (callerId && existing.user_id !== callerId) return "other-account";

  const knownEnd = existing.expires_at ? Date.parse(existing.expires_at) : 0;
  const isNewer = Date.parse(row.expires_at) > knownEnd;
  const revokes = row.status === "revoked" && Date.parse(row.expires_at) >= knownEnd;
  if (!isNewer && !revokes) return "unchanged";

  const { user_id: _owner, ...changes } = row;
  const { error } = await supabaseAdmin.from("subscriptions").update(changes).eq("id", existing.id);
  if (error) throw error;
  return "saved";
}
