import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { APPLE_BUNDLE_ID, subscriptionFromAppleTransaction } from "@/lib/apple-subscription";

// App Store Server Notifications (version 2): Apple calls this when a Dreamiric Pro subscription renews, lapses or is
// refunded, so Pro stays right even when the phone app is never opened. Nothing is trusted until Apple's signature holds.
const Body = z.object({ signedPayload: z.string().min(1).max(100_000) });

export const Route = createFileRoute("/api/public/apple-notifications")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = Body.safeParse(await request.json().catch(() => null));
        if (!body.success) return new Response("Bad request", { status: 400 });

        const { AppleSignatureError, verifyAppleJws } = await import("@/lib/apple-jws.server");
        const { recordAppleSubscription } = await import("@/lib/apple-subscription.server");
        try {
          const notification = await verifyAppleJws(body.data.signedPayload);
          const data = notification["data"];
          const details = data && typeof data === "object" ? (data as Record<string, unknown>) : {};
          const signedTransaction = details["signedTransactionInfo"];
          // Apple's test notification and summaries carry no transaction: acknowledge them.
          if (details["bundleId"] !== APPLE_BUNDLE_ID || typeof signedTransaction !== "string") return new Response("ok");

          const result = subscriptionFromAppleTransaction(await verifyAppleJws(signedTransaction), null);
          if (result.ok) await recordAppleSubscription(result.row, null);
          return new Response("ok");
        } catch (error) {
          if (error instanceof AppleSignatureError) return new Response("Invalid signature", { status: 401 });
          console.error("Apple notification could not be recorded", error);
          // A failure answer makes Apple send the notification again later.
          return new Response("Try again later", { status: 500 });
        }
      },
    },
  },
});
