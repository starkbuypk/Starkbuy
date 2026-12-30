import { useState, useMemo, useRef, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSEO } from '../hooks/useSEO';
import { formatPrice } from '../data/products';
import type { WatchCategory, WatchGender } from '../data/products';
import { useAllProducts, useCategories } from '../hooks/useStoreData';
import { ProductCard } from '../components/ProductCard';
import { IconChevronRight } from '../components/icons/Icons';
import { useShippingConfig } from '../hooks/useStoreData';
import { BRAND } from '../config';
import { BOXES_CATEGORY } from '../utils/adminStore';
const GENDERS: WatchGender[] = ['Men', 'Women', 'Unisex'];
const PAGE_SIZE = 12;

type SortValue = 'featured' | 'price_asc' | 'price_desc' | 'newest' | 'popular';
const SORTS: { label: string; value: SortValue }[] = [
  { label: 'Popularity', value: 'popular' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Newest', value: 'newest' },
  { label: 'Featured', value: 'featured' },
];

function SortDropdown({ sort, onChange }: { sort: SortValue; onChange: (v: SortValue) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  const current = SORTS.find(s => s.value === sort)!;

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4375rem 0.875rem', background: 'transparent', border: '1px solid rgba(26,22,20,0.10)', borderRadius: '0.5rem', color: 'var(--luna-fg)', fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', cursor: 'pointer', whiteSpace: 'nowrap', minHeight: 38 }}
      >
        <span style={{ color: 'var(--luna-muted)', fontSize: '0.8125rem' }}>Sort:</span>
        <span style={{ fontWeight: 600 }}>{current.label}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 200ms', color: 'var(--luna-muted)' }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 0.5rem)', background: 'rgba(212,204,196,0.98)', border: '1px solid rgba(26,22,20,0.09)', borderRadius: '0.75rem', overflow: 'hidden', zIndex: 200, minWidth: 200, backdropFilter: 'blur(16px)', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
          {SORTS.map(s => (
            <button
              key={s.value}
              onClick={() => { onChange(s.value); setOpen(false); }}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1.125rem', background: 'transparent', border: 'none', color: s.value === sort ? 'var(--luna-fg)' : 'var(--luna-muted)', fontFamily: 'DM Sans, sans-serif', fontSize: '0.9rem', cursor: 'pointer', textAlign: 'left', fontWeight: s.value === sort ? 600 : 400, transition: 'background 100ms', borderBottom: '1px solid rgba(26,22,20,0.05)' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(26,22,20,0.06)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
            >
              {s.label}
              {s.value === sort && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--luna-1)" strokeWidth={2.5}><polyline points="20 6 9 17 4 12" /></svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Pagination({ page, total, pageSize, onChange }: { page: number; total: number; pageSize: number; onChange: (p: number) => void }) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '3rem', flexWrap: 'wrap' }}>
      <button
        onClick={() => { onChange(page - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        disabled={page === 1}
        style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.5rem 0.875rem', background: 'transparent', border: '1px solid rgba(26,22,20,0.10)', borderRadius: '0.5rem', color: page === 1 ? 'rgba(201,168,76,0.35)' : 'var(--luna-muted)', fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', cursor: page === 1 ? 'default' : 'pointer', minHeight: 40 }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="15 18 9 12 15 6" /></svg>
        Prev
      </button>

      {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
        <button
          key={n}
          onClick={() => { onChange(n); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          style={{ width: 40, height: 40, borderRadius: '0.5rem', background: n === page ? 'rgba(26,22,20,0.12)' : 'transparent', border: n === page ? '1px solid var(--luna-1)' : '1px solid rgba(26,22,20,0.10)', color: n === page ? 'var(--luna-1)' : 'var(--luna-muted)', fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', fontWeight: n === page ? 700 : 400, cursor: 'pointer' }}
        >
          {n}
        </button>
      ))}

      <button
        onClick={() => { onChange(page + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        disabled={page === totalPages}
        style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.5rem 0.875rem', background: 'transparent', border: '1px solid rgba(26,22,20,0.10)', borderRadius: '0.5rem', color: page === totalPages ? 'rgba(201,168,76,0.35)' : 'var(--luna-muted)', fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', cursor: page === totalPages ? 'default' : 'pointer', minHeight: 40 }}
      >
        Next
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><polyline points="9 18 15 12 9 6" /></svg>
      </button>

      <span style={{ fontSize: '0.8125rem', color: 'var(--luna-muted)', marginLeft: '0.25rem' }}>
        Page {page} of {totalPages}
      </span>
    </div>
  );
}

export default function Collections() {
  const { category } = useParams<{ category?: string }>();
  const { threshold: freeShipThreshold } = useShippingConfig();
  const products = useAllProducts();
  const allCats = useCategories();
  // Only enabled categories from admin panel — already filtered by hook
  const CATEGORIES = (allCats ?? []).map(c => c.label) as WatchCategory[];
  const [sort, setSort] = useState<SortValue>('popular');
  const [page, setPage] = useState(1);
  const [activeCategory, setActiveCategory] = useState<WatchCategory | 'All'>(() =>
    category?.toLowerCase() === 'boxes' ? BOXES_CATEGORY.label : 'All',
  );
  const [activeGender, setActiveGender] = useState<WatchGender | 'All'>('All');
  const [inStockOnly, setInStockOnly] = useState(false);

  // Set initial category from URL param once categories load from Supabase
  useEffect(() => {
    if (!category) return;
    const normalizedParam = category.toLowerCase().replace(/[^a-z]/g, '');
    if (normalizedParam === 'boxes') {
      setActiveCategory(BOXES_CATEGORY.label);
      setPage(1);
      return;
    }
    const configuredCategory = (allCats ?? []).find(c => {
      const configuredSlug = c.to.split('/').filter(Boolean).pop() ?? '';
      const labelSlug = c.label.toLowerCase().replace(/[^a-z]/g, '');
      return configuredSlug.toLowerCase().replace(/[^a-z]/g, '') === normalizedParam || labelSlug === normalizedParam;
    });
    if (configuredCategory) setActiveCategory(configuredCategory.label as WatchCategory);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, allCats]);

  const catLabel = activeCategory === 'All' ? 'All Watches' : activeCategory;
  const isBoxes = activeCategory === BOXES_CATEGORY.label;
  const collectionTitle = isBoxes ? 'Watch Boxes in Pakistan' : `${catLabel} Watches in Pakistan`;
  useSEO({
    title: activeCategory === 'All' ? 'Shop All Watches | StarkBuy Pakistan' : `${collectionTitle} | StarkBuy`,
    description: `Browse ${isBoxes ? 'watch boxes' : `${catLabel.toLowerCase()} watches`} in Pakistan. Cash on delivery available. Free shipping on orders above ${BRAND.currencySymbol} ${freeShipThreshold.toLocaleString()}. Shop now at StarkBuy.`,
    canonical: activeCategory === 'All' ? '/collections' : `/collections/${activeCategory.toLowerCase().replace(/[^a-z]/g, '')}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.starkbuypk.com' },
        { '@type': 'ListItem', position: 2, name: 'Shop', item: 'https://www.starkbuypk.com/collections' },
        ...(activeCategory !== 'All' ? [{ '@type': 'ListItem', position: 3, name: catLabel, item: `https://www.starkbuypk.com/collections/${activeCategory.toLowerCase().replace(/[^a-z]/g, '')}` }] : []),
      ],
    },
  });

  const filtered = useMemo(() => {
    let list = [...products];
    if (activeCategory !== 'All') list = list.filter(p => p.category === activeCategory);
    if (activeGender !== 'All') list = list.filter(p => p.gender === activeGender);
    if (inStockOnly) list = list.filter(p => p.inStock);
    switch (sort) {
      case 'price_asc': list.sort((a, b) => a.codPrice - b.codPrice); break;
      case 'price_desc': list.sort((a, b) => b.codPrice - a.codPrice); break;
      case 'newest': list.sort((a, b) => (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0)); break;
      case 'popular': list.sort((a, b) => b.unitsSold - a.unitsSold); break;
      default: list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }
    return list;
  }, [activeCategory, activeGender, inStockOnly, sort, products]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleCategoryChange(cat: WatchCategory | 'All') {
    setActiveCategory(cat);
    setPage(1);
  }
  function handleSortChange(s: SortValue) {
    setSort(s);
    setPage(1);
  }

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '1.25rem 1.25rem 3rem' }}>
      {/* Breadcrumb */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--luna-muted)', marginBottom: '1.75rem' }}>
        <Link to="/" style={{ color: 'var(--luna-muted)', textDecoration: 'none' }}>Home</Link>
        <IconChevronRight size={12} />
        <span style={{ color: 'var(--luna-fg)' }}>Shop</span>
        {activeCategory !== 'All' && (
          <>
            <IconChevronRight size={12} />
            <span style={{ color: 'var(--luna-fg)' }}>{activeCategory}</span>
          </>
        )}
      </nav>

      <div className={isBoxes ? 'mb-7 grid items-center gap-5 sm:grid-cols-[1fr_14rem]' : 'mb-7'}>
        <h1 className="font-display" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 600, letterSpacing: '-0.02em', margin: 0 }}>
          {activeCategory === 'All'
            ? 'Buy Watches Online in Pakistan'
            : collectionTitle}
        </h1>
        {isBoxes && (
          <div className="relative grid aspect-square w-full max-w-56 place-items-center overflow-hidden bg-[#EBEBEB]">
            <span aria-hidden="true" className="text-sm text-[var(--luna-fg)]">Watch Boxes</span>
            <img
              src={BOXES_CATEGORY.img}
              alt="Brown leather watch box with a cream cushion holding a gold and silver watch"
              width={640}
              height={640}
              className="absolute inset-0 h-full w-full object-cover"
              onError={event => { event.currentTarget.hidden = true; }}
            />
          </div>
        )}
      </div>

      {/* Category chips — flat, no pills */}
      <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap', marginBottom: '1.75rem' }}>
        {(['All', ...CATEGORIES] as const).map(cat => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            aria-pressed={activeCategory === cat}
            className={`chip${activeCategory === cat ? ' active' : ''}`}
          >
            {cat === 'All' ? 'All Watches' : cat}
          </button>
        ))}
      </div>

      {/* Toolbar — Filters row + Sort */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '2.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid rgba(26,22,20,0.06)' }}>
        {/* Gender filter */}
        <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
          {(['All', ...GENDERS] as const).map(g => (
            <button
              key={g}
              onClick={() => { setActiveGender(g); setPage(1); }}
              className={`chip${activeGender === g ? ' active' : ''}`}
            >
              {g === 'All' ? 'All Genders' : g}
            </button>
          ))}
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--luna-muted)', cursor: 'pointer', userSelect: 'none' }}>
          <input type="checkbox" checked={inStockOnly} onChange={e => { setInStockOnly(e.target.checked); setPage(1); }} style={{ accentColor: 'var(--luna-1)', width: 14, height: 14 }} />
          In stock only
        </label>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--luna-muted)', whiteSpace: 'nowrap' }}>{filtered.length} {isBoxes ? (filtered.length === 1 ? 'box' : 'boxes') : 'watches'}</span>
          <SortDropdown sort={sort} onChange={handleSortChange} />
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '6rem 0', color: 'var(--luna-muted)' }}>
          <p style={{ fontSize: '1.0625rem', marginBottom: '1.25rem' }}>No {isBoxes ? 'watch boxes' : 'watches'} match your filters.</p>
          <button onClick={() => { setActiveCategory('All'); setActiveGender('All'); setInStockOnly(false); setPage(1); }} className="btn btn-outline">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="responsive-product-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '1.25rem' }}>
          {paginated.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}

      {/* Pagination */}
      <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />

      {/* SEO category description — informational text for Google */}
      <CategorySeoText category={activeCategory} freeShippingThreshold={freeShipThreshold} />
    </div>
  );
}

