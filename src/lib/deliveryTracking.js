import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  FARM_COORDS,
  DEFAULT_PACKS,
  DEFAULT_FARM_ADDRESS,
  getEstimatedDestCoords,
} from '@/lib/constants';
import { safeEqualStrings } from '@/lib/adminSession';

const DATA_DIR = path.join(process.cwd(), 'data');
const TRACKING_FILE = path.join(DATA_DIR, 'delivery-tracking.json');

function getOtpSecret() {
  const base =
    process.env.DELIVERY_OTP_SECRET ||
    process.env.ADMIN_PIN ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'arogya-local-dev-otp-key';
  return crypto.createHash('sha256').update(`arogya-otp-v1:${base}`).digest();
}

export function generateOrderOtp(orderCode) {
  const normalized = String(orderCode || '').trim().toUpperCase();
  if (!normalized) return '0000';
  const digest = crypto
    .createHmac('sha256', getOtpSecret())
    .update(normalized)
    .digest();
  const num = digest.readUInt32BE(0) % 9000;
  return String(1000 + num);
}

export function verifyOrderOtp(orderCode, providedOtp) {
  const expected = generateOrderOtp(orderCode);
  const cleaned = String(providedOtp || '').replace(/\D/g, '');
  if (cleaned.length !== 4) return false;
  return safeEqualStrings(expected, cleaned);
}

function ensureDataDir() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch {
    // Read-only FS fallback handled in memory
  }
}

let memoryStore = { tracking: {}, demoOrders: null };

export function readTrackingStore() {
  try {
    if (fs.existsSync(TRACKING_FILE)) {
      const raw = fs.readFileSync(TRACKING_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        memoryStore = {
          tracking: parsed.tracking || {},
          demoOrders: parsed.demoOrders || null,
        };
      }
    }
  } catch {
    // Use memoryStore
  }
  return memoryStore;
}

function writeTrackingStore(next) {
  memoryStore = next;
  try {
    ensureDataDir();
    fs.writeFileSync(TRACKING_FILE, JSON.stringify(next, null, 2), 'utf8');
  } catch {
    // Ignore write failure on serverless/read-only FS
  }
}

export function updateTrackingEntry(orderCode, patch) {
  const code = String(orderCode || '').trim().toUpperCase();
  const store = readTrackingStore();
  const prev = store.tracking[code] || {};
  const nextEntry = {
    ...prev,
    ...patch,
    updated_at: new Date().toISOString(),
  };
  const nextStore = {
    ...store,
    tracking: {
      ...store.tracking,
      [code]: nextEntry,
    },
  };
  writeTrackingStore(nextStore);
  return nextEntry;
}

export function getDemoSeedOrders() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === '1') return [];
  const store = readTrackingStore();
  if (Array.isArray(store.demoOrders) && store.demoOrders.length > 0) {
    return store.demoOrders;
  }

  const seeded = [
    {
      id: 'demo-ord-1',
      order_code: 'APF-900101',
      status: 'Out for Delivery',
      customer_name: 'Ramesh Reddy (Demo)',
      customer_phone: '9876543210',
      customer_email: 'demo.customer@example.com',
      shipping_address: 'Plot 14, Near Clock Tower Road',
      city: 'Mahbubnagar',
      state: 'Telangana',
      pincode: '509001',
      delivery_date: 'Today (Morning)',
      delivery_time: '8:00 AM - 11:00 AM',
      payment_method: 'UPI_QR',
      total_packs: 2,
      subtotal: 730,
      shipping_fee: 0,
      total_amount: 730,
      items: [
        {
          id: 'preview-30',
          title: 'Pack of 30 Eggs',
          piece_count: 30,
          price: 510,
          image_url: '/images/clean-30.jpg',
          qty: 1,
        },
        {
          id: 'preview-12',
          title: 'Pack of 12 Eggs',
          piece_count: 12,
          price: 220,
          image_url: '/images/clean-12.jpg',
          qty: 1,
        },
      ],
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      _demo: true,
    },
    {
      id: 'demo-ord-2',
      order_code: 'APF-900102',
      status: 'Packed at Farm',
      customer_name: 'Lakshmi Devi (Demo)',
      customer_phone: '9848011223',
      customer_email: 'demo.family@example.com',
      shipping_address: 'H.No 4-2-18, Shah Saheb Gutta',
      city: 'Mahbubnagar',
      state: 'Telangana',
      pincode: '509002',
      delivery_date: 'Today (Evening)',
      delivery_time: '4:00 PM - 7:00 PM',
      payment_method: 'PAY_ON_DELIVERY',
      total_packs: 1,
      subtotal: 420,
      shipping_fee: 0,
      total_amount: 420,
      items: [
        {
          id: 'preview-24',
          title: 'Pack of 24 Eggs',
          piece_count: 24,
          price: 420,
          image_url: '/images/clean-24.jpg',
          qty: 1,
        },
      ],
      created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      _demo: true,
    },
    {
      id: 'demo-ord-3',
      order_code: 'APF-900103',
      status: 'Delivered',
      customer_name: 'Suresh Kumar (Demo)',
      customer_phone: '9000112233',
      customer_email: 'demo.repeat@example.com',
      shipping_address: 'Flat 202, Marlu Residency, Near SBI',
      city: 'Mahbubnagar',
      state: 'Telangana',
      pincode: '509002',
      delivery_date: 'Yesterday',
      delivery_time: '8:00 AM - 11:00 AM',
      payment_method: 'UPI_QR',
      total_packs: 1,
      subtotal: 510,
      shipping_fee: 0,
      total_amount: 510,
      items: [
        {
          id: 'preview-30',
          title: 'Pack of 30 Eggs',
          piece_count: 30,
          price: 510,
          image_url: '/images/clean-30.jpg',
          qty: 1,
        },
      ],
      created_at: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
      _demo: true,
    },
  ];

  // Seed default midpoint tracking for the active out-for-delivery demo order
  const dest1 = getEstimatedDestCoords(seeded[0]);
  const nextTracking = {
    ...store.tracking,
    'APF-900101': store.tracking['APF-900101'] || {
      agent_name: 'Prakash (Rider 1)',
      agent_phone: '7013983301',
      agent_lat: Number(((FARM_COORDS.lat + dest1.lat) / 2).toFixed(5)),
      agent_lng: Number(((FARM_COORDS.lng + dest1.lng) / 2).toFixed(5)),
      progress: 55,
      otp_verified: false,
      updated_at: new Date().toISOString(),
    },
    'APF-900103': store.tracking['APF-900103'] || {
      agent_name: 'Prakash (Rider 1)',
      agent_phone: '7013983301',
      progress: 100,
      otp_verified: true,
      delivered_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    },
  };

  writeTrackingStore({ tracking: nextTracking, demoOrders: seeded });
  return seeded;
}

