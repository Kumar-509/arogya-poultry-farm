import { randomUUID, randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { DEFAULT_PACKS, DEFAULT_FARM_ADDRESS } from '@/lib/constants';
import { createDemoQuery } from '@/lib/demoQuery';

export const demoEnabled = process.env.NEXT_PUBLIC_DEMO_MODE === '1';

function initialState() {
  return {
    tables: {
      egg_packs: structuredClone(DEFAULT_PACKS),
      delivery_slots: [
        { id: 'slot-morning', delivery_date: 'Next available day', time_window: '8:00 AM - 11:00 AM', is_active: true },
        { id: 'slot-evening', delivery_date: 'Next available day', time_window: '4:00 PM - 7:00 PM', is_active: true },
      ],
      site_content: [
        ['pan_india_shipping', '60'], ['feature_store_open', 'true'],
        ['feature_cod', 'true'], ['feature_online_pay', 'true'],
        ['feature_app_banner', 'false'], ['playstore_status', 'coming_soon'],
        ['gst_fssai_number', 'Demo storefront'],
      ].map(([key, value]) => ({ key, value, label: key })),
      dynamic_pages: [], social_videos: [], farm_addresses: [structuredClone(DEFAULT_FARM_ADDRESS)],
      orders: [], user_addresses: [],
    },
    users: new Map(), sessions: new Map(),
  };
}

function state() {
  if (!demoEnabled) throw new Error('Demo mode is disabled');
  return globalThis.__arogyaDemoState ||= initialState();
}

export function runDemoQuery(q) {
  const table = state().tables[q.table];
  if (!Array.isArray(table)) return { data: null, error: { message: 'Unknown table' } };
  const matches = (row) => (q.filters || []).every(({ column, value, op }) =>
    op === 'neq' ? row[column] !== value : row[column] === value
  );
  let rows = table.filter(matches);
  if (q.action === 'insert') {
    rows = (Array.isArray(q.values) ? q.values : [q.values]).map((v) => ({
      id: randomUUID(), created_at: new Date().toISOString(), ...v,
    }));
    table.push(...rows);
  } else if (q.action === 'update') {
    rows.forEach((row) => Object.assign(row, q.values));
  } else if (q.action === 'delete') {
    for (let i = table.length - 1; i >= 0; i--) if (matches(table[i])) table.splice(i, 1);
  }
  if (q.order) {
    const { column, ascending } = q.order;
    rows.sort((a, b) => String(a[column] ?? '').localeCompare(String(b[column] ?? ''), undefined, { numeric: true }) * (ascending ? 1 : -1));
  }
  if (Number.isInteger(q.limit) && q.limit >= 0) rows = rows.slice(0, q.limit);
  const columns = String(q.columns || '*').split(',').map((c) => c.trim());
  if (!columns.includes('*')) rows = rows.map((r) => Object.fromEntries(columns.filter((c) => c in r).map((c) => [c, r[c]])));
  if (q.single) {
    if (rows.length === 0 && q.single === 'optional') return { data: null, error: null };
    if (rows.length !== 1) return { data: null, error: { message: 'Expected one row' } };
    return { data: structuredClone(rows[0]), error: null };
  }
  return { data: structuredClone(rows), error: null };
}

export function demoAdminClient() {
  return { from: (table) => createDemoQuery(table, runDemoQuery) };
}

export function demoUserForToken(token) {
  const session = state().sessions.get(token);
  if (!session || session.expires < Date.now()) return null;
  return state().users.get(session.email)?.user || null;
}

export function demoAuth(action, body, token) {
  const s = state();
  if (action === 'getUser') return { data: { user: demoUserForToken(token) }, error: null };
  if (action === 'signOut') { s.sessions.delete(token); return { data: {}, error: null }; }
  if (action === 'updateUser') {
    const user = demoUserForToken(token);
    if (!user) return { data: null, error: { message: 'Sign in first' } };
    if (body.data) Object.assign(user.user_metadata, body.data);
    return { data: { user }, error: null };
  }
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6 || password.length > 128) {
    return { data: null, error: { message: 'Use a test email and a password of 6–128 characters.' } };
  }
  let entry = s.users.get(email);
  if (action === 'signUp') {
    if (entry) return { data: null, error: { message: 'Demo account already exists.' } };
    const salt = randomBytes(16);
    entry = {
      salt, hash: scryptSync(password, salt, 32),
      user: { id: randomUUID(), email, user_metadata: { full_name: String(body.options?.data?.full_name || '').slice(0, 100) } },
    };
    s.users.set(email, entry);
  } else if (action === 'signInWithPassword') {
    if (!entry || !timingSafeEqual(scryptSync(password, entry.salt, 32), entry.hash)) {
      return { data: null, error: { message: 'Invalid demo login.' } };
    }
  } else return { data: null, error: { message: 'Unknown action' } };
  const sessionToken = randomBytes(32).toString('hex');
  s.sessions.set(sessionToken, { email, expires: Date.now() + 86400000 });
  return { data: { user: entry.user }, error: null, sessionToken };
}
