import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function env(...names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name];
    if (value) return value;
  }
  return undefined;
}

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

export type AuthedContext = {
  user: User;
  userId: string;
  /**
   * Database client for this request. Uses the service role when the runtime provides
   * it; otherwise acts as the signed-in user, so row-level security applies. Either
   * way, callers must still filter by userId.
   */
  db: SupabaseClient<Database>;
};

/** Verifies the caller's session token with the auth server and returns who they are. */
export async function requireUser(authHeader: string | null | undefined): Promise<AuthedContext> {
  if (!authHeader?.startsWith("Bearer ")) throw new HttpError(401, "Unauthorized");

  const url = env("SUPABASE_URL", "VITE_SUPABASE_URL");
  const publishableKey = env(
    "SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_ANON_KEY",
    "VITE_SUPABASE_PUBLISHABLE_KEY",
  );
  if (!url || !publishableKey) throw new Error("Backend connection is not configured");

  const options = { auth: { persistSession: false, autoRefreshToken: false } };
  const userClient = createClient<Database>(url, publishableKey, {
    ...options,
    global: { headers: { Authorization: authHeader } },
  });

  const token = authHeader.slice("Bearer ".length);
  const { data, error } = await userClient.auth.getUser(token);
  if (error || !data.user) throw new HttpError(401, "Unauthorized");

  const serviceKey = env("SUPABASE_SERVICE_ROLE_KEY");
  const db = serviceKey ? createClient<Database>(url, serviceKey, options) : userClient;

  return { user: data.user, userId: data.user.id, db };
}

export const AI_GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
