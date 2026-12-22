import SiteImage from '@/components/SiteImage';
import Link from 'next/link';
import { FARM_INFO, FEED_ITEMS } from '@/lib/constants';
import { IconArrowRight, IconLeaf, IconMapPin, IconShield, IconClock } from '@/components/Icons';

export const metadata = {
  title: 'About Us',
  description:
    'Discover Arogya Poultry Farm in Mahbubnagar — bio-secure free-range poultry farming, 7-ingredient herbal vegetarian feed, and 48-hour farm-to-table egg delivery.',
};

export default function AboutPage() {
  return (
    <div>
      <section className="container section-pad">
        <div className="grid-2" style={{ alignItems: 'center', gap: '40px' }}>
          <div>
            <span className="eyebrow">Our Farm Story</span>
            <h1 className="display-xl" style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.1rem)' }}>
              {FARM_INFO.tagline} — Raised Right in Mahbubnagar.
            </h1>
            <p className="lead-copy" style={{ margin: '16px 0' }}>
              Located at {FARM_INFO.address}, Arogya Poultry Farm raises healthy hens on a balanced 7-ingredient herbal vegetarian diet — Yellow Maize, Bajra (Pearl Millet), Roasted Soybean Cake, Moringa Leaves, Fresh Greens, Neem Leaf Powder, and Rock Salt with baked shells.
            </p>
            <p className="muted-copy" style={{ marginBottom: '26px' }}>
              Every single egg is light-candled, cleaned, graded, and sealed in breathable pulp trays within 48 hours of laying — so your family receives genuine farm nutrition without middlemen or synthetic additives.
            </p>
            <div className="btn-row">
              <Link href="/shop" className="btn-primary">
                Order Fresh Eggs <IconArrowRight size={16} />
              </Link>
              <Link href="/contact" className="btn-outline">
                Visit or Contact Us
              </Link>
            </div>
          </div>

          <div
            style={{
              borderRadius: 'var(--r-xl)',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-lg)',
              border: '6px solid #fff',
              aspectRatio: '4 / 3',
            }}
          >
            <SiteImage
              src="/images/healthy-hens.jpg"
              alt="Freshly collected eggs basket beside healthy free-range hens at Arogya Poultry Farm"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>
      </section>

      <section className="section-alt section-pad">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Our Standards</span>
            <h2 className="display-lg">Three Pillars Behind Every Egg</h2>
          </div>

          <div className="grid-3">
            <div className="surface-card">
              <div className="trust-icon" style={{ marginBottom: '14px' }}>
                <IconLeaf size={20} />
              </div>
              <h3 className="display-md" style={{ fontSize: '1.25rem', marginBottom: '8px' }}>
                1. Herbal Vegetarian Ration
              </h3>
              <p className="muted-copy">
                Zero synthetic hormones, zero chemical dewormers, and zero antibiotics — only farm-mixed grains, moringa, neem leaf powder, greens, and natural calcium.
              </p>
            </div>

            <div className="surface-card">
              <div className="trust-icon" style={{ marginBottom: '14px' }}>
                <IconShield size={20} />
              </div>
              <h3 className="display-md" style={{ fontSize: '1.25rem', marginBottom: '8px' }}>
                2. Candling &amp; UV Hygiene
              </h3>
              <p className="muted-copy">
                Multi-stage crack screening, light candling, and hygienic cleaning ensure thick shells, clean yolks, and dependable safety for children and elders.
              </p>
            </div>

            <div className="surface-card">
              <div className="trust-icon" style={{ marginBottom: '14px' }}>
                <IconClock size={20} />
              </div>
              <h3 className="display-md" style={{ fontSize: '1.25rem', marginBottom: '8px' }}>
                3. 48-Hour Traceability
              </h3>
              <p className="muted-copy">
                Packed directly at our Mahbubnagar farm and delivered in cushioned pulp trays — keeping natural taste and nutrition completely intact.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container section-pad">
        <div className="section-head-split">
          <div>
            <span className="eyebrow">Complete Transparency</span>
            <h2 className="display-lg">What Goes Into Our Natural Feed</h2>
          </div>
          <Link href="/#yolk-secret" className="btn-outline">
            Try Interactive Feed Wheel <IconArrowRight size={15} />
          </Link>
        </div>

        <div className="auto-grid">
          {FEED_ITEMS.map((item) => (
            <div
              key={item.id}
              className="surface-card"
              style={{ display: 'flex', gap: '14px', alignItems: 'center', padding: '18px' }}
            >
              <SiteImage
                src={item.img}
                alt={item.name}
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '14px',
                  objectFit: 'cover',
                  flexShrink: 0,
                }}
              />
              <div>
                <span className="feed-detail-tag" style={{ marginBottom: '3px' }}>
                  {item.tag}
                </span>
                <h3 style={{ fontSize: '1rem', color: 'var(--forest-deep)' }}>{item.name}</h3>
                <p className="muted-copy" style={{ fontSize: '0.82rem' }}>
                  {item.bullets[0]}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container section-pad-sm">
        <div className="forest-band" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '24px' }}>
          <div style={{ maxWidth: '620px' }}>
            <span className="eyebrow eyebrow-light">
              <IconMapPin size={14} /> Mahbubnagar, Telangana
            </span>
            <h2 style={{ fontFamily: 'var(--font-display), Georgia, serif', fontSize: '1.9rem', marginBottom: '8px' }}>
              Visit Our Farm or Pick Up Fresh Trays
            </h2>
            <p style={{ color: '#D2E3D7' }}>{FARM_INFO.address}</p>
          </div>
          <div className="btn-row">
            <a href={FARM_INFO.mapsUrl} target="_blank" rel="noreferrer" className="btn-yolk">
              Open in Google Maps <IconArrowRight size={15} />
            </a>
            <a href={`tel:${FARM_INFO.primaryPhone}`} className="btn-outline-light">
              Call {FARM_INFO.primaryPhone}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

