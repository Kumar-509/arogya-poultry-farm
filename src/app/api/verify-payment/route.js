import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { FARM_INFO } from '@/lib/constants';
import { escapeHtml, generateOrderCode, isValidPincode } from '@/lib/security';
import { safeEqualStrings } from '@/lib/adminSession';
import { generateOrderOtp } from '@/lib/deliveryTracking';

export async function POST(request) {
  try {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret || secret.includes('placeholder')) {
      return NextResponse.json({ success: false, message: 'Payment gateway not configured.' }, { status: 503 });
    }

    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      user_id,
      items,
      delivery_date,
      delivery_time,
      payment_method,
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      city,
      state,
      pincode,
    } = body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ success: false, message: 'Missing payment verification details.' }, { status: 400 });
    }

    const expected = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (!safeEqualStrings(expected, String(razorpay_signature))) {
      return NextResponse.json({ success: false, message: 'Invalid payment signature.' }, { status: 400 });
    }

    // Recompute totals securely from database instead of trusting client payload
    const [packRes, shipRes] = await Promise.all([
      supabaseAdmin.from('egg_packs').select('*'),
      supabaseAdmin.from('site_content').select('value').eq('key', 'pan_india_shipping').single(),
    ]);
    const dbPacks = packRes.data || [];

    let subtotal = 0;
    let totalPacks = 0;
    const verifiedItems = [];
    for (const item of Array.isArray(items) ? items : []) {
      const qty = Math.max(0, Math.floor(Number(item.qty || 0)));
      if (qty <= 0) continue;
      const pack = dbPacks.find((p) => p.id === item.id);
      if (!pack) continue;
      subtotal += Number(pack.price) * qty;
      totalPacks += qty;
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
      return NextResponse.json({ success: false, message: 'No valid order items found.' }, { status: 400 });
    }

    const pin = String(pincode || '').trim();
    const isLocalFree = isValidPincode(pin) && FARM_INFO.freeDeliveryPincodes.includes(pin);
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
      payment_method: String(payment_method || 'ONLINE_UPI_QR'),
      razorpay_order_id: String(razorpay_order_id),
      razorpay_payment_id: String(razorpay_payment_id),
      customer_name: String(customer_name || '').trim(),
      customer_email: String(customer_email || '').trim(),
      customer_phone: String(customer_phone || '').trim(),
      shipping_address: String(shipping_address || '').trim(),
      city: String(city || '').trim(),
      state: String(state || '').trim(),
      pincode: pin,
      status: 'Order Placed',
    }]);

    if (error) {
      return NextResponse.json({ success: false, message: 'Could not save verified order.' }, { status: 500 });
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

    if (process.env.RESEND_API_KEY && !process.env.RESEND_API_KEY.includes('placeholder')) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
          to: String(customer_email).trim(),
          subject: `Payment Receipt (${orderCode}) — Arogya Poultry Farm`,
          html: `<p>Thank you ${escapeHtml(customer_name)}!</p><p>Payment received (ID: ${escapeHtml(razorpay_payment_id)}) for order <strong>${escapeHtml(orderCode)}</strong> (₹${totalAmount}).</p><p>HSN 0407 (0% GST) • Fresh Eggs from Mahbubnagar.</p>`,
        });
      } catch {
        // Non-blocking
      }
    }

    const deliveryOtp = generateOrderOtp(orderCode);
    return NextResponse.json({ success: true, orderCode, totalAmount, deliveryOtp });
  } catch {
    return NextResponse.json({ success: false, message: 'Payment verification failed.' }, { status: 500 });
  }
}

