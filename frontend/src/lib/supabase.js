import { createClient } from '@supabase/supabase-js';

/**
 * HIMTE HUB DYNAMIC CONFIGURATION
 * ------------------------------
 * We use placeholders that are replaced by docker-entrypoint.sh at runtime.
 * We also provide a fallback to import.meta.env for local development.
 */

// 1. Check for Runtime Injected Value (from Docker)
let supabaseUrl = 'PLACEHOLDER_SUPABASE_URL';
let supabaseAnonKey = 'PLACEHOLDER_SUPABASE_ANON_KEY';

// 2. Fallback to Build-time variables (for local npm run dev)
if (supabaseUrl === 'PLACEHOLDER_SUPABASE_URL' || !supabaseUrl) {
  supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
}
if (supabaseAnonKey === 'PLACEHOLDER_SUPABASE_ANON_KEY' || !supabaseAnonKey) {
  supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
}

// 3. Validation
if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Critical: Supabase environment variables are missing. Platform will not function.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
