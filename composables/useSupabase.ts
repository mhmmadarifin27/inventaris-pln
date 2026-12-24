import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

export function useSupabase(): SupabaseClient {
  if (!client) {
    const config = useRuntimeConfig();
    client = createClient(
      String(config.public.supabaseUrl),
      String(config.public.supabaseAnonKey)
    );
  }
  return client;
}
