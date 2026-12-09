import { createMiddleware } from "@tanstack/react-start";

// Sends the signed-in user's access token with every server-function call, the way
// supabase.functions.invoke() used to. The client is imported lazily so nothing
// browser-specific runs at module scope in src/start.ts.
export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return next(token ? { headers: { Authorization: `Bearer ${token}` } } : {});
  },
);
