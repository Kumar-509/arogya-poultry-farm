import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { isAdminAuthenticated } from '@/lib/adminSession';
import { ALL_ORDER_STATUSES } from '@/lib/constants';
import { updateDemoOrderStatus, updateTrackingEntry } from '@/lib/deliveryTracking';

export async function POST(request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action, payload } = body || {};

    switch (action) {
      case 'update_pack': {
        const { id, price, stock, is_unlocked, image_url, landing_benefits, title, subtitle } = payload || {};
        if (!id) return NextResponse.json({ success: false, message: 'Pack ID required.' }, { status: 400 });
        const { error } = await supabaseAdmin
          .from('egg_packs')
          .update({
            ...(title !== undefined ? { title: String(title).trim() } : {}),
            ...(subtitle !== undefined ? { subtitle: String(subtitle).trim() } : {}),
            price: Math.max(0, Number(price)),
            stock: Math.max(0, Math.floor(Number(stock))),
            is_unlocked: Boolean(is_unlocked),
            image_url: image_url ? String(image_url).trim() : null,
            landing_benefits: landing_benefits !== undefined ? String(landing_benefits) : '',
          })
          .eq('id', id);
        if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 });
        return NextResponse.json({ success: true });
      }

      case 'create_slot': {
        const delivery_date = String(payload?.delivery_date || '').trim();
        const time_window = String(payload?.time_window || '').trim();
        if (!delivery_date || !time_window) {
          return NextResponse.json({ success: false, message: 'Date and time window required.' }, { status: 400 });
        }
        const { error } = await supabaseAdmin
          .from('delivery_slots')
          .insert([{ delivery_date, time_window, is_active: true }]);
        if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 });
        return NextResponse.json({ success: true });
      }

      case 'toggle_slot': {
        const { id, is_active } = payload || {};
        if (!id) return NextResponse.json({ success: false, message: 'Slot ID required.' }, { status: 400 });
        const { error } = await supabaseAdmin
          .from('delivery_slots')
          .update({ is_active: Boolean(is_active) })
          .eq('id', id);
        if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 });
        return NextResponse.json({ success: true });
      }

      case 'delete_slot': {
        const { id } = payload || {};
        if (!id) return NextResponse.json({ success: false, message: 'Slot ID required.' }, { status: 400 });
        const { error } = await supabaseAdmin.from('delivery_slots').delete().eq('id', id);
        if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 });
        return NextResponse.json({ success: true });
      }

      case 'update_setting': {
        const key = String(payload?.key || '').trim();
        const value = String(payload?.value ?? '');
        if (!key) return NextResponse.json({ success: false, message: 'Setting key required.' }, { status: 400 });
        const { error } = await supabaseAdmin
          .from('site_content')
          .update({ value })
          .eq('key', key);
        if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 });
        return NextResponse.json({ success: true });
      }

      case 'create_page': {
        const title = String(payload?.title || '').trim();
        const category = String(payload?.category || 'Health Benefits').trim();
        const summary = String(payload?.summary || '').trim();
        const contentBody = String(payload?.body || '').trim();
        const cover_image = payload?.cover_image ? String(payload.cover_image).trim() : null;
        if (!title || !summary || !contentBody) {
          return NextResponse.json({ success: false, message: 'Title, summary, and body are required.' }, { status: 400 });
        }
        const slug = title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        // Prevent duplicate blog titles
        const { data: existingPages } = await supabaseAdmin
          .from('dynamic_pages')
          .select('id, title');
        const duplicateTitle = (existingPages || []).some(
          (pg) => String(pg.title || '').trim().toLowerCase() === title.toLowerCase()
        );
        if (duplicateTitle) {
          return NextResponse.json(
            { success: false, message: 'A post with this title already exists. Please use a unique title.' },
            { status: 409 }
          );
        }
        const { error } = await supabaseAdmin
          .from('dynamic_pages')
          .insert([{ title, slug, category, summary, body: contentBody, cover_image, is_published: true }]);
        if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 });
        return NextResponse.json({ success: true });
      }

      case 'delete_page': {
        const { id } = payload || {};
        if (!id) return NextResponse.json({ success: false, message: 'Page ID required.' }, { status: 400 });
        const { error } = await supabaseAdmin.from('dynamic_pages').delete().eq('id', id);
        if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 });
        return NextResponse.json({ success: true });
      }

      case 'create_address': {
        const branch_name = String(payload?.branch_name || '').trim();
        const full_address = String(payload?.full_address || '').trim();
        const phone = String(payload?.phone || '').trim();
        if (!branch_name || !full_address) {
          return NextResponse.json({ success: false, message: 'Branch name and address required.' }, { status: 400 });
        }
        const { error } = await supabaseAdmin
          .from('farm_addresses')
          .insert([{ branch_name, full_address, phone: phone || null }]);
        if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 });
        return NextResponse.json({ success: true });
      }

      case 'delete_address': {
        const { id } = payload || {};
        if (!id) return NextResponse.json({ success: false, message: 'Address ID required.' }, { status: 400 });
        const { error } = await supabaseAdmin.from('farm_addresses').delete().eq('id', id);
        if (error) return NextResponse.json({ success: false, message: error.message }, { status: 500 });
        return NextResponse.json({ success: true });
      }

      case 'update_order_status': {
        const { id, order_code, status } = payload || {};
        if ((!id && !order_code) || !ALL_ORDER_STATUSES.includes(status)) {
          return NextResponse.json(
            { success: false, message: 'Valid order ID and status required.' },
            { status: 400 }
          );
        }
        const progressMap = {
          'Order Placed': 0,
          'Packed at Farm': 15,
          'Out for Delivery': 35,
          Delivered: 100,
          Cancelled: 0,
        };
        if (order_code) {
          updateTrackingEntry(order_code, {
            status_override: status,
            progress: progressMap[status] ?? 0,
            ...(status === 'Delivered'
              ? { otp_verified: true, delivered_at: new Date().toISOString() }
              : {}),
          });
        }
        updateDemoOrderStatus(id || order_code, status);

        if (id && !String(id).startsWith('demo-')) {
          const { error } = await supabaseAdmin
            .from('orders')
            .update({ status })
            .eq('id', id);
          if (error) {
            return NextResponse.json({ success: false, message: error.message }, { status: 500 });
          }
        }
        return NextResponse.json({ success: true });
      }

      case 'assign_agent': {
        const { order_code, agent_name, agent_phone, dispatch } = payload || {};
        if (!order_code || !String(agent_name || '').trim()) {
          return NextResponse.json(
            { success: false, message: 'Order code and agent name are required.' },
            { status: 400 }
          );
        }
        updateTrackingEntry(order_code, {
          agent_name: String(agent_name).trim(),
          agent_phone: String(agent_phone || '7013983301').trim(),
          ...(dispatch ? { status_override: 'Out for Delivery', progress: 35 } : {}),
        });
        if (dispatch) {
          updateDemoOrderStatus(order_code, 'Out for Delivery');
          try {
            await supabaseAdmin
              .from('orders')
              .update({ status: 'Out for Delivery' })
              .eq('order_code', order_code);
          } catch {
            // Non-blocking in demo mode
          }
        }
        return NextResponse.json({ success: true });
      }

      default:
        return NextResponse.json({ success: false, message: 'Unknown action.' }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ success: false, message: 'Server error.' }, { status: 500 });
  }
}
