import { supabase } from "@/lib/supabase";

/**
 * Get a valid Microsoft access token for the current user.
 * Note: Token refresh requires server-side secrets (planned Supabase Edge Function).
 * Returns the stored access_token if not expired, null otherwise.
 */
export async function getMicrosoftAccessToken(): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: tokens } = await supabase
    .from("microsoft_tokens")
    .select("access_token, refresh_token, expires_at")
    .eq("user_id", user.id)
    .single();

  if (!tokens) return null;

  // Check if token is expired (with 5 minute buffer)
  const expiresAt = new Date(tokens.expires_at);
  const now = new Date(Date.now() + 5 * 60 * 1000);

  if (expiresAt > now) {
    return tokens.access_token;
  }

  // Token expired — refresh requires server-side (Edge Function)
  // For now, return null so UI shows "calendar not connected"
  return null;
}

/**
 * Check if the current user has granted calendar permissions.
 */
export async function hasCalendarPermission(): Promise<boolean> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from("microsoft_tokens")
    .select("id, scopes")
    .eq("user_id", user.id)
    .single();

  return !!data && data.scopes.includes("Calendars");
}
