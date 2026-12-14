import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const revalidate = 60;

const WHATSAPP_PHONE = '966552400778';
const SITE_URL = 'https://orientenergyco.com';

interface FeaturedProductDoc {
  _id?: string;
  id?: string;
  title: string;
  slug: string;
  sku?: string;
  categoryName?: string;
  shortDescription?: string;
  fullDescription?: string;
  features?: string[];
  specifications?: { label: string; value: string }[];
  image: string;
  images?: string[];
  whatsappMessage?: string;
  inStock?: boolean;
  isActive?: boolean;
  seoTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  secondaryKeywords?: string[];
  imageAlt?: string;
  imageTitle?: string;
  brand?: string;
  canonicalUrl?: string;
  relatedProducts?: FeaturedProductDoc[];
}

const FALLBACK_FEATURED_PRODUCTS: Record<string, FeaturedProductDoc> = {
  'ringers-heavy-duty-impact-safety-gloves': {
    title: 'Ringers Heavy Duty Impact Safety Gloves',
    slug: 'ringers-heavy-duty-impact-safety-gloves',
    sku: 'OETC-FP-RINGERS',
    categoryName: 'PPE & Safety Equipment',
    image: '/products/ringers-impact-gloves.jpg',
    shortDescription: 'Heavy-duty impact and cut-resistant industrial safety gloves engineered for oil & gas, drilling rigs, and mechanical maintenance.',
    fullDescription: 'Ringers Heavy Duty Impact Safety Gloves deliver superior TPR (Thermoplastic Rubber) impact protection across knuckles, fingers, and thumb pinch zones for harsh Saudi Arabian oilfield and industrial operations.',
    features: ['ANSI/ISEA 138 Level 2 Impact Protection', 'Oil & Fluid Resistant Synthetic Leather Palm', 'High-Visibility Yellow & Black Design'],
    inStock: true,
    brand: 'Orient Energy',
  },
  'dupont-tyvek-protective-chemical-coveralls': {
    title: 'DuPont Tyvek Protective Chemical Coveralls',
    slug: 'dupont-tyvek-protective-chemical-coveralls',
    sku: 'OETC-FP-TYVEK',
    categoryName: 'PPE & Safety Equipment',
    image: '/products/tyvek-protective-coverall.jpg',
    shortDescription: 'Lightweight, breathable DuPont Tyvek chemical and particulate barrier coveralls for refinery, painting, and hazardous maintenance.',
    fullDescription: 'DuPont Tyvek Protective Chemical Coveralls provide an inherent barrier against hazardous fine particles, liquid chemical splashes, and industrial aerosols.',
    features: ['Type 5 & Type 6 Certified Barrier', 'Breathable Flash-Spun Polyethylene', 'Antistatic Treated (EN 1149-5)'],
    inStock: true,
    brand: 'Orient Energy',
  },
  'aluminium-camlock-type-e': {
    title: 'Aluminium Camlock Type E',
    slug: 'aluminium-camlock-type-e',
    sku: 'OETC-FP-CAMLOCK-E',
    categoryName: 'Pipe Fittings and Flanges',
    image: '/uploads/camlock-type-e.png',
    shortDescription: 'Precision die-cast aluminium Type E camlock quick coupling (male adapter x hose shank) for industrial fluid transfer.',
    features: ['Male Adapter x Serrated Hose Shank', 'A-A-59326 / MIL-C-27487 Compliant', 'Sizes 1/2" to 6"'],
    inStock: true,
    brand: 'Orient Energy',
  },
  'aluminium-camlock-type-d': {
    title: 'Aluminium Camlock Type D',
    slug: 'aluminium-camlock-type-d',
    sku: 'OETC-FP-CAMLOCK-D',
    categoryName: 'Pipe Fittings and Flanges',
    image: '/uploads/camlock-type-d.png',
    shortDescription: 'Heavy-duty aluminium Type D camlock coupling (female coupler x female NPT/BSP thread) with stainless steel cam arms.',
    features: ['Female Coupler x Female NPT/BSP Thread', 'Stainless Steel Cam Arms', 'Buna-N Gasket Standard'],
    inStock: true,
    brand: 'Orient Energy',
  },
  'aluminium-camlock-type-b': {
    title: 'Aluminium Camlock Type B',
    slug: 'aluminium-camlock-type-b',
    sku: 'OETC-FP-CAMLOCK-B',
    categoryName: 'Pipe Fittings and Flanges',
    image: '/uploads/camlock-type-b.png',
    shortDescription: 'Aluminium Type B camlock coupling (female coupler x male NPT/BSP thread) for quick manifold and tank connections.',
    features: ['Female Coupler x Male NPT/BSP Thread', 'High-Strength Aluminium Alloy', 'Positive Locking Cam Arms'],
    inStock: true,
    brand: 'Orient Energy',
  },
  'aluminium-camlock-type-a': {
    title: 'Aluminium Camlock Type A',
    slug: 'aluminium-camlock-type-a',
    sku: 'OETC-FP-CAMLOCK-A',
    categoryName: 'Pipe Fittings and Flanges',
    image: '/uploads/camlock-type-a.png',
    shortDescription: 'Aluminium Type A camlock adapter (male adapter x female NPT/BSP thread) for industrial piping and hose assemblies.',
    features: ['Male Camlock Adapter x Female NPT/BSP Thread', 'Precision Machined Groove', 'Sizes 1/2" to 6"'],
    inStock: true,
    brand: 'Orient Energy',
  },
  'aluminum-camlock-couplings': {
    title: 'Aluminum Camlock Couplings',
    slug: 'aluminum-camlock-couplings',
    sku: 'OETC-FP-CAMLOCK-SET',
    categoryName: 'Pipe Fittings and Flanges',
    image: '/uploads/aluminumcamlock.webp',
    shortDescription: 'Complete range of Aluminum Camlock Couplings (Types A, B, C, D, E, F, DC, DP) for industrial hose and pipeline transfer.',
    features: ['Full Range: Types A-F, DC & DP', 'Stainless Steel Cam Levers & Pins', 'NBR / EPDM / Viton Gaskets'],
    inStock: true,
    brand: 'Orient Energy',
  },
  'butterfly-valve': {
    title: 'Industrial Butterfly Valve',
    slug: 'butterfly-valve',
    sku: 'OETC-FP-BFVALVE',
    categoryName: 'Pipe Fittings and Flanges',
    image: '/uploads/butterflyvalve.jpg',
    shortDescription: 'Wafer & lug type industrial butterfly valve with stainless steel disc and resilient EPDM/PTFE seat for flow isolation.',
    features: ['Ductile Iron Epoxy-Coated Body', 'CF8M (316SS) Disc', 'EPDM / PTFE Bubble-Tight Seat'],
    inStock: true,
    brand: 'Orient Energy',
  },
};

