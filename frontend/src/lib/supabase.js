import { createClient } from '@supabase/supabase-js';

// These placeholders will be replaced at runtime by the docker-entrypoint.sh script
// using environment variables provided to the container.
const supabaseUrl = 'PLACEHOLDER_SUPABASE_URL';
const supabaseAnonKey = 'PLACEHOLDER_SUPABASE_ANON_KEY';

if (!supabaseUrl || !supabaseAnonKey || supabaseUrl === 'PLACEHOLDER_SUPABASE_URL') {
  console.error("Missing Supabase environment variables. App will not function correctly.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
