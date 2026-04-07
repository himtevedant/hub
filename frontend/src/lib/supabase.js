import { createClient } from '@supabase/supabase-js';

/**
 * HIMTE HUB BOOTSTRAP ENGINE
 * -------------------------
 * Triple-Redundancy Configuration:
 * 1. window._env_ (Docker Runtime - Production)
 * 2. import.meta.env (Build-time - Development)
 * 3. Verified Project Fallback (System-level Failsafe)
 */

const PROJECT_URL = "https://cdlkwjyzokfjtkawroyu.supabase.co";
const ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNkbGt3anl6b2tmanRrYXdyb3l1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg0MzU4OTAsImV4cCI6MjA3NDAxMTg5MH0.DB3OcVzBYdSsp8X4Lws2y41ikG9qeLPpbJ-F-4TBwq0";

// 1. Resolve Credentials
const supabaseUrl = window?._env_?.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL || PROJECT_URL;
const supabaseAnonKey = window?._env_?.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || ANON_KEY;

// 2. Technical Validation
if (!supabaseUrl?.startsWith('https')) {
  console.error("CRITICAL: INVALID SUPABASE ENDPOINT DETECTED.");
  // Fallback to absolute verified default for development
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
