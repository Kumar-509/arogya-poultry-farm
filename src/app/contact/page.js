'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  DEFAULT_FARM_ADDRESS,
  FARM_INFO,
  buildWhatsAppUrl,
} from '@/lib/constants';
import {
  IconArrowRight,
  IconInstagram,
  IconMapPin,
  IconPhone,
  IconWhatsApp,
} from '@/components/Icons';

export default function ContactPage() {
  const [addresses, setAddresses] = useState([DEFAULT_FARM_ADDRESS]);
  const [waName, setWaName] = useState('');
  const [waPack, setWaPack] = useState('Pack of 30 Desi Eggs');
  const [waQty, setWaQty] = useState(1);
  const [waAddr, setWaAddr] = useState('');
  const [honeypot, setHoneypot] = useState('');

  useEffect(() => {
    let active = true;
    supabase
      .from('farm_addresses')
      .select('*')
      .then(({ data }) => {
        if (active && data && data.length > 0) setAddresses(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function orderViaWhatsApp(e) {
    e.preventDefault();
    if (honeypot) return;
    const text = `Hello Arogya Poultry Farm!\nName: ${waName.trim()}\nPack: ${waPack}\nQuantity: ${waQty} pack(s)\nAddress: ${waAddr.trim()}\nPlease confirm availability and delivery.`;
    window.open(buildWhatsAppUrl(text), '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="container section-pad">
      <div className="page-header">
        <span className="eyebrow">Direct Farm Desk</span>
        <h1 className="display-lg">Contact Arogya Poultry Farm</h1>
        <p>
          Order directly on WhatsApp for local Mahbubnagar delivery, recurring weekly subscriptions, or bulk orders above 5 packs.
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form onSubmit={orderViaWhatsApp} className="surface-card">
          <h2 className="display-md" style={{ marginBottom: '6px' }}>
            Quick Order via WhatsApp
          </h2>
          <p className="muted-copy" style={{ fontSize: '0.88rem', marginBottom: '20px' }}>
            Fill in your details and we will open a pre-filled message straight to our farm phone.
          </p>

          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            style={{ display: 'none' }}
            aria-hidden="true"
          />

          <div className="form-group">
            <label htmlFor="wname">Your Name *</label>
            <input
              id="wname"
              required
              placeholder="Full name"
              value={waName}
              onChange={(e) => setWaName(e.target.value)}
            />
          </div>

          <div className="grid-2" style={{ gap: '12px' }}>
            <div className="form-group">
              <label htmlFor="wpack">Pack Size</label>
              <select
                id="wpack"
                value={waPack}
                onChange={(e) => setWaPack(e.target.value)}
              >
                <option>Pack of 6 Desi Eggs</option>
                <option>Pack of 12 Desi Eggs</option>
                <option>Pack of 24 Desi Eggs</option>
                <option>Pack of 30 Desi Eggs</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="wqty">Number of Packs</label>
              <input
                id="wqty"
                type="number"
                min={1}
                max={200}
                value={waQty}
                onChange={(e) => setWaQty(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="waddr">Delivery Address *</label>
            <textarea
              id="waddr"
              rows="3"
              required
              placeholder="Area, landmark, pincode"
              value={waAddr}
              onChange={(e) => setWaAddr(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%' }}>
            <IconWhatsApp size={17} /> Order via WhatsApp <IconArrowRight size={15} />
          </button>
        </form>

        <div style={{ display: 'grid', gap: '18px' }}>
          <div className="surface-card">
            <h2 className="display-md" style={{ marginBottom: '16px' }}>
              Reach Us Directly
            </h2>

            <div style={{ display: 'grid', gap: '12px', marginBottom: '20px' }}>
              <a
                href={`tel:${FARM_INFO.phones[0]}`}
                className="option-card"
                style={{ textDecoration: 'none' }}
              >
                <div className="option-icon"><IconPhone size={18} /></div>
                <div>
                  <strong style={{ display: 'block', color: 'var(--forest-deep)' }}>
                    Phone &amp; Bulk Inquiries
                  </strong>
                  <span className="muted-copy" style={{ fontSize: '0.9rem' }}>
                    {FARM_INFO.phones.join(' / ')}
                  </span>
                </div>
              </a>

              <a
                href={FARM_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="option-card"
                style={{ textDecoration: 'none' }}
              >
                <div className="option-icon"><IconInstagram size={18} /></div>
                <div>
                  <strong style={{ display: 'block', color: 'var(--forest-deep)' }}>
                    Instagram Community
                  </strong>
                  <span className="muted-copy" style={{ fontSize: '0.9rem' }}>
                    {FARM_INFO.instagram}
                  </span>
                </div>
              </a>
            </div>

            <h3 style={{ fontSize: '0.92rem', color: 'var(--forest-deep)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Farm &amp; Operation Addresses
            </h3>
            <div style={{ display: 'grid', gap: '10px', marginBottom: '16px' }}>
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  style={{
                    background: 'var(--sage)',
                    border: '1px solid var(--sage-border)',
                    padding: '14px 16px',
                    borderRadius: 'var(--r-md)',
                  }}
                >
                  <strong
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: 'var(--forest-deep)',
                    }}
                  >
                    <IconMapPin size={15} /> {addr.branch_name}
                  </strong>
                  <p className="muted-copy" style={{ fontSize: '0.88rem', marginTop: '4px' }}>
                    {addr.full_address}
                  </p>
                </div>
              ))}
            </div>

            <a
              href={FARM_INFO.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-outline"
              style={{ width: '100%' }}
            >
              Open Mahbubnagar Farm on Google Maps <IconArrowRight size={15} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
