'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { DEFAULT_FARM_ADDRESS, FARM_INFO } from '@/lib/constants';
import { IconInstagram, IconMapPin, IconPhone, IconShield } from '@/components/Icons';

export default function Footer() {
  const [addresses, setAddresses] = useState([DEFAULT_FARM_ADDRESS]);
  const [license, setLicense] = useState(FARM_INFO.fssaiDefault);

  useEffect(() => {
    let active = true;
    async function loadFooter() {
      try {
        const [addrRes, licRes] = await Promise.all([
          supabase.from('farm_addresses').select('*'),
          supabase
            .from('site_content')
            .select('value')
            .eq('key', 'gst_fssai_number')
            .single(),
        ]);
        if (!active) return;
        if (addrRes.data && addrRes.data.length > 0) setAddresses(addrRes.data);
        if (licRes.data?.value) setLicense(licRes.data.value);
      } catch {
        // Keep clean defaults if offline
      }
    }
    loadFooter();
    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <div className="footer-brand-head">
            <img src="/images/logo.jpg" alt={FARM_INFO.name} className="footer-logo" />
            <div>
              <h3 className="footer-brand-title">{FARM_INFO.name}</h3>
              <p className="footer-brand-tag">{FARM_INFO.tagline}</p>
            </div>
          </div>

          <p className="footer-desc">
            Raising healthy desi hens on natural herbal vegetarian feed in Mahbubnagar. Freshly collected, candled, and delivered straight to your kitchen within 48 hours.
          </p>

          <div className="footer-license">
            <IconShield size={14} />
            <span>{license}</span>
          </div>

          <div className="footer-contacts">
            <a href={`tel:${FARM_INFO.phones[0]}`} className="footer-contact-link">
              <IconPhone size={15} /> {FARM_INFO.phones[0]} / {FARM_INFO.phones[1]}
            </a>
            <a
              href={FARM_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="footer-contact-link"
            >
              <IconInstagram size={15} /> {FARM_INFO.instagram}
            </a>
          </div>
        </div>

        <div>
          <h4 className="footer-heading">Explore</h4>
          <ul className="footer-list">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/shop">Shop Fresh Eggs</Link></li>
            <li><Link href="/about">Our Farm Story</Link></li>
            <li><Link href="/blogs">Journal &amp; Recipes</Link></li>
            <li><Link href="/contact">Contact &amp; Bulk Orders</Link></li>
            <li><Link href="/profile">Track My Order</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="footer-heading">Policies &amp; Help</h4>
          <ul className="footer-list">
            <li><Link href="/pages/privacy-policy">Privacy Policy</Link></li>
            <li><Link href="/pages/terms">Terms &amp; Conditions</Link></li>
            <li><Link href="/pages/shipping-policy">Shipping &amp; Breakage Policy</Link></li>
            <li className="footer-admin-item">
              <Link href="/delivery" className="footer-admin-link">Delivery Partner Portal</Link>
            </li>
            <li>
              <Link href="/admin" className="footer-admin-link">Admin Console</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="footer-heading">Farm Locations</h4>
          <div className="footer-addresses">
            {addresses.map((addr) => (
              <div key={addr.id} className="footer-addr-card">
                <div className="footer-addr-name">
                  <IconMapPin size={14} />
                  <span>{addr.branch_name}</span>
                </div>
                <p>{addr.full_address}</p>
                {addr.phone && <small>Contact: {addr.phone}</small>}
              </div>
            ))}
            <a
              href={FARM_INFO.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="footer-map-link"
            >
              Open in Google Maps →
            </a>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {FARM_INFO.name}. All rights reserved.</span>
        <span>Mahbubnagar, Telangana • Fresh Desi Eggs</span>
      </div>
    </footer>
  );
}
