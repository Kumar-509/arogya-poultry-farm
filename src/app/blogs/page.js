'use client';

import SiteImage from '@/components/SiteImage';
import { cleanDisplayText } from '@/lib/displayText';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import FAQAccordion from '@/components/FAQAccordion';
import {
  DESI_EGG_FAQS,
  FEATURED_BLOG_POSTS,
  buildFaqJsonLd,
} from '@/lib/blogPosts';
import { IconArrowRight } from '@/components/Icons';

export default function BlogsPage() {
  const [posts, setPosts] = useState(FEATURED_BLOG_POSTS);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;
    supabase
      .from('dynamic_pages')
      .select('*')
      .eq('is_published', true)
      .neq('category', 'Legal')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        const seenSlugs = new Set(FEATURED_BLOG_POSTS.map((p) => p.slug));
        const seenTitles = new Set(
          FEATURED_BLOG_POSTS.map((p) => String(p.title || '').trim().toLowerCase())
        );
        const remote = (data || []).filter((p) => {
          const titleKey = String(p.title || '').trim().toLowerCase();
          if (seenSlugs.has(p.slug) || seenTitles.has(titleKey)) return false;
          seenSlugs.add(p.slug);
          seenTitles.add(titleKey);
          return true;
        });
    setPosts([...FEATURED_BLOG_POSTS, ...remote.map((post) => ({
      ...post, title: cleanDisplayText(post.title), summary: cleanDisplayText(post.summary),
    }))]);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = ['All', ...new Set(posts.map((p) => p.category))];
  const visible = filter === 'All' ? posts : posts.filter((p) => p.category === filter);
  const heroPost = filter === 'All' ? visible.find((p) => p.featured) : null;
  const gridPosts = heroPost ? visible.filter((p) => p.slug !== heroPost.slug) : visible;

  return (
    <div className="container section-pad">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqJsonLd(DESI_EGG_FAQS)) }}
      />

      <div className="page-header">
        <span className="eyebrow">The Arogya Journal</span>
        <h1 className="display-lg">Farm Stories, Nutrition &amp; Honest Egg Guides</h1>
        <p>
          Explore our farm stories, everyday recipes, egg care tips and answers to common questions.
        </p>
      </div>

      {/* Featured SEO Editorial Card */}
      {heroPost && (
        <Link href={`/blogs/${heroPost.slug}`} className="featured-blog-card">
          <div className="featured-blog-media">
            <SiteImage src={heroPost.cover_image} alt={heroPost.title} />
            <span className="featured-blog-badge">Featured Guide</span>
          </div>
          <div className="featured-blog-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span className="cat-pill">{heroPost.category}</span>
              <span className="muted-copy" style={{ fontSize: '0.82rem' }}>
                {heroPost.readMinutes} min read • Mahabubnagar
              </span>
            </div>
            <h2 className="display-md">{heroPost.title}</h2>
            <p className="muted-copy">{heroPost.summary}</p>
            <span className="link-inline" style={{ marginTop: '6px' }}>
              Read the Guide <IconArrowRight size={15} />
            </span>
          </div>
        </Link>
      )}

      {!loading && categories.length > 1 && (
        <div className="admin-tabs" style={{ justifyContent: 'center' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`tab-btn ${filter === cat ? 'active' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {gridPosts.length > 0 && (
        <div className="grid-3">
          {gridPosts.map((post) => (
            <Link href={`/blogs/${post.slug}`} key={post.id || post.slug} className="blog-card">
              <SiteImage
                src={post.cover_image || '/images/orange-yolk-egg.jpg'}
                alt={post.title}
                className="blog-card-img"
              />
              <div className="blog-card-body">
                <span className="cat-pill">{post.category}</span>
                <h2>{post.title}</h2>
                <p>{post.summary}</p>
                <span className="blog-card-foot">Read Article →</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Frequently Asked Questions on Blog Page */}
      <div style={{ marginTop: '60px' }}>
        <FAQAccordion items={DESI_EGG_FAQS} />
      </div>
    </div>
  );
}

