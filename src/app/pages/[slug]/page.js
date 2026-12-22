import SiteImage from '@/components/SiteImage';
import { cleanDisplayText } from '@/lib/displayText';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { IconArrowRight } from '@/components/Icons';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { data: page } = await supabase
    .from('dynamic_pages')
    .select('title, summary')
    .eq('slug', slug)
    .eq('is_published', true)
    .single();

  if (!page) return { title: 'Page Not Found' };
  return { title: cleanDisplayText(page.title), description: cleanDisplayText(page.summary) };
}

export default async function DynamicContentPage({ params }) {
  const { slug } = await params;
  const { data: page } = await supabase
    .from('dynamic_pages')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .single();

  if (!page) notFound();

  return (
    <article className="container section-pad" style={{ maxWidth: '820px' }}>
      <div className="surface-card" style={{ padding: 'clamp(24px, 4vw, 44px)' }}>
        <span className="cat-pill" style={{ marginBottom: '12px' }}>
          {page.category}
        </span>
        <h1 className="display-lg" style={{ marginBottom: '20px' }}>
          {cleanDisplayText(page.title)}
        </h1>
        {page.cover_image && (
          <SiteImage
            src={page.cover_image}
            alt={page.title}
            style={{
              width: '100%',
              maxHeight: '380px',
              objectFit: 'cover',
              borderRadius: 'var(--r-md)',
              marginBottom: '24px',
            }}
          />
        )}
        <div className="prose-body">{cleanDisplayText(page.body)}</div>
        <div className="btn-row" style={{ marginTop: '32px' }}>
          <Link href="/shop" className="btn-primary">
            Order Fresh Eggs <IconArrowRight size={15} />
          </Link>
          <Link href="/" className="btn-outline">
            ← Back to Home
          </Link>
        </div>
      </div>
    </article>
  );
}

