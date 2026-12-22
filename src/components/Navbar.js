'use client';

import SiteImage from '@/components/SiteImage';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FARM_INFO } from '@/lib/constants';
import { useCart } from '@/context/CartContext';
import { IconCart, IconClose, IconMenu, IconUser, IconTruck } from '@/components/Icons';

const NAV_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop' },
  { href: '/about', label: 'About Us' },
  { href: '/blogs', label: 'Journal' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { totalPacks, setDrawerOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div className="announcement-bar">
        <div className="container announcement-inner">
          <span className="announcement-item">
            <IconTruck size={14} />
            Free home delivery in Mahbubnagar ({FARM_INFO.freeDeliveryPincodes.join(' & ')})
          </span>
          <span className="announcement-dot" aria-hidden="true">•</span>
          <span className="announcement-item announcement-hide-mobile">
            Freshly laid &amp; delivered within 48 hours
          </span>
          <span className="announcement-dot announcement-hide-mobile" aria-hidden="true">•</span>
          <a href={`tel:${FARM_INFO.primaryPhone}`} className="announcement-link">
            Bulk Orders (&gt;5 packs): {FARM_INFO.primaryPhone}
          </a>
        </div>
      </div>

      <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
        <div className="container navbar-inner">
          <Link href="/" className="brand-link" onClick={() => setMenuOpen(false)}>
            <SiteImage src="/images/logo.jpg" alt={FARM_INFO.name} className="brand-logo" />
            <div className="brand-text">
              <span className="brand-name">Arogya Poultry</span>
              <span className="brand-tagline">{FARM_INFO.tagline}</span>
            </div>
          </Link>

          <nav className="nav-links" aria-label="Main Navigation">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={active ? 'nav-link active' : 'nav-link'}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="nav-actions">
            <Link
              href="/profile"
              className="icon-pill"
              aria-label="Profile"
              title="Profile"
            >
              <IconUser size={18} />
            </Link>

            <button
              type="button"
              className="icon-pill cart-pill"
              aria-label={`Open shopping cart (${totalPacks} packs)`}
              onClick={() => setDrawerOpen(true)}
            >
              <IconCart size={18} />
              {totalPacks > 0 && <span className="cart-badge">{totalPacks}</span>}
            </button>

            <Link href="/shop" className="btn-primary btn-sm nav-cta-desktop">
              Order Fresh Eggs
            </Link>

            <button
              type="button"
              className="mobile-menu-btn"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <IconClose size={20} /> : <IconMenu size={20} />}
            </button>
          </div>
        </div>

        <nav
          className={`mobile-drawer ${menuOpen ? 'open' : ''}`}
          aria-label="Mobile Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? 'drawer-link active' : 'drawer-link'}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/profile"
            className={pathname === '/profile' ? 'drawer-link active' : 'drawer-link'}
            onClick={() => setMenuOpen(false)}
          >
            Profile
          </Link>
          <div className="drawer-footer">
            <Link
              href="/shop"
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={() => setMenuOpen(false)}
            >
              Shop
            </Link>
          </div>
        </nav>
      </header>
    </>
  );
}



