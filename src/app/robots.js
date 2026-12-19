export default function robots() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://arogyapoultryfarm.com';
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/checkout', '/payment'],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
