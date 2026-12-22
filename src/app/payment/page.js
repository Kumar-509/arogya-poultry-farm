'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { FARM_INFO, buildWhatsAppUrl, formatINR } from '@/lib/constants';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import {
  IconArrowRight,
  IconCheck,
  IconCopy,
  IconShield,
  IconWhatsApp,
  PaymentIcon,
} from '@/components/Icons';

const PAYMENT_OPTIONS = [
  { id: 'UPI_QR', label: 'UPI / Scan QR Code', desc: 'GPay, PhonePe, Paytm or scan live UPI QR' },
  { id: 'CARD', label: 'Credit / Debit Cards', desc: 'Visa, Mastercard & RuPay cards' },
  { id: 'NETBANKING', label: 'Net Banking', desc: 'SBI, HDFC, ICICI, Axis & Indian banks' },
  { id: 'PAY_ON_DELIVERY', label: 'Cash / Pay on Delivery (COD)', desc: 'Pay cash or UPI right at your doorstep' },
];

export default function PaymentPage() {
  const { clearCart } = useCart();
  const { showToast } = useToast();

  const [draft, setDraft] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const [method, setMethod] = useState('UPI_QR');
  const [onlineAllowed, setOnlineAllowed] = useState(true);
  const [codAllowed, setCodAllowed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const saved = sessionStorage.getItem('arogya_checkout_draft');
        if (saved) setDraft(JSON.parse(saved));
      } catch {
        // ignore corrupted draft
      }
      setHydrated(true);
    });

    let active = true;
    supabase
      .from('site_content')
      .select('*')
      .then(({ data }) => {
        if (!active || !data) return;
        const map = {};
        data.forEach((c) => (map[c.key] = c.value));
        const online = map.feature_online_pay !== 'false';
        const cod = map.feature_cod !== 'false';
        setOnlineAllowed(online);
        setCodAllowed(cod);
        if (!online && cod) setMethod('PAY_ON_DELIVERY');
      })
      .catch(() => {});

    return () => {
      cancelAnimationFrame(raf);
      active = false;
    };
  }, []);

  function copyOrderCode() {
    if (!confirmed?.orderCode) return;
    navigator.clipboard?.writeText(confirmed.orderCode).then(
      () => showToast(`Copied ${confirmed.orderCode}`),
      () => showToast('Copy failed — please note the order code manually.', 'error')
    );
  }

  if (confirmed) {
    return (
      <div className="container section-pad narrow-container">
        <div
          className="surface-card centered-card"
          style={{ borderTop: '6px solid var(--leaf)' }}
        >
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'var(--sage)',
              color: 'var(--leaf)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px',
            }}
          >
            <IconCheck size={28} />
          </div>

          <h1 className="display-lg" style={{ marginBottom: '10px' }}>
            Order Confirmed!
          </h1>
          <p className="muted-copy" style={{ marginBottom: '22px' }}>
            Thank you, <strong>{confirmed.customer_name}</strong>! Your fresh Eggs are reserved for{' '}
            <strong>
              {confirmed.delivery_date} ({confirmed.delivery_time})
            </strong>
            .
          </p>

          <div
            style={{
              background: 'var(--canvas)',
              border: '1px solid var(--border-strong)',
              borderRadius: 'var(--r-md)',
              padding: '18px 20px',
              textAlign: 'left',
              marginBottom: '24px',
              display: 'grid',
              gap: '8px',
              fontSize: '0.92rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="muted-copy">Order Code</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <strong style={{ color: 'var(--forest-deep)', fontSize: '1.02rem' }}>
                  {confirmed.orderCode}
                </strong>
                <button
                  type="button"
                  onClick={copyOrderCode}
                  className="btn-outline btn-sm"
                  aria-label="Copy order code"
                >
                  <IconCopy size={13} /> Copy Code
                </button>
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="muted-copy">Payment Mode</span>
              <strong>{confirmed.paymentLabel}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="muted-copy">Total Payable</span>
              <strong>{formatINR(confirmed.total_amount)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="muted-copy">Delivery Slot</span>
              <strong>{confirmed.delivery_date}</strong>
            </div>
            {confirmed.deliveryOtp && (
              <div
                style={{
                  marginTop: '6px',
                  padding: '12px 14px',
                  borderRadius: 'var(--r-sm)',
                  background: 'var(--yolk-soft)',
                  border: '1px dashed var(--yolk)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ color: '#8A4F07', fontWeight: 700, fontSize: '0.84rem' }}>
                  Delivery OTP (Share at Doorstep)
                </span>
                <strong style={{ letterSpacing: '0.2em', fontSize: '1.25rem', color: 'var(--forest-deep)' }}>
                  {confirmed.deliveryOtp}
                </strong>
              </div>
            )}
          </div>

          <div className="btn-row-center">
            <Link href="/profile" className="btn-primary">
              Track My Order Live <IconArrowRight size={16} />
            </Link>
            <a
              href={buildWhatsAppUrl(
                `Hello Arogya Poultry Farm! I just placed order ${confirmed.orderCode} for ${confirmed.total_packs} pack(s).`
              )}
              target="_blank"
              rel="noreferrer"
              className="btn-outline"
            >
              <IconWhatsApp size={16} /> Chat on WhatsApp
            </a>
            <Link href="/" className="btn-outline">
              Return to Farm Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!hydrated) {
    return (
      <div className="container section-pad">
        <div className="skeleton" style={{ height: '320px' }} />
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="container section-pad narrow-container">
        <div className="surface-card centered-card">
          <span className="eyebrow">Payment</span>
          <h1 className="display-md" style={{ marginBottom: '12px' }}>
            No Checkout Session Found
          </h1>
          <p className="muted-copy" style={{ marginBottom: '24px' }}>
            Please confirm your delivery address and time slot before selecting a payment method.
          </p>
          <Link href="/checkout" className="btn-primary">
            Return to Checkout <IconArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  const visibleOptions = PAYMENT_OPTIONS.filter((opt) =>
    opt.id === 'PAY_ON_DELIVERY' ? codAllowed : onlineAllowed
  );

  async function handlePay() {
    setErrorMsg('');
    setLoading(true);
    try {
      const isPlaceholderKey =
          process.env.NEXT_PUBLIC_DEMO_MODE === '1' ||
        !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
        process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID.includes('placeholder');

      if (method === 'PAY_ON_DELIVERY' || isPlaceholderKey) {
        const res = await fetch('/api/place-cod-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...draft,
            payment_method:
              method === 'PAY_ON_DELIVERY' ? 'PAY_ON_DELIVERY' : `DEMO_${method}`,
          }),
        });
        const data = await res.json();
        if (data.success) {
          clearCart();
          sessionStorage.removeItem('arogya_checkout_draft');
          setConfirmed({
            ...draft,
            orderCode: data.orderCode,
            deliveryOtp: data.deliveryOtp,
            paymentLabel:
              method === 'PAY_ON_DELIVERY'
                ? 'Pay on Delivery (COD)'
                : `${method} (Test Mode)`,
          });
          showToast('Order placed successfully!');
        } else {
          setErrorMsg(data.message || 'Could not place order.');
        }
        setLoading(false);
        return;
      }

      if (typeof window === 'undefined' || !window.Razorpay) {
        setErrorMsg('Payment gateway script is still loading. Please try again in a moment.');
        setLoading(false);
        return;
      }

      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: draft.items, pincode: draft.pincode }),
      });
      const orderData = await orderRes.json();
      if (!orderData.id) {
        setErrorMsg(orderData.message || 'Could not initiate online payment.');
        setLoading(false);
        return;
      }

      const methodMap = { UPI_QR: 'upi', CARD: 'card', NETBANKING: 'netbanking' };
      const rzp = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: 'INR',
        name: FARM_INFO.name,
        description: `${draft.total_packs} Egg Pack(s)`,
        order_id: orderData.id,
        config: {
          display: {
            blocks: {
              chosen: {
                name: 'Selected Payment Method',
                instruments: [{ method: methodMap[method] || 'upi' }],
              },
              other: {
                name: 'Other Methods',
                instruments: [{ method: 'upi' }, { method: 'card' }, { method: 'netbanking' }],
              },
            },
            sequence: ['block.chosen', 'block.other'],
            preferences: { show_default_blocks: false },
          },
        },
        prefill: {
          name: draft.customer_name,
          email: draft.customer_email,
          contact: draft.customer_phone,
        },
        theme: { color: '#2F6F44' },
        modal: {
          ondismiss: () => setLoading(false),
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...response, ...draft, payment_method: method }),
            });
            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              clearCart();
              sessionStorage.removeItem('arogya_checkout_draft');
              setConfirmed({
                ...draft,
                orderCode: verifyData.orderCode,
                deliveryOtp: verifyData.deliveryOtp,
                paymentLabel: method,
              });
              showToast('Payment verified & order confirmed!');
            } else {
              setErrorMsg(
                `Payment verification failed. Please contact ${FARM_INFO.primaryPhone}.`
              );
            }
          } catch {
            setErrorMsg('Network error during verification. Please contact support.');
          } finally {
            setLoading(false);
          }
        },
      });
      rzp.on('payment.failed', (resp) => {
        setErrorMsg(resp?.error?.description || 'Payment failed. Please try another method.');
        setLoading(false);
      });
      rzp.open();
    } catch {
      setErrorMsg('Network error. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="container section-pad">
      <div className="step-bar">
        <span className="step-pill done">
          <IconCheck size={14} /> 1. Cart
        </span>
        <span className="step-pill done">
          <IconCheck size={14} /> 2. Delivery Details
        </span>
        <span className="step-pill active">3. Payment</span>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="surface-card">
          <span className="eyebrow">Step 3</span>
          <h1 className="display-md" style={{ marginBottom: '20px' }}>
            Choose Payment Method
          </h1>

          {errorMsg && <div className="form-error">{errorMsg}</div>}

          <div style={{ display: 'grid', gap: '12px' }}>
            {visibleOptions.map((opt) => (
              <label
                key={opt.id}
                className={`option-card ${method === opt.id ? 'active' : ''}`}
              >
                <input
                  type="radio"
                  name="payMethod"
                  checked={method === opt.id}
                  onChange={() => setMethod(opt.id)}
                />
                <div className="option-icon">
                  <PaymentIcon id={opt.id} size={20} />
                </div>
                <div>
                  <strong style={{ color: 'var(--forest-deep)', display: 'block' }}>
                    {opt.label}
                  </strong>
                  <span className="muted-copy" style={{ fontSize: '0.84rem' }}>
                    {opt.desc}
                  </span>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="surface-card">
          <h2 className="display-md" style={{ marginBottom: '16px' }}>
            Final Order Summary
          </h2>

          <div
            style={{
              background: 'var(--canvas)',
              padding: '14px 16px',
              borderRadius: 'var(--r-md)',
              border: '1px solid var(--border)',
              fontSize: '0.88rem',
              marginBottom: '16px',
            }}
          >
            <strong>
              {draft.customer_name} • {draft.customer_phone}
            </strong>
            <div className="muted-copy" style={{ marginTop: '3px' }}>
              {draft.shipping_address}, {draft.city} - {draft.pincode}
            </div>
            <div className="text-forest-accent" style={{ fontWeight: 700, marginTop: '6px' }}>
              Slot: {draft.delivery_date} ({draft.delivery_time})
            </div>
          </div>

          <div className="summary-row">
            <span className="muted-copy">Subtotal ({draft.total_packs} pack(s))</span>
            <strong>{formatINR(draft.subtotal)}</strong>
          </div>
          <div className="summary-row">
            <span className="muted-copy">Delivery</span>
            <strong className={draft.shipping_fee === 0 ? 'text-forest-accent' : ''}>
              {draft.shipping_fee === 0 ? 'FREE (₹0)' : formatINR(draft.shipping_fee)}
            </strong>
          </div>
          <div className="summary-row">
            <span className="muted-copy">GST ({FARM_INFO.hsnCode})</span>
            <span>₹0</span>
          </div>

          <hr className="summary-divider" />

          <div className="summary-total">
            <span>Total Payable</span>
            <span>{formatINR(draft.total_amount)}</span>
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            disabled={loading || visibleOptions.length === 0}
            onClick={handlePay}
          >
            {loading
              ? 'Processing...'
              : method === 'PAY_ON_DELIVERY'
              ? `Place COD Order (${formatINR(draft.total_amount)})`
              : `Pay ${formatINR(draft.total_amount)} Securely`}
            {!loading && <IconArrowRight size={16} />}
          </button>

          <p
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontSize: '0.78rem',
              color: 'var(--muted)',
              marginTop: '14px',
            }}
          >
            <IconShield size={14} /> 100% Secure Checkout • {FARM_INFO.hsnCode}
          </p>
        </div>
      </div>
    </div>
  );
}
