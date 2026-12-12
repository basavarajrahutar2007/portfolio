/* =========================================================
   SUPABASE CONNECTION
   ---------------------------------------------------------
   1. Create a free project at https://supabase.com
   2. Open: Project Settings -> API
   3. Copy the "Project URL" and the "anon / public" key below.
   4. Replace the two placeholder values, save, and redeploy.

   The anon key is DESIGNED to be public. It is safe in a
   GitHub repo because your Row Level Security policies decide
   what it can read or write.

   NEVER put the "service_role" key in this file (or anywhere
   in this front-end project). That key bypasses all security.
   ========================================================= */

window.BR_SUPABASE = {
  // Example: "https://abcdefghijklmnop.supabase.co"
  url: "https://vdpwnznjgwrpbpiyqgpd.supabase.co",

  // Example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...."
  anonKey: "sb_publishable_yRQHH0uXq1dNac7MUYV3cw_aobEXX2m",

  /* -------------------------------------------------------
     Admin sign-in details
     -------------------------------------------------------
     Supabase Auth uses an email internally. The login box on
     admin.html accepts your username "Basavaraj" and quietly
     maps it to this email, so it feels like a username login.

     If you later change the email of the auth user in
     Supabase, update adminEmail here too.
     ------------------------------------------------------- */
  adminEmail: "basavarajrahutar@gmail.com",
  loginUsername: "basavaraj",

  // Optional: your live site, used only for helpful messages.
  siteUrl: ""
};

/* True only when the placeholders have been replaced.
   Uses patterns (not the literal placeholder strings) so a
   "Find and replace all" in your editor cannot break this check. */
window.BR_SUPABASE_READY = function () {
  var config = window.BR_SUPABASE || {};

  if (!config.url || !config.anonKey) return false;
  if (/YOUR-/i.test(config.url) || /YOUR-/i.test(config.anonKey)) return false;

  return /^https?:\/\//i.test(config.url) && config.anonKey.length >= 10;
};

/* One shared Supabase browser client for the whole page. */
window.BR_SUPABASE_CLIENT = function () {
  if (!window.BR_SUPABASE_READY() || !window.supabase) return null;

  if (!window.__brSupabaseClient) {
    window.__brSupabaseClient = window.supabase.createClient(
      window.BR_SUPABASE.url.replace(/\/+$/, ""),
      window.BR_SUPABASE.anonKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      }
    );
  }

  return window.__brSupabaseClient;
};