async function getFeaturedProduct(slug: string): Promise<FeaturedProductDoc | null> {
  const cleanSlug = slug.toLowerCase();
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1800);
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'https://orient-dynamic-mern-website.onrender.com/api';
    const res = await fetch(`${apiBase}/featured-products/${cleanSlug}`, {
      signal: controller.signal,
      next: { revalidate: 60 },
    });
    clearTimeout(timeoutId);
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        return json.data;
      }
    }
  } catch {
    // Fallback below if backend is cold or unreachable
  }
  return FALLBACK_FEATURED_PRODUCTS[cleanSlug] || null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getFeaturedProduct(slug);

  if (!product) {
    return {
      title: 'Featured Product Not Found | Orient Energy Trading Company',
    };
  }

  const pageUrl = `${SITE_URL}/featured-product/${product.slug || slug}`;
  const canonicalUrl = product.canonicalUrl?.trim() || pageUrl;
  const pageTitle =
    product.seoTitle?.trim() || `${product.title} | ${product.brand || 'Orient Energy'} Saudi Arabia`;
  const metaDesc =
    product.metaDescription?.trim() ||
    product.shortDescription?.trim() ||
    `Procure genuine ${product.title} from Orient Energy Trading Company in Saudi Arabia. Certified industrial supply and fast logistics.`;

  const keywordsList = [
    product.focusKeyword,
    ...(product.secondaryKeywords || []),
    product.title,
    product.categoryName || 'Industrial Equipment',
    product.brand || 'Orient Energy',
    'Saudi Arabia industrial supplies',
  ].filter(Boolean) as string[];

  const mainImageUrl = product.image?.startsWith('http')
    ? product.image
    : `${SITE_URL}${product.image || '/categories/all-fittings.jpeg'}`;

  return {
    title: pageTitle,
    description: metaDesc,
    keywords: keywordsList,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: pageTitle,
      description: metaDesc,
      url: canonicalUrl,
      siteName: 'Orient Energy Trading Company',
      type: 'website',
      images: [
        {
          url: mainImageUrl,
          alt: product.imageAlt || product.title,
        },
      ],
    },
  };
}

