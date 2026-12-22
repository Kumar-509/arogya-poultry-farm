import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { FARM_INFO } from '@/lib/constants';
import {
  escapeHtml,
  generateOrderCode,
  isRazorpayConfiguredServer,
  isValidEmail,
  isValidPhone,
  isValidPincode,
} from '@/lib/security';
import { generateOrderOtp } from '@/lib/deliveryTracking';

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      user_id,
      items,
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      city,
      state,
      pincode,
      delivery_date,
      delivery_time,
      payment_method,
    } = body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ success: false, message: 'Cart is empty.' }, { status: 400 });
    }

    if (!String(customer_name || '').trim() || !String(shipping_address || '').trim()) {
      return NextResponse.json({ success: false, message: 'Name and delivery address are required.' }, { status: 400 });
    }
    if (!isValidEmail(customer_email)) {
      return NextResponse.json({ success: false, message: 'Please provide a valid email address.' }, { status: 400 });
    }
    if (!isValidPhone(customer_phone)) {
      return NextResponse.json({ success: false, message: 'Please provide a valid mobile number.' }, { status: 400 });
    }
    if (!isValidPincode(pincode)) {
      return NextResponse.json({ success: false, message: 'Please provide a valid 6-digit pincode.' }, { status: 400 });
    }

    const totalPacks = items.reduce((sum, i) => sum + Math.max(0, Math.floor(Number(i.qty || 0))), 0);
    if (totalPacks < 1) {
      return NextResponse.json({ success: false, message: FARM_INFO.bulkAlertMessage }, { status: 400 });
    }

    const normalizedMethod = String(payment_method || 'PAY_ON_DELIVERY');
    if (normalizedMethod.startsWith('DEMO_') && isRazorpayConfiguredServer()) {
      return NextResponse.json({ success: false, message: 'Please complete online payment via Razorpay.' }, { status: 400 });
    }

    const [storeRes, codRes, packRes, shipRes] = await Promise.all([
      supabaseAdmin.from('site_content').select('value').eq('key', 'feature_store_open').single(),
      supabaseAdmin.from('site_content').select('value').eq('key', 'feature_cod').single(),
      supabaseAdmin.from('egg_packs').select('*').eq('is_unlocked', true),
      supabaseAdmin.from('site_content').select('value').eq('key', 'pan_india_shipping').single(),
    ]);

    if (storeRes.data?.value === 'false') {
      return NextResponse.json({ success: false, message: 'Online orders are temporarily paused.' }, { status: 403 });
    }
    if (normalizedMethod === 'PAY_ON_DELIVERY' && codRes.data?.value === 'false') {
      return NextResponse.json({ success: false, message: 'Pay on Delivery is currently unavailable.' }, { status: 403 });
    }

    const dbPacks = packRes.data || [];
    let subtotal = 0;
    const verifiedItems = [];

    for (const item of items) {
      const qty = Math.floor(Number(item.qty || 0));
      if (qty <= 0) continue;
      const pack = dbPacks.find((p) => p.id === item.id);
      if (!pack) {
        return NextResponse.json({ success: false, message: 'One or more packs are no longer available.' }, { status: 400 });
      }
      if (pack.stock !== null && pack.stock !== undefined && Number(pack.stock) < qty) {
        return NextResponse.json(
          { success: false, message: `Only ${pack.stock} tray(s) left for ${pack.title}.` },
          { status: 409 }
        );
      }
      subtotal += Number(pack.price) * qty;
      verifiedItems.push({
        id: pack.id,
        title: pack.title,
        piece_count: pack.piece_count,
        price: Number(pack.price),
        image_url: pack.image_url,
        qty,
      });
    }

    if (verifiedItems.reduce((sum, p) => sum + p.qty * Number(p.piece_count), 0) > FARM_INFO.maxEggsPerOrder) {
      return NextResponse.json({ success: false, message: FARM_INFO.bulkAlertMessage }, { status: 400 });
    }
    if (verifiedItems.length === 0) {
      return NextResponse.json({ success: false, message: 'No valid packs in order.' }, { status: 400 });
    }

    const pin = String(pincode).trim();
    const isLocalFree = FARM_INFO.freeDeliveryPincodes.includes(pin);
    const shippingFee = isLocalFree ? 0 : Number(shipRes.data?.value || 60);
    const totalAmount = subtotal + shippingFee;
    const orderCode = generateOrderCode();

    const { error } = await supabaseAdmin.from('orders').insert([{
      order_code: orderCode,
      user_id: user_id || null,
      items: verifiedItems,
      total_packs: totalPacks,
      subtotal,
      shipping_fee: shippingFee,
      total_amount: totalAmount,
      delivery_date: String(delivery_date || 'Next Available Slot'),
      delivery_time: String(delivery_time || 'Morning'),
      payment_method: normalizedMethod,
      customer_name: String(customer_name).trim(),
      customer_email: String(customer_email).trim(),
      customer_phone: String(customer_phone).trim(),
      shipping_address: String(shipping_address).trim(),
      city: String(city || '').trim(),
      state: String(state || '').trim(),
      pincode: pin,
      status: 'Order Placed',
    }]);

    if (error) {
      return NextResponse.json({ success: false, message: 'Failed to place order.' }, { status: 500 });
    }

    // Deduct stock per ordered pack
    await Promise.all(
      verifiedItems.map(async (item) => {
        const pack = dbPacks.find((p) => p.id === item.id);
        if (pack && pack.stock !== null && pack.stock !== undefined) {
          await supabaseAdmin
            .from('egg_packs')
            .update({ stock: Math.max(0, Number(pack.stock) - item.qty) })
            .eq('id', pack.id);
        }
      })
    );

    // Send receipt email if real Resend API key is configured
    if (process.env.RESEND_API_KEY && !process.env.RESEND_API_KEY.includes('placeholder')) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
          to: String(customer_email).trim(),
          subject: `Order Confirmed (${orderCode}) — Arogya Poultry Farm`,
          html: `<p>Hi ${escapeHtml(customer_name)},</p><p>Your order <strong>${escapeHtml(orderCode)}</strong> for ${totalPacks} pack(s) (₹${totalAmount}) is confirmed for ${escapeHtml(delivery_date)} (${escapeHtml(delivery_time)}).</p><p>HSN 0407 (0% GST) • Fresh Eggs from Mahbubnagar.</p>`,
        });
      } catch {
        // Email delivery failure should not roll back a confirmed order
      }
    }

    const deliveryOtp = generateOrderOtp(orderCode);
    return NextResponse.json({ success: true, orderCode, totalAmount, deliveryOtp });
  } catch {
    return NextResponse.json({ success: false, message: 'Server error while placing order.' }, { status: 500 });
  }
}

