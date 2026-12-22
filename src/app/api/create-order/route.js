import Razorpay from 'razorpay';
import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { FARM_INFO } from '@/lib/constants';
import { isRazorpayConfiguredServer, isValidPincode } from '@/lib/security';

export async function POST(request) {
  try {
    if (!isRazorpayConfiguredServer()) {
      return NextResponse.json(
        { message: 'Online payments are currently unavailable. Please choose Pay on Delivery.' },
        { status: 503 }
      );
    }

    const { items, pincode } = await request.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ message: 'Your cart is empty.' }, { status: 400 });
    }

    if (!isValidPincode(pincode)) {
      return NextResponse.json({ message: 'Please enter a valid 6-digit pincode.' }, { status: 400 });
    }

    const totalPacks = items.reduce((sum, i) => sum + Math.max(0, Math.floor(Number(i.qty || 0))), 0);
    if (totalPacks < 1) {
      return NextResponse.json({ message: FARM_INFO.bulkAlertMessage }, { status: 400 });
    }

    const [packRes, shipRes, onlineRes, storeRes] = await Promise.all([
      supabaseAdmin.from('egg_packs').select('*').eq('is_unlocked', true),
      supabaseAdmin.from('site_content').select('value').eq('key', 'pan_india_shipping').single(),
      supabaseAdmin.from('site_content').select('value').eq('key', 'feature_online_pay').single(),
      supabaseAdmin.from('site_content').select('value').eq('key', 'feature_store_open').single(),
    ]);

    if (storeRes.data?.value === 'false') {
      return NextResponse.json({ message: 'Online orders are temporarily paused.' }, { status: 403 });
    }
    if (onlineRes.data?.value === 'false') {
      return NextResponse.json({ message: 'Online payment is currently unavailable.' }, { status: 403 });
    }

    const dbPacks = packRes.data || [];
    let subtotal = 0;
    for (const item of items) {
      const qty = Math.floor(Number(item.qty || 0));
      if (qty <= 0) continue;
      const pack = dbPacks.find((x) => x.id === item.id);
      if (!pack) {
        return NextResponse.json({ message: 'One or more selected packs are unavailable.' }, { status: 400 });
      }
      if (pack.stock !== null && pack.stock !== undefined && Number(pack.stock) < qty) {
        return NextResponse.json(
          { message: `Insufficient stock for ${pack.title}. Only ${pack.stock} left.` },
          { status: 409 }
        );
      }
      subtotal += Number(pack.price) * qty;
    }

    if (items.reduce((sum, item) => sum + Math.max(0, Math.floor(Number(item.qty || 0))) * Number(dbPacks.find(p => p.id === item.id)?.piece_count || 0), 0) > FARM_INFO.maxEggsPerOrder) {
      return NextResponse.json({ message: FARM_INFO.bulkAlertMessage }, { status: 400 });
    }
    if (subtotal <= 0) {
      return NextResponse.json({ message: 'Invalid order amount.' }, { status: 400 });
    }

    const isLocalFree = FARM_INFO.freeDeliveryPincodes.includes(String(pincode).trim());
    const shippingFee = isLocalFree ? 0 : Number(shipRes.data?.value || 60);
    const totalAmount = subtotal + shippingFee;

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const order = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: 'INR',
      receipt: `arogya_${Date.now()}`,
    });

    return NextResponse.json(order);
  } catch {
    return NextResponse.json({ message: 'Could not initialize payment. Please try again.' }, { status: 500 });
  }
}

