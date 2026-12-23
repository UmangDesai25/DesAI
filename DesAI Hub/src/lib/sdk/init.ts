import { createClient } from '@supabase/supabase-js';

/**
 * Core SDK Initialization
 * Handles both server and client environments using Supabase.
 */
export function initSDK() {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/"/g, '');
  const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').replace(/"/g, '');
  
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(`Supabase configuration missing: URL=${supabaseUrl ? 'present' : 'missing'}, Key=${supabaseAnonKey ? 'present' : 'missing'}`);
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  return {
    supabase,
    auth: supabase.auth,
    desai: supabase // In Supabase, the client handles DB operations
  };
}

export const getSdks = (supabase: any) => {
  return {
    supabase,
    auth: supabase.auth,
    desai: supabase
  };
};

