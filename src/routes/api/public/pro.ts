import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { APPLE_PRO_PRODUCTS, subscriptionFromAppleTransaction } from "@/lib/apple-subscription";

// Dreamiric Pro in the phone app: which App Store products to offer, and recording a purchase the App Store signed.
export const Route = createFileRoute("/api/public/pro")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getProOffer",
        output: z.object({
          plans: z.array(z.object({ plan: z.string(), appleProductId: z.string() })),
        }),
        handler: () => ({
          plans: Object.entries(APPLE_PRO_PRODUCTS).map(([appleProductId, plan]) => ({ plan, appleProductId })),
        }),
      }),
      apiPost({
        name: "syncApplePurchases",
        input: z.object({
          // Each is the signed transaction StoreKit hands the app after a purchase, a renewal or a restore.
          transactions: z.array(z.string().min(1).max(20_000)).min(1).max(20),
        }),
        output: z.object({ accepted: z.number().int() }),
        handler: async ({ input, userId }) => {
          const { AppleSignatureError, verifyAppleJws } = await import("@/lib/apple-jws.server");
          const { recordAppleSubscription } = await import("@/lib/apple-subscription.server");

          let accepted = 0;
          let otherAccount = false;
          for (const signed of input.transactions) {
            let transaction: Record<string, unknown>;
            try {
              transaction = await verifyAppleJws(signed);
            } catch (error) {
              if (error instanceof AppleSignatureError) continue;
              throw error;
            }
            const result = subscriptionFromAppleTransaction(transaction, userId);
            if (!result.ok) {
              if (result.reason === "other-account") otherAccount = true;
              continue;
            }
            const outcome = await recordAppleSubscription(result.row, userId);
            if (outcome === "other-account") otherAccount = true;
            else accepted += 1;
          }

          if (accepted === 0) {
            throw otherAccount
              ? apiError(409, "This App Store subscription is already linked to another Dreamiric account.")
              : apiError(400, "That purchase couldn't be confirmed with the App Store.");
          }
          return { accepted };
        },
      }),
    ),
  },
});
