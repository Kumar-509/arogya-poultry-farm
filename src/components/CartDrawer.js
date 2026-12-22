'use client';

import SiteImage from '@/components/SiteImage';
import { cleanDisplayText } from '@/lib/displayText';

import { useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { formatINR, getPackImageUrl } from '@/lib/constants';
import { IconArrowRight, IconClose, IconTrash, IconCart } from '@/components/Icons';

export default function CartDrawer() {
  const {
    cart,
    totalPacks,
    totalEggs,
    subtotal,
    drawerOpen,
    setDrawerOpen,
    updatePackQty,
    removePack,
  } = useCart();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;


  function handleDelta(item, delta) {
    updatePackQty(item, delta);

  }

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      onClick={() => setDrawerOpen(false)}
    >
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="cart-drawer-header">
          <div className="cart-drawer-title">
            <IconCart size={19} />
            <h2>Your Tray Cart</h2>
            {totalPacks > 0 && <span className="pill-count">{totalPacks}</span>}
          </div>
          <button
            type="button"
            className="icon-close-btn"
            aria-label="Close cart"
            onClick={() => setDrawerOpen(false)}
          >
            <IconClose size={19} />
          </button>
        </div>

        <div className="cart-drawer-body">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon">
                <IconCart size={30} />
              </div>
              <h3>Your cart is empty</h3>
              <p>Add farm-fresh, herbal-fed egg trays collected within 48 hours.</p>
              <Link
                href="/shop"
                className="btn-primary"
                onClick={() => setDrawerOpen(false)}
              >
                Shop Fresh Egg Packs <IconArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="cart-items-list">
              {cart.map((item) => (
                <div key={item.id} className="cart-item">
                  <SiteImage
                    src={getPackImageUrl(item)}
                    alt={item.title}
                    className="cart-item-img"
                  />
                  <div className="cart-item-info">
                    <div className="cart-item-top">
              <h4>{cleanDisplayText(item.title)}</h4>
                      <button
                        type="button"
                        className="cart-item-remove"
                        aria-label={`Remove ${item.title}`}
                        onClick={() => removePack(item.id)}
                      >
                        <IconTrash size={14} />
                      </button>
                    </div>
                    <div className="cart-item-meta">
                      {item.piece_count} eggs • {formatINR(item.price)} / pack
                    </div>
                    <div className="cart-item-bottom">
                      <div className="stepper stepper-sm">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.title}`}
                          onClick={() => handleDelta(item, -1)}
                        >
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.title}`}
                          onClick={() => handleDelta(item, 1)}
                        >
                          +
                        </button>
                      </div>
                      <strong className="cart-item-price">
                        {formatINR(item.qty * item.price)}
                      </strong>
                    </div>
                  </div>
                </div>
              ))}


            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-summary-row">
              <span>Total Eggs</span>
              <strong>{totalEggs} fresh eggs</strong>
            </div>
            <div className="cart-summary-row">
              <span>Mahbubnagar Delivery</span>
              <strong className="text-forest-accent">FREE (509001 / 509002)</strong>
            </div>
            <div className="cart-summary-total">
              <span>Subtotal</span>
              <strong>{formatINR(subtotal)}</strong>
            </div>
            <div className="cart-drawer-actions">
              <Link
                href="/checkout"
                className="btn-primary"
                style={{ width: '100%' }}
                onClick={() => setDrawerOpen(false)}
              >
                Checkout Fresh Eggs <IconArrowRight size={16} />
              </Link>
              <Link
                href="/shop"
                className="btn-outline"
                style={{ width: '100%' }}
                onClick={() => setDrawerOpen(false)}
              >
                Add More Egg Packs
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}




