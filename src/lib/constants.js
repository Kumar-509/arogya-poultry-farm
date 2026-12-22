export const FARM_INFO = {
  name: 'AROGYA POULTRY FARM',
  shortName: 'Arogya Poultry',
  tagline: 'Farm Fresh. Naturally Raised.',
  phones: ['7013983301', '9381420125'],
  primaryPhone: '7013983301',
  whatsappNumber: '917013983301',
  instagram: '@arogya_poultry_44',
  instagramUrl: 'https://www.instagram.com/arogya_poultry_44/',
  mapsUrl:
    'https://www.google.com/maps?q=P2QC+M7+AROGYA+POULTRY+FARM+DESI+EGGS,+Marlu,+Shah+Saheb+Gutta,+Mahbubnagar,+Telangana+509002&ftid=0x3bca250037e788b5:0xd182e31b2442fb08',
  address: 'P2QC+M7, Marlu, Near SBI Bank, Shah Saheb Gutta, Mahbubnagar, Telangana 509002',
  freeDeliveryPincodes: ['509001', '509002'],
  maxEggsPerOrder: 60,
  hsnCode: 'HSN 0407 (0% GST)',
  fssaiDefault: 'FSSAI: Pending Verification | HSN: 0407 (0% GST)',
  rating: '4.9',
  reviewCount: '18+',
  bulkAlertMessage: 'Please contact us on WhatsApp for this order.',
};

export const PACK_FALLBACK_IMAGES = {
  6: '/images/clean-6.jpg',
  12: '/images/clean-12.jpg',
  24: '/images/clean-24.jpg',
  30: '/images/clean-30.jpg',
};

export function getPackImageUrl(pack) {
  const count = Number(pack?.piece_count);
  const raw = pack?.image_url || '';
  if (/^\/images\/pack-(6|12|24|30)\.(jpg|png)$/i.test(raw)) return PACK_FALLBACK_IMAGES[count];
  // Rewrite legacy missing local paths to optimized .jpg assets
  if (!raw || raw.endsWith('.webp')) {
    return PACK_FALLBACK_IMAGES[count] || '/images/clean-30.jpg';
  }
  if (/^\/images\/pack-(6|12|24|30)\.png$/i.test(raw)) {
    return raw.replace(/\.png$/i, '.jpg');
  }
  return raw;
}

export const DEFAULT_PACKS = [
  {
    id: 'preview-6',
    title: 'Pack of 6 Eggs',
    subtitle: 'Ideal starter tray for small households',
    piece_count: 6,
    price: 95,
    stock: 98,
    image_url: '/images/clean-6.jpg',
    landing_benefits: 'Rich in Protein & Vitamin D\nDeep Orange Nutrient Yolk\n100% Herbal Vegetarian Feed\nFarm-Fresh in 48 Hours',
    is_unlocked: true,
    sort_order: 1,
    _preview: true,
  },
  {
    id: 'preview-12',
    title: 'Pack of 12 Eggs',
    subtitle: 'Weekly nutrition for couples & kids',
    piece_count: 12,
    price: 185,
    stock: 100,
    image_url: '/images/clean-12.jpg',
    landing_benefits: 'High Bioavailable Protein\nRich in Choline & Vitamin D\n100% Herbal Vegetarian Feed\nFarm-Fresh in 48 Hours',
    is_unlocked: true,
    sort_order: 2,
    _preview: true,
  },
  {
    id: 'preview-24',
    title: 'Pack of 24 Eggs',
    subtitle: 'Value pack for growing families',
    piece_count: 24,
    price: 360,
    stock: 99,
    image_url: '/images/clean-24.jpg',
    landing_benefits: 'High Bioavailable Protein\nBoosts Immunity & Vision\n100% Herbal Vegetarian Feed\nFarm-Fresh in 48 Hours',
    is_unlocked: true,
    sort_order: 3,
    _preview: true,
  },
  {
    id: 'preview-30',
    title: 'Pack of 30 Eggs',
    subtitle: 'Full farm tray — best value per egg',
    piece_count: 30,
    price: 450,
    stock: 100,
    image_url: '/images/clean-30.jpg',
    landing_benefits: 'Complete Family Protein\nRich Orange Yolk & Omega-3\n100% Herbal Vegetarian Feed\nFarm-Fresh in 48 Hours',
    is_unlocked: true,
    sort_order: 4,
    _preview: true,
  },
];

