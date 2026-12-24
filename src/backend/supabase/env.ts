export function isSupabaseConfigured(): boolean {
  return (
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

/**
 * Preview Mode with sample data is ONLY allowed during local development
 * (or when explicitly opted in via ENABLE_PREVIEW_MODE=true).
 * In production, missing Supabase env vars fail closed to prevent exposing
 * protected dashboards without authentication.
 */
export function isPreviewModeAllowed(): boolean {
  if (isSupabaseConfigured()) return false;
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.ENABLE_PREVIEW_MODE === "true"
  );
}
