import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { isAdminAuthenticated } from '@/lib/adminSession';
import {
  getDemoAdminFallbacks,
  getDemoSeedOrders,
  mergeOrderWithTracking,
} from '@/lib/deliveryTracking';

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  let demoMode = false;
  try {
    const [p, s, c, pg, a, o] = await Promise.all([
      supabaseAdmin.from('egg_packs').select('*').order('sort_order'),
      supabaseAdmin.from('delivery_slots').select('*').order('created_at', { ascending: false }),
      supabaseAdmin.from('site_content').select('*').order('key'),
      supabaseAdmin.from('dynamic_pages').select('*').order('created_at', { ascending: false }),
      supabaseAdmin.from('farm_addresses').select('*'),
      supabaseAdmin.from('orders').select('*').order('created_at', { ascending: false }),
    ]);

    const hasDbError = Boolean(p.error || o.error);
    if (hasDbError) {
      demoMode = true;
      const fb = getDemoAdminFallbacks();
      const orders = getDemoSeedOrders().map((ord) =>
        mergeOrderWithTracking(ord, { includeOtp: true })
      );
      return NextResponse.json({
        demoMode,
        packs: p.data?.length ? p.data : fb.packs,
        slots: s.data?.length ? s.data : fb.slots,
        siteContent: c.data?.length ? c.data : fb.siteContent,
        pages: pg.data || fb.pages,
        addresses: a.data?.length ? a.data : fb.addresses,
        orders: o.data?.length
          ? o.data.map((ord) => mergeOrderWithTracking(ord, { includeOtp: true }))
          : orders,
      });
    }

    return NextResponse.json({
      demoMode: false,
      packs: p.data || [],
      slots: s.data || [],
      siteContent: c.data || [],
      pages: pg.data || [],
      addresses: a.data || [],
      orders: (o.data || []).map((ord) =>
        mergeOrderWithTracking(ord, { includeOtp: true })
      ),
    });
  } catch {
    const fb = getDemoAdminFallbacks();
    return NextResponse.json({
      demoMode: true,
      ...fb,
      orders: getDemoSeedOrders().map((ord) =>
        mergeOrderWithTracking(ord, { includeOtp: true })
      ),
    });
  }
}