export const FEED_ITEMS = [
  {
    id: 'maize',
    name: 'Maize',
    shortName: 'Maize',
    img: '/images/feed/maize.jpeg',
    angle: -90,
    popSide: 'bottom',
    tag: 'Grain',
    bullets: [
      'A familiar grain in the hens’ daily feed',
      'Provides energy for active hens',
      'Its natural pigments can influence yolk color',
    ],
  },
  {
    id: 'bajra',
    name: 'Bajra (Pearl Millet)',
    shortName: 'Bajra Millet',
    img: '/images/feed/bajra.jpeg',
    angle: -38,
    popSide: 'right',
    tag: 'Millet',
    bullets: [
      'A millet used in the farm’s mixed feed',
      'Provides energy as part of a balanced ration',
      'Fed alongside other grains and leaves',
    ],
  },
  {
    id: 'soybean',
    name: 'Roasted Soybean Cake',
    shortName: 'Soybean Cake',
    img: '/images/feed/soyabean.jpeg',
    angle: 14,
    popSide: 'right',
    tag: 'Feed protein',
    bullets: [
      'Roasted soybean is part of the mixed feed',
      'Provides protein for the hens',
      'Fed with grains and leaves',
    ],
  },
  {
    id: 'moringa',
    name: 'Moringa Leaves',
    shortName: 'Moringa',
    img: '/images/feed/moringa.jpeg',
    angle: 64,
    popSide: 'right',
    tag: 'Natural leaves',
    bullets: [
      'Moringa leaves are included in the hens’ feed',
      'The leaves add variety to the daily ration',
      'Part of the farm’s mix of greens and grains',
    ],
  },
  {
    id: 'greens',
    name: 'Fresh Greens',
    shortName: 'Fresh Greens',
    img: '/images/feed/greens.jpg',
    angle: 116,
    popSide: 'left',
    tag: 'Leaves',
    bullets: [
      'Hens forage for greens on the farm',
      'Fresh leaves are also included in their feed',
      'The mix varies with available greens',
    ],
  },
  {
    id: 'neem',
    name: 'Neem Leaf Powder',
    shortName: 'Neem Leaf',
    img: '/images/feed/neem.jpg',
    angle: 166,
    popSide: 'left',
    tag: 'Natural leaves',
    bullets: [
      'Neem leaf is included in the farm’s feed mix',
      'The farm also uses moringa and other leaves',
      'Ask the farm for details about flock care',
    ],
  },
  {
    id: 'rocksalt',
    name: 'Rock Salt & Shells',
    shortName: 'Rock Salt',
    img: '/images/feed/rock-salt.jpg',
    angle: -142,
    popSide: 'left',
    tag: 'Feed minerals',
    bullets: [
      'Rock salt and prepared shells are part of the feed mix',
      'Shell materials can provide calcium for laying hens',
      'Eggs are checked before packing',
    ],
  },
];

export const HEALTH_BENEFITS = [
  {
    id: 'protein',
    title: 'Protein for everyday meals',
    desc: 'Eggs provide protein that helps your body build and repair tissues.',
  },
  {
    id: 'vitd',
    title: 'Vitamin D for bones',
    desc: 'Vitamin D helps your body absorb calcium for healthy bones and teeth.',
  },
  {
    id: 'choline',
    title: 'Nutrients for the brain',
    desc: 'Egg yolks contain choline, a nutrient your brain and nerves use.',
  },
  {
    id: 'lutein',
    title: 'Nutrients for the eyes',
    desc: 'Egg yolks contain natural pigments that help support eye health.',
  },
  {
    id: 'omega',
    title: 'A satisfying meal',
    desc: 'Add eggs to vegetables, rice or roti for a simple, filling meal.',
  },
  {
    id: 'iron',
    title: 'Vitamin B12',
    desc: 'Vitamin B12 helps your body make red blood cells and supports your nerves.',
  },
];

