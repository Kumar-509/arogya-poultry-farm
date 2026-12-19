'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import DeliveryMap from '@/components/DeliveryMap';
import { formatINR, buildWhatsAppUrl } from '@/lib/constants';
import { useToast } from '@/context/ToastContext';
import {
  IconCheck,
  IconMapPin,
  IconPhone,
  IconTruck,
  IconWhatsApp,
  IconArrowRight,
} from '@/components/Icons';

export default function DeliveryAgentPortal() {
  const { showToast } = useToast();

  const [checking, setChecking] = useState(true);
  const [agent, setAgent] = useState(null);
  const [pin, setPin] = useState('');
  const [agentName, setAgentName] = useState('Prakash (Rider 1)');
  const [agentPhone, setAgentPhone] = useState('7013983301');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [orders, setOrders] = useState([]);
  const [demoMode, setDemoMode] = useState(false);
  const [selectedCode, setSelectedCode] = useState('');
  const [filter, setFilter] = useState('active');

  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [sliderProgress, setSliderProgress] = useState(55);
  const [updating, setUpdating] = useState(false);

  const [gpsActive, setGpsActive] = useState(false);
  const watchIdRef = useRef(null);

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/delivery/orders', { cache: 'no-store' });
      if (res.status === 401) {
        setAgent(null);
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      const list = data.orders || [];
      setOrders(list);
      setDemoMode(Boolean(data.demoMode));
      setSelectedCode((prev) => {
        if (prev && list.some((o) => o.order_code === prev)) return prev;
        const firstActive = list.find((o) => o.status !== 'Delivered' && o.status !== 'Cancelled');
        return (firstActive || list[0])?.order_code || '';
      });
    } catch {
      showToast('Could not fetch delivery queue.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    fetch('/api/agent-auth', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        if (d.authenticated && d.agent) {
          setAgent(d.agent);
          loadOrders();
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [loadOrders]);

  const selectedOrder = orders.find((o) => o.order_code === selectedCode) || null;

  function selectOrder(ord) {
    setSelectedCode(ord.order_code);
    setSliderProgress(
      typeof ord.tracking?.progress === 'number' ? ord.tracking.progress : 50
    );
    setOtpInput('');
    setOtpError('');
    setDeliveryNote(ord.tracking?.note || '');
  }

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/agent-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin, name: agentName, phone: agentPhone }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPin('');
        setAgent(data.agent);
        await loadOrders();
        showToast('Delivery shift started!');
      } else {
        setLoginError(data.message || 'Invalid Delivery Agent PIN.');
      }
    } catch {
      setLoginError('Network error. Please try again.');
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    stopGps();
    await fetch('/api/agent-auth', { method: 'DELETE' });
    setAgent(null);
    setOrders([]);
    showToast('Signed out of Delivery Portal');
  }

  function stopGps() {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGpsActive(false);
  }

  async function pushLocation(order, lat, lng, progressVal, silent = false) {
    try {
      const res = await fetch('/api/delivery/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_location',
          order_code: order.order_code,
          pincode: order.pincode,
          city: order.city,
          lat,
          lng,
          progress: progressVal,
          note: deliveryNote,
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (!silent) showToast(`Updated live route for ${order.order_code} (${progressVal}%)`);
        await loadOrders();
      }
    } catch {
      if (!silent) showToast('Could not update GPS location.', 'error');
    }
  }

  function toggleGps() {
    if (!selectedOrder) return;
    if (gpsActive) {
      stopGps();
      showToast('Live GPS paused');
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      showToast('GPS is not available on this device — use the Route Progress slider.', 'error');
      return;
    }
    setGpsActive(true);
    showToast('Live GPS tracking enabled');
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        pushLocation(
          selectedOrder,
          Number(pos.coords.latitude.toFixed(5)),
          Number(pos.coords.longitude.toFixed(5)),
          sliderProgress,
          true
        );
      },
      () => {
        stopGps();
        showToast('Location permission denied — use the Route Progress slider instead.', 'error');
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );
  }

  async function updateStatus(status, otp = '') {
    if (!selectedOrder) return;
    setOtpError('');
    setUpdating(true);
    try {
      const res = await fetch('/api/delivery/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_status',
          order_id: selectedOrder.id,
          order_code: selectedOrder.order_code,
          status,
          otp,
          note: deliveryNote,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (status === 'Delivered') {
          setOtpError(data.message || 'Invalid OTP.');
        } else {
          showToast(data.message || 'Status update failed.', 'error');
        }
        return;
      }
      setOtpInput('');
      showToast(
        status === 'Delivered'
          ? `OTP Verified! ${selectedOrder.order_code} marked Delivered.`
          : `${selectedOrder.order_code} updated to ${status}`
      );
      await loadOrders();
    } catch {
      showToast('Network error while updating status.', 'error');
    } finally {
      setUpdating(false);
    }
  }

  if (checking) {
    return (
      <div className="container section-pad narrow-container">
        <div className="skeleton" style={{ height: '260px' }} />
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="container section-pad" style={{ maxWidth: '460px' }}>
        <form onSubmit={handleLogin} className="surface-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div className="trust-icon">
              <IconTruck size={20} />
            </div>
            <div>
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                Rider Console
              </span>
              <h1 className="display-md" style={{ fontSize: '1.35rem' }}>
                Delivery Agent Login
              </h1>
            </div>
          </div>

          <p className="muted-copy" style={{ fontSize: '0.88rem', marginBottom: '18px' }}>
            Sign in to view your delivery route map, share live location, and verify customer doorstep OTPs.
          </p>

          {loginError && <div className="form-error">{loginError}</div>}

          <div className="form-group">
            <label htmlFor="ag-name">Rider Name</label>
            <input
              id="ag-name"
              required
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="ag-phone">Rider Mobile</label>
            <input
              id="ag-phone"
              type="tel"
              value={agentPhone}
              onChange={(e) => setAgentPhone(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="ag-pin">Delivery Agent PIN</label>
            <input
              id="ag-pin"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter Agent PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%' }}
            disabled={loggingIn}
          >
            {loggingIn ? 'Starting Shift...' : 'Start My Delivery Shift'}
            {!loggingIn && <IconArrowRight size={16} />}
          </button>
        </form>
      </div>
    );
  }

  const activeOrders = orders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled');
  const completedOrders = orders.filter((o) => o.status === 'Delivered');
  const visibleOrders = filter === 'active' ? activeOrders : filter === 'completed' ? completedOrders : orders;

  return (
    <div className="container section-pad">
      <div className="agent-banner">
        <div>
          <span className="eyebrow eyebrow-light" style={{ marginBottom: '4px' }}>
            Delivery Partner Window
          </span>
          <h1
            style={{
              fontFamily: 'var(--font-display), Georgia, serif',
              fontSize: 'clamp(1.55rem, 2.6vw, 2.15rem)',
            }}
          >
            Welcome, {agent.name}
          </h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
            <span className="gps-live-badge">
              <span className="gps-dot" /> {gpsActive ? 'Live GPS Sharing ON' : 'GPS Ready'}
            </span>
            <span className="gps-live-badge">
              {activeOrders.length} Active • {completedOrders.length} Delivered
            </span>
          </div>
        </div>
        <div className="btn-row">
          <button type="button" className="btn-outline-light btn-sm" onClick={loadOrders}>
            Refresh Order Queue
          </button>
          <button type="button" className="btn-yolk btn-sm" onClick={handleLogout}>
            End Shift &amp; Sign Out
          </button>
        </div>
      </div>

      {demoMode && (
        <div className="demo-pill-banner">
          Showing demo Mahbubnagar orders while Supabase is offline — full live map, GPS updates, and OTP verification work end-to-end.
        </div>
      )}

      <div className="agent-layout">
        {/* Left: Delivery Queue */}
        <div className="surface-card" style={{ padding: '18px' }}>
          <div className="admin-tabs" style={{ marginBottom: '14px' }}>
            <button
              type="button"
              className={`tab-btn ${filter === 'active' ? 'active' : ''}`}
              onClick={() => setFilter('active')}
            >
              Active ({activeOrders.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${filter === 'completed' ? 'active' : ''}`}
              onClick={() => setFilter('completed')}
            >
              Done ({completedOrders.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All ({orders.length})
            </button>
          </div>

          <div style={{ display: 'grid', gap: '10px' }}>
            {visibleOrders.length === 0 ? (
              <p className="muted-copy" style={{ textAlign: 'center', padding: '20px 0' }}>
                No orders in this list.
              </p>
            ) : (
              visibleOrders.map((ord) => (
                <button
                  key={ord.order_code}
                  type="button"
                  className={`agent-list-item ${ord.order_code === selectedCode ? 'active' : ''}`}
                  onClick={() => selectOrder(ord)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                    <strong style={{ color: 'var(--forest-deep)' }}>{ord.order_code}</strong>
                    <span className={`status-chip ${ord.status === 'Delivered' ? '' : 'warn'}`}>
                      {ord.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                    {ord.customer_name} • {ord.total_packs} pack(s)
                  </div>
                  <div className="muted-copy" style={{ fontSize: '0.78rem' }}>
                    {ord.shipping_address}, {ord.pincode}
                  </div>
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--leaf)', marginTop: '2px' }}>
                    {ord.payment_method === 'PAY_ON_DELIVERY'
                      ? `Collect COD: ${formatINR(ord.total_amount)}`
                      : `Prepaid • ${formatINR(ord.total_amount)}`}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right: Active Map & OTP Confirmation */}
        {selectedOrder ? (
          <div style={{ display: 'grid', gap: '20px' }}>
            <div className="surface-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '16px',
                }}
              >
                <div>
                  <span className="eyebrow" style={{ marginBottom: '2px' }}>
                    Active Stop
                  </span>
                  <h2 className="display-md">
                    {selectedOrder.order_code} — {selectedOrder.customer_name}
                  </h2>
                  <p className="muted-copy" style={{ fontSize: '0.88rem', marginTop: '4px' }}>
                    <IconMapPin size={14} style={{ display: 'inline', verticalAlign: '-2px' }} />{' '}
                    {selectedOrder.shipping_address}, {selectedOrder.city} - {selectedOrder.pincode}
                  </p>
                </div>
                <span className={`status-chip ${selectedOrder.status === 'Delivered' ? '' : 'warn'}`}>
                  {selectedOrder.status}
                </span>
              </div>

              <div className="btn-row" style={{ marginBottom: '18px' }}>
                <a href={`tel:${selectedOrder.customer_phone}`} className="btn-primary btn-sm">
                  <IconPhone size={15} /> Call Customer
                </a>
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${selectedOrder.customer_name}, this is ${agent.name} from Arogya Poultry Farm. I am on the way with your fresh desi eggs order ${selectedOrder.order_code}. Please keep your 4-digit Delivery OTP ready.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline btn-sm"
                >
                  <IconWhatsApp size={15} /> Notify on WhatsApp
                </a>
                <button
                  type="button"
                  className={gpsActive ? 'btn-yolk btn-sm' : 'btn-forest btn-sm'}
                  onClick={toggleGps}
                >
                  <IconMapPin size={15} /> {gpsActive ? 'Stop Live GPS' : 'Share Live GPS'}
                </button>
              </div>

              <DeliveryMap order={selectedOrder} height={300} showNavButton />

              {selectedOrder.status !== 'Delivered' && (
                <div
                  style={{
                    marginTop: '18px',
                    padding: '16px',
                    borderRadius: 'var(--r-md)',
                    background: 'var(--canvas)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      color: 'var(--forest-deep)',
                      marginBottom: '8px',
                    }}
                  >
                    <span>Update Route Progress</span>
                    <span>{sliderProgress}% toward doorstep</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={95}
                    value={sliderProgress}
                    onChange={(e) => setSliderProgress(Number(e.target.value))}
                    aria-label="Delivery route progress"
                    style={{ width: '100%', accentColor: 'var(--leaf)', marginBottom: '12px' }}
                  />
                  <div className="btn-row">
                    <button
                      type="button"
                      className="btn-outline btn-sm"
                      onClick={() => pushLocation(selectedOrder, null, null, sliderProgress)}
                    >
                      Update Live Location ({sliderProgress}%)
                    </button>
                    {selectedOrder.status !== 'Out for Delivery' && (
                      <button
                        type="button"
                        className="btn-forest btn-sm"
                        disabled={updating}
                        onClick={() => updateStatus('Out for Delivery')}
                      >
                        <IconTruck size={15} /> Start Doorstep Delivery
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Doorstep Note + OTP Confirmation */}
              {selectedOrder.status === 'Delivered' ? (
                <div
                  className="otp-confirm-panel"
                  style={{ background: 'var(--sage)', borderColor: 'var(--leaf)' }}
                >
                  <strong style={{ color: 'var(--forest-deep)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <IconCheck size={17} /> Delivery Completed &amp; OTP Verified
                  </strong>
                  <p className="muted-copy" style={{ fontSize: '0.85rem', marginTop: '4px' }}>
                    Great job! Order {selectedOrder.order_code} was successfully handed over.
                  </p>
                </div>
              ) : (
                <div className="otp-confirm-panel">
                  <span className="eyebrow" style={{ marginBottom: '4px' }}>
                    Customer Doorstep Verification
                  </span>
                  <h3 style={{ fontSize: '1.08rem', color: 'var(--forest-deep)' }}>
                    Enter 4-Digit Delivery OTP to Complete
                  </h3>
                  <p className="muted-copy" style={{ fontSize: '0.84rem', marginTop: '3px' }}>
                    Ask <strong>{selectedOrder.customer_name}</strong> for the 4-digit OTP displayed inside their Profile / Order Tracker.
                  </p>

                  {selectedOrder.payment_method === 'PAY_ON_DELIVERY' && (
                    <div
                      style={{
                        marginTop: '10px',
                        padding: '8px 12px',
                        borderRadius: 'var(--r-sm)',
                        background: 'var(--yolk-soft)',
                        color: '#8A4F07',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                      }}
                    >
                      Collect {formatINR(selectedOrder.total_amount)} (Cash / UPI) before handing over eggs.
                    </div>
                  )}

                  <div className="form-group" style={{ marginTop: '12px', marginBottom: '8px' }}>
                    <label htmlFor="rider-note">Delivery Note (optional)</label>
                    <input
                      id="rider-note"
                      placeholder="e.g., Handed to family at gate"
                      value={deliveryNote}
                      onChange={(e) => setDeliveryNote(e.target.value)}
                    />
                  </div>

                  {otpError && <div className="form-error">{otpError}</div>}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      updateStatus('Delivered', otpInput);
                    }}
                    className="otp-input-row"
                  >
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="• • • •"
                      aria-label="4-digit delivery OTP"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                      required
                      className="otp-input"
                    />
                    <button
                      type="submit"
                      className="btn-primary"
                      disabled={updating || otpInput.length !== 4}
                    >
                      {updating ? 'Verifying...' : 'Confirm OTP & Deliver'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="surface-card centered-card">
            <h2 className="display-md">Select an order to view its route map</h2>
          </div>
        )}
      </div>
    </div>
  );
}
