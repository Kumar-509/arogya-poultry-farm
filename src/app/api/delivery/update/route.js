import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { getAgentSession } from '@/lib/agentSession';
import { isAdminAuthenticated } from '@/lib/adminSession';
import {
  updateDemoOrderStatus,
  updateTrackingEntry,
  verifyOrderOtp,
} from '@/lib/deliveryTracking';
import { FARM_COORDS, getEstimatedDestCoords } from '@/lib/constants';

export async function POST(request) {
  const agent = await getAgentSession();
  const isAdmin = await isAdminAuthenticated();
  if (!agent && !isAdmin) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action, order_code, order_id, status, otp, lat, lng, progress, note, pincode, city } =
      body || {};

    const code = String(order_code || '').trim().toUpperCase();
    if (!code) {
      return NextResponse.json(
        { success: false, message: 'Order code is required.' },
        { status: 400 }
      );
    }

    if (action === 'update_location') {
      const dest = getEstimatedDestCoords({ order_code: code, pincode, city });
      let nextLat = typeof lat === 'number' ? lat : null;
      let nextLng = typeof lng === 'number' ? lng : null;
      let nextProgress =
        typeof progress === 'number' ? Math.max(0, Math.min(100, Math.round(progress))) : 55;

      if (nextLat === null || nextLng === null) {
        const r = nextProgress / 100;
        nextLat = Number((FARM_COORDS.lat + (dest.lat - FARM_COORDS.lat) * r).toFixed(5));
        nextLng = Number((FARM_COORDS.lng + (dest.lng - FARM_COORDS.lng) * r).toFixed(5));
      }

      const entry = updateTrackingEntry(code, {
        agent_lat: nextLat,
        agent_lng: nextLng,
        progress: nextProgress,
        agent_name: agent?.name || 'Arogya Farm Rider',
        agent_phone: agent?.phone || '7013983301',
        ...(note !== undefined ? { note: String(note).slice(0, 180) } : {}),
      });

      return NextResponse.json({ success: true, tracking: entry });
    }

    if (action === 'update_status') {
      const targetStatus = String(status || '').trim();
      const allowed = ['Packed at Farm', 'Out for Delivery', 'Delivered'];
      if (!allowed.includes(targetStatus)) {
        return NextResponse.json(
          { success: false, message: 'Invalid delivery status.' },
          { status: 400 }
        );
      }

      // Strictly require customer 4-digit OTP to complete delivery!
      if (targetStatus === 'Delivered' && !isAdmin) {
        if (!verifyOrderOtp(code, otp)) {
          return NextResponse.json(
            {
              success: false,
              message: 'Invalid 4-digit Delivery OTP. Please ask the customer for the OTP shown in their profile.',
            },
            { status: 400 }
          );
        }
      }

      const progressMap = {
        'Packed at Farm': 15,
        'Out for Delivery': 35,
        Delivered: 100,
      };

      const trackingPatch = {
        status_override: targetStatus,
        progress: progressMap[targetStatus],
        agent_name: agent?.name || 'Arogya Farm Rider',
        agent_phone: agent?.phone || '7013983301',
        ...(targetStatus === 'Delivered'
          ? { otp_verified: true, delivered_at: new Date().toISOString() }
          : {}),
        ...(note !== undefined ? { note: String(note).slice(0, 180) } : {}),
      };

      const entry = updateTrackingEntry(code, trackingPatch);
      updateDemoOrderStatus(order_id || code, targetStatus);

      // Persist to live Supabase orders table when available
      try {
        await supabaseAdmin
          .from('orders')
          .update({ status: targetStatus })
          .eq('order_code', code);
      } catch {
        // Fallback tracking store already updated
      }

      return NextResponse.json({
        success: true,
        status: targetStatus,
        otp_verified: Boolean(entry.otp_verified),
        tracking: entry,
      });
    }

    return NextResponse.json({ success: false, message: 'Unknown action.' }, { status: 400 });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to update delivery.' },
      { status: 500 }
    );
  }
}
