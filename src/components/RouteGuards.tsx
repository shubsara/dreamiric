import type { ReactNode } from "react";
import { Navigate } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";

// Moved from the old src/App.tsx: route files wrap their page in one of these.
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/journal" replace />;
  return <>{children}</>;
}
