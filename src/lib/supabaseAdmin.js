import { createClient } from '@supabase/supabase-js';
import { demoAdminClient } from '@/lib/demoStore';

let cachedAdmin = null;

function getAdminClient() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === '1') return demoAdminClient();
  if (cachedAdmin) return cachedAdmin;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    // Allow Next.js/Vercel build-time page data collection when env vars are missing
    return createClient('https://placeholder.supabase.co', 'placeholder-service-key');
  }

  cachedAdmin = createClient(url, key);
  return cachedAdmin;
}

export const supabaseAdmin = new Proxy(
  {},
  {
    get(_target, prop) {
      const client = getAdminClient();
      const value = client[prop];
      return typeof value === 'function' ? value.bind(client) : value;
    },
  }
);
