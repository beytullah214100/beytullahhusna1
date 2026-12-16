
window.SUPABASE_URL = "https://wvhyqikbgjjpklwusmaq.supabase.co";

window.SUPABASE_ANON_KEY = "sb_publishable_-Ts9oFpAc4vFB2S8kLcg4w_FRc5Bt-j";

window.supabaseClient = null;
if (window.supabase && !window.SUPABASE_URL.includes("_BURAYA") && !window.SUPABASE_ANON_KEY.includes("_BURAYA")) {
  window.supabaseClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY, {
    auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });
}
