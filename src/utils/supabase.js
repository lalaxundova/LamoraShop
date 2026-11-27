import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('DEBUG ENV:', {
  hasUrl: Boolean(supabaseUrl),
  hasKey: Boolean(supabaseKey),
  urlValue: supabaseUrl,
});

export const supabase = createClient(supabaseUrl, supabaseKey);