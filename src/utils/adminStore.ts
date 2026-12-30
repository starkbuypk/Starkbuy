const KEY_NA_IDS = 'sb_na_ids';

export function getNewArrivalOverrides(): string[] | null {
  try {
    const v = localStorage.getItem(KEY_NA_IDS);
    return v !== null ? JSON.parse(v) : null;
  } catch { return null; }
}

export function setNewArrivalOverrides(ids: string[]): void {
  localStorage.setItem(KEY_NA_IDS, JSON.stringify(ids));
}

export interface CategoryConfig {
  label: string;
  to: string;
  img: string;
  enabled: boolean;
}

export const BOXES_CATEGORY = {
  label: 'Boxes',
  to: '/collections/boxes',
  img: 'https://yfgxtattyuoovrriirtf.supabase.co/storage/v1/object/public/product-images/1798642135052-sn1uhesx8h.jpg',
  enabled: true,
} as const satisfies CategoryConfig;

export function handleBoxesImageError(image: HTMLImageElement) {
  if (image.getAttribute('src') === BOXES_CATEGORY.img) {
    image.src = '/premium-box.jpg';
  } else {
    image.hidden = true;
  }
}

export const DEFAULT_CATEGORIES: CategoryConfig[] = [
  { label: 'Analog', to: '/collections/analog', img: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=400&q=70&fm=webp&auto=format', enabled: true },
  { label: 'Chronograph', to: '/collections/chronograph', img: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=400&q=70&fm=webp&auto=format', enabled: true },
  { label: 'Sports', to: '/collections/sports', img: 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?w=400&q=70&fm=webp&auto=format', enabled: true },
  { label: 'A+ Replica', to: '/collections/replica', img: 'https://images.unsplash.com/photo-1600003014755-ba31aa59c4b6?w=400&q=70&fm=webp&auto=format', enabled: true },
  { label: 'Automatic', to: '/collections/automatic', img: 'https://images.unsplash.com/photo-1582150264904-e0bea5ef0ad1?w=400&q=70&fm=webp&auto=format', enabled: true },
  { label: 'Couple', to: '/collections/couple', img: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=400&q=70&fm=webp&auto=format', enabled: true },
  BOXES_CATEGORY,
];

export function getCategoryConfig(saved: CategoryConfig[] | null): CategoryConfig[] {
  if (!saved) return DEFAULT_CATEGORIES;
  const boxesIndex = saved.findIndex(c => c.to === BOXES_CATEGORY.to);
  if (boxesIndex !== -1) {
    // Keep the saved position, but ignore all editable fields on this built-in category.
    return saved.flatMap((c, i) =>
      i === boxesIndex ? [BOXES_CATEGORY] : c.to === BOXES_CATEGORY.to ? [] : [c],
    );
  }

  // Add the new tile to existing Supabase configs without changing their other entries.
  const couple = saved.findIndex(c => c.label.trim().toLowerCase() === 'couple' || c.to === '/collections/couple');
  const insertAt = couple === -1 ? saved.length : couple + 1;
  return [...saved.slice(0, insertAt), BOXES_CATEGORY, ...saved.slice(insertAt)];
}

export interface AboutContent {
  headline: string;
  story: string;
  mission: string;
  foundedYear: string;
  teamNote: string;
  values: { icon: string; title: string; desc: string }[];
}

export const DEFAULT_ABOUT: AboutContent = {
  headline: 'Precision on Your Wrist',
  story: 'StarkBuy was founded in Rawalpindi with a single conviction: that exceptional timepieces shouldn\'t require an exceptional income. We source precision-engineered watches from verified manufacturers and bring them to Pakistani doorsteps — with the confidence of cash on delivery and the efficiency of a team that actually answers your messages.',
  mission: 'Every watch in our catalog passes a quality inspection before it ships. Every order is packed with care. And when something goes wrong, we make it right without bureaucracy.',
  foundedYear: '2022',
  teamNote: 'This is a small team. We know most of our customers by name. We\'d like to keep it that way.',
  values: [
    { icon: '◈', title: 'Quality First', desc: 'Every piece is inspected before it ships.' },
    { icon: '◉', title: 'Honest Pricing', desc: 'No hidden fees. What you see is what you pay.' },
    { icon: '◎', title: 'Real Support', desc: 'We respond on WhatsApp — fast.' },
    { icon: '◍', title: 'Your Trust', desc: 'Cash on delivery means zero risk for you.' },
  ],
};

export function getAbout(): AboutContent {
  try {
    const v = localStorage.getItem('sb_about_v1');
    return v ? { ...DEFAULT_ABOUT, ...JSON.parse(v) } : DEFAULT_ABOUT;
  } catch { return DEFAULT_ABOUT; }
}

export function saveAbout(data: AboutContent): void {
  localStorage.setItem('sb_about_v1', JSON.stringify(data));
}

export interface Testimonial {
  name: string;
  city: string;
  text: string;
  rating: number;
  watch: string;
}

export const DEFAULT_TESTIMONIALS: Testimonial[] = [];

export interface BusinessHours {
  days: string;
  hours: string;
}

export const DEFAULT_BUSINESS_HOURS: BusinessHours[] = [
  { days: 'Mon – Sat', hours: '10:00 AM – 10:00 PM' },
  { days: 'Sunday', hours: '12:00 PM – 8:00 PM' },
];

const KEY_FREE_SHIPPING = 'sb_free_shipping_threshold';
const DEFAULT_FREE_SHIPPING = 5000;

export function getFreeShippingThreshold(): number {
  try {
    const v = localStorage.getItem(KEY_FREE_SHIPPING);
    return v !== null ? Number(v) : DEFAULT_FREE_SHIPPING;
  } catch { return DEFAULT_FREE_SHIPPING; }
}

export function saveFreeShippingThreshold(amount: number): void {
  localStorage.setItem(KEY_FREE_SHIPPING, String(amount));
}

const KEY_SHIPPING_COST = 'sb_shipping_cost';
const DEFAULT_SHIPPING_COST = 200;

export function getShippingCost(): number {
  try {
    const v = localStorage.getItem(KEY_SHIPPING_COST);
    return v !== null ? Number(v) : DEFAULT_SHIPPING_COST;
  } catch { return DEFAULT_SHIPPING_COST; }
}

export function saveShippingCost(cost: number): void {
  localStorage.setItem(KEY_SHIPPING_COST, String(cost));
}
