import SiteImage from '@/components/SiteImage';
import { cleanDisplayText } from '@/lib/displayText';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import FAQAccordion from '@/components/FAQAccordion';
import {
  DESI_EGG_FAQS,
  buildFaqJsonLd,
  getFeaturedPostBySlug,
} from '@/lib/blogPosts';
import { FARM_INFO, buildWhatsAppUrl } from '@/lib/constants';
import {
  IconArrowRight,
  IconCheck,
  IconInstagram,
  IconMapPin,
  IconPhone,
  IconWhatsApp,
} from '@/components/Icons';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const featured = getFeaturedPostBySlug(slug);
  if (featured) {
    return {
      title: { absolute: featured.metaTitle },
      description: featured.metaDescription,
      keywords: featured.keywords,
      openGraph: {
        type: 'article',
        title: featured.metaTitle,
        description: featured.metaDescription,
        images: [{ url: featured.cover_image, alt: featured.title }],
      },
      twitter: {
        card: 'summary_large_image',
        title: featured.metaTitle,
        description: featured.metaDescription,
        images: [featured.cover_image],
      },
    };
  }

  const { data: post } = await supabase
    .from('dynamic_pages')
    .select('title, summary, cover_image')
    .eq('slug', slug)
    .eq('is_published', true)
    .single();

  if (!post) return { title: 'Article Not Found' };

  return {
    title: cleanDisplayText(post.title),
    description: cleanDisplayText(post.summary),
    openGraph: post.cover_image ? { images: [post.cover_image] } : undefined,
  };
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const featured = getFeaturedPostBySlug(slug);

  if (featured) {
    if (featured.sections) {
      return (
        <article className="container section-pad" style={{ maxWidth: '840px' }}>
          <Link href="/blogs" className="link-inline">← Back to Blogs</Link>
          <div className="article-shell" style={{ marginTop: '24px' }}>
            <div className="article-meta-row">
              <span className="cat-pill">{featured.category}</span>
              <span className="muted-copy">{featured.readMinutes} min read</span>
            </div>
            <h1 className="display-lg" style={{ marginBottom: '20px' }}>{featured.title}</h1>
            <div className="article-cover-wrap">
              <SiteImage src={featured.cover_image} alt={featured.title} />
            </div>
            <div className="article-prose">
              {featured.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            {featured.sections.map((section) => (
              <section className="article-section" key={section.title}>
                <h2 className="display-md">{section.title}</h2>
                <p className="article-prose" style={{ marginTop: '12px' }}>{section.body}</p>
              </section>
            ))}
            <div className="btn-row" style={{ marginTop: '32px' }}>
              <Link href="/shop" className="btn-primary">Shop Eggs <IconArrowRight size={16} /></Link>
              <Link href="/blogs" className="btn-outline">More Blogs</Link>
            </div>
          </div>
        </article>
      );
    }
    const articleJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: featured.title,
      description: featured.metaDescription,
      keywords: featured.keywords.join(', '),
      image: featured.cover_image,
      datePublished: featured.publishedAt,
      author: {
        '@type': 'Organization',
        name: FARM_INFO.name,
      },
      publisher: {
        '@type': 'Organization',
        name: FARM_INFO.name,
      },
    };

    return (
      <article className="container section-pad" style={{ maxWidth: '900px' }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqJsonLd(DESI_EGG_FAQS)) }}
        />

        <div style={{ marginBottom: '18px' }}>
          <Link href="/blogs" className="link-inline" style={{ fontSize: '0.88rem' }}>
            ← Back to Journal &amp; FAQs
          </Link>
        </div>

        <div className="surface-card article-shell">
          <div className="article-meta-row">
            <span className="cat-pill">{featured.category}</span>
            <span className="muted-copy" style={{ fontSize: '0.82rem' }}>
              {featured.readMinutes} min read • Updated {featured.publishedAt}
            </span>
          </div>

          <h1 className="display-lg" style={{ marginBottom: '18px' }}>
            {featured.title}
          </h1>

          <div className="article-cover-wrap">
            <SiteImage src={featured.cover_image} alt={featured.title} />
          </div>

          {/* Intro */}
          <div className="article-prose">
            {featured.intro.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>

          {/* Baseline Nutrition */}
          <section className="article-section">
            <h2 className="display-md">{featured.baseline.heading}</h2>
            <p className="muted-copy" style={{ marginTop: '8px' }}>
              {featured.baseline.lead}
            </p>
            <p className="muted-copy" style={{ marginTop: '10px', fontWeight: 600 }}>
              {featured.baseline.note}
            </p>

            <div className="egg-size-grid">
              {featured.baseline.sizes.map((s) => (
                <div key={s.label} className="egg-size-card">
                  <strong>{s.label}</strong>
                  <span className="egg-size-protein">{s.protein}</span>
                  <span className="egg-size-kcal">{s.calories}</span>
                </div>
              ))}
            </div>

            <p className="muted-copy" style={{ marginTop: '12px' }}>
              {featured.baseline.closing}
            </p>
          </section>

          {/* 4 Real Benefits */}
          <section className="article-section">
            <h2 className="display-md">{featured.benefitsHeading}</h2>
            <p className="muted-copy" style={{ marginTop: '8px', marginBottom: '16px' }}>
              {featured.benefitsLead}
            </p>
            <div className="grid-2" style={{ gap: '16px' }}>
              {featured.benefits.map((b) => (
                <div key={b.num} className="article-benefit-card">
                  <span className="article-num">{b.num}</span>
                  <h3>{b.title}</h3>
                  <p>{b.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 4 Myths Debunked */}
          <section className="article-section">
            <h2 className="display-md">{featured.mythsHeading}</h2>
            <p className="muted-copy" style={{ marginTop: '8px', marginBottom: '16px' }}>
              {featured.mythsLead}
            </p>
            <div className="myth-list">
              {featured.myths.map((m) => (
                <div key={m.label} className="myth-card">
                  <strong>{m.label}</strong>
                  <p>{m.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* How to Verify */}
          {featured.recipes?.length > 0 && (
            <section className="article-section recipe-section">
              <span className="eyebrow">From the kitchen</span>
              <h2 className="display-md">Three easy ways to enjoy your eggs</h2>
              <div className="recipe-list">
                {featured.recipes.map((recipe, index) => (
                  <div className="recipe-entry" key={recipe.title}>
                    <span className="article-num">0{index + 1}</span>
                    <div><h3>{recipe.title}</h3><p>{recipe.body}</p></div>
                  </div>
                ))}
              </div>
            </section>
          )}
          <section className="article-section">
            <h2 className="display-md">{featured.verifyHeading}</h2>
            <p className="muted-copy" style={{ marginTop: '8px', marginBottom: '16px' }}>
              {featured.verifyLead}
            </p>
            <ol className="verify-list">
              {featured.verifySteps.map((step, i) => (
                <li key={step.title} className="verify-item">
                  <span className="verify-num">{i + 1}</span>
                  <div>
                    <strong>{step.title}:</strong> {step.body}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Order CTA */}
          <section className="article-cta-box">
            <span className="eyebrow eyebrow-light">Direct From Our Marlu Farm</span>
            <h2 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', marginBottom: '10px' }}>
              {featured.ctaHeading}
            </h2>
            <p style={{ color: 'var(--muted)', marginBottom: '18px' }}>{featured.ctaBody}</p>

            <div className="article-cta-details">
              <div>
                <IconPhone size={15} /> Call / WhatsApp:{' '}
                <a href="tel:9381420125">93814 20125</a> /{' '}
                <a href="tel:7013983301">70139 83301</a>
              </div>
              <div>
                <IconMapPin size={15} /> {FARM_INFO.address}
              </div>
              <div>
                <IconInstagram size={15} /> Follow Our Flock:{' '}
                <a href={FARM_INFO.instagramUrl} target="_blank" rel="noreferrer">
                  {FARM_INFO.instagram}
                </a>
              </div>
            </div>

            <div className="btn-row" style={{ marginTop: '20px' }}>
              <Link href="/shop" className="btn-yolk">
                Order Fresh Eggs <IconArrowRight size={16} />
              </Link>
              <a
                href={buildWhatsAppUrl(
                  'Hello Arogya Poultry Farm! I read your Eggs guide and would like to order fresh Natukodi eggs in Mahabubnagar.'
                )}
                target="_blank"
                rel="noreferrer"
                className="btn-outline"
              >
                <IconWhatsApp size={16} /> Order on WhatsApp
              </a>
            </div>
          </section>

          {/* Target Keywords Tagline */}
          <div className="keyword-chips" aria-label="Article topics">
            {featured.keywords.map((kw) => (
              <span key={kw} className="keyword-chip">
                <IconCheck size={12} /> {kw}
              </span>
            ))}
          </div>
        </div>

        {/* Interactive FAQ Accordion */}
        <div style={{ marginTop: '48px' }}>
          <FAQAccordion items={DESI_EGG_FAQS} />
        </div>
      </article>
    );
  }

  // Fallback to Supabase dynamic_pages articles
  const { data: post } = await supabase
    .from('dynamic_pages')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .single();

  if (!post) notFound();

  const words = String(post.body || '').trim().split(/\s+/).filter(Boolean).length;
  const readMinutes = Math.max(1, Math.ceil(words / 200));

  return (
    <article className="container section-pad" style={{ maxWidth: '840px' }}>
      <div style={{ marginBottom: '18px' }}>
        <Link href="/blogs" className="link-inline" style={{ fontSize: '0.88rem' }}>
          ← Back to Journal
        </Link>
      </div>

      <div className="surface-card article-shell">
        <div className="article-meta-row">
          <span className="cat-pill">{post.category}</span>
          <span className="muted-copy" style={{ fontSize: '0.82rem' }}>
            {readMinutes} min read
          </span>
        </div>

        <h1 className="display-lg" style={{ marginBottom: '14px' }}>
          {cleanDisplayText(post.title)}
        </h1>

        {post.summary && (
          <p className="lead-copy" style={{ marginBottom: '24px' }}>
            {cleanDisplayText(post.summary)}
          </p>
        )}

        {post.cover_image && (
          <div className="article-cover-wrap">
            <SiteImage src={post.cover_image} alt={post.title} />
          </div>
        )}

        <div className="prose-body">{cleanDisplayText(post.body)}</div>

        <hr className="summary-divider" style={{ margin: '34px 0 24px' }} />

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            background: 'var(--canvas)',
            padding: '20px',
            borderRadius: 'var(--r-md)',
            border: '1px solid var(--border)',
          }}
        >
          <div>
            <strong style={{ color: 'var(--forest-deep)', display: 'block' }}>
              Taste the Herbal-Fed Difference
            </strong>
            <span className="muted-copy" style={{ fontSize: '0.88rem' }}>
              Freshly laid in Mahabubnagar and delivered in 48 hours.
            </span>
          </div>
          <Link href="/shop" className="btn-primary btn-sm">
            Shop Eggs <IconArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}

