import { createClient } from '@supabase/supabase-js';

/**
 * HIMTE HUB DYNAMIC CONFIGURATION
 * ------------------------------
 * We use placeholders that are replaced by docker-entrypoint.sh at runtime.
 * We also provide a fallback to import.meta.env for local development.
 */

// 1. Detect Production Runtime Configuration (from Docker)
// 2. Fallback to Build-time variables (for local npm run dev)
const supabaseUrl = window?._env_?.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = window?._env_?.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

// 3. Validation
if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Critical: Supabase environment variables are missing. Platform will not function.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
