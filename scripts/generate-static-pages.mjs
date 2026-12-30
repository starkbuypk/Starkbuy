import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const outputDirectory = path.resolve('dist');
const siteUrl = (process.env.SITE_URL || 'https://www.starkbuypk.com').replace(/\/+$/, '');
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

const staticPages = [
  {
    route: '/collections',
    title: 'Shop All Watches | StarkBuy Pakistan',
    description: 'Browse premium watches for men and women in Pakistan with cash on delivery, nationwide shipping, warranty, and easy returns.',
  },
  {
    route: '/collections/boxes',
    title: 'Watch Boxes in Pakistan | StarkBuy',
    description: 'Shop watch boxes for storing, displaying, or gifting your timepieces. Cash on delivery across Pakistan.',
  },
  {
    route: '/about',
    title: 'About StarkBuy | Premium Watches in Pakistan',
    description: 'Learn about StarkBuy, a Pakistan-based watch store offering curated timepieces, cash on delivery, warranty, and nationwide support.',
  },
  {
    route: '/blog',
    title: 'Watch Guides & Style Journal | StarkBuy',
    description: 'Read StarkBuy watch guides, care advice, buying tips, and style inspiration for watch enthusiasts across Pakistan.',
  },
  {
    route: '/support/contact-us',
    title: 'Contact StarkBuy | WhatsApp & Email Support',
    description: 'Contact StarkBuy for product, delivery, sizing, exchange, or order support through WhatsApp and email.',
  },
  {
    route: '/support/exchange-policy',
    title: 'Exchange & Return Policy | StarkBuy Pakistan',
    description: 'Read the StarkBuy exchange and return policy, including eligibility, timelines, item condition, and support instructions.',
  },
  {
    route: '/support/size-guide',
    title: 'Watch Size Guide | StarkBuy Pakistan',
    description: 'Use the StarkBuy watch size guide to choose the right case diameter and fit for your wrist before placing an order.',
  },
  {
    route: '/support/payment-methods',
    title: 'Payment Methods | StarkBuy Pakistan',
    description: 'Learn about cash on delivery and accepted payment methods for StarkBuy watch orders across Pakistan.',
  },
  {
    route: '/legal/privacy-policy',
    title: 'Privacy Policy | StarkBuy Pakistan',
    description: 'Read how StarkBuy collects, uses, stores, and protects customer information when you browse or place an order.',
  },
  {
    route: '/legal/terms-of-service',
    title: 'Terms of Service | StarkBuy Pakistan',
    description: 'Review the terms that apply when browsing StarkBuy or ordering watches for delivery across Pakistan.',
  },
];

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function escapeXml(value) {
  return escapeHtml(value).replaceAll("'", '&apos;');
}

function routeToOutputFile(route) {
  const segments = route.split('/').filter(Boolean).map(segment => encodeURIComponent(segment));
  return path.join(outputDirectory, ...segments, 'index.html');
}

async function fetchPublicData() {
  if (!supabaseUrl || !supabaseKey) {
    console.warn('Static catalog generation: Supabase build credentials are absent; emitting static routes only.');
    return { products: [], configuredCategories: [] };
  }

  const headers = {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
  };
  const [productsResponse, categoriesResponse] = await Promise.all([
    fetch(`${supabaseUrl}/rest/v1/products?select=data&order=created_at.asc`, { headers }),
    fetch(`${supabaseUrl}/rest/v1/site_config?select=value&key=eq.categories`, { headers }),
  ]);
  if (!productsResponse.ok) throw new Error(`Catalog request failed (${productsResponse.status})`);
  if (!categoriesResponse.ok) throw new Error(`Category request failed (${categoriesResponse.status})`);

  const productRows = await productsResponse.json();
  const categoryRows = await categoriesResponse.json();
  return {
    products: productRows.map(row => row.data).filter(product => product?.slug && product?.name),
    configuredCategories: categoryRows[0]?.value ?? [],
  };
}

function categorySlug(category) {
  return category.toLowerCase().replace(/[^a-z]/g, '');
}

function configuredCategorySlug(category) {
  const fromRoute = category.to?.split('/').filter(Boolean).pop();
  return fromRoute || categorySlug(category.label);
}

function categoryEntries(products, configuredCategories) {
  const entries = new Map();
  for (const category of configuredCategories) {
    if (category?.enabled !== false && category?.label) {
      entries.set(configuredCategorySlug(category), category.label);
    }
  }
  for (const product of products) {
    if (product.category) {
      const slug = categorySlug(product.category);
      if (!entries.has(slug)) entries.set(slug, product.category);
    }
  }
  return [...entries].map(([slug, label]) => ({ slug, label }));
}

function pageHtml(shell, title, description, canonicalUrl) {
  const escapedTitle = escapeHtml(title);
  const escapedDescription = escapeHtml(description);
  const cleanedShell = shell
    .replace(/<meta\s+name=["']description["'][^>]*>\s*/gi, '')
    .replace(/<link\s+rel=["']canonical["'][^>]*>\s*/gi, '');

  return cleanedShell
    .replace(/<title>.*?<\/title>/s, `<title>${escapedTitle}</title>`)
    .replace(
      /<\/head>/,
      `<meta name="description" content="${escapedDescription}">` +
      `<link rel="canonical" href="${escapeHtml(canonicalUrl)}"></head>`,
    );
}

async function emitPage(shell, route, title, description) {
  const file = routeToOutputFile(route);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, pageHtml(shell, title, description, `${siteUrl}${route}`));
}

const shell = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
let products = [];
let configuredCategories = [];
try {
  ({ products, configuredCategories } = await fetchPublicData());
} catch (error) {
  console.warn(`Static catalog generation skipped: ${error.message}`);
}

const categories = categoryEntries(products, configuredCategories).filter(category =>
  !staticPages.some(page => page.route === `/collections/${category.slug}`),
);
const dynamicRoutes = [
  ...categories.map(category => `/collections/${category.slug}`),
  ...products.map(product => `/product/${encodeURIComponent(product.slug)}`),
];
const routes = [...new Set(['/', ...staticPages.map(page => page.route), ...dynamicRoutes])];

await Promise.all([
  ...staticPages.map(page => emitPage(
    shell,
    page.route,
    page.title,
    page.description,
  )),
  ...categories.map(category => emitPage(
    shell,
    `/collections/${category.slug}`,
    `${category.label} Watches in Pakistan | StarkBuy`,
    `Shop ${category.label} watches at StarkBuy with cash on delivery across Pakistan.`,
  )),
  ...products.map(product => emitPage(
    shell,
    `/product/${encodeURIComponent(product.slug)}`,
    `${product.name} | StarkBuy Pakistan`,
    `${product.description || `Shop the ${product.name} watch at StarkBuy.`}`.slice(0, 155),
  )),
]);

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...routes.map(route => `  <url><loc>${escapeXml(`${siteUrl}${route}`)}</loc></url>`),
  '</urlset>',
  '',
].join('\n');

await writeFile(path.join(outputDirectory, 'sitemap.xml'), sitemap);
console.log(`Static generation: ${routes.length} sitemap URLs, ${dynamicRoutes.length} catalog pages.`);
