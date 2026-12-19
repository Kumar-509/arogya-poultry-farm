import { supabase } from '@/lib/supabase';
import { FEATURED_BLOG_POSTS } from '@/lib/blogPosts';

export default async function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://arogyapoultryfarm.com';
  const staticRoutes = ['', '/shop', '/about', '/blogs', '/contact'].map((r) => ({
    url: `${base}${r}`,
    lastModified: new Date(),
  }));

  const featuredRoutes = FEATURED_BLOG_POSTS.map((p) => ({
    url: `${base}/blogs/${p.slug}`,
    lastModified: new Date(p.publishedAt),
  }));

  try {
    const { data: pages } = await supabase
      .from('dynamic_pages')
      .select('slug, category, created_at')
      .eq('is_published', true);

    const featuredSlugs = new Set(FEATURED_BLOG_POSTS.map((p) => p.slug));
    const dynamicRoutes = (pages || [])
      .filter((p) => !featuredSlugs.has(p.slug))
      .map((p) => ({
        url: `${base}/${p.category === 'Legal' ? 'pages' : 'blogs'}/${p.slug}`,
        lastModified: new Date(p.created_at),
      }));

    return [...staticRoutes, ...featuredRoutes, ...dynamicRoutes];
  } catch {
    return [...staticRoutes, ...featuredRoutes];
  }
}
