import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiGet, apiHandlers } from "@/lib/api-route";
import { FREE_DREAM_LIMIT, isProSubscription } from "@/lib/pro-status";

// Pro status and usage for the signed-in person, read from the same records the website uses.
export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAccount",
        output: z.object({
          isPro: z.boolean(),
          plan: z.string().nullable(),
          proUntil: z.iso.datetime({ offset: true }).nullable(),
          dreamCount: z.number().int(),
          freeLimit: z.number().int(),
          // True when the active plan was bought in the App Store and is managed in the phone's subscription settings.
          managedByApple: z.boolean(),
        }),
        handler: async ({ supabase, userId }) => {
          const [subscriptions, dreams] = await Promise.all([
            supabase
              .from("subscriptions")
              .select("plan, status, expires_at, provider")
              .eq("user_id", userId)
              .eq("status", "active")
              .order("created_at", { ascending: false }),
            supabase.from("dreams").select("id", { count: "exact", head: true }).eq("user_id", userId),
          ]);
          if (subscriptions.error) throw subscriptions.error;
          if (dreams.error) throw dreams.error;

          const active = subscriptions.data.find((row) => isProSubscription(row));
          return {
            isPro: active !== undefined,
            plan: active?.plan ?? null,
            proUntil: active?.expires_at ? new Date(active.expires_at).toISOString() : null,
            dreamCount: dreams.count ?? 0,
            freeLimit: FREE_DREAM_LIMIT,
            managedByApple: active?.provider === "apple",
          };
        },
      }),
      apiDelete({
        name: "deleteAccount",
        output: z.object({ deleted: z.literal(true) }),
        handler: async ({ userId }) => {
          // Removing an account needs the privileged client; every statement is scoped to the verified caller.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

          for (const bucket of ["dream-images", "dream-audio"]) {
            const { data: files } = await supabaseAdmin.storage.from(bucket).list(userId, { limit: 1000 });
            if (files?.length) {
              await supabaseAdmin.storage.from(bucket).remove(files.map((file) => `${userId}/${file.name}`));
            }
          }

          const { data: dreams, error: dreamsError } = await supabaseAdmin
            .from("dreams")
            .select("id")
            .eq("user_id", userId);
          if (dreamsError) throw dreamsError;
          const dreamIds = dreams.map((dream) => dream.id);
          if (dreamIds.length) {
            const { error } = await supabaseAdmin.from("dream_messages").delete().in("dream_id", dreamIds);
            if (error) throw error;
          }
          const removedDreams = await supabaseAdmin.from("dreams").delete().eq("user_id", userId);
          if (removedDreams.error) throw removedDreams.error;
          const removedPush = await supabaseAdmin.from("push_subscriptions").delete().eq("user_id", userId);
          if (removedPush.error) throw removedPush.error;

          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw error;
          return { deleted: true as const };
        },
      }),
    ),
  },
});
