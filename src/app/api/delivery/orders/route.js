import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getAgentSession } from '@/lib/agentSession';
import {
  getDemoSeedOrders,
  mergeOrderWithTracking,
} from '@/lib/deliveryTracking';

export async function GET() {
  const agent = await getAgentSession();
  if (!agent) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  let orders = [];
  let demoMode = false;

  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data) && data.length > 0) {
      orders = data;
    } else if (error) {
      orders = getDemoSeedOrders();
      demoMode = true;
    }
  } catch {
    orders = getDemoSeedOrders();
    demoMode = true;
  }

  // IMPORTANT: includeOtp: false — delivery agent must receive OTP from customer at doorstep!
  const enriched = orders.map((ord) =>
    mergeOrderWithTracking(ord, { includeOtp: false })
  );

  return NextResponse.json({
    agent,
    demoMode,
    orders: enriched,
  });
}
