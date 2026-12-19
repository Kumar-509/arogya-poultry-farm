'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  DEFAULT_PACKS,
  FARM_INFO,
  buildWhatsAppUrl,
  formatINR,
  getPackImageUrl,
} from '@/lib/constants';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import {
  IconArrowRight,
  IconPhone,
  IconShield,
  IconTruck,
  IconWhatsApp,
  IconClock,
} from '@/components/Icons';

function ShopContent() {
  const searchParams = useSearchParams();
  const highlightPackId = searchParams.get('packId');
  const { cart, totalPacks, totalEggs, subtotal, updatePackQty, setDrawerOpen } = useCart();
  const { showToast } = useToast();

  const [packs, setPacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingPreview, setUsingPreview] = useState(false);
  const [storeOpen, setStoreOpen] = useState(true);
  const [showLimitPopup, setShowLimitPopup] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadShop() {
      try {
        const [packRes, openRes] = await Promise.all([
          supabase.from('egg_packs').select('*').eq('is_unlocked', true).order('sort_order'),
          supabase.from('site_content').select('value').eq('key', 'feature_store_open').single(),
        ]);
        if (!active) return;
        if (packRes.data && packRes.data.length > 0) {
          setPacks(packRes.data);
        } else {
          setPacks(DEFAULT_PACKS);
          setUsingPreview(true);
        }
        if (openRes.data?.value === 'false') setStoreOpen(false);
      } catch {
        if (!active) return;
        setPacks(DEFAULT_PACKS);
        setUsingPreview(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadShop();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!highlightPackId || loading) return;
    const el = document.getElementById(`pack-${highlightPackId}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [highlightPackId, loading]);

  useEffect(() => {
    if (!showLimitPopup) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setShowLimitPopup(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showLimitPopup]);

  function handleQty(pack, delta) {
    if (delta > 0 && pack.stock !== null && pack.stock !== undefined) {
      const existing = cart.find((i) => i.id === pack.id);
      const nextQty = (existing ? existing.qty : 0) + delta;
      if (nextQty > Number(pack.stock)) {
        showToast(`Only ${pack.stock} tray(s) currently available for ${pack.title}.`, 'error');
        return;
      }
    }
    const existingBefore = cart.find((i) => i.id === pack.id);
    const ok = updatePackQty(pack, delta);
    if (!ok) {
      setShowLimitPopup(true);
    } else if (delta > 0 && !existingBefore) {
      showToast(`Added ${pack.title} to your cart`);
    }
  }

  if (!storeOpen) {
    return (
      <div className="container section-pad narrow-container">
        <div className="surface-card centered-card">
          <span className="eyebrow">Temporarily Paused</span>
          <h1 className="display-md" style={{ marginBottom: '12px' }}>
            Online Orders Are Paused Right Now
          </h1>
          <p className="muted-copy" style={{ marginBottom: '24px' }}>
            Please call or message us on WhatsApp to reserve fresh morning trays directly at{' '}
            <strong>{FARM_INFO.phones.join(' / ')}</strong>.
          </p>
          <div className="btn-row-center">
            <a href={`tel:${FARM_INFO.primaryPhone}`} className="btn-primary">
              <IconPhone size={16} /> Call {FARM_INFO.primaryPhone}
            </a>
            <a
              href={buildWhatsAppUrl('Hello Arogya Poultry Farm, I would like to order fresh Desi Eggs.')}
              target="_blank"
              rel="noreferrer"
              className="btn-outline"
            >
              <IconWhatsApp size={16} /> WhatsApp Us
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container section-pad">
      {/* >5 PACKS BULK MODAL */}
      {showLimitPopup && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="limit-title"
          onClick={() => setShowLimitPopup(false)}
        >
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <span className="eyebrow">Bulk Order Desk</span>
            <h2 id="limit-title" className="display-md" style={{ marginBottom: '12px' }}>
              Maximum 5 Packs Per Online Order
            </h2>
            <p className="muted-copy" style={{ marginBottom: '24px' }}>
              {FARM_INFO.bulkAlertMessage}
            </p>
            <div className="btn-row-center">
              <a href={`tel:${FARM_INFO.primaryPhone}`} className="btn-primary">
                <IconPhone size={16} /> Call {FARM_INFO.primaryPhone}
              </a>
              <a
                href={buildWhatsAppUrl(
                  'Hello Arogya Poultry Farm, I would like to order more than 5 packs of Desi Eggs.'
                )}
                target="_blank"
                rel="noreferrer"
                className="btn-forest"
              >
                <IconWhatsApp size={16} /> WhatsApp Us
              </a>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setShowLimitPopup(false)}
              >
                Got It, Back to Shop
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="page-header">
        <span className="eyebrow">Farm-Direct Store</span>
        <h1 className="display-lg">Order Fresh Desi Eggs</h1>
        <p>
          100% herbal-fed, antibiotic-free eggs collected daily in Mahbubnagar. Choose up to{' '}
          {FARM_INFO.maxPacksPerOrder} packs per online order.
        </p>
        <div className="shop-meta-strip">
          <span className="meta-chip">
            <IconTruck size={14} /> Free local delivery (509001 &amp; 509002)
          </span>
          <span className="meta-chip">
            <IconClock size={14} /> Delivered within 48 hrs
          </span>
          <span className="meta-chip">
            <IconShield size={14} /> {FARM_INFO.hsnCode}
          </span>
        </div>
      </div>

      {usingPreview && (
        <div
          className="surface-card"
          style={{
            background: 'var(--yolk-soft)',
            borderColor: 'rgba(217, 130, 24, 0.35)',
            padding: '12px 18px',
            marginBottom: '24px',
            fontSize: '0.86rem',
            color: '#8A4F07',
            textAlign: 'center',
            fontWeight: 600,
          }}
        >
          Showing preview catalog — live stock &amp; pricing sync automatically when Supabase is connected.
        </div>
      )}

      {loading ? (
        <div className="grid-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="skeleton" style={{ height: '380px' }} />
          ))}
        </div>
      ) : (
        <div className="grid-4">
          {packs.map((pack) => {
            const inCart = cart.find((i) => i.id === pack.id);
            const qty = inCart ? inCart.qty : 0;
            const isHighlighted = String(highlightPackId) === String(pack.id);
            const stock =
              pack.stock !== null && pack.stock !== undefined ? Number(pack.stock) : null;
            const outOfStock = stock !== null && stock <= 0;
            const lowStock = stock !== null && stock > 0 && stock <= 5;
            const perEgg = pack.piece_count
              ? (Number(pack.price) / Number(pack.piece_count)).toFixed(1)
              : null;

            return (
              <article
                id={`pack-${pack.id}`}
                key={pack.id}
                className={`product-card ${qty > 0 ? 'selected' : ''} ${
                  isHighlighted ? 'highlighted' : ''
                }`}
              >
                <div className="product-media">
                  <img src={getPackImageUrl(pack)} alt={pack.title} />
                  {outOfStock ? (
                    <span className="stock-badge out">Sold Out</span>
                  ) : lowStock ? (
                    <span className="stock-badge low">Only {stock} left</span>
                  ) : (
                    <span className="stock-badge">Fresh Stock</span>
                  )}
                </div>

                <div className="product-body">
                  <div>
                    <h2 className="product-title">{pack.title}</h2>
                    <p className="product-sub">{pack.subtitle}</p>
                    <div className="product-price-row">
                      <span className="product-price">{formatINR(pack.price)}</span>
                      {perEgg && <span className="product-unit">₹{perEgg} / egg</span>}
                    </div>
                  </div>

                  {outOfStock ? (
                    <button type="button" className="btn-outline" disabled style={{ width: '100%' }}>
                      Currently Sold Out
                    </button>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ width: '100%' }}
                      onClick={() => handleQty(pack, 1)}
                    >
                      Add Pack to Cart
                    </button>
                  ) : (
                    <div className="stepper">
                      <button
                        type="button"
                        aria-label={`Remove one ${pack.title}`}
                        onClick={() => handleQty(pack, -1)}
                      >
                        −
                      </button>
                      <span>{qty} pack{qty > 1 ? 's' : ''}</span>
                      <button
                        type="button"
                        aria-label={`Add one ${pack.title}`}
                        onClick={() => handleQty(pack, 1)}
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* STICKY BOTTOM CHECKOUT BAR */}
      {totalPacks > 0 && (
        <div className="sticky-cart-bar">
          <div>
            <strong>
              {totalPacks} / {FARM_INFO.maxPacksPerOrder} Pack{totalPacks > 1 ? 's' : ''} Selected •{' '}
              {totalEggs} Fresh Eggs
            </strong>
            <span className="sticky-cart-sub">
              Subtotal: {formatINR(subtotal)} • Free delivery in Mahbubnagar
            </span>
          </div>
          <div className="btn-row">
            <button
              type="button"
              className="btn-outline-light"
              onClick={() => setDrawerOpen(true)}
            >
              Review My Cart
            </button>
            <Link href="/checkout" className="btn-yolk">
              Go to Checkout <IconArrowRight size={16} />
            </Link>
          </div>
        </div>
      )}

      {/* BULK ORDER CALLOUT */}
      <div className="bulk-callout">
        <div>
          <span className="eyebrow" style={{ marginBottom: '4px' }}>
            Wholesale &amp; Events
          </span>
          <h2 className="display-md" style={{ fontSize: '1.35rem' }}>
            Ordering more than 5 trays for your family, gym, or store?
          </h2>
          <p className="muted-copy" style={{ fontSize: '0.9rem', marginTop: '4px' }}>
            Contact our Mahbubnagar farm desk directly for custom morning dispatch and bulk pricing.
          </p>
        </div>
        <div className="btn-row">
          <a href={`tel:${FARM_INFO.primaryPhone}`} className="btn-outline">
            <IconPhone size={15} /> {FARM_INFO.primaryPhone}
          </a>
          <a
            href={buildWhatsAppUrl(
              'Hello Arogya Poultry Farm, I am interested in bulk Desi Egg trays (more than 5 packs).'
            )}
            target="_blank"
            rel="noreferrer"
            className="btn-forest"
          >
            <IconWhatsApp size={16} /> Order Bulk on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="container section-pad">
          <div className="grid-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="skeleton" style={{ height: '380px' }} />
            ))}
          </div>
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
