export default function manifest() {
  return {
    name: 'Arogya Poultry Farm — Fresh Desi Eggs',
    short_name: 'Arogya Eggs',
    description:
      'Order farm-fresh, herbal-fed desi eggs from Arogya Poultry Farm, Mahbubnagar. Free local home delivery and Pan-India shipping.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF7F0',
    theme_color: '#18392B',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any maskable',
      },
    ],
  };
}