export function updateDemoOrderStatus(orderIdOrCode, status) {
  const store = readTrackingStore();
  if (!Array.isArray(store.demoOrders)) return false;
  let updated = false;
  const nextOrders = store.demoOrders.map((ord) => {
    if (ord.id === orderIdOrCode || ord.order_code === orderIdOrCode) {
      updated = true;
      return { ...ord, status };
    }
    return ord;
  });
  if (updated) {
    writeTrackingStore({ ...store, demoOrders: nextOrders });
  }
  return updated;
}

export function mergeOrderWithTracking(order, { includeOtp = false } = {}) {
  const code = String(order?.order_code || '').trim().toUpperCase();
  const store = readTrackingStore();
  const t = store.tracking[code] || {};
  const dest = getEstimatedDestCoords(order);
  const effectiveStatus = t.status_override || order?.status || 'Order Placed';

  const defaultProgress =
    effectiveStatus === 'Delivered'
      ? 100
      : effectiveStatus === 'Out for Delivery'
      ? 55
      : effectiveStatus === 'Packed at Farm'
      ? 15
      : 0;

  const progress =
    typeof t.progress === 'number'
      ? Math.max(0, Math.min(100, t.progress))
      : defaultProgress;

  const ratio = progress / 100;
  const fallbackLat = FARM_COORDS.lat + (dest.lat - FARM_COORDS.lat) * ratio;
  const fallbackLng = FARM_COORDS.lng + (dest.lng - FARM_COORDS.lng) * ratio;

  const result = {
    ...order,
    status: effectiveStatus,
    tracking: {
      agent_name: t.agent_name || 'Arogya Farm Rider',
      agent_phone: t.agent_phone || '7013983301',
      agent_lat: typeof t.agent_lat === 'number' ? t.agent_lat : Number(fallbackLat.toFixed(5)),
      agent_lng: typeof t.agent_lng === 'number' ? t.agent_lng : Number(fallbackLng.toFixed(5)),
      progress,
      otp_verified: Boolean(t.otp_verified || effectiveStatus === 'Delivered'),
      delivered_at: t.delivered_at || null,
      note: t.note || '',
      updated_at: t.updated_at || order?.created_at || new Date().toISOString(),
      farm_coords: FARM_COORDS,
      dest_coords: dest,
    },
  };

  if (includeOtp) {
    result.delivery_otp = generateOrderOtp(code);
  }
  return result;
}

export function getDemoAdminFallbacks() {
  return {
    packs: DEFAULT_PACKS,
    slots: [
      { id: 'slot-1', delivery_date: 'Today (Morning)', time_window: '8:00 AM - 11:00 AM', is_active: true },
      { id: 'slot-2', delivery_date: 'Today (Evening)', time_window: '4:00 PM - 7:00 PM', is_active: true },
    ],
    siteContent: [
      { key: 'pan_india_shipping', label: 'Pan-India Shipping Fee (₹)', value: '60' },
      { key: 'gst_fssai_number', label: 'FSSAI / GST Label', value: 'FSSAI: Pending Verification | HSN: 0407 (0% GST)' },
      { key: 'feature_store_open', label: 'Online Store Open', value: 'true' },
      { key: 'feature_cod', label: 'Pay on Delivery (COD)', value: 'true' },
      { key: 'feature_online_pay', label: 'Online Razorpay Payment', value: 'true' },
      { key: 'feature_app_banner', label: 'Mobile App Banner', value: 'true' },
      { key: 'playstore_status', label: 'Google Play Status', value: 'coming_soon' },
    ],
    pages: [],
    addresses: [DEFAULT_FARM_ADDRESS],
  };
}

