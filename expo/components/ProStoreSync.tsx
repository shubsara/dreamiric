import { useEffect } from "react";

import { watchPurchases } from "@/lib/pro-store";
import { useSession } from "@/lib/supabase-auth";

/** While someone is signed in, keeps their App Store subscription and their Dreamiric Pro status in step. */
export function ProStoreSync() {
  const { session } = useSession();
  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return;
    return watchPurchases();
  }, [userId]);
  return null;
}
