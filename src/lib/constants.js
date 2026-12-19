export const FARM_INFO = {
  name: 'AROGYA POULTRY FARM',
  shortName: 'Arogya Poultry',
  tagline: 'Healthy Birds, Healthy Life',
  phones: ['7013983301', '9381420125'],
  primaryPhone: '7013983301',
  whatsappNumber: '917013983301',
  instagram: '@arogya_poultry_44',
  instagramUrl: 'https://www.instagram.com/arogya_poultry_44/',
  mapsUrl:
    'https://www.google.com/maps?q=P2QC+M7+AROGYA+POULTRY+FARM+DESI+EGGS,+Marlu,+Shah+Saheb+Gutta,+Mahbubnagar,+Telangana+509002&ftid=0x3bca250037e788b5:0xd182e31b2442fb08',
  address: 'P2QC+M7, Marlu, Near SBI Bank, Shah Saheb Gutta, Mahbubnagar, Telangana 509002',
  freeDeliveryPincodes: ['509001', '509002'],
  maxPacksPerOrder: 5,
  hsnCode: 'HSN 0407 (0% GST)',
  fssaiDefault: 'FSSAI: Pending Verification | HSN: 0407 (0% GST)',
  rating: '4.9',
  reviewCount: '18+',
  bulkAlertMessage:
    'Online orders are limited to a maximum of 5 packs per customer. For orders above 5 packs, please contact Arogya Poultry Farm directly at 7013983301 / 9381420125 or visit Marlu, Near SBI Bank, Shah Saheb Gutta, Mahbubnagar, Telangana 509002.',
};

export const PACK_FALLBACK_IMAGES = {
  6: '/images/pack-6.jpg',
  12: '/images/pack-12.jpg',
  24: '/images/pack-24.jpg',
  30: '/images/pack-30.jpg',
};

export function getPackImageUrl(pack) {
  const count = Number(pack?.piece_count);
  const raw = pack?.image_url || '';
  // Rewrite legacy missing local paths to optimized .jpg assets
  if (!raw || raw.endsWith('.webp')) {
    return PACK_FALLBACK_IMAGES[count] || '/images/pack-30.jpg';
  }
  if (/^\/images\/pack-(6|12|24|30)\.png$/i.test(raw)) {
    return raw.replace(/\.png$/i, '.jpg');
  }
  return raw;
}

export const DEFAULT_PACKS = [
  {
    id: 'preview-6',
    title: 'Pack of 6 Desi Eggs',
    subtitle: 'Ideal starter tray for small households',
    piece_count: 6,
    price: 95,
    stock: 98,
    image_url: '/images/pack-6.jpg',
    landing_benefits: 'Rich in Protein & Vitamin D\nDeep Orange Nutrient Yolk\n100% Herbal Vegetarian Feed\nFarm-Fresh in 48 Hours',
    is_unlocked: true,
    sort_order: 1,
    _preview: true,
  },
  {
    id: 'preview-12',
    title: 'Pack of 12 Desi Eggs',
    subtitle: 'Weekly nutrition for couples & kids',
    piece_count: 12,
    price: 185,
    stock: 100,
    image_url: '/images/pack-12.jpg',
    landing_benefits: 'High Bioavailable Protein\nRich in Choline & Vitamin D\n100% Herbal Vegetarian Feed\nFarm-Fresh in 48 Hours',
    is_unlocked: true,
    sort_order: 2,
    _preview: true,
  },
  {
    id: 'preview-24',
    title: 'Pack of 24 Desi Eggs',
    subtitle: 'Value pack for growing families',
    piece_count: 24,
    price: 360,
    stock: 99,
    image_url: '/images/pack-24.jpg',
    landing_benefits: 'High Bioavailable Protein\nBoosts Immunity & Vision\n100% Herbal Vegetarian Feed\nFarm-Fresh in 48 Hours',
    is_unlocked: true,
    sort_order: 3,
    _preview: true,
  },
  {
    id: 'preview-30',
    title: 'Pack of 30 Desi Eggs',
    subtitle: 'Full farm tray — best value per egg',
    piece_count: 30,
    price: 450,
    stock: 100,
    image_url: '/images/pack-30.jpg',
    landing_benefits: 'Complete Family Protein\nRich Orange Yolk & Omega-3\n100% Herbal Vegetarian Feed\nFarm-Fresh in 48 Hours',
    is_unlocked: true,
    sort_order: 4,
    _preview: true,
  },
];

