import { createClient } from '@supabase/supabase-js';

/**
 * HIMTE HUB BOOTSTRAP ENGINE
 * -------------------------
 * Triple-Redundancy Configuration with Validation:
 * 1. window._env_ (Docker Runtime - Production)
 * 2. import.meta.env (Build-time - Development)
 * 3. Verified Project Fallback (System-level Failsafe)
 *
 * Placeholder values are automatically rejected so that
 * the hardcoded fallback is always used when env vars
 * aren't properly configured on the server.
 */

const PROJECT_URL = "https://cdlkwjyzokfjtkawroyu.supabase.co";
const ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNkbGt3anl6b2tmanRrYXdyb3l1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg0MzU4OTAsImV4cCI6MjA3NDAxMTg5MH0.DB3OcVzBYdSsp8X4Lws2y41ikG9qeLPpbJ-F-4TBwq0";

/**
 * Validates that a Supabase URL is real (not a placeholder).
 */
function isValidSupabaseUrl(url) {
  if (!url || typeof url !== 'string') return false;
  if (!url.startsWith('https://')) return false;
  // Reject common placeholder patterns
  if (url.includes('your-id') || url.includes('your_id') || url.includes('placeholder') || url === 'https://your-id.supabase.co') return false;
  // Must be a real supabase.co domain
  if (!url.includes('.supabase.co')) return false;
  return true;
}

/**
 * Validates that an anon key is real (not a placeholder).
 */
function isValidAnonKey(key) {
  if (!key || typeof key !== 'string') return false;
  // Reject common placeholder patterns
  if (key.includes('your-') || key.includes('your_') || key === 'your-anon-key-here' || key.length < 50) return false;
  // JWT tokens start with 'eyJ'
  if (!key.startsWith('eyJ')) return false;
  return true;
}

// 1. Try window._env_ (Docker runtime injection)
const runtimeUrl = window?._env_?.VITE_SUPABASE_URL;
const runtimeKey = window?._env_?.VITE_SUPABASE_ANON_KEY;

// 2. Try import.meta.env (Vite build-time)
const buildUrl = import.meta.env.VITE_SUPABASE_URL;
const buildKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 3. Resolve with validation — reject placeholders
const supabaseUrl = (isValidSupabaseUrl(runtimeUrl) && runtimeUrl)
  || (isValidSupabaseUrl(buildUrl) && buildUrl)
  || PROJECT_URL;

const supabaseAnonKey = (isValidAnonKey(runtimeKey) && runtimeKey)
  || (isValidAnonKey(buildKey) && buildKey)
  || ANON_KEY;

// Diagnostic logging (only in development)
if (import.meta.env.DEV) {
  console.log('[Supabase Bootstrap]', {
    source: supabaseUrl === runtimeUrl ? 'runtime' : supabaseUrl === buildUrl ? 'build' : 'fallback',
    url: supabaseUrl.substring(0, 30) + '...'
  });
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
