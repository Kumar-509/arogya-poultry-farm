'use client';

import SiteImage from '@/components/SiteImage';
import { cleanDisplayText } from '@/lib/displayText';

import FAQAccordion from '@/components/FAQAccordion';
import { DESI_EGG_FAQS } from '@/lib/blogPosts';

import ReviewCarousel from '@/components/ReviewCarousel';


import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import InteractiveFeedWheel from '@/components/InteractiveFeedWheel';
import NutritionCompare from '@/components/NutritionCompare';
import Reveal from '@/components/Reveal';
import { FEATURED_BLOG_POSTS } from '@/lib/blogPosts';
import {
  DEFAULT_PACKS,
  FARM_INFO,
  GOOGLE_REVIEWS,
  HEALTH_BENEFITS,
  getPackImageUrl,
} from '@/lib/constants';
import {
  BenefitIcon,
  IconArrowRight,
  IconCheck,
  IconClock,
  IconInstagram,
  IconLeaf,
  IconPause,
  IconPlay,
  IconShield,
  IconStar,
  IconTruck,
} from '@/components/Icons';

export default function HomePage() {
  const [packs, setPacks] = useState(DEFAULT_PACKS);
  const [videos, setVideos] = useState([]);
  const [blogs, setBlogs] = useState(FEATURED_BLOG_POSTS);
  const [settings, setSettings] = useState({});
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const videoRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [packRes, vidRes, blogRes, confRes] = await Promise.all([
          supabase.from('egg_packs').select('*').eq('is_unlocked', true).order('sort_order'),
          supabase.from('social_videos').select('*').order('created_at', { ascending: false }),
          supabase
            .from('dynamic_pages')
            .select('*')
            .eq('is_published', true)
            .neq('category', 'Legal')
            .order('created_at', { ascending: false })
            .limit(3),
          supabase.from('site_content').select('*'),
        ]);

        if (!active) return;
        if (packRes.data && packRes.data.length > 0) setPacks(packRes.data);
        if (vidRes.data) setVideos(vidRes.data);
        if (blogRes.data) {
          const seenSlugs = new Set(FEATURED_BLOG_POSTS.map((p) => p.slug));
          const seenTitles = new Set(
            FEATURED_BLOG_POSTS.map((p) => String(p.title || '').trim().toLowerCase())
          );
          const remote = blogRes.data.filter((p) => {
            const titleKey = String(p.title || '').trim().toLowerCase();
            if (seenSlugs.has(p.slug) || seenTitles.has(titleKey)) return false;
            seenSlugs.add(p.slug);
            seenTitles.add(titleKey);
            return true;
          });
          setBlogs([...FEATURED_BLOG_POSTS, ...remote].slice(0, 3));
        }
        if (confRes.data) {
          const map = {};
          confRes.data.forEach((c) => (map[c.key] = c.value));
          setSettings(map);
        }
      } catch {
        // Keep clean defaults if database is temporarily unavailable
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  function toggleHeroVideo() {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      el.pause();
      setVideoPlaying(false);
    }
  }

  const isAppLive = settings.playstore_status === 'live';
  const heroVideoSrc =
    settings.hero_video_url && !settings.hero_video_url.includes('farm-tour.mp4')
      ? settings.hero_video_url
      : '/images/video_1.mp4';

  return (
    <div>
      {/* 1. EDITORIAL HERO */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="rating-pill">
              <span className="rating-stars" aria-label="4.9 out of 5 stars">
                <IconStar size={14} />
                <IconStar size={14} />
                <IconStar size={14} />
                <IconStar size={14} />
                <IconStar size={14} />
              </span>
              <span>
                {FARM_INFO.rating} Rated
              </span>
            </div>

            <h1 className="display-xl">
              {cleanDisplayText(settings.hero_title) || 'Your Daily Dose of Pure Nutrition.'}
            </h1>

            <p className="hero-subtitle">
              {cleanDisplayText(settings.hero_subtitle) ||
                'Farm-fresh, herbal-fed eggs from Mahbubnagar with deep golden-orange yolks. Zero antibiotics, zero synthetic hormones — delivered to your kitchen within 48 hours of laying.'}
            </p>

            <div className="btn-row">
              <Link href="/shop" className="btn-primary">
                Shop Now <IconArrowRight size={16} />
              </Link>
              <a href="#yolk-secret" className="btn-outline">
                Explore Our Natural Feeding
              </a>
            </div>

            <div className="hero-stats">
              <div>
                <div className="hero-stat-num">48 hrs</div>
                <div className="hero-stat-label">Farm to Kitchen</div>
              </div>
              <div>
                <div className="hero-stat-num">100%</div>
                <div className="hero-stat-label">Herbal Veg Feed</div>
              </div>
              <div>
                <div className="hero-stat-num">0%</div>
                <div className="hero-stat-label">Antibiotics &amp; Drugs</div>
              </div>
            </div>
          </div>

          <div>
            <div className="hero-media-frame">
              {!videoFailed ? (
                <video
                  ref={videoRef}
                  className="hero-media-video"
                  src={heroVideoSrc}
                  poster="/images/farm-hero.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  disablePictureInPicture
                  controlsList="nodownload nofullscreen noremoteplayback"
                  preload="metadata"
                  onError={() => setVideoFailed(true)}
                />
              ) : (
                <SiteImage
                  src="/images/farm-hero.jpg"
                  alt="Free-range brown hens roaming at Arogya Poultry Farm in Mahbubnagar"
                  className="hero-media-img"
                />
              )}
              <div className="hero-media-gradient" aria-hidden="true" />

              {!videoFailed && (
                <button
                  type="button"
                  className="hero-video-toggle"
                  onClick={toggleHeroVideo}
                  aria-label={videoPlaying ? 'Pause farm video' : 'Play farm video'}
                >
                  {videoPlaying ? <IconPause size={15} /> : <IconPlay size={15} />}
                </button>
              )}

              <div className="hero-floating-badge">
                <div className="hero-badge-icon">
                  <IconLeaf size={18} />
                </div>
                <div>
                    <div className="hero-badge-title">Naturally Golden Yolks</div>
                  <div className="hero-badge-sub">
                      Our hens enjoy grains, moringa, neem and fresh greens
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST RIBBON */}
      <section className="container section-pad-sm" style={{ paddingTop: 0 }}>
        <div className="trust-ribbon">
          <div className="trust-item">
            <div className="trust-icon"><IconClock size={18} /></div>
            <div>
              <strong>48-Hour Freshness</strong>
              <span>Collected daily &amp; dispatched fast</span>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon"><IconTruck size={18} /></div>
            <div>
              <strong>Free Local Delivery</strong>
              <span>Mahbubnagar 509001 &amp; 509002</span>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon"><IconLeaf size={18} /></div>
            <div>
                <strong>Natural Feed</strong>
                <span>Grains and fresh leaves</span>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon"><IconShield size={18} /></div>
            <div>
                <strong>Cleaned &amp; Checked</strong>
                <span>Inspected before packing</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FRESHLY STOCKED PACKS (Clean editorial showcase — tap to order in Shop) */}
      <section className="container section-pad">
        <div className="section-head">
          <span className="eyebrow">Fresh From Our Nest</span>
            <h2 className="display-lg">Farm-Fresh Eggs</h2>
          <p>
            Packed securely in breathable pulp trays to protect every shell from our farm to your table. Tap any tray to select quantities in the Shop.
          </p>
        </div>

        <div className="grid-4">
          {packs.map((pack) => {
            const lines = String(pack.landing_benefits || '')
              .split('\n')
              .map((l) => l.replace(/^[•\-*]\s*/, '').trim())
              .filter(Boolean);
            return (
              <Link
                href={pack._preview ? '/shop' : `/shop?packId=${pack.id}`}
                key={pack.id}
                className="showcase-card"
              >
                <div className="showcase-media">
                  <SiteImage
                    src={getPackImageUrl(pack)}
                    alt="Arogya fresh eggs pulp tray"
                    loading="lazy"
                  />
                </div>
                <div className="showcase-body">
                  <ul className="showcase-benefits">
                    {lines.map((line) => (
                      <li key={line}>
                        <IconCheck size={14} />
                      <span>{cleanDisplayText(line)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="showcase-foot">
                      <span>Shop</span>
                    <IconArrowRight size={14} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. INTERACTIVE FEED WHEEL */}
      <section id="yolk-secret" className="section-alt section-pad">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">What Our Hens Eat</span>
            <h2 className="display-lg">The Secret Behind Our Signature Orange Yolk</h2>
            <p>
              A balanced, natural herbal diet creates a richer, cleaner, and far more nutritious egg. Select any ingredient around the wheel to discover how it nourishes our flock and your family.
            </p>
          </div>

            <div className="feed-story" style={{ padding: '32px' }}>
            <InteractiveFeedWheel />
          </div>
        </div>
      </section>

      {/* 4. HEALTH BENEFITS */}
      <section id="benefits" className="container section-pad">
        <div className="grid-2" style={{ alignItems: 'center', gap: '40px' }}>
          <div className="benefits-photo-wrap">
            <SiteImage
              src="/images/orange-yolk-egg.jpg"
              alt="Deep golden-orange yolk of a cracked Arogya egg in a ceramic bowl"
              loading="lazy"
            />
            <span className="benefits-photo-caption">
              Naturally golden egg yolk
            </span>
          </div>

          <div>
            <span className="eyebrow">Daily Nutrition</span>
            <h2 className="display-lg">Everyday Benefits of Eggs</h2>
            <p className="muted-copy" style={{ marginTop: '10px' }}>
              Eggs are an easy way to add protein and useful nutrients to breakfast, lunch or dinner.
            </p>

            <div className="benefits-grid">
              {HEALTH_BENEFITS.map((item) => (
              <div key={item.id} className="benefit-card">
                <div className="benefit-icon-box">
                  <BenefitIcon id={item.id} size={18} />
                </div>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </div>
            ))}
            </div>
          </div>
        </div>

        <Reveal delay={80} className="compare-section-wrap">
          <NutritionCompare />
        </Reveal>
      </section>

      {/* 5. FARM TO TABLE TRANSPARENCY */}
      <section className="container section-pad-sm">
        <div className="forest-band">
          <span className="eyebrow eyebrow-light">Farm to Table Transparency</span>
          <h2
            style={{
              fontFamily: 'inherit',
              fontSize: 'clamp(1.85rem, 3.2vw, 2.6rem)',
              lineHeight: 1.15,
              maxWidth: '640px',
            }}
          >
            A Promise of Quality, Traced Back to Our Own Farm
          </h2>
          <p style={{ color: 'var(--muted)', marginTop: '12px', maxWidth: '640px' }}>
            Every tray comes from our Mahbubnagar farm. We collect, clean and check the eggs before packing them for your doorstep.
          </p>

          <div className="forest-steps">
            <div className="forest-step">
              <div className="forest-step-num">01</div>
              <h3>Hens raised on the farm</h3>
              <p>
                Flocks are nourished daily on yellow maize, bajra, roasted soybean cake, moringa, neem, fresh greens, and rock salt.
              </p>
            </div>
            <div className="forest-step">
              <div className="forest-step-num">02</div>
              <h3>Cleaned and checked</h3>
              <p>
                Eggs are cleaned and inspected for cracks before being packed in protective trays.
              </p>
            </div>
            <div className="forest-step">
              <div className="forest-step-num">03</div>
              <h3>At Your Door Within 48 Hours</h3>
              <p>
                Direct local home delivery across Mahbubnagar (509001 &amp; 509002) and cushioned Pan-India shipping.
              </p>
            </div>
          </div>

          <div className="btn-row">
            <Link href="/about" className="btn-outline">
              Read Our Farm Story <IconArrowRight size={16} />
            </Link>
            <Link href="/shop" className="btn-yolk">
              Order Farm-Fresh Eggs
            </Link>
          </div>
        </div>
      </section>

      {/* 6. TOP-RATED VERIFIED GOOGLE REVIEWS */}
      <section id="reviews" className="section-alt section-pad">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Top-Rated Reviews</span>
            <h2 className="display-lg">
              Loved by {FARM_INFO.reviewCount} Families Across Mahbubnagar
            </h2>
            <p>
              Consistent freshness, deep golden yolks, and dependable local delivery — hear directly from customers on Google Maps.
            </p>
          </div>

          <div className="reviews-showcase">
            {/* Rating Summary Card */}
            <div className="rating-summary-card">
              <div className="rating-summary-badge">
                <IconStar size={14} /> Google Maps Rating
              </div>
              <div className="rating-score-row">
                <span className="rating-big-num">{FARM_INFO.rating}</span>
                <div>
                  <div className="rating-stars rating-stars-lg" aria-label="4.9 out of 5 stars">
                    <IconStar size={19} />
                    <IconStar size={19} />
                    <IconStar size={19} />
                    <IconStar size={19} />
                    <IconStar size={19} />
                  </div>
                  <div className="rating-score-sub">
                    Based on <strong>{FARM_INFO.reviewCount}</strong> verified reviews
                  </div>
                </div>
              </div>

              <div className="rating-bars" aria-hidden="true">
                <div className="rating-bar-row">
                  <span>5 ★</span>
                  <div className="rating-bar-track">
                    <div className="rating-bar-fill" style={{ width: '92%' }} />
                  </div>
                  <span>92%</span>
                </div>
                <div className="rating-bar-row">
                  <span>4 ★</span>
                  <div className="rating-bar-track">
                    <div className="rating-bar-fill" style={{ width: '8%' }} />
                  </div>
                  <span>8%</span>
                </div>
                <div className="rating-bar-row">
                  <span>3 ★</span>
                  <div className="rating-bar-track">
                    <div className="rating-bar-fill" style={{ width: '0%' }} />
                  </div>
                  <span>0%</span>
                </div>
              </div>

              <div className="rating-summary-actions">
                <a
                  href={FARM_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-yolk"
                  style={{ width: '100%' }}
                >
                  Read Verified Reviews <IconArrowRight size={15} />
                </a>
                <a
                  href={FARM_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline-light"
                  style={{ width: '100%' }}
                >
                  Write a Google Review
                </a>
              </div>
            </div>

            {/* Review Cards */}
            <ReviewCarousel>
              {GOOGLE_REVIEWS.map((rev) => (
                <article
                  key={rev.id}
                  className={`review-card-pro ${rev.featured ? 'featured' : ''}`}
                >
                  <div className="review-card-top">
                    <div className="rating-stars" aria-label="5 out of 5 stars">
                      <svg className="google-review-mark" width="22" height="22" viewBox="0 0 48 48" aria-label="Google" role="img">
                        <path fill="#4285F4" d="M43.6 24.5c0-1.5-.1-2.9-.4-4.3H24v8.1h11c-.5 2.6-2 4.8-4.2 6.3v5.3h6.8c4-3.7 6-9 6-15.4z"/>
                        <path fill="#34A853" d="M24 44c5.5 0 10.2-1.8 13.6-5l-6.8-5.3c-1.8 1.2-4.1 2-6.8 2-5.3 0-9.8-3.6-11.4-8.4h-7v5.5C9 39.4 16 44 24 44z"/>
                        <path fill="#FBBC05" d="M12.6 27.3a12 12 0 0 1 0-7.6v-5.5h-7a20 20 0 0 0 0 18.6z"/>
                        <path fill="#EA4335" d="M24 11.3c3 0 5.7 1 7.8 3l5.9-5.9C34.2 5.1 29.5 3 24 3 16 3 9 7.6 5.6 14.2l7 5.5c1.6-4.9 6.1-8.4 11.4-8.4z"/>
                      </svg>
                      <IconStar size={15} />
                      <IconStar size={15} />
                      <IconStar size={15} />
                      <IconStar size={15} />
                      <IconStar size={15} />
                    </div>
                    <strong className="review-highlight-chip">{rev.highlight}</strong>
                  </div>

                  <p className="review-quote-pro">
                    <span className="review-quote-mark" aria-hidden="true">&ldquo;</span>
                    <strong className="review-quote-text">{rev.quote}</strong>
                  </p>

                  <div className="review-meta-pro">
                    <div className="review-author-group">
                      <div className="review-avatar" aria-hidden="true">
                        {rev.initials}
                      </div>
                      <div>
                        <strong>{rev.author}</strong>
                        <span>{rev.location} • Telangana</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}</ReviewCarousel>
          </div>
        </div>
      </section>

      {/* 7. GOOGLE PLAY APP BANNER */}
      {settings.feature_app_banner !== 'false' && (
        <section className="container section-pad-sm">
          <div className="app-banner">
            <div>
              <span className="eyebrow eyebrow-light">Mobile App</span>
              <h2>Order Faster With the ArogyaFarms App</h2>
              <p>
                Track live farm deliveries, reorder your favorite egg tray in one tap, and unlock member-only offers right from your phone.
              </p>
            </div>
            <div style={{ textAlign: 'center' }}>
              {isAppLive && settings.playstore_url ? (
                <a
                  href={settings.playstore_url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline-light"
                >
                  Get it on Google Play <IconArrowRight size={15} />
                </a>
              ) : (
                <div>
                  <button
                    type="button"
                    disabled
                    className="btn-outline-light"
                    style={{ opacity: 0.72, cursor: 'not-allowed' }}
                  >
                    Google Play Store
                  </button>
                  <div>
                    <span className="app-coming-chip">Launching Soon</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 9. THE JOURNAL (BLOG PREVIEW) */}
      {settings.feature_articles !== 'false' && blogs.length > 0 && (
        <section className="section-alt section-pad">
          <div className="container">
            <div className="section-head-split">
              <div>
                <span className="eyebrow">The Arogya Journal</span>
                <h2 className="display-lg">Guides, Comparisons &amp; Recipes</h2>
              </div>
              <Link href="/blogs" className="btn-outline">
                Read All Farm Guides <IconArrowRight size={15} />
              </Link>
            </div>
            <div className="grid-3">
              {blogs.map((post) => (
                <Link href={`/blogs/${post.slug}`} key={post.id} className="blog-card">
                  <SiteImage
                    src={post.cover_image || '/images/orange-yolk-egg.jpg'}
                    alt={post.title}
                    loading="lazy"
                    className="blog-card-img"
                  />
                  <div className="blog-card-body">
                    <span className="cat-pill">{post.category}</span>
                  <h3>{cleanDisplayText(post.title)}</h3>
                  <p>{cleanDisplayText(post.summary)}</p>
                    <span className="blog-card-foot">Read Article →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="container section-pad"><FAQAccordion items={DESI_EGG_FAQS} /></div>
      <section className="container section-pad">
        <div className="shop-next-panel">
          <div>
            <h2>Ready for farm-fresh eggs?</h2>
            <p>Explore our egg packs or get in touch with the farm.</p>
          </div>
          <div className="shop-next-actions">
            <Link href="/shop" className="btn-primary">Shop Fresh Eggs <IconArrowRight size={16} /></Link>
            <Link href="/contact" className="btn-outline">Contact the Farm</Link>
          </div>
        </div>
      </section>
    </div>
  );
}











