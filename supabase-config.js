// Supabase > Project Settings > API bölümünden URL ve anon/public key değerlerini buraya yaz.
window.SUPABASE_URL = "SUPABASE_URL_BURAYA";
window.SUPABASE_ANON_KEY = "SUPABASE_ANON_KEY_BURAYA";
window.supabaseClient = null;
if (window.supabase && !window.SUPABASE_URL.includes("_BURAYA") && !window.SUPABASE_ANON_KEY.includes("_BURAYA")) {
  window.supabaseClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY, {
    auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });
}