export const GOOGLE_REVIEWS = [
  {
    id: 'r1',
    quote: 'Our children take every day two eggs of Arogya eggs. Truly fresh and trustworthy quality.',
    author: 'Arogya Customer',
    initials: 'AC',
    location: 'Mahbubnagar',
    highlight: 'Daily Family Favorite',
    rating: 5,
    featured: true,
  },
  {
    id: 'r2',
    quote: 'Good quality eggs and very reasonable pricing directly from the farm.',
    author: 'Local Customer',
    initials: 'LC',
    location: 'Mahbubnagar',
    highlight: 'Quality & Value',
    rating: 5,
  },
  {
    id: 'r3',
    quote: 'Good services and healthy food — Arogya eggs have become part of our daily routine.',
    author: 'Local Customer',
    initials: 'LC',
    location: 'Mahbubnagar',
    highlight: 'Reliable Service',
    rating: 5,
  },
];

export const DEFAULT_FARM_ADDRESS = {
  id: 'default-main',
  branch_name: 'Main Farm — Mahbubnagar',
  full_address: FARM_INFO.address,
  phone: FARM_INFO.phones.join(' / '),
};

export const ORDER_STEPS = [
  'Order Placed',
  'Packed at Farm',
  'Out for Delivery',
  'Delivered',
];

export const ALL_ORDER_STATUSES = [
  'Order Placed',
  'Packed at Farm',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

// Coordinates for Mahbubnagar Farm origin (Marlu, Shah Saheb Gutta)
export const FARM_COORDS = {
  lat: 16.7388,
  lng: 77.9885,
  label: 'Arogya Poultry Farm (Marlu)',
};

// Known local delivery zones for smart map positioning when geocoding is unavailable
export const LOCAL_ZONE_COORDS = {
  '509001': { lat: 16.7488, lng: 78.0035, area: 'Clock Tower / Town Center' },
  '509002': { lat: 16.7426, lng: 77.9942, area: 'Shah Saheb Gutta / Marlu' },
};

export function getEstimatedDestCoords(order) {
  const pin = String(order?.pincode || '').trim();
  const seed = String(order?.order_code || 'APF-0')
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const offsetLat = ((seed % 11) - 5) * 0.0014;
  const offsetLng = (((seed * 7) % 11) - 5) * 0.0016;

  if (LOCAL_ZONE_COORDS[pin]) {
    return {
      lat: Number((LOCAL_ZONE_COORDS[pin].lat + offsetLat).toFixed(5)),
      lng: Number((LOCAL_ZONE_COORDS[pin].lng + offsetLng).toFixed(5)),
      area: LOCAL_ZONE_COORDS[pin].area,
    };
  }
  if (pin.startsWith('500')) {
    return {
      lat: Number((17.385 + offsetLat * 4).toFixed(5)),
      lng: Number((78.4867 + offsetLng * 4).toFixed(5)),
      area: `Hyderabad (${pin})`,
    };
  }
  if (pin.startsWith('509')) {
    return {
      lat: Number((FARM_COORDS.lat + 0.015 + offsetLat).toFixed(5)),
      lng: Number((FARM_COORDS.lng + 0.018 + offsetLng).toFixed(5)),
      area: `Mahbubnagar (${pin})`,
    };
  }
  return {
    lat: Number((FARM_COORDS.lat + 0.012 + offsetLat).toFixed(5)),
    lng: Number((FARM_COORDS.lng + 0.014 + offsetLng).toFixed(5)),
    area: order?.city || 'Customer Location',
  };
}

export function haversineKm(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Number((2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s))).toFixed(2));
}

export const NUTRITION_COMPARISON = [
  { metric: 'Yolk Color & Carotenoids', desi: 'Deep Golden-Orange (Lutein Rich)', regular: 'Pale Yellow (Low Carotenoids)' },
  { metric: 'Hen Diet', desi: '7-Ingredient Herbal Veg Ration', regular: 'Commercial Concentrate Feed' },
  { metric: 'Antibiotics & Hormones', desi: '100% Natural Neem and Moringa', regular: 'Routine Preventive Additives' },
  { metric: 'Freshness to Door', desi: 'Within 48 Hours of Laying', regular: '7–21 Days Cold-Chain Storage' },
  { metric: 'Shell Strength', desi: 'Thick (Baked Shells & Rock Salt)', regular: 'Thin & Brittle' },
  { metric: 'Taste & Aroma', desi: 'Rich & Creamy', regular: 'Mild & Watery' },
];

export function formatINR(amount) {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN')}`;
}

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${FARM_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}






