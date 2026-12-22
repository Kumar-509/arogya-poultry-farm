'use client';

import SiteImage from '@/components/SiteImage';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { cleanDisplayText } from '@/lib/displayText';
import { FARM_INFO, formatINR, getPackImageUrl } from '@/lib/constants';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { IconArrowRight, IconCheck, IconMapPin, IconShield } from '@/components/Icons';

const DEFAULT_ADDRESS_FORM = {
  label: 'Home',
  full_name: '',
  phone: '',
  street_address: '',
  city: 'Mahbubnagar',
  state: 'Telangana',
  pincode: '',
};

const FALLBACK_SLOTS = [
  { id: 'slot-morning', delivery_date: 'Tomorrow (Morning)', time_window: '7:00 AM - 11:00 AM' },
  { id: 'slot-evening', delivery_date: 'Tomorrow (Evening)', time_window: '4:00 PM - 7:30 PM' },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, totalPacks, totalEggs, subtotal } = useCart();
  const { showToast } = useToast();

  const [user, setUser] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddrId, setSelectedAddrId] = useState('new');
  const [slots, setSlots] = useState(FALLBACK_SLOTS);
  const [selectedSlot, setSelectedSlot] = useState(
    `${FALLBACK_SLOTS[0].delivery_date} | ${FALLBACK_SLOTS[0].time_window}`
  );
  const [panIndiaShipping, setPanIndiaShipping] = useState(60);
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [newAddr, setNewAddr] = useState(DEFAULT_ADDRESS_FORM);

  useEffect(() => {
    let active = true;
    async function loadCheckout() {
      try {
        const [userRes, slotRes, shipRes] = await Promise.all([
          supabase.auth.getUser(),
          supabase.from('delivery_slots').select('*').eq('is_active', true),
          supabase.from('site_content').select('value').eq('key', 'pan_india_shipping').single(),
        ]);

        if (!active) return;

        if (slotRes.data && slotRes.data.length > 0) {
          // Deduplicate identical date + time window slots
          const seen = new Set();
          const uniqueSlots = slotRes.data.filter((s) => {
            const key = `${String(s.delivery_date || '').trim()}|${String(s.time_window || '').trim()}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
          setSlots(uniqueSlots);
          setSelectedSlot(`${uniqueSlots[0].delivery_date} | ${uniqueSlots[0].time_window}`);
        }
        if (shipRes.data?.value) setPanIndiaShipping(Number(shipRes.data.value));

        const authUser = userRes.data?.user;
        if (authUser) {
          setUser(authUser);
          setEmail(authUser.email || '');
          const { data: addrs } = await supabase
            .from('user_addresses')
            .select('*')
            .eq('user_id', authUser.id)
            .order('created_at', { ascending: false });
          if (active && addrs && addrs.length > 0) {
            setSavedAddresses(addrs);
            setSelectedAddrId(addrs[0].id);
          }
        } else {
          try {
            const guest = localStorage.getItem('arogya_guest_address');
            if (guest) {
              const parsed = JSON.parse(guest);
              if (parsed?.address) {
                setNewAddr((prev) => ({ ...prev, ...parsed.address }));
              }
              if (parsed?.email) setEmail(parsed.email);
            }
          } catch {
            // ignore corrupted guest data
          }
        }
      } catch {
        // Fallback slots remain usable
      }
    }
    loadCheckout();
    return () => {
      active = false;
    };
  }, []);

  if (totalPacks === 0) {
    return (
      <div className="container section-pad narrow-container">
        <div className="surface-card centered-card">
          <span className="eyebrow">Checkout</span>
          <h1 className="display-md" style={{ marginBottom: '12px' }}>
            Your Cart is Empty
          </h1>
          <p className="muted-copy" style={{ marginBottom: '24px' }}>
            Add fresh egg trays from the Shop before proceeding to checkout.
          </p>
          <Link href="/shop" className="btn-primary">
            Go to Shop <IconArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  const activeAddress =
    selectedAddrId === 'new'
      ? newAddr
      : savedAddresses.find((a) => a.id === selectedAddrId) || newAddr;

  const pin = String(activeAddress.pincode || '').trim();
  const isLocalFree = FARM_INFO.freeDeliveryPincodes.includes(pin);
  const shippingFee = pin.length === 6 ? (isLocalFree ? 0 : panIndiaShipping) : 0;
  const totalAmount = subtotal + shippingFee;

  async function handleContinueToPayment(e) {
    e.preventDefault();
    setErrorMsg('');

    if (
      !String(activeAddress.full_name || '').trim() ||
      !String(activeAddress.phone || '').trim() ||
      !String(activeAddress.street_address || '').trim()
    ) {
      setErrorMsg('Please complete all required name, phone, and address fields.');
      return;
    }

    const phoneDigits = String(activeAddress.phone).replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!/^\d{6}$/.test(pin)) {
      setErrorMsg('Please enter a valid 6-digit delivery pincode.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address for your order receipt.');
      return;
    }

    setSubmitting(true);
    try {
      if (selectedAddrId === 'new') {
        if (user) {
          await supabase.from('user_addresses').insert([{ ...newAddr, user_id: user.id }]);
        } else {
          localStorage.setItem(
            'arogya_guest_address',
            JSON.stringify({ email: email.trim(), address: newAddr })
          );
        }
      }

      const [delivery_date, delivery_time] = selectedSlot.split(' | ');
      const draft = {
        user_id: user?.id || null,
        customer_name: activeAddress.full_name.trim(),
        customer_phone: activeAddress.phone.trim(),
        customer_email: email.trim(),
        shipping_address: activeAddress.street_address.trim(),
        city: String(activeAddress.city || 'Mahbubnagar').trim(),
        state: String(activeAddress.state || 'Telangana').trim(),
        pincode: pin,
        delivery_date: delivery_date || 'Next Available Slot',
        delivery_time: delivery_time || 'Morning',
        items: cart,
        total_packs: totalPacks,
        subtotal,
        shipping_fee: shippingFee,
        total_amount: totalAmount,
      };

      sessionStorage.setItem('arogya_checkout_draft', JSON.stringify(draft));
      router.push('/payment');
    } catch {
      showToast('Could not save checkout details. Please try again.', 'error');
      setSubmitting(false);
    }
  }

  return (
    <div className="container section-pad">
      <div className="step-bar">
        <span className="step-pill done">
          <IconCheck size={14} /> 1. Cart
        </span>
        <span className="step-pill active">2. Delivery Details</span>
        <span className="step-pill">3. Payment</span>
      </div>

      <form onSubmit={handleContinueToPayment} className="grid-2" style={{ alignItems: 'start' }}>
        <div className="surface-card">
          <span className="eyebrow">Step 2</span>
          <h1 className="display-md" style={{ marginBottom: '20px' }}>
            Select Delivery Address
          </h1>

          {errorMsg && <div className="form-error">{errorMsg}</div>}

          {savedAddresses.length > 0 && (
            <div style={{ display: 'grid', gap: '10px', marginBottom: '16px' }}>
              {savedAddresses.map((addr) => {
                const free = FARM_INFO.freeDeliveryPincodes.includes(String(addr.pincode).trim());
                return (
                  <label
                    key={addr.id}
                    className={`option-card ${selectedAddrId === addr.id ? 'active' : ''}`}
                  >
                    <input
                      type="radio"
                      name="addrChoice"
                      checked={selectedAddrId === addr.id}
                      onChange={() => setSelectedAddrId(addr.id)}
                    />
                    <div style={{ flex: 1 }}>
                      <strong>
                        {addr.label} • {addr.full_name}
                      </strong>
                      <div className="muted-copy" style={{ fontSize: '0.86rem', marginTop: '2px' }}>
                        {addr.street_address}, {addr.city}, {addr.state} - {addr.pincode}
                      </div>
                      <div className={`pin-hint ${free ? 'free' : 'paid'}`}>
                        {free
                          ? 'Free Home Delivery (₹0)'
                          : `Pan-India Shipping (${formatINR(panIndiaShipping)})`}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          {savedAddresses.length > 0 && (
            <button
              type="button"
              className="btn-outline"
              style={{ width: '100%', marginBottom: '18px' }}
              onClick={() => setSelectedAddrId('new')}
            >
              + Add New Delivery Address
            </button>
          )}

          {selectedAddrId === 'new' && (
            <div
              style={{
                background: 'var(--canvas)',
                padding: '18px',
                borderRadius: 'var(--r-md)',
                border: '1px solid var(--border)',
                marginBottom: '18px',
              }}
            >
              <div className="grid-2" style={{ gap: '12px' }}>
                <div className="form-group">
                  <label htmlFor="alabel">Label</label>
                  <input
                    id="alabel"
                    value={newAddr.label}
                    onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                    placeholder="Home / Office"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="apin">6-Digit Pincode *</label>
                  <input
                    id="apin"
                    required
                    maxLength={6}
                    inputMode="numeric"
                    placeholder="e.g., 509002"
                    value={newAddr.pincode}
                    onChange={(e) =>
                      setNewAddr({ ...newAddr, pincode: e.target.value.replace(/\D/g, '') })
                    }
                  />
                  {pin.length === 6 && (
                    <div className={`pin-hint ${isLocalFree ? 'free' : 'paid'}`}>
                      <IconMapPin size={12} style={{ display: 'inline', verticalAlign: '-1px' }} />{' '}
                      {isLocalFree
                        ? 'Eligible for Free Local Delivery!'
                        : `Pan-India Shipping: ${formatINR(panIndiaShipping)}`}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid-2" style={{ gap: '12px' }}>
                <div className="form-group">
                  <label htmlFor="aname">Full Name *</label>
                  <input
                    id="aname"
                    required
                    value={newAddr.full_name}
                    onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="aphone">Mobile (WhatsApp) *</label>
                  <input
                    id="aphone"
                    type="tel"
                    required
                    placeholder="10-digit mobile"
                    value={newAddr.phone}
                    onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="astreet">House No, Street, Landmark *</label>
                <textarea
                  id="astreet"
                  rows="2"
                  required
                  value={newAddr.street_address}
                  onChange={(e) => setNewAddr({ ...newAddr, street_address: e.target.value })}
                />
              </div>

              <div className="grid-2" style={{ gap: '12px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="acity">City *</label>
                  <input
                    id="acity"
                    required
                    value={newAddr.city}
                    onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="astate">State *</label>
                  <input
                    id="astate"
                    required
                    value={newAddr.state}
                    onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="cemail">Email Address (Order Receipt) *</label>
            <input
              id="cemail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="cslot">Preferred Delivery Slot *</label>
            <select
              id="cslot"
              value={selectedSlot}
              onChange={(e) => setSelectedSlot(e.target.value)}
              required
            >
              {slots.map((s) => (
                <option key={s.id} value={`${s.delivery_date} | ${s.time_window}`}>
                  {s.delivery_date} — {s.time_window}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Order Summary */}
        <div className="surface-card">
          <h2 className="display-md" style={{ marginBottom: '18px' }}>
            Order Summary
          </h2>

          <div style={{ display: 'grid', gap: '12px', marginBottom: '16px' }}>
            {cart.map((item) => (
              <div
                key={item.id}
                style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
              >
                <SiteImage
                  src={getPackImageUrl(item)}
                  alt={item.title}
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '10px',
                    objectFit: 'cover',
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ fontSize: '0.92rem', display: 'block' }}>{cleanDisplayText(item.title)}</strong>
                  <span className="muted-copy" style={{ fontSize: '0.8rem' }}>
                    Qty: {item.qty} ({item.qty * item.piece_count} eggs)
                  </span>
                </div>
                <strong>{formatINR(item.qty * item.price)}</strong>
              </div>
            ))}
          </div>

          <hr className="summary-divider" />

          <div className="summary-row">
            <span className="muted-copy">Subtotal ({totalEggs} eggs)</span>
            <strong>{formatINR(subtotal)}</strong>
          </div>
          <div className="summary-row">
            <span className="muted-copy">
              Delivery ({pin.length === 6 ? (isLocalFree ? 'Mahbubnagar Free' : 'Pan-India') : 'Enter Pincode'})
            </span>
            <strong className={shippingFee === 0 ? 'text-forest-accent' : ''}>
              {shippingFee === 0 ? 'FREE (₹0)' : formatINR(shippingFee)}
            </strong>
          </div>
          <div className="summary-row">
            <span className="muted-copy">GST ({FARM_INFO.hsnCode})</span>
            <span>₹0</span>
          </div>

          <hr className="summary-divider" />

          <div className="summary-total">
            <span>Total Payable</span>
            <span>{formatINR(totalAmount)}</span>
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'Saving Details...' : 'Save & Choose Payment'}
            {!submitting && <IconArrowRight size={16} />}
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              marginTop: '14px',
              fontSize: '0.78rem',
              color: 'var(--muted)',
            }}
          >
            <IconShield size={14} /> Breakage-protected pulp tray packaging
          </div>

          <div style={{ textAlign: 'center', marginTop: '12px' }}>
            <Link href="/shop" className="link-inline" style={{ fontSize: '0.84rem' }}>
              ← Edit Packs in Shop
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}

