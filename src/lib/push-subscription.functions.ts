import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireUser } from "@/lib/supabase-auth.server";

// Replaces the get-vapid-key and save-push-subscription edge functions.

export const getVapidKey = createServerFn({ method: "GET" }).handler(async () => {
  await requireUser(getRequestHeader("Authorization"));
  const publicKey = process.env["VAPID_PUBLIC_KEY"];
  if (!publicKey) throw new Error("VAPID keys not configured yet");
  return { publicKey };
});

const SaveSchema = z.object({
  endpoint: z.string().min(1),
  keys: z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }),
});

export const savePushSubscription = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const parsed = SaveSchema.safeParse(input);
    if (!parsed.success) throw new Error("Invalid subscription");
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { userId, db } = await requireUser(getRequestHeader("Authorization"));
    const { endpoint, keys } = data;
    const userAgent = getRequestHeader("user-agent") || null;

    try {
      // Replace any earlier row for this browser, then store the new one.
      const { error: deleteError } = await db
        .from("push_subscriptions")
        .delete()
        .eq("endpoint", endpoint)
        .eq("user_id", userId);
      if (deleteError) throw deleteError;

      const { error } = await db.from("push_subscriptions").upsert(
        {
          endpoint,
          p256dh: keys.p256dh,
          auth: keys.auth,
          user_agent: userAgent,
          user_id: userId,
        },
        { onConflict: "endpoint" },
      );
      if (error) throw error;
      return { success: true };
    } catch (e) {
      console.error("save-push-subscription error:", e);
      throw new Error("An error occurred");
    }
  });

const DeleteSchema = z.object({ endpoint: z.string().min(1) });

export const deletePushSubscription = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => DeleteSchema.parse(input))
  .handler(async ({ data }) => {
    const { userId, db } = await requireUser(getRequestHeader("Authorization"));
    try {
      const { error } = await db
        .from("push_subscriptions")
        .delete()
        .eq("endpoint", data.endpoint)
        .eq("user_id", userId);
      if (error) throw error;
      return { success: true };
    } catch (e) {
      console.error("save-push-subscription error:", e);
      throw new Error("An error occurred");
    }
  });
