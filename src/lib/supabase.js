import { createClient } from '@supabase/supabase-js';

let cachedClient = null;

function getClient() {
  if (cachedClient) return cachedClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    // Allow build-time module evaluation when env vars are not yet injected
    return createClient('https://placeholder.supabase.co', 'placeholder-anon-key');
  }

  cachedClient = createClient(url, key);
  return cachedClient;
}

export const supabase = new Proxy(
  {},
  {
    get(_target, prop) {
      const client = getClient();
      const value = client[prop];
      return typeof value === 'function' ? value.bind(client) : value;
    },
  }
);
