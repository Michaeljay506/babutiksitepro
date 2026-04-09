import { createClient } from '@supabase/supabase-js';

const getValidUrl = (url: string | undefined): string => {
  if (!url) return 'https://placeholder-project.supabase.co';
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return url;
    }
    return 'https://placeholder-project.supabase.co';
  } catch {
    return 'https://placeholder-project.supabase.co';
  }
};

const supabaseUrl = getValidUrl(import.meta.env.VITE_SUPABASE_URL);
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const isSupabaseConfigured = () => {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  
  if (!url || !key) return false;
  if (url.includes('placeholder') || key.includes('placeholder')) return false;
  
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};
