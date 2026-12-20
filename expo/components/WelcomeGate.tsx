import { router, usePathname } from "expo-router";
import { useEffect, useRef } from "react";

import { useSession } from "@/lib/supabase-auth";
import { shouldWelcome, wasWelcomed } from "@/lib/welcome";

// Sign-in has to finish closing before the welcome opens over the app.
const BUSY_ROUTES = ["/sign-in", "/oauth-callback", "/welcome"];

/** Opens the welcome screens once for an account that has just been created. Renders nothing. */
export function WelcomeGate() {
  const { session } = useSession();
  const pathname = usePathname();
  const opened = useRef<string | null>(null);
  const userId = session?.user.id ?? null;
  const createdAt = session?.user.created_at ?? null;

  useEffect(() => {
    if (!userId || opened.current === userId || BUSY_ROUTES.includes(pathname)) return;
    let alive = true;
    void wasWelcomed(userId).then((alreadyWelcomed) => {
      if (!alive || opened.current === userId) return;
      if (!shouldWelcome({ createdAt, now: Date.now(), alreadyWelcomed })) return;
      opened.current = userId;
      router.push("/welcome");
    });
    return () => {
      alive = false;
    };
  }, [userId, createdAt, pathname]);

  return null;
}
