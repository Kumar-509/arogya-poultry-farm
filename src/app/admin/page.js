'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DeliveryMap from '@/components/DeliveryMap';
import {
  ALL_ORDER_STATUSES,
  buildWhatsAppUrl,
  formatINR,
} from '@/lib/constants';
import { useToast } from '@/context/ToastContext';
import {
  IconClose,
  IconMapPin,
  IconShield,
  IconTrash,
  IconTruck,
  IconWhatsApp,
} from '@/components/Icons';

export default function AdminDashboard() {
  const { showToast } = useToast();

  const [checking, setChecking] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [pin, setPin] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState('orders');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('All');
  const [inspectOrder, setInspectOrder] = useState(null);
  const [assignDraft, setAssignDraft] = useState({ name: 'Prakash (Rider 1)', phone: '7013983301' });

  const [packs, setPacks] = useState([]);
  const [slots, setSlots] = useState([]);
  const [siteContent, setSiteContent] = useState([]);
  const [pages, setPages] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);

  const [newSlot, setNewSlot] = useState({ delivery_date: '', time_window: '' });
  const [newAddr, setNewAddr] = useState({ branch_name: '', full_address: '', phone: '' });
  const [newPage, setNewPage] = useState({
    title: '',
    category: 'Health Benefits',
    summary: '',
    body: '',
    cover_image: '',
  });

  const loadAll = useCallback(async () => {
    const res = await fetch('/api/admin/data', { cache: 'no-store' });
    if (res.status === 401) {
      setUnlocked(false);
      return;
    }
    if (!res.ok) {
      showToast('Failed to load admin data.', 'error');
      return;
    }
    const data = await res.json();
    setDemoMode(Boolean(data.demoMode));
    setPacks(data.packs || []);
    setSlots(data.slots || []);
    setSiteContent(data.siteContent || []);
    setPages(data.pages || []);
    setAddresses(data.addresses || []);
    setOrders(data.orders || []);
  }, [showToast]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin-auth', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        if (d.authenticated) {
          setUnlocked(true);
          loadAll();
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [loadAll]);

  async function runAction(action, payload, successMsg) {
    const res = await fetch('/api/admin/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    });
    if (res.status === 401) {
      setUnlocked(false);
      showToast('Session expired. Please sign in again.', 'error');
      return false;
    }
    const data = await res.json();
    if (!data.success) {
      showToast(data.message || 'Action failed.', 'error');
      return false;
    }
    if (successMsg) showToast(successMsg);
    await loadAll();
    return true;
  }

  async function loginAdmin(e) {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPin('');
        setUnlocked(true);
        await loadAll();
        showToast('Admin console unlocked');
      } else {
        setLoginError(data.message || 'Invalid Admin PIN.');
      }
    } catch {
      setLoginError('Network error. Please try again.');
    } finally {
      setLoggingIn(false);
    }
  }

  async function logoutAdmin() {
    await fetch('/api/admin-auth', { method: 'DELETE' });
    setUnlocked(false);
    setOrders([]);
    setPacks([]);
    showToast('Signed out of Admin Console');
  }

  function exportBackup() {
    const blob = new Blob(
      [JSON.stringify({ packs, slots, orders, pages, addresses, siteContent }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arogya-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded');
  }

  function openInspector(ord) {
    setInspectOrder(ord);
    setAssignDraft({
      name: ord.tracking?.agent_name || 'Prakash (Rider 1)',
      phone: ord.tracking?.agent_phone || '7013983301',
    });
  }

  if (checking) {
    return (
      <div className="container section-pad narrow-container">
        <div className="skeleton" style={{ height: '240px' }} />
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="container section-pad" style={{ maxWidth: '440px' }}>
        <form onSubmit={loginAdmin} className="surface-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <div className="trust-icon">
              <IconShield size={20} />
            </div>
            <div>
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                Secure Console
              </span>
              <h1 className="display-md" style={{ fontSize: '1.35rem' }}>
                Arogya Admin Login
              </h1>
            </div>
          </div>

          <p className="muted-copy" style={{ fontSize: '0.86rem', marginBottom: '18px' }}>
            Enter your server-configured Admin PIN to manage packs, orders, delivery agents, slots, and site content.
          </p>

          {loginError && <div className="form-error">{loginError}</div>}

          <div className="form-group">
            <label htmlFor="admin-pin">Admin PIN</label>
            <input
              id="admin-pin"
              type="password"
              required
              autoComplete="current-password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter PIN"
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%' }}
            disabled={loggingIn}
          >
            {loggingIn ? 'Verifying...' : 'Unlock Admin Console'}
          </button>
        </form>
      </div>
    );
  }

  const activeInspect = inspectOrder
    ? orders.find((o) => o.order_code === inspectOrder.order_code) || inspectOrder
    : null;

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const activeOrderCount = orders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
  ).length;
  const totalPacksSold = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + Number(o.total_packs || 0), 0);
  const lowStockCount = packs.filter((p) => p.stock !== null && Number(p.stock) <= 5).length;

  const filteredOrders = orders.filter((ord) => {
    const matchesStatus = orderFilter === 'All' || ord.status === orderFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      String(ord.order_code || '').toLowerCase().includes(q) ||
      String(ord.customer_name || '').toLowerCase().includes(q) ||
      String(ord.customer_phone || '').toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const trackingBase =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  return (
    <div className="container section-pad">
      <div className="admin-portal-link"><a href="/delivery" className="btn-outline">Delivery Agent Portal</a></div>
      {/* Order Inspector Modal: Map + Agent Dispatch + OTP + WhatsApp Share */}
      {activeInspect && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`Manage Order ${activeInspect.order_code}`}
          onClick={() => setInspectOrder(null)}
        >
          <div
            className="modal-box"
            style={{ maxWidth: '720px', textAlign: 'left', borderTopColor: 'var(--forest)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <div>
                <span className="eyebrow" style={{ marginBottom: '2px' }}>Order Inspector</span>
                <h2 className="display-md">{activeInspect.order_code} — {activeInspect.customer_name}</h2>
              </div>
              <button
                type="button"
                className="icon-close-btn"
                aria-label="Close inspector"
                onClick={() => setInspectOrder(null)}
              >
                <IconClose size={18} />
              </button>
            </div>

            <DeliveryMap order={activeInspect} height={240} compact />

            {activeInspect.delivery_otp && (
              <div className="otp-banner">
                <div>
                  <strong style={{ color: '#8A4F07', display: 'block', fontSize: '0.84rem' }}>
                    Customer Delivery OTP (Admin Assist)
                  </strong>
                  <span className="muted-copy" style={{ fontSize: '0.78rem' }}>
                    Delivery agent must enter this code to close the order.
                  </span>
                </div>
                <span className="otp-code-display">{activeInspect.delivery_otp}</span>
              </div>
            )}

            <div
              style={{
                background: 'var(--canvas)',
                padding: '14px',
                borderRadius: 'var(--r-md)',
                border: '1px solid var(--border)',
                marginBottom: '14px',
              }}
            >
              <strong style={{ display: 'block', marginBottom: '8px', color: 'var(--forest-deep)', fontSize: '0.9rem' }}>
                Assign Delivery Agent &amp; Dispatch
              </strong>
              <div className="grid-2" style={{ gap: '10px' }}>
                <input
                  placeholder="Rider Name"
                  value={assignDraft.name}
                  onChange={(e) => setAssignDraft({ ...assignDraft, name: e.target.value })}
                  style={{ padding: '10px 12px', fontSize: '16px', borderRadius: 'var(--r-sm)', border: '1.5px solid var(--border-strong)' }}
                />
                <input
                  placeholder="Rider Phone"
                  value={assignDraft.phone}
                  onChange={(e) => setAssignDraft({ ...assignDraft, phone: e.target.value })}
                  style={{ padding: '10px 12px', fontSize: '16px', borderRadius: 'var(--r-sm)', border: '1.5px solid var(--border-strong)' }}
                />
              </div>
              <div className="btn-row" style={{ marginTop: '10px' }}>
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  onClick={() =>
                    runAction(
                      'assign_agent',
                      {
                        order_code: activeInspect.order_code,
                        agent_name: assignDraft.name,
                        agent_phone: assignDraft.phone,
                        dispatch: false,
                      },
                      'Agent assigned'
                    )
                  }
                >
                  Assign Rider
                </button>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() =>
                    runAction(
                      'assign_agent',
                      {
                        order_code: activeInspect.order_code,
                        agent_name: assignDraft.name,
                        agent_phone: assignDraft.phone,
                        dispatch: true,
                      },
                      `${activeInspect.order_code} dispatched!`
                    )
                  }
                >
                  <IconTruck size={15} /> Dispatch Order Now
                </button>
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${activeInspect.customer_name}! Your Arogya Eggs order ${activeInspect.order_code} is ${activeInspect.status}.\nTrack live map: ${trackingBase}/profile?track=${activeInspect.order_code}\nDoorstep Delivery OTP: ${activeInspect.delivery_otp}\n(Share this OTP only with our rider at delivery.)`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-forest btn-sm"
                >
                  <IconWhatsApp size={15} /> Share Map &amp; OTP
                </a>
                <button
                  type="button"
                  className="btn-outline btn-sm"
                  onClick={() => window.print()}
                >
                  Print Packing Slip
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        <div>
          <span className="eyebrow" style={{ marginBottom: '2px' }}>
            Management Console
          </span>
          <h1 className="display-lg">Arogya Admin Control</h1>
        </div>
        <div className="btn-row">
          <Link href="/delivery" className="btn-outline btn-sm">
            <IconTruck size={15} /> Rider Portal
          </Link>
          <button type="button" className="btn-outline btn-sm" onClick={exportBackup}>
            Download JSON Backup
          </button>
          <button type="button" className="btn-forest btn-sm" onClick={logoutAdmin}>
            Sign Out Safely
          </button>
        </div>
      </div>

      {demoMode && (
        <div className="demo-pill-banner">
          Supabase connection is offline — showing sample orders &amp; catalog so you can test order management, dispatch, maps, and OTP flows immediately.
        </div>
      )}

      {/* KPI Summary Row */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Revenue</div>
          <div className="kpi-value">{formatINR(totalRevenue)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Active Orders</div>
          <div className="kpi-value">{activeOrderCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Packs Sold</div>
          <div className="kpi-value">{totalPacksSold}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Low Stock Packs</div>
          <div className="kpi-value" style={{ color: lowStockCount > 0 ? 'var(--yolk)' : 'var(--forest-deep)' }}>
            {lowStockCount}
          </div>
        </div>
      </div>

      <div className="admin-tabs">
        <button type="button" className={`tab-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
          1. Orders ({orders.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'packs' ? 'active' : ''}`} onClick={() => setTab('packs')}>
          2. Packs &amp; Stock
        </button>
        <button type="button" className={`tab-btn ${tab === 'slots' ? 'active' : ''}`} onClick={() => setTab('slots')}>
          3. Delivery Slots
        </button>
        <button type="button" className={`tab-btn ${tab === 'content' ? 'active' : ''}`} onClick={() => setTab('content')}>
          4. Content &amp; Blogs
        </button>
        <button type="button" className={`tab-btn ${tab === 'locks' ? 'active' : ''}`} onClick={() => setTab('locks')}>
          5. Feature Locks
        </button>
      </div>

      {tab === 'orders' && (
        <div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
            <input
              placeholder="Search order code, name, or phone..."
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              style={{
                flex: '1 1 260px',
                padding: '10px 14px',
                fontSize: '16px',
                borderRadius: 'var(--r-sm)',
                border: '1.5px solid var(--border-strong)',
                background: 'var(--surface)',
              }}
            />
            <select
              value={orderFilter}
              onChange={(e) => setOrderFilter(e.target.value)}
              style={{
                padding: '10px 36px 10px 14px',
                fontSize: '16px',
                borderRadius: 'var(--r-sm)',
                border: '1.5px solid var(--border-strong)',
                backgroundColor: 'var(--surface)',
              }}
            >
              <option>All</option>
              {ALL_ORDER_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="surface-card centered-card">
              <p className="muted-copy">No matching orders found.</p>
            </div>
          ) : (
            <div className="auto-grid">
              {filteredOrders.map((ord) => (
                <div key={ord.id || ord.order_code} className="surface-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <strong style={{ color: 'var(--forest-deep)' }}>{ord.order_code}</strong>
                    <span className={`status-chip ${ord.status === 'Delivered' ? '' : 'warn'}`}>
                      {ord.status}
                    </span>
                  </div>
                  <div className="text-forest-accent" style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: '6px' }}>
                    {formatINR(ord.total_amount)} • {ord.payment_method} • {ord.total_packs} pack(s)
                  </div>
                  <div style={{ fontWeight: 600 }}>
                    {ord.customer_name} (
                    <a href={`tel:${ord.customer_phone}`} className="link-inline" style={{ fontSize: '0.88rem' }}>
                      {ord.customer_phone}
                    </a>
                    )
                  </div>
                  <div className="muted-copy" style={{ fontSize: '0.82rem', margin: '4px 0 10px' }}>
                    {ord.shipping_address}, {ord.city} - {ord.pincode}
                    <br />
                    Slot: {ord.delivery_date} ({ord.delivery_time})
                    <br />
                    Rider: <strong>{ord.tracking?.agent_name || 'Unassigned'}</strong>
                    {ord.delivery_otp && (
                      <> • OTP: <strong>{ord.delivery_otp}</strong></>
                    )}
                  </div>

                  <div style={{ display: 'grid', gap: '8px' }}>
                    <select
                      value={ord.status}
                      aria-label={`Update status for ${ord.order_code}`}
                      onChange={(e) =>
                        runAction(
                          'update_order_status',
                          { id: ord.id, order_code: ord.order_code, status: e.target.value },
                          `${ord.order_code} marked as ${e.target.value}`
                        )
                      }
                      style={{
                        width: '100%',
                        padding: '10px 36px 10px 12px',
                        borderRadius: 'var(--r-sm)',
                        border: '1.5px solid var(--border-strong)',
                      }}
                    >
                      {ALL_ORDER_STATUSES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>

                    <div className="btn-row" style={{ gap: '8px' }}>
                      <button
                        type="button"
                        className="btn-primary btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => openInspector(ord)}
                      >
                        <IconMapPin size={14} /> Map &amp; Dispatch
                      </button>
                      <a
                        href={buildWhatsAppUrl(
                          `Hello ${ord.customer_name}! Your Arogya Eggs order ${ord.order_code} is ${ord.status}.\nTrack live map: ${trackingBase}/profile?track=${ord.order_code}\nDelivery OTP: ${ord.delivery_otp || ''}`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline btn-sm"
                        aria-label={`Send WhatsApp update for ${ord.order_code}`}
                      >
                        <IconWhatsApp size={15} />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'packs' && (
        <div className="grid-2">
          {packs.map((pack) => (
            <div key={pack.id} className="surface-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', gap: '10px' }}>
                <h2 className="display-md" style={{ fontSize: '1.2rem' }}>{pack.title}</h2>
                <button
                  type="button"
                  className={pack.is_unlocked ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
                  onClick={() =>
                    runAction(
                      'update_pack',
                      { ...pack, is_unlocked: !pack.is_unlocked },
                      `${pack.title} ${!pack.is_unlocked ? 'unlocked' : 'locked'}`
                    )
                  }
                >
                  {pack.is_unlocked ? 'LIVE' : 'HIDDEN'}
                </button>
              </div>
              <div className="grid-2" style={{ gap: '12px' }}>
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    value={pack.price}
                    onChange={(e) =>
                      setPacks(packs.map((p) => (p.id === pack.id ? { ...p, price: e.target.value } : p)))
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Stock Trays</label>
                  <input
                    type="number"
                    value={pack.stock}
                    onChange={(e) =>
                      setPacks(packs.map((p) => (p.id === pack.id ? { ...p, stock: e.target.value } : p)))
                    }
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Pack Photo URL</label>
                <input
                  value={pack.image_url || ''}
                  onChange={(e) =>
                    setPacks(packs.map((p) => (p.id === pack.id ? { ...p, image_url: e.target.value } : p)))
                  }
                />
              </div>
              <button
                type="button"
                className="btn-primary btn-sm"
                onClick={() => runAction('update_pack', pack, `Saved ${pack.title}`)}
              >
                Save Pack Updates
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'slots' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await runAction('create_slot', newSlot, 'Delivery slot added');
              if (ok) setNewSlot({ delivery_date: '', time_window: '' });
            }}
            className="surface-card"
          >
            <h2 className="display-md" style={{ marginBottom: '16px' }}>
              Add Delivery Slot
            </h2>
            <div className="form-group">
              <label>Delivery Date Label</label>
              <input
                required
                placeholder="e.g., Tomorrow (Morning)"
                value={newSlot.delivery_date}
                onChange={(e) => setNewSlot({ ...newSlot, delivery_date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Time Window</label>
              <input
                required
                placeholder="e.g., 8:00 AM - 12:00 PM"
                value={newSlot.time_window}
                onChange={(e) => setNewSlot({ ...newSlot, time_window: e.target.value })}
              />
            </div>
            <button type="submit" className="btn-primary">
              + Add Delivery Slot
            </button>
          </form>

          <div className="surface-card">
            <h2 className="display-md" style={{ marginBottom: '16px' }}>
              Manage Slots ({slots.length})
            </h2>
            {slots.map((s) => (
              <div
                key={s.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 0',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <div>
                  <strong>{s.delivery_date}</strong>
                  <div className="muted-copy" style={{ fontSize: '0.84rem' }}>
                    {s.time_window}
                  </div>
                </div>
                <div className="btn-row" style={{ gap: '6px' }}>
                  <button
                    type="button"
                    className={s.is_active ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
                    onClick={() =>
                      runAction('toggle_slot', { id: s.id, is_active: !s.is_active }, 'Slot updated')
                    }
                  >
                    {s.is_active ? 'Active' : 'Disabled'}
                  </button>
                  <button
                    type="button"
                    className="btn-outline btn-sm"
                    aria-label="Delete slot"
                    onClick={() => runAction('delete_slot', { id: s.id }, 'Slot removed')}
                  >
                    <IconTrash size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'content' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="surface-card">
            <h2 className="display-md" style={{ marginBottom: '16px' }}>
              Site Settings &amp; Copy
            </h2>
            {siteContent
              .filter((c) => !c.key.startsWith('feature_') && c.key !== 'playstore_status')
              .map((c) => (
                <div className="form-group" key={c.key}>
                  <label>{c.label || c.key}</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      value={c.value}
                      onChange={(e) =>
                        setSiteContent(
                          siteContent.map((x) => (x.key === c.key ? { ...x, value: e.target.value } : x))
                        )
                      }
                    />
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      onClick={() =>
                        runAction('update_setting', { key: c.key, value: c.value }, 'Setting saved live')
                      }
                    >
                      Save Setting
                    </button>
                  </div>
                </div>
              ))}
          </div>

          <div style={{ display: 'grid', gap: '20px' }}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await runAction('create_page', newPage, 'Page published');
                if (ok) {
                  setNewPage({ title: '', category: 'Health Benefits', summary: '', body: '', cover_image: '' });
                }
              }}
              className="surface-card"
            >
              <h2 className="display-md" style={{ marginBottom: '14px' }}>
                Publish Blog / Legal Page
              </h2>
              <div className="form-group">
                <label>Title</label>
                <input
                  required
                  value={newPage.title}
                  onChange={(e) => setNewPage({ ...newPage, title: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  value={newPage.category}
                  onChange={(e) => setNewPage({ ...newPage, category: e.target.value })}
                >
                  <option>Health Benefits</option>
                  <option>Egg Comparison</option>
                  <option>Recipes</option>
                  <option>Farm Story</option>
                  <option>Legal</option>
                </select>
              </div>
              <div className="form-group">
                <label>Cover Image URL (optional)</label>
                <input
                  value={newPage.cover_image}
                  onChange={(e) => setNewPage({ ...newPage, cover_image: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Summary</label>
                <input
                  required
                  value={newPage.summary}
                  onChange={(e) => setNewPage({ ...newPage, summary: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Full Body</label>
                <textarea
                  rows="4"
                  required
                  value={newPage.body}
                  onChange={(e) => setNewPage({ ...newPage, body: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-primary">
                Publish Blog Article
              </button>
            </form>

            {pages.length > 0 && (
              <div className="surface-card">
                <h3 className="display-md" style={{ fontSize: '1.15rem', marginBottom: '10px' }}>
                  Published Pages ({pages.length})
                </h3>
                {pages.map((pg) => (
                  <div
                    key={pg.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 0',
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '0.9rem' }}>{pg.title}</strong>
                      <div className="muted-copy" style={{ fontSize: '0.78rem' }}>
                        {pg.category} • /{pg.slug}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      aria-label={`Delete ${pg.title}`}
                      onClick={() => runAction('delete_page', { id: pg.id }, 'Page deleted')}
                    >
                      <IconTrash size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await runAction('create_address', newAddr, 'Address added');
                if (ok) setNewAddr({ branch_name: '', full_address: '', phone: '' });
              }}
              className="surface-card"
            >
              <h2 className="display-md" style={{ marginBottom: '14px' }}>
                Add Farm / Branch Address
              </h2>
              <div className="form-group">
                <label>Branch Name</label>
                <input
                  required
                  value={newAddr.branch_name}
                  onChange={(e) => setNewAddr({ ...newAddr, branch_name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Full Address</label>
                <input
                  required
                  value={newAddr.full_address}
                  onChange={(e) => setNewAddr({ ...newAddr, full_address: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Phone (optional)</label>
                <input
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-primary">
                + Add Farm Address
              </button>

              {addresses.length > 0 && (
                <div style={{ marginTop: '16px', display: 'grid', gap: '8px' }}>
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                        paddingTop: '8px',
                        borderTop: '1px solid var(--border)',
                        fontSize: '0.84rem',
                      }}
                    >
                      <span><strong>{addr.branch_name}</strong> — {addr.full_address}</span>
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        aria-label={`Delete ${addr.branch_name}`}
                        onClick={() => runAction('delete_address', { id: addr.id }, 'Address deleted')}
                      >
                        <IconTrash size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {tab === 'locks' && (
        <div className="surface-card" style={{ maxWidth: '680px' }}>
          <h2 className="display-md" style={{ marginBottom: '16px' }}>
            Feature Switchboard
          </h2>
          {siteContent
            .filter((c) => c.key.startsWith('feature_') || c.key === 'playstore_status')
            .map((feat) => {
              const isPlayStore = feat.key === 'playstore_status';
              const isOn = isPlayStore ? feat.value === 'live' : feat.value === 'true';
              return (
                <div
                  key={feat.key}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 0',
                    borderBottom: '1px solid var(--border)',
                    gap: '12px',
                  }}
                >
                  <div>
                    <strong>{feat.label || feat.key}</strong>
                    <div
                      style={{
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        color: isOn ? 'var(--leaf)' : '#8A4F07',
                      }}
                    >
                      {isPlayStore
                        ? isOn
                          ? 'LIVE on Google Play'
                          : 'Launching Soon'
                        : isOn
                        ? 'UNLOCKED (Visible)'
                        : 'LOCKED (Hidden)'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={isOn ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}
                    onClick={() =>
                      runAction(
                        'update_setting',
                        {
                          key: feat.key,
                          value: isPlayStore
                            ? isOn
                              ? 'coming_soon'
                              : 'live'
                            : isOn
                            ? 'false'
                            : 'true',
                        },
                        'Feature toggle updated'
                      )
                    }
                  >
                    {isOn ? 'Lock' : 'Unlock'}
                  </button>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}


