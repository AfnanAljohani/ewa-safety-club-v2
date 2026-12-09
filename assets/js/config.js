/* Fill these after creating the Supabase project (see docs/01-setup.md).
   The anon key is public by design: every table is protected by Row Level Security.
   Never put the service_role key or any AI API key in this file. */
window.SC_CONFIG = {
  SUPABASE_URL: "",        // e.g. "https://abcd1234.supabase.co"
  SUPABASE_ANON_KEY: "",   // Project Settings → API → anon public key
  ASSISTANT_FUNCTION: "assistant", // Supabase Edge Function name (holds the AI key server-side)
  SITE_URL: "https://afnanaljohani.github.io/ewa-safety-club-v2" // public address, used in QR codes
};