export default async function FeaturedProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getFeaturedProduct(slug);

  if (!product) {
    notFound();
  }

  const gallery =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image || '/categories/all-fittings.jpeg'];
  const mainImage = product.image || gallery[0] || '/categories/all-fittings.jpeg';
  const pageUrl = `${SITE_URL}/featured-product/${product.slug || slug}`;
  const whatsappText = encodeURIComponent(
    product.whatsappMessage ||
    `Hello Orient Energy Trading Co., I would like to request a quote for: ${product.title} (${pageUrl})`
  );
  const whatsappHref = `https://wa.me/${WHATSAPP_PHONE}?text=${whatsappText}`;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    image: gallery.map((img) => (img.startsWith('http') ? img : `${SITE_URL}${img}`)),
    description:
      product.metaDescription || product.shortDescription || product.fullDescription || product.title,
    sku: product.sku || `OETC-FP-${product.slug.toUpperCase().slice(0, 8)}`,
    brand: {
      '@type': 'Brand',
      name: product.brand || 'Orient Energy',
    },
    offers: {
      '@type': 'Offer',
      url: pageUrl,
      availability:
        product.inStock !== false ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Featured Products', item: `${SITE_URL}/#featured-products` },
      { '@type': 'ListItem', position: 3, name: product.title, item: pageUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <Navbar />

      <main className="fp-main" style={{ backgroundColor: '#f8fafc', minHeight: '75vh', padding: '110px 0 70px' }}>
        <div className="fp-container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.84rem',
              color: '#64748b',
              marginBottom: '28px',
            }}
          >
            <Link href="/" style={{ color: '#0f172a', textDecoration: 'none', fontWeight: 600 }}>
              Home
            </Link>
            <span>/</span>
            <Link href="/products" style={{ color: '#0f172a', textDecoration: 'none', fontWeight: 600 }}>
              Featured Products
            </Link>
            <span>/</span>
            <span style={{ color: '#0b7a3d', fontWeight: 600 }}>{product.title}</span>
          </nav>

          {/* Main Product Card */}
          <div
            className="fp-main-card"
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '32px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
              gap: '40px',
              alignItems: 'start',
              boxShadow: '0 6px 24px rgba(15, 23, 42, 0.05)',
            }}
          >
            {/* Image Showcase */}
            <div>
              <div
                className="fp-image-box"
                style={{
                  backgroundColor: '#f8fafc',
                  borderRadius: '10px',
                  padding: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '340px',
                }}
              >
                <Image
                  src={mainImage}
                  alt={product.imageAlt || product.title}
                  title={product.imageTitle || product.title}
                  width={480}
                  height={360}
                  style={{ maxWidth: '100%', maxHeight: '320px', objectFit: 'contain' }}
                  priority
                />
              </div>

              {gallery.length > 1 && (
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '14px' }}>
                  {gallery.map((imgUrl, idx) => (
                    <div
                      key={idx}
                      style={{
                        width: '74px',
                        height: '74px',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '6px',
                        backgroundColor: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Image
                        src={imgUrl}
                        alt={`${product.imageAlt || product.title} view ${idx + 1}`}
                        width={64}
                        height={64}
                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                <span
                  style={{
                    backgroundColor: '#eff6ff',
                    color: '#1d4ed8',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    padding: '4px 12px',
                    borderRadius: '999px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  {product.categoryName || 'Featured Industrial Product'}
                </span>
                <span
                  style={{
                    backgroundColor: product.inStock !== false ? '#ecfdf5' : '#fef2f2',
                    color: product.inStock !== false ? '#047857' : '#b91c1c',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    padding: '4px 12px',
                    borderRadius: '999px',
                  }}
                >
                  {product.inStock !== false ? 'In Stock • Ready to Supply' : 'Made to Order'}
                </span>
              </div>

              <h1
                className="fp-title"
                style={{
                  fontSize: 'clamp(1.5rem, 2.6vw, 2.1rem)',
                  fontWeight: 800,
                  color: '#0f172a',
                  lineHeight: 1.2,
                  margin: '0 0 12px',
                  fontFamily: "'Montserrat', sans-serif",
                }}
              >
                {product.title}
              </h1>

              {(product.sku || product.brand) && (
                <div style={{ fontSize: '0.84rem', color: '#64748b', marginBottom: '18px' }}>
                  {product.brand && (
                    <span>
                      Brand: <strong style={{ color: '#334155' }}>{product.brand}</strong>
                    </span>
                  )}
                  {product.brand && product.sku && <span style={{ margin: '0 10px' }}>•</span>}
                  {product.sku && (
                    <span>
                      SKU: <strong style={{ color: '#334155' }}>{product.sku}</strong>
                    </span>
                  )}
                </div>
              )}

              {product.shortDescription && (
                <p
                  className="fp-short-desc"
                  style={{
                    fontSize: '1rem',
                    color: '#334155',
                    lineHeight: 1.7,
                    marginBottom: '22px',
                  }}
                >
                  {product.shortDescription}
                </p>
              )}

              {/* Key Features */}
              {Array.isArray(product.features) && product.features.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h2
                    style={{
                      fontSize: '0.95rem',
                      fontWeight: 700,
                      color: '#0f172a',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      marginBottom: '10px',
                    }}
                  >
                    Key Specifications &amp; Features
                  </h2>
                  <ul style={{ margin: 0, paddingLeft: '20px', color: '#334155', lineHeight: 1.75 }}>
                    {product.features.map((feat, idx) => (
                      <li key={idx} style={{ marginBottom: '4px' }}>
                        {feat}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* CTA Buttons */}
              <div className="fp-cta-group" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '24px' }}>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    backgroundColor: '#0b7a3d',
                    color: '#ffffff',
                    padding: '13px 26px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '0.92rem',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  Request Quote on WhatsApp
                </a>
                <Link
                  href="/contact"
                  style={{
                    backgroundColor: '#0f172a',
                    color: '#ffffff',
                    padding: '13px 26px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '0.92rem',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  Send Formal Inquiry
                </Link>
              </div>
            </div>
          </div>

          {/* Full Description */}
          {product.fullDescription && (
            <section
              className="fp-overview-card"
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '28px 32px',
                marginTop: '28px',
              }}
            >
              <h2
                className="fp-overview-title"
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  color: '#0f172a',
                  margin: '0 0 14px',
                  fontFamily: "'Montserrat', sans-serif",
                }}
              >
                Product Overview &amp; Technical Details
              </h2>
              <div
                className="fp-overview-body"
                style={{
                  color: '#334155',
                  lineHeight: 1.8,
                  fontSize: '0.98rem',
                  whiteSpace: 'pre-line',
                }}
              >
                {product.fullDescription}
              </div>
            </section>
          )}

          {/* Related Featured Products */}
          {Array.isArray(product.relatedProducts) && product.relatedProducts.length > 0 && (
            <section style={{ marginTop: '44px' }}>
              <h2
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  color: '#0f172a',
                  marginBottom: '18px',
                  fontFamily: "'Montserrat', sans-serif",
                }}
              >
                More Featured Industrial Products
              </h2>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                  gap: '18px',
                }}
              >
                {product.relatedProducts.map((rel) => (
                  <Link
                    key={rel._id || rel.slug}
                    href={`/featured-product/${rel.slug}`}
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #dbe2ea',
                      padding: '18px',
                      textDecoration: 'none',
                      color: 'inherit',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      gap: '12px',
                    }}
                  >
                    <Image
                      src={rel.image || '/categories/all-fittings.jpeg'}
                      alt={rel.imageAlt || rel.title}
                      width={180}
                      height={140}
                      style={{ maxWidth: '100%', height: '130px', objectFit: 'contain' }}
                    />
                    <div
                      style={{
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        color: '#1e293b',
                        textTransform: 'uppercase',
                      }}
                    >
                      {rel.title}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

