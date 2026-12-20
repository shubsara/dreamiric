// Dreamiric Pro sold through the App Store: which products exist and what a verified transaction grants.

/** The phone app's bundle identifier (expo/app.json); a transaction for any other app is refused. */
export const APPLE_BUNDLE_ID = "app.lovable.dreamweaverai.xgmpxh";

/** App Store Connect product identifiers and the Dreamiric plan each one grants. */
export const APPLE_PRO_PRODUCTS: Record<string, "monthly" | "annual"> = {
  dreamiric_pro_monthly: "monthly",
  dreamiric_pro_annual: "annual",
};

export type AppleSubscriptionRow = {
  user_id: string;
  plan: string;
  status: "active" | "revoked";
  expires_at: string;
  amount: number;
  currency?: string;
  provider: "apple";
  apple_original_transaction_id: string;
  apple_product_id: string;
  apple_environment: string | null;
};

export type AppleTransactionResult =
  | { ok: true; row: AppleSubscriptionRow }
  | { ok: false; reason: "wrong-app" | "unknown-product" | "not-a-subscription" | "other-account" | "no-owner" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Turns a transaction Apple signed into the subscription record it grants.
 * The purchase carries the buyer's Dreamiric account (appAccountToken): with `userId`, a transaction made for another
 * account is refused; without it (a notification from Apple) the account named in the transaction owns it.
 */
export function subscriptionFromAppleTransaction(
  transaction: Record<string, unknown>,
  userId: string | null,
): AppleTransactionResult {
  if (transaction["bundleId"] !== APPLE_BUNDLE_ID) return { ok: false, reason: "wrong-app" };
  const productId = transaction["productId"];
  const plan = typeof productId === "string" ? APPLE_PRO_PRODUCTS[productId] : undefined;
  if (typeof productId !== "string" || !plan) return { ok: false, reason: "unknown-product" };
  const originalTransactionId = transaction["originalTransactionId"];
  const expiresDate = transaction["expiresDate"];
  if (
    transaction["type"] !== "Auto-Renewable Subscription" ||
    typeof originalTransactionId !== "string" ||
    typeof expiresDate !== "number"
  ) {
    return { ok: false, reason: "not-a-subscription" };
  }

  const token = transaction["appAccountToken"];
  const buyer = typeof token === "string" && UUID.test(token.toLowerCase()) ? token.toLowerCase() : null;
  if (userId && buyer && buyer !== userId.toLowerCase()) return { ok: false, reason: "other-account" };
  const owner = userId ?? buyer;
  if (!owner) return { ok: false, reason: "no-owner" };

  const price = transaction["price"];
  const currency = transaction["currency"];
  const environment = transaction["environment"];
  return {
    ok: true,
    row: {
      user_id: owner,
      plan,
      // A refunded or revoked purchase no longer grants Pro, whatever its end date says.
      status: typeof transaction["revocationDate"] === "number" ? "revoked" : "active",
      expires_at: new Date(expiresDate).toISOString(),
      // Apple reports the price in thousandths of the currency unit; the table keeps hundredths.
      amount: typeof price === "number" ? Math.round(price / 10) : 0,
      ...(typeof currency === "string" ? { currency } : {}),
      provider: "apple",
      apple_original_transaction_id: originalTransactionId,
      apple_product_id: productId,
      apple_environment: typeof environment === "string" ? environment : null,
    },
  };
}
