'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import DeliveryMap from '@/components/DeliveryMap';
import {
  FARM_INFO,
  ORDER_STEPS,
  buildWhatsAppUrl,
  formatINR,
} from '@/lib/constants';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import {
  IconArrowRight,
  IconCheck,
  IconCopy,
  IconPhone,
  IconTrash,
  IconWhatsApp,
} from '@/components/Icons';

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTrack = searchParams.get('track') || '';
  const { setCart } = useCart();
  const { showToast } = useToast();

  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authMsg, setAuthMsg] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('active');
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);

  // Weekly subscription planner (saved locally & activatable via WhatsApp)
  const [subPlan, setSubPlan] = useState({
    pack: 'Pack of 30 Desi Eggs',
    frequency: 'Weekly',
    slot: 'Morning (7:00 AM - 11:00 AM)',
  });

  // Add new address right inside Profile
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    full_name: '',
    phone: '',
    street_address: '',
    city: 'Mahbubnagar',
    state: 'Telangana',
    pincode: '',
  });

  // Default delivery slot & notification prefs
  const [prefSlot, setPrefSlot] = useState('Morning (7:00 AM - 11:00 AM)');
  const [prefWhatsapp, setPrefWhatsapp] = useState(true);

  // Guest quick order lookup via secure server API
  const [guestCode, setGuestCode] = useState(initialTrack);
  const [guestLoading, setGuestLoading] = useState(false);
  const [guestError, setGuestError] = useState('');
  const [guestOrder, setGuestOrder] = useState(null);

  const loadUserData = useCallback(
    async (u) => {
      try {
        const [ordRes, addrRes] = await Promise.all([
          supabase
            .from('orders')
            .select('*')
            .or(`user_id.eq.${u.id},customer_email.eq.${u.email}`)
            .order('created_at', { ascending: false }),
          supabase
            .from('user_addresses')
            .select('*')
            .eq('user_id', u.id)
            .order('created_at', { ascending: false }),
        ]);
        if (ordRes.data) {
          const enriched = await Promise.all(
            ordRes.data.map(async (ord) => {
              if (!ord?.order_code) return ord;
              try {
                const tr = await fetch(
                  `/api/track-order?code=${encodeURIComponent(ord.order_code)}`,
                  { cache: 'no-store' }
                );
                if (!tr.ok) return ord;
                const td = await tr.json();
                if (td.found && td.order) {
                  return {
                    ...ord,
                    status: td.order.status || ord.status,
                    tracking: td.order.tracking,
                    delivery_otp: td.order.delivery_otp,
                  };
                }
              } catch {
                // Keep raw order if tracking endpoint temporarily fails
              }
              return ord;
            })
          );
          setOrders(enriched);
        }
        if (addrRes.data) setAddresses(addrRes.data);
      } catch {
        showToast('Could not load account history.', 'error');
      }
    },
    [showToast]
  );

  const trackByCode = useCallback(async (rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return;
    setGuestError('');
    setGuestOrder(null);
    setGuestLoading(true);
    try {
      const res = await fetch(`/api/track-order?code=${encodeURIComponent(code)}`);
      const data = await res.json();
      if (data.found && data.order) {
        setGuestOrder(data.order);
      } else {
        setGuestError(data.message || 'No order found with that code.');
      }
    } catch {
      setGuestError('Could not look up order status. Please try again.');
    } finally {
      setGuestLoading(false);
    }
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const savedSub = localStorage.getItem('arogya_weekly_plan');
        if (savedSub) setSubPlan(JSON.parse(savedSub));
        const savedPref = localStorage.getItem('arogya_profile_prefs');
        if (savedPref) {
          const p = JSON.parse(savedPref);
          if (p.prefSlot) setPrefSlot(p.prefSlot);
          if (typeof p.prefWhatsapp === 'boolean') setPrefWhatsapp(p.prefWhatsapp);
        }
      } catch {
        // ignore
      }
    });

    if (initialTrack) {
      const t = setTimeout(() => trackByCode(initialTrack), 50);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t);
      };
    }

    return () => cancelAnimationFrame(raf);
  }, [initialTrack, trackByCode]);

  useEffect(() => {
    let active = true;
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active || !data?.user) return;
        setUser(data.user);
        setFullName(data.user.user_metadata?.full_name || '');
        loadUserData(data.user);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [loadUserData]);

  async function handleAuth(e) {
    e.preventDefault();
    setAuthMsg('');
    setAuthLoading(true);
    try {
      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) {
          setAuthMsg(error.message);
        } else if (data.user) {
          setUser(data.user);
          loadUserData(data.user);
          showToast('Account created!');
        } else {
          setAuthMsg('Check your email to confirm your account, then sign in.');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          setAuthMsg(error.message);
        } else {
          setUser(data.user);
          setFullName(data.user.user_metadata?.full_name || '');
          loadUserData(data.user);
          showToast('Welcome back!');
        }
      }
    } catch {
      setAuthMsg('Network error. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleAddAddress(e) {
    e.preventDefault();
    if (!user) return;
    const { error } = await supabase
      .from('user_addresses')
      .insert([{ ...newAddr, user_id: user.id }]);
    if (error) {
      showToast('Could not save address.', 'error');
      return;
    }
    setNewAddr({
      label: 'Home',
      full_name: '',
      phone: '',
      street_address: '',
      city: 'Mahbubnagar',
      state: 'Telangana',
      pincode: '',
    });
    setShowAddAddr(false);
    showToast('Address saved!');
    loadUserData(user);
  }

  async function deleteAddress(id) {
    const { error } = await supabase.from('user_addresses').delete().eq('id', id);
    if (error) {
      showToast('Could not remove address.', 'error');
      return;
    }
    showToast('Address removed');
    if (user) loadUserData(user);
  }

  async function updateAccount(e) {
    e.preventDefault();
    await supabase.auth.updateUser({ data: { full_name: fullName } });
    try {
      localStorage.setItem(
        'arogya_profile_prefs',
        JSON.stringify({ prefSlot, prefWhatsapp })
      );
    } catch {
      // ignore
    }
    showToast('Profile & preferences saved!');
  }

  function saveWeeklyPlan(e) {
    e.preventDefault();
    try {
      localStorage.setItem('arogya_weekly_plan', JSON.stringify(subPlan));
    } catch {
      // ignore
    }
    showToast('Weekly plan saved! Tap WhatsApp to activate.');
  }

  function handleReorder(orderItems) {
    if (Array.isArray(orderItems) && orderItems.length > 0) {
      setCart(orderItems);
      showToast('Items added back to cart!');
      router.push('/checkout');
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setOrders([]);
    setAddresses([]);
    showToast('Signed out');
  }

  function copyOtp(otp) {
    navigator.clipboard?.writeText(otp).then(
      () => showToast(`Copied Delivery OTP: ${otp}`),
      () => showToast('Copy failed — please read OTP aloud to rider.', 'error')
    );
  }

  function renderStatusBar(status) {
    const idx = Math.max(
      0,
      ORDER_STEPS.findIndex((s) => status?.toLowerCase().includes(s.toLowerCase()))
    );
    return (
      <div className="order-timeline">
        {ORDER_STEPS.map((step, i) => (
          <span key={step} className={`timeline-step ${i <= idx ? 'done' : ''}`}>
            {i < idx && <IconCheck size={12} />}
            {step}
          </span>
        ))}
      </div>
    );
  }

  function renderOrderLiveBlock(ord) {
    return (
      <div
        key={ord.order_code}
        style={{
          background: 'var(--canvas)',
          border: '1px solid var(--border-strong)',
          padding: '18px',
          borderRadius: 'var(--r-lg)',
          display: 'grid',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <strong style={{ color: 'var(--forest-deep)', fontSize: '1.05rem' }}>
              Order {ord.order_code}
            </strong>
            <div className="muted-copy" style={{ fontSize: '0.82rem' }}>
              Slot: {ord.delivery_date} ({ord.delivery_time})
            </div>
          </div>
          <strong className="text-forest-accent">
            {formatINR(ord.total_amount)} • {ord.total_packs} pack(s)
          </strong>
        </div>

        {renderStatusBar(ord.status)}

        {ord.delivery_otp && ord.status !== 'Delivered' && ord.status !== 'Cancelled' && (
          <div className="otp-banner">
            <div>
              <strong style={{ color: '#8A4F07', display: 'block', fontSize: '0.88rem' }}>
                Your Doorstep Delivery OTP
              </strong>
              <span className="muted-copy" style={{ fontSize: '0.8rem' }}>
                Share this 4-digit code only with the Arogya rider when your eggs arrive.
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="otp-code-display">{ord.delivery_otp}</span>
              <button
                type="button"
                className="btn-outline btn-sm"
                onClick={() => copyOtp(ord.delivery_otp)}
                aria-label="Copy delivery OTP"
              >
                <IconCopy size={14} />
              </button>
            </div>
          </div>
        )}

        <DeliveryMap order={ord} height={240} />

        <div className="btn-row">
          <a href={`tel:${ord.tracking?.agent_phone || FARM_INFO.primaryPhone}`} className="btn-outline btn-sm">
            <IconPhone size={14} /> Call Rider ({ord.tracking?.agent_name || 'Farm Desk'})
          </a>
          <a
            href={buildWhatsAppUrl(`Hello Arogya Poultry Farm, checking status for order ${ord.order_code}.`)}
            target="_blank"
            rel="noreferrer"
            className="btn-outline btn-sm"
          >
            <IconWhatsApp size={14} /> WhatsApp Support
          </a>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container section-pad">
        <div className="page-header">
          <span className="eyebrow">Customer Hub</span>
          <h1 className="display-lg">Live Map Tracking &amp; Customer Account</h1>
          <p>
            Track your delivery rider live on the map, view your 4-digit doorstep OTP, or sign in to manage your farm orders.
          </p>
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Guest Live Map Tracker */}
          <div className="surface-card">
            <h2 className="display-md" style={{ marginBottom: '6px' }}>
              Live Delivery Tracker
            </h2>
            <p className="muted-copy" style={{ fontSize: '0.88rem', marginBottom: '16px' }}>
              Enter your Order Code (try demo: <strong>APF-900101</strong> or <strong>APF-900102</strong>) to see live map &amp; doorstep OTP.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                trackByCode(guestCode);
              }}
              style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}
            >
              <input
                placeholder="Order Code (e.g., APF-900101)"
                value={guestCode}
                onChange={(e) => setGuestCode(e.target.value)}
                required
                aria-label="Order Code"
                style={{
                  flex: '1 1 200px',
                  padding: '11px 14px',
                  fontSize: '16px',
                  borderRadius: 'var(--r-sm)',
                  border: '1.5px solid var(--border-strong)',
                  background: 'var(--surface)',
                }}
              />
              <button type="submit" className="btn-primary" disabled={guestLoading}>
                {guestLoading ? 'Checking...' : 'Track My Order Live'}
              </button>
            </form>

            {guestError && <div className="form-error">{guestError}</div>}
            {guestOrder && renderOrderLiveBlock(guestOrder)}
          </div>

          {/* Login / Sign Up */}
          <form onSubmit={handleAuth} className="surface-card">
            <h2 className="display-md" style={{ marginBottom: '6px' }}>
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </h2>
            <p className="muted-copy" style={{ fontSize: '0.88rem', marginBottom: '18px' }}>
              Unlock loyalty stats, weekly egg subscriptions, saved addresses, and 1-tap reordering.
            </p>

            {authMsg && <div className="form-error">{authMsg}</div>}

            {authMode === 'signup' && (
              <div className="form-group">
                <label htmlFor="pname">Full Name</label>
                <input
                  id="pname"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            )}
            <div className="form-group">
              <label htmlFor="pemail">Email</label>
              <input
                id="pemail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="ppass">Password</label>
              <input
                id="ppass"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%' }}
              disabled={authLoading}
            >
              {authLoading
                ? 'Please wait...'
                : authMode === 'login'
                ? 'Sign In to My Orders'
                : 'Create Free Account'}
            </button>

            <button
              type="button"
              className="btn-outline"
              style={{ width: '100%', marginTop: '10px' }}
              onClick={() => {
                setAuthMsg('');
                setAuthMode(authMode === 'login' ? 'signup' : 'login');
              }}
            >
              {authMode === 'login'
                ? 'New customer? Create an account'
                : 'Already have an account? Sign in'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const activeOrders = orders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled');
  const pastOrders = orders.filter((o) => o.status === 'Delivered' || o.status === 'Cancelled');
  const totalEggsOrdered = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce(
      (sum, o) =>
        sum +
        (Array.isArray(o.items)
          ? o.items.reduce((s, i) => s + Number(i.qty || 0) * Number(i.piece_count || 0), 0)
          : 0),
      0
    );
  const estProteinGrams = totalEggsOrdered * 6;
  const freeDeliveries = orders.filter((o) => Number(o.shipping_fee || 0) === 0).length;
  const rewardTier =
    totalEggsOrdered >= 180
      ? 'Golden Yolk VIP'
      : totalEggsOrdered >= 60
      ? 'Regular Nest'
      : 'Fresh Starter';
  const rewardPct = Math.min(100, Math.round((totalEggsOrdered / 180) * 100));

  return (
    <div className="container section-pad">
      <div className="profile-layout">
        <aside className="surface-card">
          <span className="eyebrow" style={{ marginBottom: '4px' }}>
            {rewardTier}
          </span>
          <h2 className="display-md" style={{ fontSize: '1.3rem' }}>
            {fullName || 'Arogya Customer'}
          </h2>
          <p className="muted-copy" style={{ fontSize: '0.84rem', wordBreak: 'break-word' }}>
            {user.email}
          </p>

          <div className="profile-nav">
            <button type="button" className={`tab-btn ${activeTab === 'active' ? 'active' : ''}`} onClick={() => setActiveTab('active')}>
              Live Tracking &amp; Map ({activeOrders.length})
            </button>
            <button type="button" className={`tab-btn ${activeTab === 'past' ? 'active' : ''}`} onClick={() => setActiveTab('past')}>
              Order History ({pastOrders.length})
            </button>
            <button type="button" className={`tab-btn ${activeTab === 'rewards' ? 'active' : ''}`} onClick={() => setActiveTab('rewards')}>
              Nutrition &amp; Rewards
            </button>
            <button type="button" className={`tab-btn ${activeTab === 'subscription' ? 'active' : ''}`} onClick={() => setActiveTab('subscription')}>
              Weekly Egg Plan
            </button>
            <button type="button" className={`tab-btn ${activeTab === 'addresses' ? 'active' : ''}`} onClick={() => setActiveTab('addresses')}>
              Saved Addresses ({addresses.length})
            </button>
            <button type="button" className={`tab-btn ${activeTab === 'account' ? 'active' : ''}`} onClick={() => setActiveTab('account')}>
              Account &amp; Preferences
            </button>
            <button type="button" className="btn-outline" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </aside>

        <div>
          {activeTab === 'active' && (
            <div className="surface-card">
              <h1 className="display-md" style={{ marginBottom: '16px' }}>
                Live Order Tracking &amp; Map
              </h1>
              {activeOrders.length === 0 ? (
                <div>
                  <p className="muted-copy" style={{ marginBottom: '16px' }}>
                    You have no active orders right now. You can also track a guest order code below.
                  </p>
                  <div className="btn-row">
                    <Link href="/shop" className="btn-primary btn-sm">
                      Order Fresh Eggs <IconArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '18px' }}>
                  {activeOrders.map((ord) => renderOrderLiveBlock(ord))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'past' && (
            <div className="surface-card">
              <h1 className="display-md" style={{ marginBottom: '16px' }}>
                Order History
              </h1>
              {pastOrders.length === 0 ? (
                <p className="muted-copy">No completed orders yet.</p>
              ) : (
                <div style={{ display: 'grid', gap: '12px' }}>
                  {pastOrders.map((ord) => (
                    <div
                      key={ord.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px',
                        padding: '16px',
                        background: 'var(--canvas)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--r-md)',
                      }}
                    >
                      <div>
                        <strong>{ord.order_code}</strong> • {formatINR(ord.total_amount)}
                        <div className="muted-copy" style={{ fontSize: '0.84rem' }}>
                          {ord.total_packs} pack(s) • {ord.status}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-primary btn-sm"
                        onClick={() => handleReorder(ord.items)}
                      >
                        Reorder This Tray
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'rewards' && (
            <div className="surface-card">
              <h1 className="display-md" style={{ marginBottom: '16px' }}>
                Family Nutrition &amp; Loyalty Rewards
              </h1>

              <div className="loyalty-banner">
                <div>
                  <span className="eyebrow eyebrow-light" style={{ marginBottom: '4px' }}>
                    Current Member Tier
                  </span>
                  <h2 style={{ fontFamily: 'var(--font-display), Georgia, serif', fontSize: '1.8rem' }}>
                    {rewardTier}
                  </h2>
                  <p style={{ color: '#D2E3D7', fontSize: '0.86rem' }}>
                    {totalEggsOrdered >= 180
                      ? 'You have unlocked priority morning slot access & VIP bulk offers!'
                      : `${180 - totalEggsOrdered} more eggs to reach Golden Yolk VIP status.`}
                  </p>
                </div>
                <div>
                  <strong style={{ fontSize: '0.82rem', color: '#F8D48B' }}>
                    {rewardPct}% to VIP
                  </strong>
                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{ width: `${rewardPct}%` }} />
                  </div>
                </div>
              </div>

              <div className="loyalty-stats-grid">
                <div className="loyalty-stat-card">
                  <strong>{totalEggsOrdered}</strong>
                  <span>Fresh Desi Eggs Ordered</span>
                </div>
                <div className="loyalty-stat-card">
                  <strong>{estProteinGrams}g</strong>
                  <span>Est. Bioavailable Protein</span>
                </div>
                <div className="loyalty-stat-card">
                  <strong>{freeDeliveries}</strong>
                  <span>Free Local Deliveries</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'subscription' && (
            <form onSubmit={saveWeeklyPlan} className="surface-card">
              <h1 className="display-md" style={{ marginBottom: '6px' }}>
                Weekly Egg Subscription Planner
              </h1>
              <p className="muted-copy" style={{ fontSize: '0.88rem', marginBottom: '18px' }}>
                Never run out of morning nutrition — configure your family schedule and activate it directly on WhatsApp.
              </p>

              <div className="grid-2" style={{ gap: '12px' }}>
                <div className="form-group">
                  <label htmlFor="sub-pack">Preferred Tray</label>
                  <select
                    id="sub-pack"
                    value={subPlan.pack}
                    onChange={(e) => setSubPlan({ ...subPlan, pack: e.target.value })}
                  >
                    <option>Pack of 6 Desi Eggs</option>
                    <option>Pack of 12 Desi Eggs</option>
                    <option>Pack of 24 Desi Eggs</option>
                    <option>Pack of 30 Desi Eggs</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="sub-freq">Delivery Frequency</label>
                  <select
                    id="sub-freq"
                    value={subPlan.frequency}
                    onChange={(e) => setSubPlan({ ...subPlan, frequency: e.target.value })}
                  >
                    <option>Every 3 Days</option>
                    <option>Weekly</option>
                    <option>Bi-Weekly</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="sub-slot">Preferred Slot</label>
                <select
                  id="sub-slot"
                  value={subPlan.slot}
                  onChange={(e) => setSubPlan({ ...subPlan, slot: e.target.value })}
                >
                  <option>Morning (7:00 AM - 11:00 AM)</option>
                  <option>Evening (4:00 PM - 7:30 PM)</option>
                </select>
              </div>

              <div className="btn-row">
                <button type="submit" className="btn-primary">
                  Save Weekly Plan
                </button>
                <a
                  href={buildWhatsAppUrl(
                    `Hello Arogya Poultry Farm! Please activate my recurring egg plan:\nCustomer: ${fullName || user.email}\nPack: ${subPlan.pack}\nFrequency: ${subPlan.frequency}\nPreferred Slot: ${subPlan.slot}`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-forest"
                >
                  <IconWhatsApp size={16} /> Activate via WhatsApp
                </a>
              </div>
            </form>
          )}

          {activeTab === 'addresses' && (
            <div className="surface-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
                <h1 className="display-md">Saved Addresses</h1>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => setShowAddAddr((p) => !p)}
                >
                  {showAddAddr ? 'Cancel' : '+ Add Address'}
                </button>
              </div>

              {showAddAddr && (
                <form
                  onSubmit={handleAddAddress}
                  style={{
                    background: 'var(--canvas)',
                    padding: '16px',
                    borderRadius: 'var(--r-md)',
                    border: '1px solid var(--border)',
                    marginBottom: '16px',
                  }}
                >
                  <div className="grid-2" style={{ gap: '10px' }}>
                    <div className="form-group">
                      <label>Label</label>
                      <input value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} placeholder="Home / Office" required />
                    </div>
                    <div className="form-group">
                      <label>Pincode</label>
                      <input maxLength={6} value={newAddr.pincode} onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value.replace(/\D/g, '') })} required />
                    </div>
                  </div>
                  <div className="grid-2" style={{ gap: '10px' }}>
                    <div className="form-group">
                      <label>Full Name</label>
                      <input value={newAddr.full_name} onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label>Mobile</label>
                      <input value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Street Address &amp; Landmark</label>
                    <input value={newAddr.street_address} onChange={(e) => setNewAddr({ ...newAddr, street_address: e.target.value })} required />
                  </div>
                  <button type="submit" className="btn-primary btn-sm">
                    Save Delivery Address
                  </button>
                </form>
              )}

              {addresses.length === 0 ? (
                <p className="muted-copy">No saved addresses yet — add one above or during checkout.</p>
              ) : (
                <div style={{ display: 'grid', gap: '12px' }}>
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '16px',
                        background: 'var(--canvas)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--r-md)',
                      }}
                    >
                      <div>
                        <strong>
                          {addr.label} • {addr.full_name}
                        </strong>
                        <div className="muted-copy" style={{ fontSize: '0.86rem' }}>
                          {addr.street_address}, {addr.city}, {addr.state} - {addr.pincode}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        onClick={() => deleteAddress(addr.id)}
                        aria-label={`Delete ${addr.label} address`}
                      >
                        <IconTrash size={14} /> Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'account' && (
            <form onSubmit={updateAccount} className="surface-card">
              <h1 className="display-md" style={{ marginBottom: '16px' }}>
                Account &amp; Delivery Preferences
              </h1>
              <div className="form-group">
                <label htmlFor="accName">Full Name</label>
                <input
                  id="accName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="accEmail">Email</label>
                <input id="accEmail" disabled value={user.email} />
              </div>
              <div className="form-group">
                <label htmlFor="prefSlot">Preferred Delivery Window</label>
                <select
                  id="prefSlot"
                  value={prefSlot}
                  onChange={(e) => setPrefSlot(e.target.value)}
                >
                  <option>Morning (7:00 AM - 11:00 AM)</option>
                  <option>Evening (4:00 PM - 7:30 PM)</option>
                </select>
              </div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '18px',
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={prefWhatsapp}
                  onChange={(e) => setPrefWhatsapp(e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--leaf)' }}
                />
                Receive order updates &amp; OTP notifications via WhatsApp
              </label>
              <button type="submit" className="btn-primary">
                Save My Preferences
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="container section-pad">
          <div className="skeleton" style={{ height: '320px' }} />
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