const CATEGORY_SEO: Record<string, string> = {
  All: `Explore StarkBuy's complete collection of premium watches for men and women in Pakistan. Whether you're looking for an everyday Analog watch, a sporty Chronograph, an elegant Automatic, or a stylish Couple timepiece — we have it all. Every watch ships nationwide with Cash on Delivery available across Pakistan, including Rawalpindi, Islamabad, Lahore, Karachi, and Peshawar. Every watch includes a 12-month warranty and a 7-day hassle-free return policy.`,

  Analog: `Discover our curated range of men's and women's Analog watches in Pakistan. Analog watches combine classic design with reliable timekeeping — perfect for both formal occasions and daily wear. Our collection features stainless steel cases, leather and steel bracelet straps, mineral and sapphire glass options, and Quartz movements for precise accuracy. Shop Analog watches with cash on delivery across Pakistan.`,

  Chronograph: `Explore premium Chronograph watches for men in Pakistan at StarkBuy. Chronograph timepieces feature precision multi-dial stopwatch functions, tachymeter bezels, and bold dial designs — engineered for the detail-oriented wearer. Available in 40mm–46mm case sizes with stainless steel and silicone strap options. All Chronograph watches come with a 12-month warranty and cash on delivery across Pakistan.`,

  Automatic: `Browse Automatic mechanical watches in Pakistan at the best prices. Automatic watches are powered by your wrist's natural motion — no battery needed. Our range features exhibition casebacks, skeleton dials, and precision self-winding movements. Perfect for watch enthusiasts and collectors. Available in multiple case sizes (38mm–44mm) with leather and steel bracelet options. Order with cash on delivery across Pakistan.`,

  Sports: `Find durable Sports watches for men in Pakistan at StarkBuy. Built for active lifestyles, our Sports watch collection features water resistance up to 30–50m, shock-resistant cases, silicone and nylon straps, and luminous dials for low-light visibility. Ideal for outdoor activities, gym wear, or casual daily use. Shop Sports watches online with cash on delivery across Pakistan.`,

  Luxury: `Shop our premium Luxury watch collection in Pakistan. These elegant timepieces are crafted for those who appreciate refined craftsmanship — featuring sapphire crystal glass, genuine leather straps, precision Swiss-style movements, and polished stainless steel cases. Perfect for business, formal events, or as a meaningful gift. Cash on delivery available across Pakistan.`,

  'A+ Replica': `StarkBuy offers a curated selection of high-quality A+ grade replica-style watches in Pakistan. Designed to replicate the look and feel of iconic international timepieces, these watches feature accurate movements, solid case construction, and premium finishing. Available with cash on delivery nationwide.`,

  Smart: `Explore Smart watches in Pakistan available at StarkBuy. Combining technology with style, our Smart watches offer health tracking, notification alerts, and app connectivity alongside classic watch aesthetics. Available in multiple color and strap options. Order online with cash on delivery across Pakistan.`,

  Ladies: `Discover our Ladies watch collection in Pakistan — elegant, refined timepieces designed for women. From slim minimalist dials to jewel-embellished designs, our women's watches come in rose gold, silver, and two-tone finishes with leather and mesh bracelet straps. Perfect as a gift or personal treat. Cash on delivery available nationwide.`,

  Couple: `Shop Couple watches in Pakistan at StarkBuy — matching his-and-hers timepiece sets perfect for weddings, anniversaries, and gifts. Our Couple watch sets feature coordinating designs in matching finishes with complementary case sizes for men and women. Available in Analog and Quartz styles. Order online with cash on delivery across Pakistan.`,

  Boxes: 'Browse watch boxes for storing, displaying, or gifting your timepieces. Cash on delivery is available across Pakistan.',

  Sale: `Browse discounted watches on sale at StarkBuy Pakistan. Get the best deals on premium Analog, Chronograph, Sports, and Luxury watches at reduced prices. All sale watches come with the same 12-month warranty and 7-day return policy. Cash on delivery available nationwide. Stock is limited — shop now before they sell out.`,
};

function CategorySeoText({ category, freeShippingThreshold }: { category: string; freeShippingThreshold: number }) {
  const text = CATEGORY_SEO[category] || CATEGORY_SEO['All'];
  return (
    <div style={{ marginTop: '3rem', borderTop: 'var(--rule)', paddingTop: '2rem' }}>
      <p className="eyebrow" style={{ margin: '0 0 0.75rem', color: 'var(--luna-muted)' }}>
        About {category === 'All' ? 'Our Collection' : category === BOXES_CATEGORY.label ? 'Watch Boxes' : `${category} Watches`}
      </p>
      <p style={{ fontSize: '0.875rem', color: 'var(--luna-muted)', lineHeight: 1.8, maxWidth: 760 }}>
        {text} Free delivery is available on orders above {BRAND.currencySymbol} {freeShippingThreshold.toLocaleString()}.
      </p>
    </div>
  );
}
