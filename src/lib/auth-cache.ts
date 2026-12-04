import type { AuthChangeEvent } from "@supabase/supabase-js";

// Token refresh and tab focus must not reload every screen's data.
export function authCacheAction(event: AuthChangeEvent, previousUserId: string | null, nextUserId: string | null): "clear" | "refresh" | "none" {
  if (event === "INITIAL_SESSION") return "none";
  if (previousUserId !== nextUserId) return "clear";
  return event === "USER_UPDATED" ? "refresh" : "none";
}