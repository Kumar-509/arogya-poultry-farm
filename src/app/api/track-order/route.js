import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import {
  getDemoSeedOrders,
  mergeOrderWithTracking,
} from '@/lib/deliveryTracking';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = (searchParams.get('code') || '').trim().toUpperCase();

    if (!/^APF-\d{4,8}$/.test(code)) {
      return NextResponse.json(
        { found: false, message: 'Please enter a valid order code (e.g., APF-900101).' },
        { status: 400 }
      );
    }

    let order = null;
    try {
      const { data, error } = await supabaseAdmin
        .from('orders')
        .select(
          'order_code, status, delivery_date, delivery_time, total_packs, total_amount, payment_method, city, state, pincode, created_at, items'
        )
        .eq('order_code', code)
        .single();
      if (!error && data) order = data;
    } catch {
      // Fallback to demo orders below
    }

    if (!order) {
      const demos = getDemoSeedOrders();
      order = demos.find((d) => d.order_code === code) || null;
    }

    if (!order) {
      return NextResponse.json(
        { found: false, message: 'No order found with that code.' },
        { status: 404 }
      );
    }

    // Customer who knows their exact order code sees live map + 4-digit OTP to share at doorstep
    return NextResponse.json({
      found: true,
      order: mergeOrderWithTracking(order, { includeOtp: true }),
    });
  } catch {
    return NextResponse.json(
      { found: false, message: 'Unable to check order status.' },
      { status: 500 }
    );
  }
}
