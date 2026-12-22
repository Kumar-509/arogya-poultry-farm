import { EGG_GUIDE } from '@/lib/eggGuide';
import { EGG_STORIES } from '@/lib/eggStories';

export const FEATURED_BLOG_POSTS = [EGG_GUIDE, ...EGG_STORIES];

export const DESI_EGG_FAQS = [
  { q: 'What makes Arogya Eggs special?', a: 'Our hens roam on the farm and forage for natural ground food. Their feed includes millets such as bajra, moringa, neem and other leaves.' },
  { q: 'Are the hens given antibiotics or hormones?', a: 'The farm reports no antibiotic or hormone use in raising its hens. Contact us for information about our testing and licenses.' },
  { q: 'How fresh are the eggs?', a: 'We collect eggs daily, clean and inspect them, and pack them for direct delivery. Our delivery target is within 48 hours of laying.' },
  { q: 'Why do egg sizes and shell colors vary?', a: 'Our eggs have naturally brown shells and may vary in size. Each hen lays eggs of slightly different sizes.' },
  { q: 'What color are the yolks?', a: 'Our yolks are typically yellow. Color can vary naturally with the hens’ diet.' },
  { q: 'How do Arogya eggs taste?', a: 'Their taste is similar to regular eggs. Enjoy them in curries, omelettes, boiled eggs or other thoroughly cooked dishes.' },
  { q: 'Do the eggs contain protein?', a: 'Eggs are a source of protein. Protein per egg varies with size. Contact the farm for available lab test results.' },
  { q: 'How should I store my eggs?', a: 'Refrigerate promptly on an inside shelf, at 4°C or below. Keep eggs in their original carton, pointed end down, away from strong odors.' },
  { q: 'How long do the eggs keep?', a: 'The farm estimates 1–2 weeks of shelf life. Refrigerate promptly and follow the date on the pack if provided.' },
  { q: 'Should I wash the eggs before storing or cooking?', a: 'Avoid washing eggs at home. Keep them refrigerated in their carton and wash your hands and utensils after handling raw eggs.' },
  { q: 'How are eggs cleaned and packed?', a: 'The farm cleans and sanitizes eggs, checks them for cracks and packs them in durable packaging before dispatch.' },
  { q: 'Where do you deliver?', a: 'We offer free same-day delivery within 10 km of the farm and ship across India. Nationwide delivery is targeted within 48 hours, subject to the shipping route.' },
  { q: 'What does shipping cost?', a: 'Delivery within 10 km is free. Beyond that, charges depend on distance and the shipping vendor’s rates. Contact us to confirm your quote.' },
  { q: 'Where can I see pack sizes and prices?', a: 'Visit the Shop page for current pack sizes, prices and availability.' },
  { q: 'Which payment methods can I use?', a: 'Checkout offers available payment options including cash on delivery, UPI, cards and net banking.' },
  { q: 'Can I choose a delivery slot?', a: 'Yes. Choose an available date and time at checkout. The farm also delivers on Sundays and holidays, subject to availability.' },
  { q: 'What if eggs arrive cracked?', a: 'WhatsApp your order ID and photos within 24–48 hours of delivery. We verify the claim and arrange the next steps for eligible replacements under our return policy.' },
  { q: 'Can I arrange regular deliveries?', a: 'Yes. Contact us on WhatsApp to arrange recurring deliveries and to pause or cancel a subscription.' },
  { q: 'Can I cancel an order?', a: 'You can cancel before packing begins. Once packing starts, cancellation is unavailable. Contact the farm promptly with your order ID.' },
  { q: 'How can I order a larger quantity?', a: 'For orders over 60 eggs, contact us on WhatsApp to discuss availability and delivery.' },
];
export function getFeaturedPostBySlug(slug) {
  return FEATURED_BLOG_POSTS.find((p) => p.slug === slug) || null;
}

export function buildFaqJsonLd(faqs = DESI_EGG_FAQS) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

