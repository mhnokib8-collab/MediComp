import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl = (
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  ''
).trim();

const rawSupabaseAnonKey = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  ''
).trim();

export const isSupabaseConfigured = Boolean(
  rawSupabaseUrl &&
    rawSupabaseAnonKey &&
    !rawSupabaseUrl.includes('placeholder.supabase.co') &&
    rawSupabaseAnonKey !== 'placeholder-anon-key'
);

const supabaseUrl = isSupabaseConfigured
  ? rawSupabaseUrl
  : 'https://placeholder.supabase.co';

const supabaseAnonKey = isSupabaseConfigured
  ? rawSupabaseAnonKey
  : 'placeholder-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
