import Script from 'next/script';
import Link from 'next/link';
import { CartProvider } from '@/context/CartContext';
import { ToastProvider } from '@/context/ToastContext';
import Navbar from '@/components/Navbar';
import CartDrawer from '@/components/CartDrawer';
import Footer from '@/components/Footer';
import ScrollProgressBar from '@/components/ScrollProgressBar';
import { FARM_INFO } from '@/lib/constants';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://arogyapoultryfarm.com';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF7F0' },
    { media: '(prefers-color-scheme: dark)', color: '#10281E' },
  ],
};

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Arogya Poultry Farm — Fresh & Organic Eggs | Mahbubnagar',
    template: '%s | Arogya Poultry Farm',
  },
  description:
    'Order farm-fresh, herbal-fed eggs from Arogya Poultry Farm, Mahbubnagar. 48-hour farm-to-table delivery, deep orange yolks, zero antibiotics, free local delivery.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Arogya Eggs',
  },
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
  keywords: [
    'eggs mahbubnagar',
    'organic eggs telangana',
    'arogya poultry farm',
    'free range eggs',
    'herbal fed eggs',
    'farm fresh eggs delivery',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: FARM_INFO.name,
    title: 'Arogya Poultry Farm — Fresh & Organic Eggs',
    description:
      'Herbal-fed eggs delivered within 48 hours of laying. Free local delivery in Mahbubnagar and Pan-India shipping.',
    images: [{ url: '/images/farm-hero.jpg', width: 1200, height: 675, alt: FARM_INFO.name }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Arogya Poultry Farm — Fresh Eggs',
    description: '100% herbal-fed, antibiotic-free eggs from Mahbubnagar.',
    images: ['/images/farm-hero.jpg'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: FARM_INFO.name,
  slogan: FARM_INFO.tagline,
  image: `${siteUrl}/images/farm-hero.jpg`,
  logo: `${siteUrl}/images/logo.jpg`,
  telephone: `+91-${FARM_INFO.primaryPhone}`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Marlu, Near SBI Bank, Shah Saheb Gutta',
    addressLocality: 'Mahbubnagar',
    addressRegion: 'Telangana',
    postalCode: '509002',
    addressCountry: 'IN',
  },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.9',
    reviewCount: '18',
  },
  sameAs: [FARM_INFO.instagramUrl],
};

export default function RootLayout({ children }) {
  return (
    <html data-scroll-behavior="smooth"
      lang="en"
      
      suppressHydrationWarning
    >
      <body>
        {process.env.NEXT_PUBLIC_DEMO_MODE === '1' && (
          <aside style={{ background: '#173b30', color: '#fff', padding: '8px 16px', textAlign: 'center', fontSize: '0.85rem' }}>
            <strong>Client demo</strong> · Use fictional details. Payments are simulated.{' '}
            <Link href="/admin" style={{ textDecoration: 'underline' }}>Admin</Link> ·{' '}
            <Link href="/delivery" style={{ textDecoration: 'underline' }}>Delivery portal</Link>
          </aside>
        )}
        <div className="ambient-mesh" aria-hidden="true" />
        <ScrollProgressBar />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ToastProvider>
          <CartProvider>
            <Navbar />
            <main>{children}</main>
            <Footer />
            <CartDrawer />
          </CartProvider>
        </ToastProvider>
        {process.env.NEXT_PUBLIC_DEMO_MODE !== '1' && <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />}
      </body>
    </html>
  );
}