export const FEED_ITEMS = [
  {
    id: 'maize',
    name: 'Yellow Maize',
    shortName: 'Yellow Maize',
    img: '/images/feed/maize.jpeg',
    angle: -90,
    popSide: 'bottom',
    tag: 'Golden Yolk Color',
    bullets: [
      'Clean natural energy for active farm hens',
      'Natural xanthophylls create deep golden-orange yolks',
      'Rich in Lutein to support eye vision',
    ],
  },
  {
    id: 'bajra',
    name: 'Bajra (Pearl Millet)',
    shortName: 'Bajra Millet',
    img: '/images/feed/bajra.jpeg',
    angle: -38,
    popSide: 'right',
    tag: 'Warm-Weather Stamina',
    bullets: [
      'Slow-release energy & warm-weather hen stamina',
      'Boosts iron, magnesium, and zinc in every egg',
      'Supports daily family immunity and energy',
    ],
  },
  {
    id: 'soybean',
    name: 'Roasted Soybean Cake',
    shortName: 'Soybean Cake',
    img: '/images/feed/soyabean.jpeg',
    angle: 14,
    popSide: 'right',
    tag: 'Natural Protein',
    bullets: [
      'Lightly roasted for clean, easy protein digestion',
      'Supplies essential amino acids for steady laying',
      'Delivers bioavailable protein for muscle & child growth',
    ],
  },
  {
    id: 'moringa',
    name: 'Moringa Leaves',
    shortName: 'Moringa',
    img: '/images/feed/moringa.jpeg',
    angle: 64,
    popSide: 'right',
    tag: 'Herbal Vitamins',
    bullets: [
      'Shade-dried leaves replace synthetic vitamin premixes',
      'Enriches yolks with natural Vitamins A, C, E & iron',
      'Strengthens natural immunity for hens and families',
    ],
  },
  {
    id: 'greens',
    name: 'Fresh Greens',
    shortName: 'Fresh Greens',
    img: '/images/feed/greens.jpg',
    angle: 116,
    popSide: 'left',
    tag: 'Fresh Phytonutrients',
    bullets: [
      'Natural hydration, enzymes, and gut-friendly fiber',
      'Adds natural folate and fresh phytonutrients',
      'Produces cleaner, fresher-tasting farm eggs',
    ],
  },
  {
    id: 'neem',
    name: 'Neem Leaf Powder',
    shortName: 'Neem Leaf',
    img: '/images/feed/neem.jpg',
    angle: 166,
    popSide: 'left',
    tag: 'Zero Antibiotics',
    bullets: [
      'Natural herbal dewormer — zero chemical medicines',
      'Keeps hens healthy and parasite-free year-round',
      'Guarantees 100% antibiotic- & drug-free eggs',
    ],
  },
  {
    id: 'rocksalt',
    name: 'Rock Salt & Shells',
    shortName: 'Rock Salt',
    img: '/images/feed/rock-salt.jpg',
    angle: -142,
    popSide: 'left',
    tag: 'Strong Shells',
    bullets: [
      'Sendha Namak & baked shells give pure natural calcium',
      'Maintains hen electrolytes without synthetic powders',
      'Builds thick, crack-resistant shells that stay fresh',
    ],
  },
];

export const HEALTH_BENEFITS = [
  {
    id: 'protein',
    title: 'High Bioavailable Protein',
    desc: 'Complete amino acid profile supporting muscle recovery, child growth, and daily stamina.',
  },
  {
    id: 'vitd',
    title: 'Rich in Vitamin D',
    desc: 'Naturally supports stronger bones, teeth, calcium absorption, and immune resilience.',
  },
  {
    id: 'choline',
    title: 'Choline for Brain Health',
    desc: 'Vital nutrient that supports memory, cognitive focus, and healthy nervous system function.',
  },
  {
    id: 'lutein',
    title: 'Lutein & Zeaxanthin',
    desc: 'Carotenoids behind our orange yolk that help protect retina health and clear vision.',
  },
  {
    id: 'omega',
    title: 'Omega-3 & Good HDL',
    desc: 'Supports balanced cholesterol and long-term cardiovascular wellness for every age.',
  },
  {
    id: 'iron',
    title: 'Iron & Vitamin B12',
    desc: 'Helps fight everyday fatigue, boost metabolism, and maintain healthy energy levels.',
  },
];

export const GOOGLE_REVIEWS = [
  {
    id: 'r1',
    quote: 'Our children take every day two eggs of Arogya eggs. Truly fresh and trustworthy quality.',
    author: 'Verified Family',
    initials: 'VF',
    location: 'Mahbubnagar',
    highlight: 'Daily Family Favorite',
    rating: 5,
    featured: true,
  },
  {
    id: 'r2',
    quote: 'Good quality desi eggs and very reasonable pricing directly from the farm.',
    author: 'Local Customer',
    initials: 'LC',
    location: 'Mahbubnagar',
    highlight: 'Quality & Value',
    rating: 5,
  },
  {
    id: 'r3',
    quote: 'Good services and healthy food — Arogya desi eggs have become part of our daily routine.',
    author: 'Google Reviewer',
    initials: 'GR',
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
  { metric: 'Antibiotics & Hormones', desi: '0% — Natural Neem & Moringa', regular: 'Routine Preventive Additives' },
  { metric: 'Freshness to Door', desi: 'Within 48 Hours of Laying', regular: '7–21 Days Cold-Chain Storage' },
  { metric: 'Shell Strength', desi: 'Thick (Baked Shells & Rock Salt)', regular: 'Thin & Brittle' },
  { metric: 'Taste & Aroma', desi: 'Rich, Creamy & Zero Fishy Odor', regular: 'Mild & Watery' },
];

export function formatINR(amount) {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN')}`;
}

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${FARM_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
