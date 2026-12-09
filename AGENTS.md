# Dreamiric — project rules

- Framework: TanStack Start with file routes in `src/routes/`; page components stay in `src/pages/` and each route file wraps them. Why: migrated in place from the Vite + React Router app.
- Routing imports in existing components go through `@/lib/router-compat` (react-router-style `useNavigate`, `Navigate`, `NavLink`). Why: bare-string `navigate()` on the TanStack import is a silent no-op.
- Sign-in gating uses `ProtectedRoute` / `PublicOnlyRoute` from `src/components/RouteGuards.tsx`, applied per route file, never in `__root.tsx`. Why: auth state lives in the browser session, so guards run client-side.
- Server logic lives in `src/lib/*.functions.ts` (createServerFn); streaming or raw-HTTP endpoints live in `src/routes/api/`. Every handler calls `requireUser()` from `src/lib/supabase-auth.server.ts` and filters by `userId`. Why: tokens are verified with `auth.getUser()` and the service role may be absent, in which case row-level security applies.
- The caller's access token reaches server functions through `attachSupabaseAuth` in `src/start.ts`; raw `fetch` calls to `/api/*` send `Authorization: Bearer <token>` themselves. Why: nothing else forwards the session.
- `razorpay-webhook` and `send-morning-reminder` remain edge functions under `supabase/functions/`. Why: fixed external URL and a scheduled caller.
- Styling is Tailwind v4 configured in `src/styles.css`; colour tokens are bare HSL triplets read as `hsl(var(--token))`, custom classes are `@utility` blocks. Why: keeps existing `hsl(var(--x))` usages working after the v3 → v4 move.
- `src/service-worker.ts` is kept but excluded from the build and typecheck; no service worker is registered. Why: the PWA plugin does not exist on this stack; re-integration is a separate task.
- AI calls use the Lovable AI Gateway with `LOVABLE_API_KEY` from the server environment only. Why: keys never reach the browser.
- Voice recording owns and releases its microphone tracks, AudioContext, recorder callbacks and object URLs on unmount; MIME selection stays in `src/lib/recording-format.ts` with tests. Why: switching input modes must not leave the microphone running, and browsers support different audio formats.
