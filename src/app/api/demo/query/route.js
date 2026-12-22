import { NextResponse } from 'next/server';
import { demoEnabled, demoUserForToken, runDemoQuery } from '@/lib/demoStore';

const PUBLIC_TABLES = ['egg_packs', 'delivery_slots', 'site_content', 'dynamic_pages', 'farm_addresses', 'social_videos'];

export async function POST(request) {
  if (!demoEnabled) return new Response(null, { status: 404 });
  try {
    const q = await request.json();
    const user = demoUserForToken(request.cookies.get('arogya_demo_session')?.value);
    if (!q || !Array.isArray(q.filters) || q.filters.length > 20) throw new Error('Invalid query');
    if (PUBLIC_TABLES.includes(q.table) && q.action === 'select') {
      if (q.table === 'egg_packs') q.filters.push({ column: 'is_unlocked', value: true });
      if (q.table === 'dynamic_pages') q.filters.push({ column: 'is_published', value: true });
      if (q.table === 'delivery_slots') q.filters.push({ column: 'is_active', value: true });
    } else if (user && ['orders', 'user_addresses'].includes(q.table) && q.action === 'select') {
      q.filters.push({ column: 'user_id', value: user.id });
    } else if (user && q.table === 'user_addresses' && q.action === 'insert') {
      const values = Array.isArray(q.values) ? q.values : [q.values];
      if (values.length > 10) throw new Error('Too many addresses');
      q.values = values.map((v) => ({ ...v, user_id: user.id, id: undefined }));
    } else if (user && q.table === 'user_addresses' && q.action === 'delete') {
      q.filters.push({ column: 'user_id', value: user.id });
    } else {
      return NextResponse.json({ data: null, error: { message: 'Demo access denied.' } }, { status: 403 });
    }
    return NextResponse.json(runDemoQuery(q), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ data: null, error: { message: 'Invalid demo query.' } }, { status: 400 });
  }
}
