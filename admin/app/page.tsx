'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import FeaturedShowcaseManager from '../components/FeaturedShowcaseManager';

// Interfaces
interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  division: string;
  message: string;
  date: string;
  status: 'new' | 'contacted' | 'quoted' | 'closed';
}

interface ProductInnerSection {
  title: string;
  content: string;
  image?: string;
}

interface Product {
  id: string;
  title: string;
  slug?: string;
  division: string;
  divisionSlug?: string;
  category?: string;
  image: string;
  images?: string[];
  innerSections?: ProductInnerSection[];
  shortDescription?: string;
  fullDescription?: string;
  features?: string[];
  whatsappMessage?: string;
  inStock: boolean;
  featured: boolean;
  isShowcaseProduct?: boolean;
  showcaseOrder?: number;
  // SEO fields
  sku?: string;
  brand?: string;
  seoTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  secondaryKeywords?: string[] | string;
  imageAlt?: string;
  imageTitle?: string;
  canonicalUrl?: string;
}

interface Division {
  id: string;
  name: string;
  slug: string;
  headline?: string;
  description?: string;
  detailedDescriptions?: string[];
  image?: string;
  subcategoriesTitle?: string;
  subcategories?: { name: string; image: string }[];
  productRangeTitle?: string;
  productRange?: string[];
  applicationsTitle?: string;
  applications?: string[];
  pills?: string[];
  seoTitle?: string;
  metaDescription?: string;
  productCount?: number;
}

interface FleetPoint {
  label: string;
  text: string;
}

interface Blog {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  image: string;
  readTime: string;
  date: string;
  author: string;
  category: string;
  introduction: string;
  fleetTitle?: string;
  fleetPoints?: FleetPoint[];
  whyChoosePoints?: string[];
  conclusion: string;
  isPublished: boolean;
}

interface Brand {
  _id?: string;
  name: string;
  category: 'general' | 'bearings' | 'filterings';
  logo: string;
  websiteUrl?: string;
  description?: string;
  order?: number;
  isActive?: boolean;
}

function extractBrandNameFromUrl(url: string): string {
  if (!url) return 'Partner Brand';
  try {
    const filename = url.split('/').pop()?.split('?')[0] || '';
    const clean = filename
      .replace(/\.[^/.]+$/, '')
      .replace(/[-_]/g, ' ')
      .replace(/\b\d+x\d+\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return 'Partner Brand';
    return clean
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  } catch {
    return 'Partner Brand';
  }
}

const DEFAULT_GENERAL_BRAND_LOGOS: string[] = [
  '/brandslogo/3M-01-1-768x777.png',
  '/brandslogo/3M-03-01-768x770.jpg',
  '/brandslogo/3M-03-02-768x769.jpg',
  '/brandslogo/3M-03-03-768x769.jpg',
  '/brandslogo/3M-03-04-768x769.jpg',
  '/brandslogo/3M-03-05-768x770.jpg',
  '/brandslogo/3M-03-06-768x769.jpg',
  '/brandslogo/3M-03-07-768x769.jpg',
  '/brandslogo/3M-03-09-768x770.jpg',
  '/brandslogo/3M-03-10-768x769.jpg',
  '/brandslogo/3M-03-12-768x769.jpg',
  '/brandslogo/3M-03-14-768x769.jpg',
  '/brandslogo/3M-03-15-768x769.jpg',
  '/brandslogo/3M-03-16-768x770.jpg',
  '/brandslogo/3M-03-17-768x769.jpg',
  '/brandslogo/3M-03-18-768x769.jpg',
  '/brandslogo/3M-03-19-768x769.jpg',
  '/brandslogo/3M-03-21-768x769.jpg',
  '/brandslogo/3M-03-22-768x770.jpg',
  '/brandslogo/3M-03-23-768x769.jpg',
  '/brandslogo/3M-03-24-768x769.jpg',
  '/brandslogo/3M-03-768x777.png',
  '/brandslogo/3M-04-768x777.png',
  '/brandslogo/3M-05-768x777.png',
  '/brandslogo/3M-06-1-768x777.png',
  '/brandslogo/3M-07-768x777.png',
  '/brandslogo/3M-08-768x777.png',
  '/brandslogo/3M-09-768x777.png',
  '/brandslogo/3M-10-768x777.png',
  '/brandslogo/3M-11-768x777.png',
  '/brandslogo/3M-12-768x777.png',
  '/brandslogo/3M-13-768x777.png',
  '/brandslogo/3M-14-768x777.png',
  '/brandslogo/3M-15-768x777.png',
  '/brandslogo/3M-16-1-768x777.png',
  '/brandslogo/3M-17-768x777.png',
  '/brandslogo/3M-18-1-768x777.png',
  '/brandslogo/3M-19-768x777.png',
  '/brandslogo/3M-20-768x777.png',
  '/brandslogo/3M-22-768x777.png',
  '/brandslogo/3M-23-768x777.png',
  '/brandslogo/3M-25-768x777.png',
  '/brandslogo/3M-27-768x777.png',
  '/brandslogo/3M-28-1-768x777.png',
  '/brandslogo/3M-32-768x777.png',
  '/brandslogo/3M-33-768x777.png',
  '/brandslogo/3M-34-768x777.png',
  '/brandslogo/3M-35-768x777.png',
  '/brandslogo/3M-37-768x777.png',
  '/brandslogo/3M-39-01-1-768x777.jpg',
  '/brandslogo/3M-39-02-1-768x777.jpg',
  '/brandslogo/3M-39-04-768x777.jpg',
  '/brandslogo/3M-39-06-768x777.jpg',
  '/brandslogo/3M-39-07-768x777.jpg',
  '/brandslogo/3M-39-08-768x777.jpg',
  '/brandslogo/3M-39-09-768x777.jpg',
  '/brandslogo/3M-39-10-768x777.jpg',
  '/brandslogo/3M-39-11-768x777.jpg',
  '/brandslogo/3M-39-14-768x777.jpg',
  '/brandslogo/3M-39-16-768x777.jpg',
  '/brandslogo/3M-39-17-768x777.jpg',
  '/brandslogo/3M-39-19-768x777.jpg',
  '/brandslogo/3M-39-20-768x777.jpg',
  '/brandslogo/3M-39-23-768x777.jpg',
  '/brandslogo/3M-39-24-768x777.jpg',
  '/brandslogo/3M-39-25-768x777.jpg',
  '/brandslogo/3M-39-26-768x777.jpg',
  '/brandslogo/3M-39-27-768x777.jpg',
  '/brandslogo/3M-39-28-768x777.jpg',
  '/brandslogo/3M-39-29-768x777.jpg',
  '/brandslogo/3M-39-30-768x777.jpg',
  '/brandslogo/3M-39-31-768x777.jpg',
  '/brandslogo/3M-39-32-768x777.jpg',
  '/brandslogo/3M-39-33-768x777.jpg',
  '/brandslogo/3M-39-34-768x777.jpg',
  '/brandslogo/3M-39-35-768x777.jpg',
  '/brandslogo/3M-39-36-768x777.jpg',
  '/brandslogo/3M-39-37-768x777.jpg',
  '/brandslogo/3M-39-38-768x777.jpg',
  '/brandslogo/3M-39-40-768x777.jpg',
  '/brandslogo/3M-39-41-768x777.jpg',
  '/brandslogo/3M-39-42-768x777.jpg',
  '/brandslogo/3M-39-43-768x777.jpg',
  '/brandslogo/3M-39-44-768x777.jpg',
  '/brandslogo/3M-39-46-768x777.jpg',
  '/brandslogo/3M-39-48-768x777.jpg',
  '/brandslogo/3M-39-49-768x777.jpg',
  '/brandslogo/3M-41-768x777.png',
  '/brandslogo/3M-43-768x777%20(1).png',
  '/brandslogo/3M-45-768x777.png',
  '/brandslogo/3M-48-768x777.png',
  '/brandslogo/3M-49-768x777.png',
  '/brandslogo/3M-50-1-768x777.png',
  '/brandslogo/logo-hh-01-768x769.jpg',
  '/brandslogo/logo-hh-02-768x769.jpg',
];

const INITIAL_BRANDS: Brand[] = [
  // Bearings (8 brands)
  { _id: 'b-brg-1', name: 'SKF', category: 'bearings', logo: '/brands/skf-logo.svg', order: 1, isActive: true },
  { _id: 'b-brg-2', name: 'FAG (Schaeffler)', category: 'bearings', logo: '/brands/fag-logo.svg', order: 2, isActive: true },
  { _id: 'b-brg-3', name: 'NSK', category: 'bearings', logo: '/brands/nsk-logo.svg', order: 3, isActive: true },
  { _id: 'b-brg-4', name: 'TIMKEN', category: 'bearings', logo: '/brands/timken-logo.svg', order: 4, isActive: true },
  { _id: 'b-brg-5', name: 'NTN Bearings', category: 'bearings', logo: '/brands/ntn-logo.svg', order: 5, isActive: true },
  { _id: 'b-brg-6', name: 'KOYO (JTEKT)', category: 'bearings', logo: '/brands/koyo-logo.svg', order: 6, isActive: true },
  { _id: 'b-brg-7', name: 'NACHI', category: 'bearings', logo: '/brands/nachi-logo.svg', order: 7, isActive: true },
  { _id: 'b-brg-8', name: 'INA', category: 'bearings', logo: '/brands/ina-logo.svg', order: 8, isActive: true },

  // Filterings (8 brands)
  { _id: 'b-flt-1', name: 'Donaldson Filtration Solutions', category: 'filterings', logo: '/brands/donaldson-logo.svg', order: 1, isActive: true },
  { _id: 'b-flt-2', name: 'Parker Filtration', category: 'filterings', logo: '/brands/parker-filtration-logo.svg', order: 2, isActive: true },
  { _id: 'b-flt-3', name: 'Fleetguard', category: 'filterings', logo: '/brands/fleetguard-logo.svg', order: 3, isActive: true },
  { _id: 'b-flt-4', name: 'MANN-FILTER', category: 'filterings', logo: '/brands/mann-filter-logo.svg', order: 4, isActive: true },
  { _id: 'b-flt-5', name: 'Baldwin Filters', category: 'filterings', logo: '/brands/baldwin-logo.svg', order: 5, isActive: true },
  { _id: 'b-flt-6', name: 'Pall Corporation', category: 'filterings', logo: '/brands/pall-logo.svg', order: 6, isActive: true },
  { _id: 'b-flt-7', name: 'HYDAC', category: 'filterings', logo: '/brands/hydac-logo.svg', order: 7, isActive: true },
  { _id: 'b-flt-8', name: 'MAHLE Industry', category: 'filterings', logo: '/brands/mahle-logo.svg', order: 8, isActive: true },

  // General Brands (95 brands from /brandslogo/)
  ...DEFAULT_GENERAL_BRAND_LOGOS.map((path, idx) => ({
    _id: `b-gen-${idx + 1}`,
    name: extractBrandNameFromUrl(path),
    category: 'general' as const,
    logo: path,
    order: idx + 1,
    isActive: true,
  })),
];

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'https://orient-dynamic-mern-website.onrender.com/api').replace(/\/+$/, '');

const INITIAL_INQUIRIES: Inquiry[] = [
  {
    id: 'INQ-1001',
    name: 'Fahad Al-Otaibi',
    email: 'fahad@aramco-contractor.sa',
    phone: '+966551234567',
    company: 'Al-Khobar EPC Consortium',
    division: 'Pipe Fittings and Flanges',
    message: 'Need urgent quote for 150 pcs of Butterfly Valve Lever Handle SS Disc 6" and carbon steel seamless pipes.',
    date: '2026-10-16 14:20',
    status: 'new',
  },
  {
    id: 'INQ-1002',
    name: 'Tariq Mansoor',
    email: 'tmansoor@redsea-marine.com',
    phone: '+966509876543',
    company: 'Red Sea Marine Logistics',
    division: 'Marine Division',
    message: 'Requesting catalog and pricing for Lifejackets (foam/inflatable) and corded industrial ear-plugs for offshore crew.',
    date: '2026-10-16 11:45',
    status: 'contacted',
  },
  {
    id: 'INQ-1003',
    name: 'Sultan Al-Ghamdi',
    email: 'sultan@jubailfabrication.com',
    phone: '+966567890123',
    company: 'Jubail Industrial Fabrication',
    division: 'Welding Division',
    message: 'Need 12 units of Victor Contender EDGE 2.0 and 20 units of 280PL Series Welding Helmets.',
    date: '2026-10-15 16:30',
    status: 'quoted',
  },
  {
    id: 'INQ-1004',
    name: 'Ahmed Bin Salem',
    email: 'ahmed@riyadh-power.sa',
    phone: '+966543210987',
    company: 'Riyadh Energy Infrastructure',
    division: 'Electrical Division',
    message: 'BOM tender pricing required for Acti9 MCB circuit breakers and Schneider TeSys Giga 185A Contactors.',
    date: '2026-10-15 09:15',
    status: 'new',
  },
];

const INITIAL_PRODUCTS: Product[] = [
  // 13 Mechanical Division Products
  {
    id: 'mech-1',
    title: 'Breathing Hoses',
    slug: 'breathing-hoses',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Hoses, Hammer Unions & Rig Supplies',
    image: '/products/mechanical/breathing-hoses.png',
    images: [
      '/products/mechanical/breathing-hoses.png',
      '/products/mechanical/hydraulic-hoses-fittings-adaptors.png',
      '/products/mechanical/industrial-large-bore-hoses.png',
    ],
    innerSections: [
      {
        title: 'Critical Breathing Air Safety Standards',
        content: 'Engineered for offshore rig safety and industrial refinery turnaround projects. Complies with EN 14593/EN 14594 breathing apparatus standards, with anti-static inner core lining and ozone-resistant synthetic outer cover.',
        image: '/products/mechanical/breathing-hoses.png',
      },
    ],
    shortDescription: 'Industrial low-pressure and high-pressure breathing air hoses for critical offshore and plant environments.',
    fullDescription: 'High quality industrial breathing hoses designed for offshore, marine, and refinery operations. Meets international industrial safety standards with complete testing and certification.',
    features: ['Low Pressure & High Pressure Hoses', 'Quick Release Couplers', 'Manifolds', 'CGA Connectors', 'Isolation Valves'],
    inStock: true,
    featured: true,
  },
  {
    id: 'mech-2',
    title: 'Butterfly Valve',
    slug: 'butterfly-valve',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Valves, Fittings & Tubing',
    image: '/products/mechanical/butterfly-valve.png',
    images: [
      '/products/mechanical/butterfly-valve.png',
      '/products/mechanical/butterfly-valve-lever-handle-ss-disc-4.png',
      '/products/mechanical/butterfly-valve-lever-handle-ss-disc-6.png',
    ],
    innerSections: [
      {
        title: 'High-Integrity Bidirectional Sealing',
        content: 'Designed with a vulcanized resilient seat that eliminates internal stem leaks. Ideal for both isolation and throttling duties across chemical dosing, cooling water, and desalination installations.',
        image: '/products/mechanical/butterfly-valve.png',
      },
    ],
    shortDescription: 'Wafer and lug type resilient seated butterfly valve for bubble-tight bidirectional shut-off.',
    fullDescription: 'Heavy-duty industrial butterfly valves engineered for chemical, petrochemical, and water processing pipelines with API 609 compliant design.',
    features: ['Wafer and Lug Type Body Styles', 'API 609 / ASME B16.34 Compliant Design', 'Resilient Seated & High Performance Disc', 'Manual Lever, Gear Operator & Actuator Ready', 'Bubble-Tight Bidirectional Shut-Off'],
    inStock: true,
    featured: true,
  },
  {
    id: 'mech-3',
    title: 'Butterfly Valve Lever Handle SS Disc 3',
    slug: 'butterfly-valve-lever-handle-ss-disc-3',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Valves, Fittings & Tubing',
    image: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-3.png',
    images: [
      '/products/mechanical/butterfly-valve-lever-handle-ss-disc-3.png',
      '/products/mechanical/butterfly-valve.png',
      '/products/mechanical/butterfly-valve-lever-handle-ss-disc-4.png',
    ],
    innerSections: [
      {
        title: 'Precision Throttle Lever with 10-Position Lock',
        content: 'Equipped with a notched locking quadrant plate allowing precise flow control from 0 to 90 degrees. Investment-cast SS316 disc ensures maximum corrosion resistance against saline marine fluids.',
        image: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-3.png',
      },
    ],
    shortDescription: '3-Inch nominal bore with SS316 investment cast disc and 10-position locking lever.',
    fullDescription: '3-Inch butterfly valve with precision stainless steel disc, replaceable elastomer liner, and locking throttle handle.',
    features: ['3-Inch Nominal Bore Diameter', 'Stainless Steel 316 Investment Cast Disc', 'Ergonomic 10-Position Locking Lever Handle', 'EPDM / NBR Replaceable Liner', 'Working Pressure up to 16 Bar (232 PSI)'],
    inStock: true,
    featured: false,
  },
  {
    id: 'mech-4',
    title: 'Butterfly Valve Lever Handle SS Disc 4',
    slug: 'butterfly-valve-lever-handle-ss-disc-4',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Valves, Fittings & Tubing',
    image: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-4.png',
    images: [
      '/products/mechanical/butterfly-valve-lever-handle-ss-disc-4.png',
      '/products/mechanical/butterfly-valve.png',
      '/products/mechanical/butterfly-valve-lever-handle-ss-disc-6.png',
    ],
    innerSections: [
      {
        title: 'Heavy Wafer Pattern Body & Direct ISO Mounting',
        content: 'Universal wafer body fits seamlessly between ANSI Class 150, PN10, and PN16 counter-flanges. Features an ISO 5211 direct-mount actuator pad for effortless pneumatic or electric actuator retrofits.',
        image: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-4.png',
      },
    ],
    shortDescription: '4-Inch wafer pattern butterfly valve with polished stainless steel disc.',
    fullDescription: '4-Inch wafer body butterfly valve with pinless shaft design tested to API 598 pressure standards.',
    features: ['4-Inch Heavy-Duty Industrial Wafer Valve', 'Stainless Steel 316 Disc with Polished Edges', 'Rugged Lever Handle with Visual Position Indicator', 'Pinless Shaft Connection Preventing Leakage', 'Tested to API 598 Pressure Standards'],
    inStock: true,
    featured: false,
  },
  {
    id: 'mech-5',
    title: 'Butterfly Valve Lever Handle SS Disc 6',
    slug: 'butterfly-valve-lever-handle-ss-disc-6',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Valves, Fittings & Tubing',
    image: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-6.png',
    images: [
      '/products/mechanical/butterfly-valve-lever-handle-ss-disc-6.png',
      '/products/mechanical/butterfly-valve-lever-handle-ss-disc-8.png',
      '/products/mechanical/butterfly-valve.png',
    ],
    innerSections: [
      {
        title: 'Epoxy Powder-Coated Ductile Iron Construction',
        content: 'Fusion-bonded epoxy coating (250+ microns) protects the valve body against corrosive atmospheric salt spray. Blow-out proof stem design ensures safe maintenance under full operational pressure.',
        image: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-6.png',
      },
    ],
    shortDescription: '6-Inch heavy-duty process control valve with ductile iron body and epoxy coating.',
    fullDescription: '6-Inch industrial butterfly valve featuring high-performance ductile iron body, SS316 disc, and blowout-proof stem.',
    features: ['6-Inch Industrial Process Control Valve', 'Ductile Iron Body with Epoxy Powder Coating', 'Stainless Steel Disc for Aggressive Fluids', 'Blow-out Proof Stem with PTFE Bushings', 'Direct Mount ISO 5211 Actuator Flange'],
    inStock: true,
    featured: true,
  },
  {
    id: 'mech-6',
    title: 'Butterfly Valve Lever Handle SS Disc 8',
    slug: 'butterfly-valve-lever-handle-ss-disc-8',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Valves, Fittings & Tubing',
    image: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-8.png',
    images: [
      '/products/mechanical/butterfly-valve-lever-handle-ss-disc-8.png',
      '/products/mechanical/butterfly-valve-lever-handle-ss-disc-6.png',
      '/products/mechanical/butterfly-valve.png',
    ],
    innerSections: [
      {
        title: 'Heavy Industrial Isolation & Slurry Capability',
        content: 'Engineered for high-volume piping lines in petrochemical refineries and municipal treatment facilities. Dual O-ring stem seals and heavy-duty gear/lever operators provide low operating torque.',
        image: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-8.png',
      },
    ],
    shortDescription: '8-Inch flanged wafer valve designed for high-capacity industrial cooling and hydrocarbon lines.',
    fullDescription: '8-Inch heavy industrial butterfly valve approved for major Saudi energy operators including Aramco & SABIC facilities.',
    features: ['8-Inch Flanged / Wafer Isolation Valve', 'Heavy Industrial Duty Gear or Lever Handle', 'Dual Shaft O-ring Stem Sealing', 'Suitable for Water, Glycol, Slurries & Hydrocarbons', 'Aramco & SABIC Plant Approved Specifications'],
    inStock: true,
    featured: false,
  },
  {
    id: 'mech-7',
    title: 'Hydraulic Hoses Fittings & Adaptors',
    slug: 'hydraulic-hoses-fittings-adaptors',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Hoses, Hammer Unions & Rig Supplies',
    image: '/products/mechanical/hydraulic-hoses-fittings-adaptors.png',
    images: [
      '/products/mechanical/hydraulic-hoses-fittings-adaptors.png',
      '/products/mechanical/industrial-large-bore-hoses.png',
      '/products/mechanical/breathing-hoses.png',
    ],
    innerSections: [
      {
        title: 'High-Pressure Hydraulic Crimp Assembly Certification',
        content: 'Tested up to 6,000 PSI operating pressure with high-tensile 4-spiral steel reinforcement. Available with BSP, JIC, and ORFS fittings, crimped and pressure-certified to international SAE 100R standards.',
        image: '/products/mechanical/hydraulic-hoses-fittings-adaptors.png',
      },
    ],
    shortDescription: 'High-pressure 1SN, 2SN, 4SP wire spiral hydraulic hoses with certified crimp fittings.',
    fullDescription: 'Comprehensive range of hydraulic hoses, BSP, JIC, and NPT crimp fittings and high-pressure quick disconnect swivels.',
    features: ['High Pressure Wire Braid & Spiral Hoses (1SN, 2SN, 4SP, 4SH)', 'BSP, JIC, NPT & ORFS Standard Crimp Fittings', 'Abrasion and Weather Resistant Outer Covers', 'Quick Disconnect Couplings & High-Pressure Swivels', 'Custom Crimping & Pressure Testing Certification'],
    inStock: true,
    featured: true,
  },
  {
    id: 'mech-8',
    title: 'Industrial & Large Bore Hoses',
    slug: 'industrial-large-bore-hoses',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Hoses, Hammer Unions & Rig Supplies',
    image: '/products/mechanical/industrial-large-bore-hoses.png',
    images: [
      '/products/mechanical/industrial-large-bore-hoses.png',
      '/products/mechanical/hydraulic-hoses-fittings-adaptors.png',
      '/products/mechanical/breathing-hoses.png',
    ],
    innerSections: [
      {
        title: 'Heavy Mud & Chemical Transfer Performance',
        content: 'Engineered for extreme suction and discharge duties in offshore rig transfer operations. Built with oil-resistant synthetic rubber lining and dual-helix high-tensile wire for vacuum resistance.',
        image: '/products/mechanical/industrial-large-bore-hoses.png',
      },
    ],
    shortDescription: 'Large diameter composite, rubber & stainless steel hoses from 2" to 12" bore.',
    fullDescription: 'Heavy-duty industrial suction and discharge hoses for mud, oil, chemicals, and industrial fluids with camlock and hammer union ends.',
    features: ['Composite, Rubber & Stainless Steel Corrugated Hoses', 'Sizes from 2-Inch to 12-Inch Diameter', 'Built for Mud, Oil, Chemical & Water Suction/Discharge', 'Camlock, Hammer Union & Flanged End Terminations', 'Electrical Continuity Grounding Available'],
    inStock: true,
    featured: false,
  },
  {
    id: 'mech-9',
    title: 'Industrial Gasket and Seals',
    slug: 'industrial-gasket-and-seals',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Gaskets & Sealing Solutions',
    image: '/products/mechanical/industrial-gasket-and-seals.png',
    images: [
      '/products/mechanical/industrial-gasket-and-seals.png',
      '/products/mechanical/black-coated-steel-pipe-flanges-threaded.png',
      '/categories/all-fittings.jpeg',
    ],
    innerSections: [
      {
        title: 'Spiral Wound & RTJ High-Temperature Sealing',
        content: 'Manufactured with high-purity flexible graphite windings and 316 stainless steel guide rings. Resists thermal cycling and mechanical shock in petrochemical cracking and steam headers.',
        image: '/products/mechanical/industrial-gasket-and-seals.png',
      },
    ],
    shortDescription: 'Spiral wound gaskets, Ring Type Joints (RTJ), and non-asbestos sheet seals.',
    fullDescription: 'Engineered sealing solutions conforming to ASME B16.20 and API 607 fire-safe standards for refineries and chemical plants.',
    features: ['Spiral Wound Gaskets (316SS with Graphite/PTFE Filler)', 'Ring Type Joint (RTJ) Gaskets for High Pressure Flanges', 'Non-Asbestos Fiber Sheet & Custom Cut Gaskets', 'EPDM, Viton, NBR & Silicone O-Rings and Mechanical Seals', 'Fire-Safe API 607 Compliant Sealing Solutions'],
    inStock: true,
    featured: true,
  },
  {
    id: 'mech-10',
    title: 'Isolation Valve, Ball Valve Steam High Temperature Ball Valve',
    slug: 'isolation-valve-ball-valve-steam-high-temperature-ball-valve',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Valves, Fittings & Tubing',
    image: '/products/mechanical/isolation-valve-ball-valve-steam-high-temperature-ball-valve.png',
    images: [
      '/products/mechanical/isolation-valve-ball-valve-steam-high-temperature-ball-valve.png',
      '/products/mechanical/butterfly-valve.png',
      '/categories/all-fittings.jpeg',
    ],
    innerSections: [
      {
        title: 'Firesafe Metal-Seated Steam Isolation',
        content: 'Three-piece bolted body in forged carbon or stainless steel, with Stellite hard-faced ball and seat. Tested to API 607 firesafe guidelines, delivering zero-leakage shutoff in high-pressure superheated steam.',
        image: '/products/mechanical/isolation-valve-ball-valve-steam-high-temperature-ball-valve.png',
      },
    ],
    shortDescription: 'High-temperature forged steel 3-piece ball valve for steam service up to 450°C.',
    fullDescription: 'Industrial metal-to-metal and PEEK seated ball valves built for extreme temperature, high-pressure steam and hydrocarbons.',
    features: ['Forged Steel 3-Piece Bolted Body Construction', 'Metal-to-Metal & PEEK Seated for Steam Service', 'Operating Temperatures up to 450°C (842°F)', 'Full Bore Design Minimizing Pressure Drops', 'API 6D, Firesafe API 607 Tested & Certified'],
    inStock: true,
    featured: true,
  },
  {
    id: 'mech-11',
    title: 'Micro Linear Actuators',
    slug: 'micro-linear-actuators',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Actuators & Control Components',
    image: '/products/mechanical/micro-linear-actuators.png',
    images: [
      '/products/mechanical/micro-linear-actuators.png',
      '/products/mechanical/butterfly-valve.png',
      '/categories/all-fittings.jpeg',
    ],
    innerSections: [
      {
        title: 'Compact Electric Positioning & Ingress Protection',
        content: 'Engineered for industrial automation and remote dampener actuation. Features IP66 waterproof casing, high-reduction planetary gearbox, and internal potentiometer feedback.',
        image: '/products/mechanical/micro-linear-actuators.png',
      },
    ],
    shortDescription: 'Precision electric linear actuators with IP66 protection and adjustable limit switches.',
    fullDescription: 'High-precision micro linear drive actuators for space-constrained industrial automation, damper controls, and valve positioning.',
    features: ['High Precision Electric Linear Stroke Drive', 'Compact Form Factor for Space-Constrained Industrial Automation', 'IP65 / IP66 Dust and Water Ingress Protection', 'Built-in Adjustable Limit Switches & Position Feedback', '12V / 24V DC Industrial Operating Voltage'],
    inStock: true,
    featured: false,
  },
  {
    id: 'mech-12',
    title: 'Carbon Steel Seamless & ERW Pipes',
    slug: 'carbon-steel-seamless-erw-pipes',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Pipes & Tubes',
    image: '/products/mechanical/carbon-steel-seamless-erw-pipes.png',
    images: [
      '/products/mechanical/carbon-steel-seamless-erw-pipes.png',
      '/products/steel/pipes.png',
      '/products/steel/304-stainless-steel-pipe.png',
    ],
    innerSections: [
      {
        title: 'Aramco & API Specification Compliance',
        content: 'Supplied strictly to ASTM A106 Grade B and API 5L PSL2 standards with complete Charpy V-Notch impact testing and HIC (Hydrogen Induced Cracking) resistance for sour gas service.',
        image: '/products/mechanical/carbon-steel-seamless-erw-pipes.png',
      },
    ],
    shortDescription: 'ASTM A106 Grade B & API 5L line pipes from 1/2" up to 36" diameter.',
    fullDescription: 'Certified seamless and electric resistance welded (ERW) carbon steel pipes with full hydrostatic and NDT testing.',
    features: ['ASTM A106 Grade B / API 5L Grade B & X-Grades', 'Schedules SCH 40, SCH 80, SCH 160 & XXS', 'Sizes ranging from 1/2" up to 36" Diameter', 'Beveled and Plain Ends with Protective Varnishing', 'Full Hydrostatic Testing and NDT Inspection Certified'],
    inStock: true,
    featured: true,
  },
  {
    id: 'mech-13',
    title: 'Black-Coated Steel Pipe Flanges Threaded',
    slug: 'black-coated-steel-pipe-flanges-threaded',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Flanges & Pipe Connections',
    image: '/products/mechanical/black-coated-steel-pipe-flanges-threaded.png',
    images: [
      '/products/mechanical/black-coated-steel-pipe-flanges-threaded.png',
      '/products/mechanical/carbon-steel-seamless-erw-pipes.png',
      '/products/mechanical/industrial-gasket-and-seals.png',
    ],
    innerSections: [
      {
        title: 'Flange Pressure Classes & Dimensional Accuracy',
        content: 'Manufactured to strict ASME/ANSI B16.5 standards, these threaded flanges provide exceptional structural reliability in high-vibration piping systems. Features precision-tapered NPT threads that create leak-tight mechanical seals without requiring on-site welding.',
        image: '/products/mechanical/black-coated-steel-pipe-flanges-threaded.png',
      },
    ],
    shortDescription: 'Threaded carbon steel pipe flanges Class 150/300/600 with black anti-corrosion coating.',
    fullDescription: 'High-strength forged carbon steel ASTM A105 threaded flanges for secure piping connections with complete MTR mill certification.',
    features: ['High Pressure ASME B16.5 Standard', 'Anti-Corrosive Black Protective Coating', 'Threaded Class 150/300/600 Pressure Ratings', 'Carbon Steel ASTM A105 / A350 Material', 'Complete MTR (Mill Test Report) Traceability'],
    inStock: true,
    featured: true,
  },
  {
    id: 'pmp-1',
    title: 'API 610 Centrifugal Process Pump',
    slug: 'api-610-centrifugal-process-pump',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Pumps & Fluid Handling',
    image: '/categories/pumps-motors.jpg',
    images: ['/categories/pumps-motors.jpg', '/categories/mechanical-supply-division.png'],
    features: ['API 610 11th / 12th Edition Compliant', 'Heavy-Duty Casing Design', 'Single or Double Mechanical Cartridge Seals to API 682'],
    inStock: true,
    featured: true,
  },
  {
    id: 'pmp-2',
    title: 'Heavy-Duty Submersible Slurry Pump',
    slug: 'heavy-duty-submersible-slurry-pump',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Pumps & Fluid Handling',
    image: '/categories/mechanical-supply-division.png',
    images: ['/categories/mechanical-supply-division.png', '/categories/pumps-motors.jpg'],
    features: ['High-Chrome Abrasion-Resistant Wet End (28% Cr)', 'Integrated Agitator', 'Class H Motor Insulation'],
    inStock: true,
    featured: true,
  },
  {
    id: 'pmp-3',
    title: 'High-Efficiency Industrial Electric Motor',
    slug: 'high-efficiency-industrial-electric-motor',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Electric Motors & Drives',
    image: '/categories/power-system.jpg',
    images: ['/categories/power-system.jpg', '/categories/pumps-motors.jpg'],
    features: ['IE3 / IE4 Premium Efficiency Rating', 'Cast Iron Frame', 'IP55 / IP66 Ingress Protection'],
    inStock: true,
    featured: true,
  },
  {
    id: 'pmp-4',
    title: 'Multistage High-Pressure Feed Pump',
    slug: 'multistage-high-pressure-feed-pump',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Pumps & Fluid Handling',
    image: '/categories/all-fittings.jpeg',
    images: ['/categories/all-fittings.jpeg', '/categories/pumps-motors.jpg'],
    features: ['High-Pressure Multistage Impeller Design up to 100+ Bar', 'Stainless Steel AISI 316 / Super Duplex', 'Cartridge Mechanical Seal'],
    inStock: true,
    featured: true,
  },

  // Other Divisions Highlights
  { id: 'wel-1', title: 'Contender EDGE 2.0 Gas System', division: 'Welding Division', divisionSlug: 'welding-division', category: 'Gas Systems', image: '/products/welding/contender-edge-2-0.png', inStock: true, featured: true },
  { id: 'wel-2', title: '280PL Series Welding Helmet Lift Front', division: 'Welding Division', divisionSlug: 'welding-division', category: 'Safety Helmets', image: '/products/welding/280pl-series-welding-helmet.png', inStock: true, featured: false },
  { id: 'elec-1', title: 'Acti9 Miniature Circuit Breaker C60H-DC', division: 'Electrical Division', divisionSlug: 'electrical-division', category: 'Circuit Breakers', image: '/products/electrical/acti9-mcb-c60h-dc-10a.png', inStock: true, featured: true },
  { id: 'elec-2', title: 'TeSys Giga Contactor 185A Wide Band', division: 'Electrical Division', divisionSlug: 'electrical-division', category: 'Switchgear', image: '/products/electrical/tesys-giga-contactor-185a.png', inStock: true, featured: true },
  { id: 'lift-1', title: 'Industrial Chain Blocks 5 Ton Rating', division: 'Lifting & Material Handling', divisionSlug: 'lifting-material-handling', category: 'Hoists & Rigging', image: '/products/lifting/chain-blocks.png', inStock: true, featured: true },
  // Fasteners & Coatings Highlights
  { id: 'fast-1', title: 'Stainless Steel Hex Head Structural Bolts', division: 'Fasteners Division', divisionSlug: 'fasteners-division', category: 'Bolts & Screws', image: '/products/fasteners/stainless-steel-hex-head-bolts.png', inStock: true, featured: true },
  { id: 'coat-1', title: 'Jotun Hardtop XP 1005 Protective Paint', division: 'Coatings & Surface Protection', divisionSlug: 'coatings-surface-protection', category: 'Paints & Coatings', image: '/products/coatings/jotun-hardtop-xp-1005.png', inStock: true, featured: true },

  // PPE & Safety Equipment Products (24 Items)
  { id: 'ppe-1', title: '3M 6700 Full Face Respirator', slug: '3m-6700', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6700-full-face-respirator.png', inStock: true, featured: true },
  { id: 'ppe-2', title: '3M 6800 Full Face Respirator', slug: '3m-6800-full-mask', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6800-full-face-respirator.png', inStock: true, featured: true },
  { id: 'ppe-3', title: '3M 6900 Fullface Mask Large', slug: '3m-6900-fullface-mask-larg', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6900-full-face-respirator-large.png', inStock: true, featured: false },
  { id: 'ppe-4', title: '3M 7093 Particulate Filter', slug: '3m-7093', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-7093-particulate-filter.png', inStock: true, featured: false },
  { id: 'ppe-5', title: '3M FF 402 Full Facepiece Respirator', slug: '3m-ff-402', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-ff-402-full-facepiece-respirator.png', inStock: true, featured: false },
  { id: 'ppe-6', title: '6100 Half Mask', slug: '6100-half-mask', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6100-half-facepiece-respirator.png', inStock: true, featured: false },
  { id: 'ppe-7', title: '6200 Half Mask', slug: '6200-half-mask', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6200-half-facepiece-respirator.png', inStock: true, featured: false },
  { id: 'ppe-8', title: '6300 Half Mask', slug: '6300-half-mask', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6300-half-facepiece-respirator.png', inStock: true, featured: false },
  { id: 'ppe-9', title: '7502 Half Mask', slug: '7502-half-mask', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-7502-silicone-half-mask.png', inStock: true, featured: false },
  { id: 'ppe-10', title: '7503 Half Mask', slug: '7503-half-mask', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-7503-silicone-half-mask.png', inStock: true, featured: false },
  { id: 'ppe-11', title: 'Catridge Filter 2097', slug: 'catridge-filter-2097', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-2097-particulate-filter.png', inStock: true, featured: false },
  { id: 'ppe-12', title: 'Catridge Filter 501', slug: 'catridge-filter-501', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-501-filter-retainer.png', inStock: true, featured: false },
  { id: 'ppe-13', title: 'Catridge Filter 5N11', slug: 'catridge-filter-5n11', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-5n11-n95-particulate-filter.png', inStock: true, featured: false },
  { id: 'ppe-14', title: 'Catridge Filter 6001', slug: 'catridge-filter-6001', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6001-organic-vapor-cartridge.png', inStock: true, featured: false },
  { id: 'ppe-15', title: 'Catridge Filter 6002', slug: 'catridge-filter-6002', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6002-acid-gas-cartridge.png', inStock: true, featured: false },
  { id: 'ppe-16', title: 'Catridge Filter 6003', slug: 'catridge-filter-6003', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6003-organic-vapor-acid-gas-cartridge.png', inStock: true, featured: false },
  { id: 'ppe-17', title: 'Catridge Filter 6004', slug: 'catridge-filter-6004', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6004-ammonia-methylamine-cartridge.png', inStock: true, featured: false },
  { id: 'ppe-18', title: 'Catridge Filter 6005', slug: 'catridge-filter-6005', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6005-formaldehyde-organic-vapor-cartridge.png', inStock: true, featured: false },
  { id: 'ppe-19', title: 'Catridge Filter 6006', slug: 'catridge-filter-6006', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6006-multi-gas-vapor-cartridge.png', inStock: true, featured: false },
  { id: 'ppe-20', title: 'Catridge Filter 6051', slug: 'catridge-filter-6051', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6051-organic-vapor-filter.png', inStock: true, featured: false },
  { id: 'ppe-21', title: 'Catridge Filter 6057', slug: 'catridge-filter-6057', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6057-inorganic-gas-acid-filter.png', inStock: true, featured: false },
  { id: 'ppe-22', title: 'Catridge Filter 6059', slug: 'catridge-filter-6059', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-6059-multi-gas-vapor-filter.png', inStock: true, featured: false },
  { id: 'ppe-23', title: 'Disposable Masks (Box Pack)', slug: 'disposable-masks-box', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-disposable-particulate-respirator-masks-box.png', inStock: true, featured: false },
  { id: 'ppe-24', title: 'Disposable Particulate Masks', slug: 'disposable-masks', division: 'PPE & Safety Equipment', divisionSlug: 'ppe-safety-equipment', category: 'Respiratory Protection', image: '/products/ppe/3m-disposable-particulate-respirator-masks.png', inStock: true, featured: false },

  // Bearings Division Products
  {
    id: 'bf-1',
    title: 'Deep Groove Ball Bearing 6200 Series',
    slug: 'deep-groove-ball-bearing-6200-series',
    division: 'Bearings',
    divisionSlug: 'bearings',
    category: 'Ball Bearings',
    image: '/categories/bearings.jpg',
    images: ['/categories/bearings.jpg'],
    shortDescription: 'High-speed precision deep groove radial ball bearing with low friction torque for industrial machinery.',
    fullDescription: 'Orient Energy supplies high-precision single row deep groove ball bearings engineered for high radial and axial loads at extreme rotational speeds. Sourced from world-leading manufacturers including SKF, FAG, NSK, and TIMKEN, these bearings feature vacuum-degassed chrome steel (GCr15), optimized raceway geometry, and quiet C3 internal clearance.',
    features: [
      'High Precision Chrome Steel (GCr15) Construction',
      'Double Rubber Seals (2RS) or Metal Shields (ZZ)',
      'Low Friction Torque and Quiet C3 Internal Clearance',
      'Wide Operating Temperature: -30°C to +120°C',
      'Pre-Lubricated with High-Performance Synthetic Grease',
    ],
    innerSections: [
      {
        title: 'Precision Radial Raceways & High Speed Capability',
        content: 'Engineered with uninterrupted deep raceway grooves that deliver superior dynamic load ratings and minimal rolling resistance. Essential for industrial electric motors, centrifugal process pumps, and heavy gearboxes operating across Saudi industrial facilities.',
        image: '/categories/bearings.jpg',
      },
    ],
    inStock: true,
    featured: true,
  },
  {
    id: 'bf-2',
    title: 'Heavy Duty Pillow Block Bearing UCP Series',
    slug: 'heavy-duty-pillow-block-bearing-ucp-series',
    division: 'Bearings',
    divisionSlug: 'bearings',
    category: 'Pillow Blocks',
    image: '/categories/bearings.jpg',
    images: ['/categories/bearings.jpg'],
    shortDescription: 'Cast iron self-aligning pillow block mounted bearing unit with grease fitting for conveyor and drives.',
    fullDescription: 'Heavy-duty self-aligning pillow block bearing unit featuring an ASTM Class 30 gray cast iron housing (HT200) and a precision spherical chrome steel insert bearing. Features dual set screw shaft locking and a brass grease zerk fitting for convenient on-site relubrication in harsh quarry, mining, and manufacturing environments.',
    features: [
      'Heavy Cast Iron Rigid Housing (HT200)',
      'Self-Aligning Spherical Insert Bearing with Dual Set Screws',
      'Brass Grease Zerk Nipple for Easy Relubrication',
      'Dual Contact Rubber Flinger Dust Seals',
      'High Shock & Vibration Resistance',
    ],
    innerSections: [
      {
        title: 'Self-Aligning Mounting & Flinger Dust Protection',
        content: 'Accommodates up to ±2 degrees of initial mounting angular misalignment without binding. Heavy-duty cast iron foot pads absorb shock loads from belt-driven conveyors, aggregate sorting screens, and plant overhaul machinery.',
        image: '/categories/bearings.jpg',
      },
    ],
    inStock: true,
    featured: true,
  },

  // Filters Division Products
  {
    id: 'bf-3',
    title: 'High-Pressure Hydraulic Return Line Filter Element',
    slug: 'high-pressure-hydraulic-return-line-filter-element',
    division: 'Filters',
    divisionSlug: 'filters',
    category: 'Hydraulic Filters',
    image: '/categories/filters.jpg',
    images: ['/categories/filters.jpg'],
    shortDescription: 'Microglass fiber hydraulic filter element for high-pressure fluid cleanliness in industrial systems.',
    fullDescription: 'High dirt-holding capacity inorganic microglass filter cartridge engineered to capture particulate contamination down to 3, 5, 10, or 25 microns absolute. Extensively multi-pass tested per ISO 16889 to protect proportional servo valves and hydrostatic pumps from abrasive wear.',
    features: [
      'Multi-Layer Inorganic Microglass Depth Media',
      'Beta Ratio βx(c) >= 1000 per ISO 16889 Multi-Pass Testing',
      'Collapse Pressure Rating up to 210 Bar (3045 PSI)',
      'Compatible with Petroleum Oils, Water Glycols & Synthetic Fluids',
      'Zinc-Plated Steel End Caps with Buna-N O-Ring Seals',
    ],
    innerSections: [
      {
        title: 'Contamination Control for Severe Hydraulic Power Units',
        content: 'Provides maximum fluid cleanliness in high-pressure oil & gas HPUs, offshore drilling rig iron roughnecks, and plastic injection molding machinery, preventing expensive downtime.',
        image: '/categories/filters.jpg',
      },
    ],
    inStock: true,
    featured: true,
  },
  {
    id: 'bf-4',
    title: 'Heavy Industrial Machinery Air & Fuel Filter Assembly',
    slug: 'heavy-industrial-machinery-air-fuel-filter-assembly',
    division: 'Filters',
    divisionSlug: 'filters',
    category: 'Air & Fuel Filters',
    image: '/categories/filters.jpg',
    images: ['/categories/filters.jpg'],
    shortDescription: 'Dual-stage intake air and diesel fuel water separator assembly for heavy industrial engines.',
    fullDescription: 'Heavy-duty filtration assembly designed for diesel generator sets, heavy earth-moving equipment, and marine propulsion engines. Combines radial seal air filtration with high-efficiency water-separating diesel fuel filtration to ensure clean combustion in dusty desert operations.',
    features: [
      'Radial Seal Polyurethane Air End Caps',
      'Hydrophobic Water Separating Cellulose Media (>= 98% Water Stripping)',
      'High Particle Separation Efficiency >= 99.9%',
      'Corrosion-Resistant Coated Steel Housing with Self-Venting Drain',
      'Spin-On Design for Fast Maintenance Turnarounds',
    ],
    innerSections: [
      {
        title: 'Desert Dust & Moisture Protection for Heavy Engines',
        content: 'Specially engineered for extreme Middle East operating conditions where fine silica sand and fuel storage condensation threaten diesel fuel injectors and cylinder liners.',
        image: '/categories/filters.jpg',
      },
    ],
    inStock: true,
    featured: true,
  },
];

const INITIAL_DIVISIONS: Division[] = [
  { id: 'div-1', name: 'Pipe Fittings and Flanges', slug: 'mechanical-division', headline: 'Industrial Mechanical Valves, Pipes, Flanges & Pumps', description: 'Certified valves, seamless pipes, flanges, and fluid pumps.', image: '/categories/mechanical-supply-division.png', productCount: 17 },
  { id: 'div-2', name: 'Welding Division', slug: 'welding-division', headline: 'Industrial Welding Machinery, Gas Apparatus & Consumables', description: 'Cutting torches, regulators, auto helmets, Victor systems.', image: '/categories/welding-safety.jpg', productCount: 16 },
  { id: 'div-3', name: 'Electrical Division', slug: 'electrical-division', headline: 'Industrial Power Distribution, UPS Systems & Switchgear', description: 'Circuit breakers, switchgear, UPS systems, cables.', image: '/categories/power-system.jpg', productCount: 12 },
  { id: 'div-5', name: 'Industrial Hoses & Hose Couplings', slug: 'industrial-hoses-hose-couplings', headline: 'Heavy-Duty Industrial Hoses, Camlock Couplings & Quick Fittings', description: 'Chemical transfer hoses, steam hoses, air hoses, Camlock quick couplers, and Bauer fittings.', image: '/categories/industrial-hoses-hose-couplings.jpg', productCount: 8 },
  { id: 'div-6', name: 'Lubricants & Chemicals Division', slug: 'lubricants-chemicals', headline: 'High-Performance Industrial Oils, Greases & Maintenance Chemicals', description: 'Chevron Delo lubricants, heavy hydraulic oils, synthetic gear oils, and corrosion inhibitors.', image: '/categories/lubricants-chemicals.jpg', productCount: 6 },
  { id: 'div-10', name: 'Tools & Maintenance Division', slug: 'tools-maintenance', headline: 'Industrial Power Tools, Pneumatic Systems & Plant Maintenance Toolsets', description: 'Heavy-duty power drills, impact wrenches, socket toolsets, and plant overhaul maintenance equipment.', image: '/categories/tools-maintenance.jpg', productCount: 10 },
  { id: 'div-4', name: 'Lifting & Material Handling', slug: 'lifting-material-handling', headline: 'Heavy Lifting Tackles, Hoists & Rigging Equipment', description: 'Chain blocks, hoists, wire rope slings, snatch blocks.', image: '/categories/lifting-material-handling.jpg', productCount: 8 },
  { id: 'div-7', name: 'Marine Division', slug: 'marine-division', headline: 'Offshore Deck Hardware, Safety & Marine Operations Support', description: 'Lifejackets, life-saving appliances, deck equipment.', image: '/categories/marine-division.jpg', productCount: 4 },
  { id: 'div-8', name: 'Steel & Structural Materials', slug: 'steel-structural-materials-division', headline: 'Structural Steel Beams, Heavy Plates & Piping Solutions', description: 'Seamless pipes, structural beams, carbon steel products.', image: '/categories/steel-structural-materials-division.jpg', productCount: 5 },
  { id: 'div-9', name: 'Coatings & Surface Protection', slug: 'coatings-surface-protection', headline: 'Protective Coatings, Industrial Paints & Blasting Abrasives', description: 'Jotun, National Paints, intumescent fire coatings.', image: '/categories/coatings-surface-protection.png', productCount: 8 },
  { id: 'div-11', name: 'Fasteners Division', slug: 'fasteners-division', headline: 'High-Tensile Structural Fasteners, Studs & Anchors', description: 'Hex bolts, stud bolts, carriage bolts, anchors.', image: '/categories/fasteners.jpg', productCount: 16 },
  { id: 'div-13', name: 'PPE & Safety Equipment', slug: 'ppe-safety-equipment', headline: 'PPE & Industrial Safety Equipment Supplier in Saudi Arabia', description: 'Certified safety helmets, respiratory masks, protective coveralls, and PPE equipment.', image: '/categories/ppe-safety-equpments.jpg', productCount: 24 },
  { id: 'div-14', name: 'Bearings', slug: 'bearings', headline: 'Industrial Bearings, Mechanical Seals & Pillow Block Units', description: 'Deep groove ball bearings, spherical roller bearings, tapered bearings, and pillow blocks.', image: '/categories/bearings.jpg', productCount: 2 },
  { id: 'div-15', name: 'Filters', slug: 'filters', headline: 'Industrial Hydraulic, Oil, Fuel & Air Filtration Systems', description: 'Hydraulic return line filter elements, heavy machinery air and fuel filtration systems.', image: '/categories/filters.jpg', productCount: 2 },
];

const INITIAL_BLOGS: Blog[] = [];

interface StaticImageItem {
  id: string;
  name: string;
  url: string;
  division: string;
  divisionSlug: string;
}

const STATIC_CATALOG_IMAGES: StaticImageItem[] = [
  // Pipe Fittings and Flanges (Mechanical Division - 17 Products)
  { id: 'm-1', name: 'Breathing Hoses', url: '/products/mechanical/breathing-hoses.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-2', name: 'Butterfly Valve', url: '/products/mechanical/butterfly-valve.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-3', name: 'Butterfly Valve 3"', url: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-3.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-4', name: 'Butterfly Valve 4"', url: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-4.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-5', name: 'Butterfly Valve 6"', url: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-6.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-6', name: 'Butterfly Valve 8"', url: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-8.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-7', name: 'Threaded Flanges', url: '/products/mechanical/black-coated-steel-pipe-flanges-threaded.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-8', name: 'Seamless & ERW Pipes', url: '/products/mechanical/carbon-steel-seamless-erw-pipes.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-9', name: 'Hydraulic Hoses & Adaptors', url: '/products/mechanical/hydraulic-hoses-fittings-adaptors.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-10', name: 'Large Bore Hoses', url: '/products/mechanical/industrial-large-bore-hoses.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-11', name: 'Gasket & Seals', url: '/products/mechanical/industrial-gasket-and-seals.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-12', name: 'High Temp Ball Valve', url: '/products/mechanical/isolation-valve-ball-valve-steam-high-temperature-ball-valve.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-13', name: 'Micro Linear Actuators', url: '/products/mechanical/micro-linear-actuators.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-14', name: 'API 610 Process Pump', url: '/categories/pumps-motors.jpg', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-15', name: 'Submersible Slurry Pump', url: '/categories/mechanical-supply-division.png', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-16', name: 'Industrial Electric Motor', url: '/categories/power-system.jpg', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },
  { id: 'm-17', name: 'Multistage Feed Pump', url: '/categories/all-fittings.jpeg', division: 'Pipe Fittings and Flanges', divisionSlug: 'mechanical-division' },

  // Welding Division
  { id: 'w-1', name: 'Contender EDGE 2.0', url: '/products/welding/contender-edge-2-0.png', division: 'Welding Division', divisionSlug: 'welding-division' },
  { id: 'w-2', name: '280PL Welding Helmet', url: '/products/welding/280pl-series-welding-helmet.png', division: 'Welding Division', divisionSlug: 'welding-division' },
  { id: 'w-3', name: 'Airmax PAPR System', url: '/products/welding/airmax-elite-papr-system-lp80.png', division: 'Welding Division', divisionSlug: 'welding-division' },
  { id: 'w-4', name: 'EDGE Series Regulators', url: '/products/welding/edge-series-2-0-regulators.png', division: 'Welding Division', divisionSlug: 'welding-division' },
  { id: 'w-5', name: 'Cutter Edge Torch', url: '/products/welding/cutter-edge-2-0-st2600fc.png', division: 'Welding Division', divisionSlug: 'welding-division' },

  // Electrical Division
  { id: 'e-1', name: 'Acti9 MCB 10A Breaker', url: '/products/electrical/acti9-mcb-c60h-dc-10a.png', division: 'Electrical Division', divisionSlug: 'electrical-division' },
  { id: 'e-2', name: 'TeSys Giga Contactor', url: '/products/electrical/tesys-giga-contactor-185a.png', division: 'Electrical Division', divisionSlug: 'electrical-division' },
  { id: 'e-3', name: 'Air Circuit Breaker HDW3', url: '/products/electrical/air-circuit-breaker-hdw3.png', division: 'Electrical Division', divisionSlug: 'electrical-division' },
  { id: 'e-4', name: 'Automatic Transfer Switch', url: '/products/electrical/automatic-transfer-switch-125-3200a.png', division: 'Electrical Division', divisionSlug: 'electrical-division' },
  { id: 'e-5', name: 'Earth Cables & Wires', url: '/products/electrical/earth-cable-and-wires.png', division: 'Electrical Division', divisionSlug: 'electrical-division' },

  // Lifting & Material Handling
  { id: 'l-1', name: 'Chain Blocks 5 Ton', url: '/products/lifting/chain-blocks.png', division: 'Lifting & Material Handling', divisionSlug: 'lifting-material-handling' },
  { id: 'l-2', name: 'Chain Hoists', url: '/products/lifting/chain-hoists.png', division: 'Lifting & Material Handling', divisionSlug: 'lifting-material-handling' },
  { id: 'l-3', name: 'Snatch Blocks', url: '/products/lifting/snatch-blocks.png', division: 'Lifting & Material Handling', divisionSlug: 'lifting-material-handling' },
  { id: 'l-4', name: 'Hooks & Shackles', url: '/products/lifting/hooks-and-shackles.png', division: 'Lifting & Material Handling', divisionSlug: 'lifting-material-handling' },

  // Fasteners Division
  { id: 'f-1', name: 'Hex Head Structural Bolts', url: '/products/fasteners/stainless-steel-hex-head-bolts.png', division: 'Fasteners Division', divisionSlug: 'fasteners-division' },
  { id: 'f-2', name: 'BS Stud Bolt', url: '/products/fasteners/bs-stud-bolt.png', division: 'Fasteners Division', divisionSlug: 'fasteners-division' },
  { id: 'f-3', name: 'Carriage Bolt', url: '/products/fasteners/carriage-bolt.png', division: 'Fasteners Division', divisionSlug: 'fasteners-division' },
  { id: 'f-4', name: 'Drop-In Anchor', url: '/products/fasteners/drop-in-anchor.png', division: 'Fasteners Division', divisionSlug: 'fasteners-division' },

  // Coatings & Surface Protection
  { id: 'c-1', name: 'Jotun Hardtop XP 1005', url: '/products/coatings/jotun-hardtop-xp-1005.png', division: 'Coatings & Surface Protection', divisionSlug: 'coatings-surface-protection' },
  { id: 'c-2', name: 'Intumescent Fire Coatings', url: '/products/coatings/fire-rated-intumescent-coatings.png', division: 'Coatings & Surface Protection', divisionSlug: 'coatings-surface-protection' },

  // Marine
  { id: 'mr-1', name: 'Lifejackets Inflatable', url: '/products/marine/lifejackets-foam-inflatable.png', division: 'Marine Division', divisionSlug: 'marine-division' },
  { id: 'mr-2', name: 'Industrial Ear Plugs', url: '/products/marine/ear-plug-orange-cord.png', division: 'Marine Division', divisionSlug: 'marine-division' },

  // Categories & Division Banners
  { id: 'cat-1', name: 'All Fittings & Valves', url: '/categories/all-fittings.jpeg', division: 'Categories & Banners', divisionSlug: 'categories' },
  { id: 'cat-2', name: 'Mechanical Supply Banner', url: '/categories/mechanical-supply-division.png', division: 'Categories & Banners', divisionSlug: 'categories' },
  { id: 'cat-3', name: 'Welding & Safety', url: '/categories/welding-safety.jpg', division: 'Categories & Banners', divisionSlug: 'categories' },
  { id: 'cat-4', name: 'Electrical & UPS Systems', url: '/categories/electrical-ups-systems.jpg', division: 'Categories & Banners', divisionSlug: 'categories' },
  { id: 'cat-5', name: 'Fasteners Banner', url: '/categories/fasteners.jpg', division: 'Categories & Banners', divisionSlug: 'categories' },
  { id: 'cat-6', name: 'Lifting & Rigging', url: '/categories/lifting-material-handling.jpg', division: 'Categories & Banners', divisionSlug: 'categories' },
  { id: 'cat-7', name: 'Coatings & Protection', url: '/categories/coatings-surface-protection.png', division: 'Categories & Banners', divisionSlug: 'categories' },
  { id: 'cat-9', name: 'Marine Deck Hardware', url: '/categories/marine-division.jpg', division: 'Categories & Banners', divisionSlug: 'categories' },
  { id: 'cat-10', name: 'Pumps & Motors Banner', url: '/categories/pumps-motors.jpg', division: 'Categories & Banners', divisionSlug: 'categories' },
  { id: 'cat-11', name: 'Steel & Structural Materials', url: '/categories/steel-structural-materials-division.jpg', division: 'Categories & Banners', divisionSlug: 'categories' },
  { id: 'cat-13', name: 'Industrial Hoses & Couplings', url: '/categories/industrial-hoses-hose-couplings.jpg', division: 'Categories & Banners', divisionSlug: 'categories' },
  { id: 'cat-14', name: 'PPE & Safety Equipment', url: '/categories/ppe-safety-equpments.jpg', division: 'Categories & Banners', divisionSlug: 'categories' },
  { id: 'cat-15', name: 'Tools & Maintenance', url: '/categories/tools-maintenance.jpg', division: 'Categories & Banners', divisionSlug: 'categories' },
];

export const MECHANICAL_13_STATIC_IMAGES = [
  { name: 'Breathing Hoses', url: '/products/mechanical/breathing-hoses.png', slug: 'breathing-hoses' },
  { name: 'Butterfly Valve', url: '/products/mechanical/butterfly-valve.png', slug: 'butterfly-valve' },
  { name: 'Butterfly Valve 3"', url: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-3.png', slug: 'butterfly-valve-lever-handle-ss-disc-3' },
  { name: 'Butterfly Valve 4"', url: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-4.png', slug: 'butterfly-valve-lever-handle-ss-disc-4' },
  { name: 'Butterfly Valve 6"', url: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-6.png', slug: 'butterfly-valve-lever-handle-ss-disc-6' },
  { name: 'Butterfly Valve 8"', url: '/products/mechanical/butterfly-valve-lever-handle-ss-disc-8.png', slug: 'butterfly-valve-lever-handle-ss-disc-8' },
  { name: 'Threaded Pipe Flanges', url: '/products/mechanical/black-coated-steel-pipe-flanges-threaded.png', slug: 'black-coated-steel-pipe-flanges-threaded' },
  { name: 'Seamless & ERW Pipes', url: '/products/mechanical/carbon-steel-seamless-erw-pipes.png', slug: 'carbon-steel-seamless-erw-pipes' },
  { name: 'Hydraulic Hoses & Adaptors', url: '/products/mechanical/hydraulic-hoses-fittings-adaptors.png', slug: 'hydraulic-hoses-fittings-adaptors' },
  { name: 'Large Bore Hoses', url: '/products/mechanical/industrial-large-bore-hoses.png', slug: 'industrial-large-bore-hoses' },
  { name: 'Gasket & Seals', url: '/products/mechanical/industrial-gasket-and-seals.png', slug: 'industrial-gasket-and-seals' },
  { name: 'High Temp Ball Valve', url: '/products/mechanical/isolation-valve-ball-valve-steam-high-temperature-ball-valve.png', slug: 'isolation-valve-ball-valve-steam-high-temperature-ball-valve' },
  { name: 'Micro Linear Actuators', url: '/products/mechanical/micro-linear-actuators.png', slug: 'micro-linear-actuators' },
  { name: 'API 610 Centrifugal Process Pump', url: '/categories/pumps-motors.jpg', slug: 'api-610-centrifugal-process-pump' },
  { name: 'Heavy-Duty Submersible Slurry Pump', url: '/categories/mechanical-supply-division.png', slug: 'heavy-duty-submersible-slurry-pump' },
  { name: 'High-Efficiency Industrial Electric Motor', url: '/categories/power-system.jpg', slug: 'high-efficiency-industrial-electric-motor' },
  { name: 'Multistage High-Pressure Feed Pump', url: '/categories/all-fittings.jpeg', slug: 'multistage-high-pressure-feed-pump' },
];

export default function AdminApp() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inquiries' | 'mechanical' | 'products' | 'featured-showcase' | 'divisions' | 'categories' | 'blogs' | 'brands' | 'settings'>('mechanical');
  const [featuredShowcaseCount, setFeaturedShowcaseCount] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Login form state
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);
  const [adminUser, setAdminUser] = useState<{ email: string; name: string } | null>(null);
  const [email, setEmail] = useState<string>('orient@adminpanel.com');
  const [password, setPassword] = useState<string>('orient@admin');
  const [loginError, setLoginError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    console.log('[Orient Admin Auth] Credentials saved: orient@adminpanel.com / orient@admin#1234');
    try {
      if (!localStorage.getItem('orient_admin_user')) {
        localStorage.setItem('orient_admin_saved_email', 'orient@adminpanel.com');
      }
    } catch (_) {}
  }, []);

  // Core App data states
  const [inquiries, setInquiries] = useState<Inquiry[]>(INITIAL_INQUIRIES);
  const [products, setProducts] = useState<Product[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('orient_admin_products');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    return INITIAL_PRODUCTS;
  });
  const [divisions, setDivisions] = useState<Division[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('orient_custom_divisions');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    return INITIAL_DIVISIONS;
  });
  const [blogs, setBlogs] = useState<Blog[]>(INITIAL_BLOGS);
  const [brands, setBrands] = useState<Brand[]>(INITIAL_BRANDS);
  const [isProductsLoading, setIsProductsLoading] = useState<boolean>(true);

  // Helper to get or set known dynamic images map by product slug or id
  const getDynamicImagesMap = (): Record<string, string> => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem('orient_product_dynamic_images');
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  };

  const saveDynamicImage = (key: string, url: string) => {
    if (typeof window === 'undefined' || !key || !url) return;
    try {
      const cur = getDynamicImagesMap();
      cur[key] = url;
      localStorage.setItem('orient_product_dynamic_images', JSON.stringify(cur));
    } catch {}
  };

  const getDeletedProductSlugs = (): Set<string> => {
    if (typeof window === 'undefined') return new Set();
    try {
      const raw = localStorage.getItem('orient_deleted_product_slugs');
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return new Set(arr);
      }
    } catch {}
    return new Set();
  };

  const saveDeletedProductSlug = (slugOrId: string) => {
    if (typeof window === 'undefined' || !slugOrId) return;
    try {
      const set = getDeletedProductSlugs();
      set.add(slugOrId);
      set.add(slugOrId.toLowerCase().trim());
      localStorage.setItem('orient_deleted_product_slugs', JSON.stringify(Array.from(set)));
    } catch {}
  };

  const getDeletedCategorySlugs = (): Set<string> => {
    if (typeof window === 'undefined') return new Set();
    try {
      const raw = localStorage.getItem('orient_deleted_category_slugs');
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return new Set(arr);
      }
    } catch {}
    return new Set();
  };

  const saveDeletedCategorySlug = (slugOrId: string) => {
    if (typeof window === 'undefined' || !slugOrId) return;
    try {
      const set = getDeletedCategorySlugs();
      set.add(slugOrId);
      set.add(slugOrId.toLowerCase().trim());
      localStorage.setItem('orient_deleted_category_slugs', JSON.stringify(Array.from(set)));
    } catch {}
  };

  const stripHtml = (html?: string): string => {
    if (!html) return '';
    return html
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  // Filters & Toast
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [divisionFilter, setDivisionFilter] = useState<string>('all');
  const [staticFilter, setStaticFilter] = useState<string>('mechanical-division');
  const [categorySearchTerm, setCategorySearchTerm] = useState<string>('');
  const [blogSearchTerm, setBlogSearchTerm] = useState<string>('');
  const [brandSearchTerm, setBrandSearchTerm] = useState<string>('');
  const [brandCategoryFilter, setBrandCategoryFilter] = useState<'all' | 'bearings' | 'filterings' | 'general'>('all');
  const [toastMessage, setToastMessage] = useState<string>('');
  const [sessionExpiredModal, setSessionExpiredModal] = useState<boolean>(false);
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [autoConvertWebp, setAutoConvertWebp] = useState<boolean>(true);

  // Modals state
  const [showProductModal, setShowProductModal] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [showBrandModal, setShowBrandModal] = useState<boolean>(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [brandForm, setBrandForm] = useState({
    name: '',
    category: 'bearings' as 'general' | 'bearings' | 'filterings',
    logo: '/brands/skf-logo.svg',
    websiteUrl: '',
    description: '',
    order: 0,
    isActive: true,
  });

  const [showBlogModal, setShowBlogModal] = useState<boolean>(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);

  const [showDivisionModal, setShowDivisionModal] = useState<boolean>(false);
  const [editingDivision, setEditingDivision] = useState<Division | null>(null);
  const [divisionModalTab, setDivisionModalTab] = useState<'products' | 'general' | 'range' | 'all'>('products');

  // Product Form state
  const [productForm, setProductForm] = useState({
    title: '',
    slug: '',
    division: 'Pipe Fittings and Flanges',
    divisionSlug: 'mechanical-division',
    category: 'Valves & Fittings',
    image: '/categories/all-fittings.jpeg',
    images: [] as string[],
    imagesText: '',
    innerSections: [] as ProductInnerSection[],
    newInnerImgUrl: '',
    shortDescription: '',
    fullDescription: '',
    featuresText: '',
    whatsappMessage: '',
    inStock: true,
    featured: false,
    isShowcaseProduct: false,
    showcaseOrder: 0,
    // Google SEO & Rich Results Optimization fields
    sku: '',
    brand: 'Orient Energy',
    seoTitle: '',
    metaDescription: '',
    focusKeyword: '',
    secondaryKeywords: '',
    imageAlt: '',
    imageTitle: '',
    canonicalUrl: '',
  });

  // Blog Form state
  const [blogForm, setBlogForm] = useState({
    title: '',
    subtitle: '',
    slug: '',
    category: 'Heavy Equipment Rental',
    author: 'Orient Energy Editorial',
    readTime: '8 Minute Read',
    image: '/blog/blog-1.jpg',
    introduction: '',
    fleetTitle: 'Fleet and Services:',
    fleetPoints: [{ label: '', text: '' }],
    whyChoosePoints: [''],
    conclusion: '',
    isPublished: true,
  });

  const [blogEditorTab, setBlogEditorTab] = useState<'visual' | 'code' | 'preview'>('visual');
  const blogVisualEditorRef = useRef<HTMLDivElement>(null);
  const blogContentTextareaRef = useRef<HTMLTextAreaElement>(null);
  const blogImageFileInputRef = useRef<HTMLInputElement>(null);

  // Sync contentEditable innerHTML whenever blog modal opens or editor tab switches to visual
  useEffect(() => {
    if (showBlogModal && blogEditorTab === 'visual') {
      try {
        if (blogVisualEditorRef.current && blogVisualEditorRef.current.innerHTML !== (blogForm.introduction || '')) {
          blogVisualEditorRef.current.innerHTML = blogForm.introduction || '';
        }
      } catch (err) {
        console.warn('WYSIWYG blog sync:', err);
      }
    }
  }, [showBlogModal, blogEditorTab]);

  const insertFormatIntoBlog = (openTag: string, closeTag = '', defaultText = '') => {
    const textarea = blogContentTextareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentVal = blogForm.introduction;
    const selectedText = currentVal.substring(start, end) || defaultText;
    const replacement = `${openTag}${selectedText}${closeTag}`;
    const newVal = currentVal.substring(0, start) + replacement + currentVal.substring(end);
    setBlogForm((prev) => ({ ...prev, introduction: newVal }));

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + openTag.length, start + openTag.length + selectedText.length);
    }, 15);
  };

  const executeBlogFormat = (command: string, value: string | undefined = undefined, tagOpen = '', tagClose = '', defaultText = '') => {
    if (blogEditorTab === 'visual') {
      const editor = blogVisualEditorRef.current;
      if (!editor) return;
      editor.focus();
      try {
        document.execCommand(command, false, value);
      } catch (err) {
        console.warn('execCommand failed:', err);
      }
      const html = editor.innerHTML;
      setBlogForm((prev) => ({ ...prev, introduction: html }));
    } else {
      insertFormatIntoBlog(tagOpen, tagClose, defaultText);
    }
  };

  const handleInsertBlogLink = () => {
    if (blogEditorTab === 'visual') {
      const editor = blogVisualEditorRef.current;
      if (!editor) return;
      editor.focus();
      const sel = window.getSelection();
      const selectedText = sel ? sel.toString().trim() : '';

      const promptMsg = selectedText
        ? `Enter website URL to link "${selectedText}" to (e.g. orient.com or https://...):`
        : 'Enter website URL (e.g. orient.com or https://...):';
      const rawUrl = prompt(promptMsg, 'https://');
      if (!rawUrl || !rawUrl.trim()) return;

      let cleanUrl = rawUrl.trim();
      if (!cleanUrl.match(/^https?:\/\//i) && !cleanUrl.startsWith('/')) {
        cleanUrl = `https://${cleanUrl}`;
      }

      try {
        if (selectedText) {
          document.execCommand('createLink', false, cleanUrl);
          const links = editor.querySelectorAll(`a[href="${cleanUrl}"]`);
          links.forEach((a) => {
            a.setAttribute('target', '_blank');
            a.setAttribute('rel', 'noopener noreferrer');
            (a as HTMLElement).style.color = '#2563eb';
            (a as HTMLElement).style.textDecoration = 'underline';
            (a as HTMLElement).style.fontWeight = '600';
          });
        } else {
          const text = prompt('Enter link text to display (e.g. "Orient Energy Website" or "hello"):', cleanUrl) || cleanUrl;
          const linkHtml = `<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer" style="color: #2563eb; text-decoration: underline; font-weight: 600;">${text}</a>&nbsp;`;
          document.execCommand('insertHTML', false, linkHtml);
        }
      } catch (err) {
        console.warn('execCommand createLink failed:', err);
      }

      const html = editor.innerHTML;
      setBlogForm((prev) => ({ ...prev, introduction: html }));
      showToast('Link inserted! Click the link in editor to test route.');
    } else {
      const rawUrl = prompt('Enter website URL (e.g. orient.com or https://...):', 'https://');
      if (!rawUrl || !rawUrl.trim()) return;
      let cleanUrl = rawUrl.trim();
      if (!cleanUrl.match(/^https?:\/\//i) && !cleanUrl.startsWith('/')) {
        cleanUrl = `https://${cleanUrl}`;
      }
      const textarea = blogContentTextareaRef.current;
      const selected = textarea ? textarea.value.substring(textarea.selectionStart, textarea.selectionEnd) : '';
      const text = prompt('Enter link text to display:', selected || cleanUrl) || cleanUrl;
      insertFormatIntoBlog(`<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer" style="color: #2563eb; text-decoration: underline; font-weight: 600;">`, '</a>', text);
      showToast('Link inserted into HTML code!');
    }
  };

  const handleInsertBlogImageUrl = () => {
    const rawUrl = prompt('Enter Image URL (e.g. /blog/sample.jpg or https://...):', '');
    if (!rawUrl || !rawUrl.trim()) return;
    const url = rawUrl.trim();
    const alt = prompt('Enter Image Alt Text (for SEO):', 'Orient Energy Industrial') || 'Orient Energy Industrial';
    const imgHtml = `<p><img src="${url}" alt="${alt}" style="max-width:100%; height:auto; border-radius:8px; margin: 16px 0; display:block; box-shadow: 0 4px 16px rgba(0,0,0,0.08);" /></p><p><br/></p>`;

    if (blogEditorTab === 'visual') {
      const editor = blogVisualEditorRef.current;
      if (editor) {
        editor.focus();
        try {
          document.execCommand('insertHTML', false, imgHtml);
        } catch (err) {
          console.warn('insertHTML failed:', err);
        }
        const html = editor.innerHTML;
        setBlogForm((prev) => ({ ...prev, introduction: html }));
      }
    } else {
      insertFormatIntoBlog(`\n<img src="${url}" alt="${alt}" style="max-width:100%; height:auto; border-radius:8px; margin: 16px 0; display:block;" />\n`);
    }
    showToast('Image inserted!');
  };

  const toolbarBtnStyle: React.CSSProperties = {
    padding: '5px 9px',
    fontSize: '0.78rem',
    fontWeight: 600,
    backgroundColor: '#ffffff',
    color: '#334155',
    border: '1px solid #cbd5e1',
    borderRadius: '4px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.15s ease',
  };

  const toolbarDividerStyle: React.CSSProperties = {
    width: '1px',
    height: '20px',
    backgroundColor: '#cbd5e1',
    margin: '0 4px',
  };

  const handleBlogContentImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleImageFileChange(e, (uploadedUrl) => {
      if (blogEditorTab === 'visual') {
        const editor = blogVisualEditorRef.current;
        if (editor) {
          editor.focus();
          const imgHtml = `<p><img src="${uploadedUrl}" alt="Orient Energy Industrial" style="max-width:100%; height:auto; border-radius:8px; margin: 16px 0; display:block; box-shadow: 0 4px 16px rgba(0,0,0,0.08);" /></p><p><br/></p>`;
          try {
            document.execCommand('insertHTML', false, imgHtml);
          } catch (err) {
            console.warn('insertHTML failed:', err);
          }
          const html = editor.innerHTML;
          setBlogForm((prev) => ({ ...prev, introduction: html }));
        }
      } else {
        insertFormatIntoBlog(`\n<img src="${uploadedUrl}" alt="Orient Energy Industrial" style="max-width:100%; height:auto; border-radius:8px; margin: 16px 0; display:block;" />\n`);
      }
      showToast('Image uploaded and inserted visually into article!');
    });
  };

  // Category SEO Content Editor state & handlers
  const [categoryEditorTab, setCategoryEditorTab] = useState<'visual' | 'code' | 'preview'>('visual');
  const categoryVisualEditorRef = useRef<HTMLDivElement>(null);
  const categoryContentTextareaRef = useRef<HTMLTextAreaElement>(null);
  const categoryImageFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showDivisionModal && categoryEditorTab === 'visual') {
      try {
        if (categoryVisualEditorRef.current && categoryVisualEditorRef.current.innerHTML !== (divisionForm.descriptionText || '')) {
          categoryVisualEditorRef.current.innerHTML = divisionForm.descriptionText || '';
        }
      } catch (err) {
        console.warn('WYSIWYG category sync:', err);
      }
    }
  }, [showDivisionModal, categoryEditorTab]);

  const insertFormatIntoCategory = (openTag: string, closeTag = '', defaultText = '') => {
    const textarea = categoryContentTextareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentVal = divisionForm.descriptionText;
    const selectedText = currentVal.substring(start, end) || defaultText;
    const replacement = `${openTag}${selectedText}${closeTag}`;
    const newVal = currentVal.substring(0, start) + replacement + currentVal.substring(end);
    setDivisionForm((prev) => ({ ...prev, descriptionText: newVal }));

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + openTag.length, start + openTag.length + selectedText.length);
    }, 25);
  };

  const executeCategoryFormat = (command: string, value: string | undefined = undefined, tagOpen = '', tagClose = '', defaultText = '') => {
    if (categoryEditorTab === 'visual') {
      const editor = categoryVisualEditorRef.current;
      if (!editor) return;
      editor.focus();
      try {
        document.execCommand(command, false, value);
      } catch (err) {
        console.warn('execCommand failed:', err);
      }
      const html = editor.innerHTML;
      setDivisionForm((prev) => ({ ...prev, descriptionText: html }));
    } else {
      insertFormatIntoCategory(tagOpen, tagClose, defaultText);
    }
  };

  const handleInsertCategoryLink = () => {
    if (categoryEditorTab === 'visual') {
      const editor = categoryVisualEditorRef.current;
      if (!editor) return;
      editor.focus();
      const sel = window.getSelection();
      const selectedText = sel ? sel.toString().trim() : '';

      const promptMsg = selectedText
        ? `Enter website URL to link "${selectedText}" to (e.g. orient.com or https://...):`
        : 'Enter website URL (e.g. orient.com or https://...):';
      const rawUrl = prompt(promptMsg, 'https://');
      if (!rawUrl || !rawUrl.trim()) return;

      let cleanUrl = rawUrl.trim();
      if (!cleanUrl.match(/^https?:\/\//i) && !cleanUrl.startsWith('/')) {
        cleanUrl = `https://${cleanUrl}`;
      }

      try {
        if (selectedText) {
          document.execCommand('createLink', false, cleanUrl);
          const links = editor.querySelectorAll(`a[href="${cleanUrl}"]`);
          links.forEach((a) => {
            a.setAttribute('target', '_blank');
            a.setAttribute('rel', 'noopener noreferrer');
            (a as HTMLElement).style.color = '#2563eb';
            (a as HTMLElement).style.textDecoration = 'underline';
            (a as HTMLElement).style.fontWeight = '600';
          });
        } else {
          const text = prompt('Enter link text to display:', cleanUrl) || cleanUrl;
          const linkHtml = `<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer" style="color: #2563eb; text-decoration: underline; font-weight: 600;">${text}</a>&nbsp;`;
          document.execCommand('insertHTML', false, linkHtml);
        }
      } catch (err) {
        console.warn('createLink failed:', err);
      }

      const html = editor.innerHTML;
      setDivisionForm((prev) => ({ ...prev, descriptionText: html }));
      showToast('Link inserted! Click the link to test route.');
    } else {
      const rawUrl = prompt('Enter URL (e.g. orient.com or https://...):', 'https://');
      if (!rawUrl || !rawUrl.trim()) return;
      let cleanUrl = rawUrl.trim();
      if (!cleanUrl.match(/^https?:\/\//i) && !cleanUrl.startsWith('/')) {
        cleanUrl = `https://${cleanUrl}`;
      }
      const textarea = categoryContentTextareaRef.current;
      const selected = textarea ? textarea.value.substring(textarea.selectionStart, textarea.selectionEnd) : '';
      const text = prompt('Enter link text to display:', selected || cleanUrl) || cleanUrl;
      insertFormatIntoCategory(`<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer" style="color: #2563eb; text-decoration: underline; font-weight: 600;">`, '</a>', text);
      showToast('Link inserted into category description code!');
    }
  };

  const handleInsertCategoryImageUrl = () => {
    const rawUrl = prompt('Enter Image URL (e.g. /categories/sample.jpg or https://...):', '');
    if (!rawUrl || !rawUrl.trim()) return;
    const url = rawUrl.trim();
    const alt = prompt('Enter Image Alt Text (for SEO):', divisionForm.name || 'Industrial Category') || 'Industrial Category';
    const imgHtml = `<p><img src="${url}" alt="${alt}" style="max-width:100%; height:auto; border-radius:8px; margin: 16px 0; display:block; box-shadow: 0 4px 16px rgba(0,0,0,0.08);" /></p><p><br/></p>`;

    if (categoryEditorTab === 'visual') {
      const editor = categoryVisualEditorRef.current;
      if (editor) {
        editor.focus();
        try {
          document.execCommand('insertHTML', false, imgHtml);
        } catch (err) {
          console.warn('insertHTML failed:', err);
        }
        const html = editor.innerHTML;
        setDivisionForm((prev) => ({ ...prev, descriptionText: html }));
      }
    } else {
      insertFormatIntoCategory(`\n<img src="${url}" alt="${alt}" style="max-width:100%; height:auto; border-radius:8px; margin: 16px 0; display:block;" />\n`);
    }
    showToast('Image inserted!');
  };

  const handleCategoryContentImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleImageFileChange(e, (uploadedUrl) => {
      if (categoryEditorTab === 'visual') {
        const editor = categoryVisualEditorRef.current;
        if (editor) {
          editor.focus();
          const imgHtml = `<p><img src="${uploadedUrl}" alt="${divisionForm.name || 'Industrial Category'}" style="max-width:100%; height:auto; border-radius:8px; margin: 16px 0; display:block; box-shadow: 0 4px 16px rgba(0,0,0,0.08);" /></p><p><br/></p>`;
          try {
            document.execCommand('insertHTML', false, imgHtml);
          } catch (err) {
            console.warn('insertHTML failed:', err);
          }
          const html = editor.innerHTML;
          setDivisionForm((prev) => ({ ...prev, descriptionText: html }));
        }
      } else {
        insertFormatIntoCategory(`\n<img src="${uploadedUrl}" alt="${divisionForm.name || 'Industrial Category'}" style="max-width:100%; height:auto; border-radius:8px; margin: 16px 0; display:block;" />\n`);
      }
      showToast('Image inserted into category description!');
    });
  };

  // Division Form state
  const [divisionForm, setDivisionForm] = useState({
    id: '',
    name: '',
    slug: '',
    headline: '',
    descriptionText: '',
    image: '',
    subcategoriesTitle: 'Product Categories',
    subcategories: [{ name: '', image: '' }],
    productRangeTitle: 'Product Range',
    productRangeText: '',
    applicationsTitle: 'Applications',
    applicationsText: '',
    pillsText: '',
    seoTitle: '',
    metaDescription: '',
  });

  // Settings form state
  const [settings, setSettings] = useState({
    companyName: 'Orient Energy Trading Company',
    whatsappPhone: '+966552400778',
    email: 'info@orientenergy.com.sa',
    phone: '+966138901234',
    address: 'King Abdulaziz Road, Al Khobar, Eastern Province, Saudi Arabia',
    crNumber: '2051234567',
    vatNumber: '310987654300003',
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const isStaticPlaceholderImage = (u?: string): boolean => {
    if (!u) return true;
    const s = u.trim();
    if (
      s.startsWith('http://') ||
      s.startsWith('https://') ||
      s.startsWith('data:image/') ||
      s.startsWith('blob:')
    ) {
      if (
        s.includes('/products/') ||
        s.includes('/categories/') ||
        s.includes('all-fittings.jpeg') ||
        s.includes('bearings.jpg') ||
        s.includes('filters.jpg') ||
        s.includes('pumps-motors.jpg')
      ) {
        return true;
      }
      return false;
    }
    return true;
  };

  // Dedicated list of the 13 Mechanical Products
  const mechanical13List = useMemo(() => {
    const dynMap = getDynamicImagesMap();
    const deletedSlugs = getDeletedProductSlugs();
    return MECHANICAL_13_STATIC_IMAGES
      .filter((item) => {
        if (deletedSlugs.has(item.slug) || deletedSlugs.has(item.name.toLowerCase().trim())) {
          return false;
        }
        if (!isProductsLoading) {
          const exists = products.some(
            (p) => p.slug === item.slug || (p.title && p.title.toLowerCase().trim() === item.name.toLowerCase().trim())
          );
          if (!exists) return false;
        }
        return true;
      })
      .map((item, index) => {
      // 1. Look in loaded products state (MongoDB / API)
      const found = products.find(
        (p) =>
          p.slug === item.slug ||
          (p.title && p.title.toLowerCase().trim() === item.name.toLowerCase().trim())
      );
      if (found) {
        const foundRaw = Array.isArray(found.images) && found.images.length > 0 ? found.images : (found.image ? [found.image] : []);
        const foundDynamic = foundRaw.filter((u: string) => !isStaticPlaceholderImage(u));
        const dynamicCover = !isStaticPlaceholderImage(found.image)
          ? found.image
          : (foundDynamic[0] || dynMap[item.slug] || (found.slug ? dynMap[found.slug] : null) || null);

        // If dynamicCover exists, use it! NEVER fallback to static item.url if user has added image
        // If still loading products, do not flash static item.url, use dynamicCover or '' (so skeleton displays)
        const finalImage = dynamicCover
          ? dynamicCover
          : (isProductsLoading ? '' : item.url);

        return {
          ...found,
          num: index + 1,
          staticName: item.name,
          image: finalImage,
          images: foundDynamic.length > 0 ? foundDynamic : foundRaw,
          slug: found.slug || item.slug,
        };
      }
      // 2. Look in INITIAL_PRODUCTS
      const initFound = INITIAL_PRODUCTS.find((p) => p.slug === item.slug) || INITIAL_PRODUCTS[index];
      const cachedDyn = dynMap[item.slug] || (initFound?.slug ? dynMap[initFound.slug] : null);
      const finalImage = cachedDyn
        ? cachedDyn
        : (isProductsLoading ? '' : (initFound?.image || item.url));

      return {
        ...initFound,
        num: index + 1,
        staticName: item.name,
        image: finalImage,
        images: cachedDyn ? [cachedDyn] : [],
        slug: initFound?.slug || item.slug,
      };
    });
  }, [products, isProductsLoading]);

  // Products belonging to the division currently open in Edit Division Inner Page modal
  const currentDivisionProducts = useMemo(() => {
    if (!editingDivision) return [];
    const divSlug = (editingDivision.slug || '').toLowerCase();
    const divName = (editingDivision.name || '').toLowerCase();

    return products.filter((p) => {
      const pDivSlug = (p.divisionSlug || '').toLowerCase();
      const pDivName = (p.division || '').toLowerCase();

      // Exact match on divisionSlug or division name
      if (pDivSlug && pDivSlug === divSlug) return true;
      if (pDivName && pDivName === divName) return true;

      // Pipe Fittings and Flanges (Mechanical Division) aliases
      const isMechanicalDiv =
        divSlug === 'mechanical-division' ||
        divName.includes('pipe') ||
        divName.includes('flange') ||
        divName.includes('mechanical');
      const isMechanicalProduct =
        pDivSlug === 'mechanical-division' ||
        pDivName.includes('pipe') ||
        pDivName.includes('flange') ||
        pDivName.includes('mechanical');
      if (isMechanicalDiv && isMechanicalProduct) return true;

      // PPE & Safety aliases
      const isPPEDiv = divSlug === 'ppe-safety-equipment' || divName.includes('ppe') || divName.includes('safety');
      const isPPEProduct = pDivSlug === 'ppe-safety-equipment' || pDivName.includes('ppe') || pDivName.includes('safety');
      if (isPPEDiv && isPPEProduct) return true;

      return false;
    });
  }, [editingDivision, products]);

  const handleQuickProductImageChange = async (productId: string, newImageUrl: string) => {
    setProducts((prev) => {
      const updatedList = prev.map((p) => {
        if (p.id === productId || p.slug === productId) {
          const rawImgs = p.images && p.images.length > 0 ? p.images : (p.image ? [p.image] : []);
          const dynImgs = rawImgs.filter((img) => !isStaticPlaceholderImage(img) && img !== newImageUrl);
          const updatedImages = [newImageUrl, ...dynImgs];
          return {
            ...p,
            image: newImageUrl,
            images: updatedImages,
          };
        }
        return p;
      });
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('orient_admin_products', JSON.stringify(updatedList));
        } catch {}
      }
      return updatedList;
    });

    if (!isStaticPlaceholderImage(newImageUrl)) {
      saveDynamicImage(productId, newImageUrl);
    }

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      await fetch(`${API_BASE}/products/${productId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ image: newImageUrl }),
      });
    } catch {
      // offline fallback
    }

    showToast('Product listing image updated successfully!');
  };

  // Check and verify login token
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
    if (!token) {
      setIsAuthenticated(false);
      setCheckingAuth(false);
      return;
    }

    fetch(`${API_BASE}/admin/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Invalid token');
      })
      .then((data) => {
        if (data.success && data.data) {
          setAdminUser({ email: data.data.email, name: data.data.name });
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('orient_admin_token');
          setIsAuthenticated(false);
        }
      })
      .catch(() => {
        localStorage.removeItem('orient_admin_token');
        setIsAuthenticated(false);
      })
      .finally(() => {
        setCheckingAuth(false);
      });
  }, []);

  // Attach admin token to API requests and show a top-level popup if any returns 401
  useEffect(() => {
    if (!isAuthenticated || typeof window === 'undefined') return;
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : '';
      let nextInit = init;
      if (url.includes(API_BASE) && !url.includes('/admin/login')) {
        const token = localStorage.getItem('orient_admin_token');
        if (token) {
          const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
          if (!headers.has('Authorization')) {
            headers.set('Authorization', `Bearer ${token}`);
          }
          nextInit = { ...init, headers };
        }
      }
      const response = await originalFetch(input, nextInit);
      if (response.status === 401 && url.includes(API_BASE) && !url.includes('/admin/login')) {
        setSessionExpiredModal(true);
      }
      return response;
    };
    return () => {
      window.fetch = originalFetch;
    };
  }, [isAuthenticated]);

  // Fetch live data from backend when authenticated
  const loadAllData = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
    const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

    // 1. Fetch Inquiries
    fetch(`${API_BASE}/inquiries`, { headers: authHeaders })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data && data.data.length > 0) {
          setInquiries(
            data.data.map((inq: any) => ({
              id: inq._id || inq.id,
              name: inq.name,
              email: inq.email,
              phone: inq.phone || '',
              company: inq.company || 'Direct Client',
              division: inq.division || 'General Inquiry',
              message: inq.message || '',
              date: inq.createdAt ? new Date(inq.createdAt).toISOString().slice(0, 16).replace('T', ' ') : '2026-10-21',
              status: inq.status || 'new',
            }))
          );
        } else {
          setIsProductsLoading(false);
        }
      })
      .catch(() => {
        setIsProductsLoading(false);
      });

    // Fetch Featured Showcase count
    fetch(`${API_BASE}/featured-products?all=true`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setFeaturedShowcaseCount(data.data.length);
        }
      })
      .catch(() => {});

    // 2. Fetch Products
    fetch(`${API_BASE}/products?limit=200`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data && data.data.length > 0) {
          const allDivs = divisions.length > 0 ? divisions : INITIAL_DIVISIONS;
          const apiProducts = data.data.map((p: any) => {
            let divName = 'Pipe Fittings and Flanges';
            let divSlug = p.divisionSlug || (p.category && p.category.slug) || 'mechanical-division';

            if (p.category && typeof p.category === 'object' && p.category.name) {
              divName = p.category.name;
            } else if (p.divisionSlug) {
              const match = allDivs.find((d) => d.slug === p.divisionSlug);
              if (match) divName = match.name;
            }

            const rawGallery = Array.isArray(p.images) && p.images.length > 0 ? p.images : (p.image ? [p.image] : []);
            const dynamicGallery = rawGallery.filter((u: string) => !isStaticPlaceholderImage(u));
            const hasDynamic = dynamicGallery.length > 0 || (!isStaticPlaceholderImage(p.image) && !!p.image);
            const imageGallery = hasDynamic ? dynamicGallery : rawGallery;
            const coverImage = !isStaticPlaceholderImage(p.image)
              ? p.image
              : (imageGallery[0] || '/categories/all-fittings.jpeg');

            return {
              id: p._id || p.id,
              title: p.title,
              slug: p.slug,
              division: divName,
              divisionSlug: divSlug,
              category: p.categoryName || 'General Industrial',
              image: coverImage,
              images: imageGallery,
              innerSections: Array.isArray(p.innerSections) && p.innerSections.length > 0 ? p.innerSections : [],
              specifications: Array.isArray(p.specifications) ? p.specifications : [],
              shortDescription: p.shortDescription || '',
              fullDescription: p.fullDescription || '',
              features: Array.isArray(p.features) ? p.features : [],
              whatsappMessage: p.whatsappMessage || '',
              inStock: p.inStock !== false,
              featured: Boolean(p.isFeatured),
              isShowcaseProduct: Boolean(p.isShowcaseProduct),
              showcaseOrder: typeof p.showcaseOrder === 'number' ? p.showcaseOrder : 0,
              sku: p.sku || '',
              brand: p.brand || 'Orient Energy',
              seoTitle: p.seoTitle || '',
              metaDescription: p.metaDescription || '',
              focusKeyword: p.focusKeyword || '',
              secondaryKeywords: Array.isArray(p.secondaryKeywords) ? p.secondaryKeywords.join(', ') : (p.secondaryKeywords || ''),
              imageAlt: p.imageAlt || '',
              imageTitle: p.imageTitle || '',
              canonicalUrl: p.canonicalUrl || '',
            };
          });

          // Cache dynamic images
          apiProducts.forEach((p: any) => {
            if (!isStaticPlaceholderImage(p.image)) {
              saveDynamicImage(p.slug, p.image);
            }
          });

          // Merge: ensure Bearings, Filters & any initial products are preserved ONLY if not deleted
          const apiSlugs = new Set(apiProducts.map((p: any) => p.slug));
          const deletedSlugs = getDeletedProductSlugs();
          const missingDefaults = INITIAL_PRODUCTS.filter(
            (ip) =>
              ip.slug &&
              !apiSlugs.has(ip.slug) &&
              !deletedSlugs.has(ip.slug) &&
              !deletedSlugs.has(ip.id || '') &&
              !deletedSlugs.has(ip.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))
          );
          const mergedProducts = [...apiProducts, ...missingDefaults];
          setProducts(mergedProducts);
          setIsProductsLoading(false);
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem('orient_admin_products', JSON.stringify(mergedProducts));
            } catch {}
          }
        } else {
          setIsProductsLoading(false);
        }
      })
      .catch(() => {
        setIsProductsLoading(false);
      });

    // 3. Fetch Categories / Divisions
    fetch(`${API_BASE}/categories`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data && data.data.length > 0) {
          const apiCats = data.data.map((cat: any) => ({
            id: cat._id || cat.id,
            name: cat.name,
            slug: cat.slug,
            headline: cat.headline || cat.name,
            description: cat.description || '',
            detailedDescriptions: cat.detailedDescriptions || [],
            image: cat.image || '',
            subcategoriesTitle: cat.subcategoriesTitle || 'Categories',
            subcategories: cat.subcategories || [],
            productRangeTitle: cat.productRangeTitle || 'Product Range',
            productRange: cat.productRange || [],
            applicationsTitle: cat.applicationsTitle || 'Applications',
            applications: cat.applications || [],
            pills: cat.pills || [],
            seoTitle: cat.seoTitle || '',
            metaDescription: cat.metaDescription || '',
            productCount: cat.productCount || 0,
          }));

          const apiCatSlugs = new Set(apiCats.map((c: any) => c.slug));
          const deletedCatSlugs = getDeletedCategorySlugs();
          const missingDefaultCats = INITIAL_DIVISIONS.filter(
            (d) =>
              !apiCatSlugs.has(d.slug) &&
              !deletedCatSlugs.has(d.slug) &&
              !deletedCatSlugs.has(d.id) &&
              !deletedCatSlugs.has(d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))
          );
          const mergedCats = [...apiCats, ...missingDefaultCats];
          setDivisions(mergedCats);
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem('orient_custom_divisions', JSON.stringify(mergedCats));
            } catch {}
          }
        } else {
          setIsProductsLoading(false);
        }
      })
      .catch(() => {
        setIsProductsLoading(false);
      });

    // 4. Fetch Blogs
    fetch(`${API_BASE}/blogs`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setBlogs(
            data.data.map((b: any) => ({
              id: b._id || b.id,
              title: b.title,
              slug: b.slug,
              subtitle: b.subtitle || '',
              image: b.image || '/blog/blog-1.jpg',
              readTime: b.readTime || '8 Minute Read',
              date: b.date || 'Orient Energy Insight',
              author: b.author || 'Orient Energy Editorial',
              category: b.category || 'General',
              introduction: b.introduction || '',
              fleetTitle: b.fleetTitle || 'Fleet and Services:',
              fleetPoints: b.fleetPoints || [],
              whyChoosePoints: b.whyChoosePoints || [],
              conclusion: b.conclusion || '',
              isPublished: b.isPublished !== false,
            }))
          );
        } else {
          setBlogs([]);
        }
      })
      .catch(() => {
        setBlogs([]);
      });

    // 5. Fetch Brands
    fetch(`${API_BASE}/brands`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          const backendBrands: Brand[] = data.data;
          const existingLogos = new Set(backendBrands.map((b) => (b.logo || '').toLowerCase().trim()));
          const existingNames = new Set(backendBrands.map((b) => (b.name || '').toLowerCase().trim()));
          const missingDefaults = INITIAL_BRANDS.filter(
            (def) => !existingLogos.has(def.logo.toLowerCase().trim()) && !existingNames.has(def.name.toLowerCase().trim())
          );
          setBrands([...backendBrands, ...missingDefaults]);
        } else {
          setIsProductsLoading(false);
        }
      })
      .catch(() => {
        setIsProductsLoading(false);
      });
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadAllData();
    }
  }, [isAuthenticated]);

// Fast client-side image compression to dramatically reduce upload time (< 0.5s)
const compressImageBeforeUpload = (file: File, maxWidth = 1400, quality = 0.85): Promise<string> => {
  return new Promise((resolve) => {
    // SVGs and tiny files (< 80KB) don't need raster compression
    if (file.type.includes('svg') || file.size < 80 * 1024) {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          try {
            const webpData = canvas.toDataURL('image/webp', quality);
            if (webpData.startsWith('data:image/webp')) {
              resolve(webpData);
              return;
            }
          } catch (_) {}
          resolve(canvas.toDataURL('image/jpeg', quality));
        } else {
          resolve(e.target?.result as string);
        }
      };
      img.onerror = () => resolve(e.target?.result as string);
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
};

  // Ultra-fast Image Upload helper using /api/upload
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>, onUrlUploaded: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    try {
      const base64 = await compressImageBeforeUpload(file);
      const res = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: base64,
          name: file.name,
          convertToWebp: autoConvertWebp,
        }),
      });
      const data = await res.json();
      setIsUploadingImage(false);
      if (data.success && data.url) {
        onUrlUploaded(data.url);
        showToast(`Image uploaded & converted to ${data.format?.toUpperCase() || 'WebP'} on Cloudinary!`);
      } else {
        showToast(data.message || 'Image upload failed');
      }
    } catch {
      setIsUploadingImage(false);
      showToast('Image upload failed');
    }
  };

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError('');

    try {
      const res = await fetch(`${API_BASE}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (res.ok && data.success && data.token) {
        localStorage.setItem('orient_admin_token', data.token);
        if (data.user) {
          setAdminUser({ email: data.user.email, name: data.user.name });
        }
        setIsAuthenticated(true);
        showToast('Signed in successfully');
        setIsLoading(false);
        return;
      } else {
        setLoginError(data.message || 'Invalid email or password');
      }
    } catch {
      setLoginError('Cannot connect to authentication server. Please ensure backend is running.');
    }
    setIsLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('orient_admin_token');
    setIsAuthenticated(false);
    showToast('Logged out');
  };

  const handleStatusChange = (id: string, newStatus: Inquiry['status']) => {
    setInquiries((prev) =>
      prev.map((inq) => (inq.id === id ? { ...inq, status: newStatus } : inq))
    );
    const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
    fetch(`${API_BASE}/inquiries/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ status: newStatus }),
    }).catch(() => {});
    showToast(`Inquiry status updated to ${newStatus}`);
  };

  // ---------------- PRODUCT HANDLERS ---------------- //
  const openAddProductModal = (defaultDivisionSlug?: string | React.MouseEvent) => {
    setEditingProduct(null);
    const slugStr = typeof defaultDivisionSlug === 'string' ? defaultDivisionSlug : undefined;
    const targetSlug = slugStr || staticFilter || divisions[0]?.slug || 'mechanical-division';
    const matchedDiv = divisions.find((d) => d.slug === targetSlug || d.id === targetSlug) || divisions[0];
    setStaticFilter(matchedDiv ? matchedDiv.slug : 'mechanical-division');
    setProductForm({
      title: '',
      slug: '',
      division: matchedDiv ? matchedDiv.name : (divisions[0]?.name || 'Pipe Fittings and Flanges'),
      divisionSlug: matchedDiv ? matchedDiv.slug : (divisions[0]?.slug || 'mechanical-division'),
      category: matchedDiv ? matchedDiv.name : 'Valves & Fittings',
      image: '/categories/all-fittings.jpeg',
      images: ['/categories/all-fittings.jpeg'],
      imagesText: '/categories/all-fittings.jpeg',
      innerSections: [],
      newInnerImgUrl: '',
      shortDescription: '',
      fullDescription: '',
      featuresText: '',
      whatsappMessage: '',
      inStock: true,
      featured: false,
      isShowcaseProduct: false,
      showcaseOrder: 0,
      sku: '',
      brand: 'Orient Energy',
      seoTitle: '',
      metaDescription: '',
      focusKeyword: '',
      secondaryKeywords: '',
      imageAlt: '',
      imageTitle: '',
      canonicalUrl: '',
    });
    setShowProductModal(true);
  };

  const openEditProductModal = (p: Product) => {
    setEditingProduct(p);
    setStaticFilter(p.divisionSlug || 'mechanical-division');
    const rawGallery = Array.isArray(p.images) && p.images.length > 0 ? [...p.images] : (p.image ? [p.image] : []);
    const dynamicGallery = rawGallery.filter((u) => !isStaticPlaceholderImage(u));
    const hasDynamic = dynamicGallery.length > 0 || (!isStaticPlaceholderImage(p.image) && !!p.image);
    const gallery = hasDynamic ? dynamicGallery : rawGallery;
    let coverImg = !isStaticPlaceholderImage(p.image) ? p.image : (gallery[0] || (hasDynamic ? '' : '/categories/all-fittings.jpeg'));
    if (coverImg && !gallery.includes(coverImg) && (!hasDynamic || !isStaticPlaceholderImage(coverImg))) {
      gallery.unshift(coverImg);
    }
    const secKeywords = Array.isArray(p.secondaryKeywords)
      ? p.secondaryKeywords.join(', ')
      : typeof p.secondaryKeywords === 'string'
      ? p.secondaryKeywords
      : '';

    setProductForm({
      title: p.title,
      slug: p.slug || '',
      division: p.division,
      divisionSlug: p.divisionSlug || 'mechanical-division',
      category: p.category || 'General Industrial',
      image: coverImg,
      images: gallery,
      imagesText: gallery.join('\n'),
      innerSections: Array.isArray(p.innerSections) ? p.innerSections : [],
      newInnerImgUrl: '',
      shortDescription: p.shortDescription || '',
      fullDescription: p.fullDescription || '',
      featuresText: (p.features || []).join('\n'),
      whatsappMessage: p.whatsappMessage || '',
      inStock: p.inStock,
      featured: p.featured,
      isShowcaseProduct: Boolean(p.isShowcaseProduct),
      showcaseOrder: typeof p.showcaseOrder === 'number' ? p.showcaseOrder : 0,
      sku: p.sku || '',
      brand: p.brand || 'Orient Energy',
      seoTitle: p.seoTitle || '',
      metaDescription: p.metaDescription || '',
      focusKeyword: p.focusKeyword || '',
      secondaryKeywords: secKeywords,
      imageAlt: p.imageAlt || '',
      imageTitle: p.imageTitle || '',
      canonicalUrl: p.canonicalUrl || '',
    });
    setShowProductModal(true);
  };

  const openAddShowcaseProductModal = () => {
    setEditingProduct(null);
    const matchedDiv = divisions[0];
    const nextOrder = products.filter((p) => p.isShowcaseProduct).length + 1;
    setProductForm({
      title: '',
      slug: '',
      division: matchedDiv ? matchedDiv.name : 'Pipe Fittings and Flanges',
      divisionSlug: matchedDiv ? matchedDiv.slug : 'mechanical-division',
      category: matchedDiv ? matchedDiv.name : 'Valves & Fittings',
      image: '/categories/all-fittings.jpeg',
      images: [],
      imagesText: '',
      innerSections: [],
      newInnerImgUrl: '',
      shortDescription: '',
      fullDescription: '',
      featuresText: '',
      whatsappMessage: '',
      inStock: true,
      featured: true,
      isShowcaseProduct: true,
      showcaseOrder: nextOrder,
      sku: '',
      brand: 'Orient Energy',
      seoTitle: '',
      metaDescription: '',
      focusKeyword: '',
      secondaryKeywords: '',
      imageAlt: '',
      imageTitle: '',
      canonicalUrl: '',
    });
    setShowProductModal(true);
  };

  const handleToggleShowcaseProduct = async (product: Product, nextState: boolean) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
    const reqHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) reqHeaders['Authorization'] = `Bearer ${token}`;

    const nextOrder = nextState
      ? product.showcaseOrder || products.filter((p) => p.isShowcaseProduct).length + 1
      : 0;

    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id || item.slug === product.slug
          ? { ...item, isShowcaseProduct: nextState, showcaseOrder: nextOrder, featured: nextState ? true : item.featured }
          : item
      )
    );

    try {
      const targetId = product.id || product.slug;
      await fetch(`${API_BASE}/products/${targetId}`, {
        method: 'PUT',
        headers: reqHeaders,
        body: JSON.stringify({
          isShowcaseProduct: nextState,
          showcaseOrder: nextOrder,
          ...(nextState ? { isFeatured: true } : {}),
        }),
      });
      showToast(nextState ? `"${product.title}" added to Featured Showcase!` : `"${product.title}" removed from Featured Showcase`);
    } catch {
      showToast('Updated locally (API sync pending)');
    }
  };

  const handleAddInnerImage = (url: string) => {
    if (!url || !url.trim()) return;
    const cleanUrl = url.trim();
    setProductForm((prev) => {
      const existingImages = prev.images.length > 0 ? prev.images : (prev.image ? [prev.image] : []);
      // When adding dynamic photo, automatically purge static placeholders
      const curImages = existingImages.filter((img) => !isStaticPlaceholderImage(img));
      if (curImages.includes(cleanUrl)) {
        showToast('Photo already in inner gallery');
        return prev;
      }
      const updated = [...curImages, cleanUrl];
      const newCover = isStaticPlaceholderImage(prev.image) ? cleanUrl : prev.image;
      return {
        ...prev,
        image: newCover,
        images: updated,
        imagesText: updated.join('\n'),
        newInnerImgUrl: '',
      };
    });
    showToast('Inner product photo added!');
  };

  const handleRemoveInnerImage = (idx: number) => {
    setProductForm((prev) => {
      const updated = prev.images.filter((_, i) => i !== idx);
      const newCover = prev.image === prev.images[idx] ? (updated[0] || '/categories/all-fittings.jpeg') : prev.image;
      return {
        ...prev,
        image: newCover,
        images: updated,
        imagesText: updated.join('\n'),
      };
    });
    showToast('Photo removed from inner gallery');
  };

  const handleSetCoverPhoto = (url: string) => {
    setProductForm((prev) => {
      const curImages = prev.images.filter((img) => img !== url && !isStaticPlaceholderImage(img));
      return {
        ...prev,
        image: url,
        images: [url, ...curImages],
        imagesText: [url, ...curImages].join('\n'),
      };
    });
    showToast('Set as main cover photo!');
  };

  const handleMultipleInnerImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploadingImage(true);

    const uploadPromises = Array.from(files).map(async (file) => {
      try {
        const base64 = await compressImageBeforeUpload(file);
        const res = await fetch(`${API_BASE}/upload`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image: base64,
            name: file.name.replace(/\.[^/.]+$/, ''),
            convertToWebp: autoConvertWebp,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          return data.url || base64;
        }
        return base64;
      } catch {
        return null;
      }
    });

    const results = await Promise.all(uploadPromises);
    const newUrls = results.filter((url): url is string => !!url);
    setIsUploadingImage(false);
    if (newUrls.length > 0) {
      setProductForm((prev) => {
        const existingImages = prev.images.length > 0 ? prev.images : (prev.image ? [prev.image] : []);
        // Automatically remove static placeholder images when dynamic images are uploaded
        const curImages = existingImages.filter((img) => !isStaticPlaceholderImage(img));
        const updated = [...curImages, ...newUrls];
        const newCover = isStaticPlaceholderImage(prev.image) ? newUrls[0] : prev.image;
        return {
          ...prev,
          image: newCover,
          images: updated,
          imagesText: updated.join('\n'),
        };
      });
      showToast(`${newUrls.length} inner photo(s) uploaded successfully!`);
    }
  };

  const handleAddInnerSection = () => {
    setProductForm((prev) => ({
      ...prev,
      innerSections: [
        ...(prev.innerSections || []),
        { title: '', content: '', image: '' },
      ],
    }));
  };

  const handleUpdateInnerSection = (idx: number, field: 'title' | 'content' | 'image', value: string) => {
    setProductForm((prev) => {
      const updated = [...(prev.innerSections || [])];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, innerSections: updated };
    });
  };

  const handleRemoveInnerSection = (idx: number) => {
    setProductForm((prev) => ({
      ...prev,
      innerSections: (prev.innerSections || []).filter((_, i) => i !== idx),
    }));
  };

  const handleAutoGenerateSEO = () => {
    if (!productForm.title) {
      showToast('Please enter a Product Title first!');
      return;
    }
    const cleanTitle = productForm.title.trim();
    const cleanSlug = (productForm.slug.trim() || cleanTitle)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const randomSkuNum = Math.floor(1000 + Math.random() * 9000);
    const skuCode = `OETC-${cleanSlug.slice(0, 6).toUpperCase()}-${randomSkuNum}`;
    const autoSeoTitle = `${cleanTitle} Supplier & Stockist Saudi Arabia`;
    const autoMetaDesc = `Buy certified ${cleanTitle} in Saudi Arabia from Orient Energy Trading Company. High-pressure rated, Aramco & SABIC standards compliant with fast KSA delivery.`;
    const autoFocus = `${cleanTitle} Saudi Arabia`;
    const autoSec = `${cleanTitle} supplier, ${productForm.category || 'industrial valves'}, ${productForm.division || 'piping materials'} KSA, Al Khobar industrial supply`;
    const autoAlt = `${cleanTitle} - Orient Energy Trading Company`;
    const autoImgTitle = `${cleanTitle} Industrial Supply`;
    const autoCanonical = `https://orientenergyco.com/product/${cleanSlug}`;

    setProductForm((prev) => ({
      ...prev,
      slug: prev.slug || cleanSlug,
      sku: prev.sku || skuCode,
      brand: prev.brand || 'Orient Energy',
      seoTitle: prev.seoTitle || autoSeoTitle,
      metaDescription: prev.metaDescription || autoMetaDesc,
      focusKeyword: prev.focusKeyword || autoFocus,
      secondaryKeywords: prev.secondaryKeywords || autoSec,
      imageAlt: prev.imageAlt || autoAlt,
      imageTitle: prev.imageTitle || autoImgTitle,
      canonicalUrl: prev.canonicalUrl || autoCanonical,
    }));
    showToast('✨ All SEO fields auto-generated successfully!');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.title) return;

    const cleanSlug = (productForm.slug.trim() || productForm.title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const featuresList = productForm.featuresText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    let galleryList = (productForm.images && productForm.images.length > 0)
      ? [...productForm.images]
      : productForm.imagesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);

    // If dynamic photos are added, completely remove any static placeholder images
    const hasDynamicImages = galleryList.some((u) => !isStaticPlaceholderImage(u)) || (!isStaticPlaceholderImage(productForm.image) && !!productForm.image);
    if (hasDynamicImages) {
      galleryList = galleryList.filter((u) => !isStaticPlaceholderImage(u));
    }

    let mainCover = productForm.image;
    if (hasDynamicImages && isStaticPlaceholderImage(mainCover)) {
      mainCover = galleryList[0] || '';
    }

    if (mainCover && !galleryList.includes(mainCover) && (!hasDynamicImages || !isStaticPlaceholderImage(mainCover))) {
      galleryList.unshift(mainCover);
    }

    const allDivs = divisions.length > 0 ? divisions : INITIAL_DIVISIONS;
    const matchedDiv = allDivs.find(
      (d) => d.name === productForm.division || d.slug === productForm.divisionSlug
    );

    const secKeywordsList = productForm.secondaryKeywords
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: productForm.title,
      slug: cleanSlug,
      division: productForm.division,
      divisionSlug: matchedDiv ? matchedDiv.slug : productForm.divisionSlug,
      category: matchedDiv ? matchedDiv.id : undefined,
      categoryName: productForm.category || productForm.division,
      image: mainCover || productForm.image || (galleryList[0] || '/categories/all-fittings.jpeg'),
      images: galleryList.length > 0 ? galleryList : [mainCover || productForm.image || '/categories/all-fittings.jpeg'],
      innerSections: productForm.innerSections || [],
      shortDescription: productForm.shortDescription,
      fullDescription: productForm.fullDescription,
      features: featuresList,
      whatsappMessage:
        productForm.whatsappMessage ||
        `Hello Orient Energy Trading Co., I would like to order or request a quote for: ${productForm.title}.`,
      inStock: productForm.inStock,
      isFeatured: productForm.featured || productForm.isShowcaseProduct,
      isShowcaseProduct: Boolean(productForm.isShowcaseProduct),
      showcaseOrder: Number(productForm.showcaseOrder) || 0,
      // SEO & Rich Results Optimization fields
      sku: productForm.sku.trim() || `OETC-${cleanSlug.toUpperCase().slice(0, 10)}`,
      brand: productForm.brand.trim() || 'Orient Energy',
      seoTitle: productForm.seoTitle.trim(),
      metaDescription: productForm.metaDescription.trim(),
      focusKeyword: productForm.focusKeyword.trim(),
      secondaryKeywords: secKeywordsList,
      imageAlt: productForm.imageAlt.trim() || productForm.title,
      imageTitle: productForm.imageTitle.trim() || productForm.title,
      canonicalUrl: productForm.canonicalUrl.trim() || `https://orientenergyco.com/product/${cleanSlug}`,
    };

    const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
    const reqHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      reqHeaders['Authorization'] = `Bearer ${token}`;
    }

    if (mainCover && !isStaticPlaceholderImage(mainCover)) {
      saveDynamicImage(cleanSlug, mainCover);
      if (productForm.slug) saveDynamicImage(productForm.slug, mainCover);
      if (editingProduct?.slug) saveDynamicImage(editingProduct.slug, mainCover);
      if (editingProduct?.id) saveDynamicImage(editingProduct.id, mainCover);
    }

    if (editingProduct) {
      // Update existing
      try {
        const targetId = editingProduct.id || editingProduct.slug || cleanSlug;
        let res = await fetch(`${API_BASE}/products/${targetId}`, {
          method: 'PUT',
          headers: reqHeaders,
          body: JSON.stringify(payload),
        });
        if (!res.ok && editingProduct.slug) {
          res = await fetch(`${API_BASE}/products/${editingProduct.slug}`, {
            method: 'PUT',
            headers: reqHeaders,
            body: JSON.stringify(payload),
          });
        }
        if (res.ok) {
          const resData = await res.json();
          const updated = resData.data;
          setProducts((prev) => {
            const updatedList = prev.map((item) =>
              item.id === editingProduct.id || item.slug === editingProduct.slug
                ? {
                    ...item,
                    title: updated.title,
                    slug: updated.slug || cleanSlug,
                    division: productForm.division,
                    divisionSlug: updated.divisionSlug || productForm.divisionSlug,
                    category: productForm.category,
                    image: updated.image || productForm.image,
                    images: Array.isArray(updated.images) && updated.images.length > 0 ? updated.images : galleryList,
                    innerSections: updated.innerSections || productForm.innerSections,
                    shortDescription: updated.shortDescription,
                    fullDescription: updated.fullDescription,
                    features: Array.isArray(updated.features) ? updated.features : featuresList,
                    whatsappMessage: updated.whatsappMessage,
                    inStock: updated.inStock,
                    featured: updated.isFeatured,
                    sku: updated.sku || productForm.sku,
                    brand: updated.brand || productForm.brand,
                    seoTitle: updated.seoTitle || productForm.seoTitle,
                    metaDescription: updated.metaDescription || productForm.metaDescription,
                    focusKeyword: updated.focusKeyword || productForm.focusKeyword,
                    secondaryKeywords: updated.secondaryKeywords || secKeywordsList,
                    imageAlt: updated.imageAlt || productForm.imageAlt,
                    imageTitle: updated.imageTitle || productForm.imageTitle,
                    canonicalUrl: updated.canonicalUrl || productForm.canonicalUrl,
                  }
                : item
            );
            if (typeof window !== 'undefined') {
              localStorage.setItem('orient_admin_products', JSON.stringify(updatedList));
            }
            return updatedList;
          });
          showToast('Product and Inner Page updated successfully!');
          setShowProductModal(false);
          return;
        }
      } catch {
        // Fallback update locally
      }

      setProducts((prev) => {
        const updatedList = prev.map((item) =>
          item.id === editingProduct.id || item.slug === editingProduct.slug
            ? {
                ...item,
                ...payload,
                category: productForm.category,
                division: productForm.division,
                images: galleryList,
                innerSections: productForm.innerSections || [],
                fullDescription: productForm.fullDescription,
                id: editingProduct.id,
                featured: productForm.featured,
              }
            : item
        );
        if (typeof window !== 'undefined') {
          localStorage.setItem('orient_admin_products', JSON.stringify(updatedList));
        }
        return updatedList;
      });
      showToast('Product and Inner Page updated!');
      setShowProductModal(false);
    } else {
      // Create new product
      try {
        const res = await fetch(`${API_BASE}/products`, {
          method: 'POST',
          headers: reqHeaders,
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const resData = await res.json();
          const created = resData.data;
          const newItem: Product = {
            id: created._id || String(Date.now()),
            title: created.title,
            slug: created.slug || cleanSlug,
            division: productForm.division,
            divisionSlug: created.divisionSlug || productForm.divisionSlug,
            category: productForm.category,
            image: created.image || productForm.image,
            images: Array.isArray(created.images) && created.images.length > 0 ? created.images : galleryList,
            innerSections: created.innerSections || productForm.innerSections,
            shortDescription: created.shortDescription,
            fullDescription: created.fullDescription,
            features: Array.isArray(created.features) ? created.features : featuresList,
            whatsappMessage: created.whatsappMessage,
            inStock: created.inStock,
            featured: created.isFeatured,
            sku: created.sku || productForm.sku,
            brand: created.brand || productForm.brand,
            seoTitle: created.seoTitle || productForm.seoTitle,
            metaDescription: created.metaDescription || productForm.metaDescription,
            focusKeyword: created.focusKeyword || productForm.focusKeyword,
            secondaryKeywords: created.secondaryKeywords || secKeywordsList,
            imageAlt: created.imageAlt || productForm.imageAlt,
            imageTitle: created.imageTitle || productForm.imageTitle,
            canonicalUrl: created.canonicalUrl || productForm.canonicalUrl,
          };
          setProducts((prev) => {
            const updatedList = [newItem, ...prev];
            if (typeof window !== 'undefined') {
              localStorage.setItem('orient_admin_products', JSON.stringify(updatedList));
            }
            return updatedList;
          });
          showToast('Product created and published!');
          setShowProductModal(false);
          return;
        }
      } catch {
        // Fallback create locally
      }

      const newItem: Product = {
        id: String(Date.now()),
        title: productForm.title,
        slug: cleanSlug,
        division: productForm.division,
        divisionSlug: productForm.divisionSlug,
        category: productForm.category,
        image: productForm.image,
        images: galleryList,
        innerSections: productForm.innerSections || [],
        shortDescription: productForm.shortDescription,
        fullDescription: productForm.fullDescription,
        features: featuresList,
        whatsappMessage: productForm.whatsappMessage,
        inStock: productForm.inStock,
        featured: productForm.featured,
      };
      setProducts((prev) => {
        const updatedList = [newItem, ...prev];
        if (typeof window !== 'undefined') {
          localStorage.setItem('orient_admin_products', JSON.stringify(updatedList));
        }
        return updatedList;
      });
      showToast('Product added!');
      setShowProductModal(false);
    }
  };

  const handleDeleteProduct = async (productOrId: Product | string) => {
    const p = typeof productOrId === 'string'
      ? products.find((x) => x.id === productOrId || x.slug === productOrId || (x as any)._id === productOrId)
      : productOrId;
    const title = p?.title || (typeof productOrId === 'string' ? productOrId : '');
    const id = typeof productOrId === 'string' ? productOrId : ((p as any)?._id || p?.id || '');
    const slug = p?.slug || (typeof productOrId === 'string' ? productOrId : undefined);

    if (!confirm(`Are you sure you want to delete "${title || id}"? It will be permanently removed from both Admin and the live user-side website.`)) return;

    const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      const mongoId = (p as any)?._id;
      if (mongoId) {
        await fetch(`${API_BASE}/products/${mongoId}`, { method: 'DELETE', headers }).catch(() => {});
      }
      if (slug && slug !== mongoId) {
        await fetch(`${API_BASE}/products/${slug}`, { method: 'DELETE', headers }).catch(() => {});
      }
      if (id && id !== mongoId && id !== slug) {
        await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE', headers }).catch(() => {});
      }
    } catch (err) {
      console.warn('Backend product delete failed:', err);
    }

    if (slug) saveDeletedProductSlug(slug);
    if (id) saveDeletedProductSlug(id);
    if (title) saveDeletedProductSlug(title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));

    setProducts((prev) => {
      const updated = prev.filter(
        (item) =>
          item.id !== id &&
          item.slug !== id &&
          (item as any)._id !== id &&
          (!slug || item.slug !== slug) &&
          (!title || item.title.toLowerCase().trim() !== title.toLowerCase().trim())
      );
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('orient_admin_products', JSON.stringify(updated));
          const dynMap = getDynamicImagesMap();
          delete dynMap[id];
          if (slug) delete dynMap[slug];
          localStorage.setItem('orient_product_dynamic_images', JSON.stringify(dynMap));
        } catch {}
      }
      return updated;
    });

    showToast('Product permanently deleted');
  };

  // ---------------- BLOG HANDLERS ---------------- //
  const openAddBlogModal = () => {
    setEditingBlog(null);
    setBlogForm({
      title: '',
      subtitle: '',
      slug: '',
      category: 'Heavy Equipment Rental',
      author: 'Orient Energy Editorial',
      readTime: '8 Minute Read',
      image: '/blog/blog-1.jpg',
      introduction: '',
      fleetTitle: 'Fleet and Services:',
      fleetPoints: [{ label: 'Key Capability', text: 'Comprehensive high-grade solution.' }],
      whyChoosePoints: ['ISO-certified quality assurance', 'Aramco & SABIC approved standards'],
      conclusion: '',
      isPublished: true,
    });
    setBlogEditorTab('visual');
    setShowBlogModal(true);
    setTimeout(() => {
      try {
        if (blogVisualEditorRef.current) {
          blogVisualEditorRef.current.innerHTML = '';
        }
      } catch (err) {
        console.warn('[WYSIWYG init]', err);
      }
    }, 30);
  };

  const openEditBlogModal = (b: Blog) => {
    setEditingBlog(b);

    // Safely sanitize fleetPoints to ensure valid array of { label, text }
    const rawFleet = Array.isArray(b?.fleetPoints) ? b.fleetPoints : [];
    const safeFleet = rawFleet
      .filter((fp) => fp !== null && fp !== undefined)
      .map((fp: any) => {
        if (typeof fp === 'object' && fp !== null) {
          return {
            label: typeof fp.label === 'string' ? fp.label : (typeof fp.title === 'string' ? fp.title : ''),
            text: typeof fp.text === 'string' ? fp.text : (typeof fp.content === 'string' ? fp.content : String(fp.description || '')),
          };
        }
        return { label: '', text: String(fp || '') };
      });

    // Safely sanitize whyChoosePoints to ensure valid array of strings
    const rawWhy = Array.isArray(b?.whyChoosePoints) ? b.whyChoosePoints : [];
    const safeWhy = rawWhy
      .filter((wp) => wp !== null && wp !== undefined)
      .map((wp: any) => {
        if (typeof wp === 'object' && wp !== null) {
          return typeof wp.text === 'string' ? wp.text : (typeof wp.point === 'string' ? wp.point : JSON.stringify(wp));
        }
        return String(wp || '');
      });

    setBlogForm({
      title: b?.title || '',
      subtitle: b?.subtitle || '',
      slug: b?.slug || '',
      category: b?.category || 'Heavy Equipment Rental',
      author: b?.author || 'Orient Energy Editorial',
      readTime: b?.readTime || '8 Minute Read',
      image: b?.image || '/blog/blog-1.jpg',
      introduction: b?.introduction || '',
      fleetTitle: b?.fleetTitle || 'Fleet and Services:',
      fleetPoints: safeFleet.length > 0 ? safeFleet : [{ label: '', text: '' }],
      whyChoosePoints: safeWhy.length > 0 ? safeWhy : [''],
      conclusion: b?.conclusion || '',
      isPublished: b?.isPublished !== false,
    });
    setBlogEditorTab('visual');
    setShowBlogModal(true);

    setTimeout(() => {
      try {
        if (blogVisualEditorRef.current) {
          blogVisualEditorRef.current.innerHTML = b?.introduction || '';
        }
      } catch (err) {
        console.warn('[WYSIWYG init]', err);
      }
    }, 30);
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogForm.title) return;

    const finalIntroduction = (blogEditorTab === 'visual' && blogVisualEditorRef.current)
      ? blogVisualEditorRef.current.innerHTML
      : (blogForm.introduction || '');

    const safeFleetPoints = (blogForm.fleetPoints || [])
      .filter((fp) => fp && (fp.label?.trim() || fp.text?.trim()))
      .map((fp) => ({ label: fp.label || '', text: fp.text || '' }));

    const safeWhyChoose = (blogForm.whyChoosePoints || [])
      .map((pt) => (typeof pt === 'string' ? pt.trim() : String(pt || '').trim()))
      .filter((pt) => pt !== '');

    const payload = {
      title: blogForm.title,
      subtitle: blogForm.subtitle || '',
      slug: blogForm.slug || blogForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      category: blogForm.category,
      author: blogForm.author || 'Orient Energy Editorial',
      readTime: blogForm.readTime || '8 Minute Read',
      image: blogForm.image || '/blog/blog-1.jpg',
      introduction: finalIntroduction,
      fleetTitle: blogForm.fleetTitle || 'Fleet and Services:',
      fleetPoints: safeFleetPoints,
      whyChoosePoints: safeWhyChoose,
      conclusion: blogForm.conclusion || '',
      isPublished: blogForm.isPublished,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };

    const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
    const authHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    if (editingBlog) {
      try {
        const targetId = editingBlog.id || (editingBlog as any)._id || editingBlog.slug;
        const res = await fetch(`${API_BASE}/blogs/${targetId}`, {
          method: 'PUT',
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const resData = await res.json();
          const updated = resData.data;
          setBlogs((prev) =>
            prev.map((b) => (b.id === editingBlog.id || b.slug === editingBlog.slug ? { ...b, ...updated, id: editingBlog.id } : b))
          );
          showToast('Blog article updated successfully!');
          setShowBlogModal(false);
          return;
        }
      } catch (err) {
        console.warn('Update blog network request failed:', err);
      }

      setBlogs((prev) =>
        prev.map((b) => (b.id === editingBlog.id ? { ...b, ...payload, id: editingBlog.id } : b))
      );
      showToast('Blog article updated!');
      setShowBlogModal(false);
    } else {
      try {
        const res = await fetch(`${API_BASE}/blogs`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const resData = await res.json();
          const created = resData.data;
          const newBlog: Blog = {
            id: created._id || String(Date.now()),
            ...created,
          };
          setBlogs((prev) => [newBlog, ...prev]);
          showToast('Blog article published successfully!');
          setShowBlogModal(false);
          return;
        }
      } catch (err) {
        console.warn('Create blog network request failed:', err);
      }

      const newBlog: Blog = {
        id: String(Date.now()),
        ...payload,
      };
      setBlogs((prev) => [newBlog, ...prev]);
      showToast('Blog article created!');
      setShowBlogModal(false);
    }
  };

  const handleDeleteBlog = async (blogItem: Blog | string) => {
    const b = typeof blogItem === 'object' ? blogItem : blogs.find((x) => x.id === blogItem);
    const id = typeof blogItem === 'object' ? (blogItem.id || (blogItem as any)._id) : blogItem;
    const slug = b?.slug;

    if (!confirm('Are you sure you want to delete this blog article? It will be permanently removed from both the Admin Panel and the live user-side website.')) return;

    const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
    const authHeaders: Record<string, string> = {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    try {
      if (id) {
        await fetch(`${API_BASE}/blogs/${id}`, {
          method: 'DELETE',
          headers: authHeaders,
        });
      }
      if (slug && slug !== id) {
        await fetch(`${API_BASE}/blogs/${slug}`, {
          method: 'DELETE',
          headers: authHeaders,
        }).catch(() => {});
      }
    } catch (err) {
      console.error('Delete blog failed:', err);
    }

    setBlogs((prev) => prev.filter((item) => item.id !== id && (slug ? item.slug !== slug : true)));
    showToast('Blog article deleted from Admin and live website!');
  };

  // ---------------- DIVISION / INNER PAGE HANDLERS ---------------- //
  const openEditDivisionModal = (div: Division) => {
    setEditingDivision(div);
    const descriptions = div.detailedDescriptions && div.detailedDescriptions.length > 0
      ? div.detailedDescriptions.join('\n\n')
      : (div.description || '');

    setDivisionForm({
      id: div.id,
      name: div.name,
      slug: div.slug,
      headline: div.headline || div.name,
      descriptionText: descriptions,
      image: div.image || '',
      subcategoriesTitle: div.subcategoriesTitle || 'Categories',
      subcategories: div.subcategories && div.subcategories.length > 0 ? div.subcategories : [{ name: '', image: '' }],
      productRangeTitle: div.productRangeTitle || 'Product Range',
      productRangeText: div.productRange ? div.productRange.join('\n') : '',
      applicationsTitle: div.applicationsTitle || 'Applications',
      applicationsText: div.applications ? div.applications.join('\n') : '',
      pillsText: div.pills ? div.pills.join(', ') : '',
      seoTitle: div.seoTitle || '',
      metaDescription: div.metaDescription || '',
    });
    setCategoryEditorTab('visual');
    setDivisionModalTab('general');
    setShowDivisionModal(true);
    setTimeout(() => {
      try {
        if (categoryVisualEditorRef.current) {
          categoryVisualEditorRef.current.innerHTML = descriptions || '';
        }
      } catch (err) {
        console.warn('category visual init:', err);
      }
    }, 20);
  };

  const openAddCategoryModal = () => {
    setEditingDivision(null);
    setDivisionForm({
      id: '',
      name: '',
      slug: '',
      headline: '',
      descriptionText: '',
      image: '/categories/all-fittings.jpeg',
      subcategoriesTitle: 'Product Categories',
      subcategories: [{ name: '', image: '' }],
      productRangeTitle: 'Product Range',
      productRangeText: '',
      applicationsTitle: 'Applications',
      applicationsText: '',
      pillsText: '',
      seoTitle: '',
      metaDescription: '',
    });
    setCategoryEditorTab('visual');
    setDivisionModalTab('general');
    setShowDivisionModal(true);
    setTimeout(() => {
      try {
        if (categoryVisualEditorRef.current) {
          categoryVisualEditorRef.current.innerHTML = '';
        }
      } catch (err) {
        console.warn('category visual init:', err);
      }
    }, 20);
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}"? It will be permanently removed from both Admin and the live user-side website.`)) return;
    const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
    const reqHeaders: Record<string, string> = {};
    if (token) reqHeaders['Authorization'] = `Bearer ${token}`;

    const catSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    try {
      await fetch(`${API_BASE}/categories/${id}`, {
        method: 'DELETE',
        headers: reqHeaders,
      }).catch(() => {});
      if (catSlug && catSlug !== id) {
        await fetch(`${API_BASE}/categories/${catSlug}`, {
          method: 'DELETE',
          headers: reqHeaders,
        }).catch(() => {});
      }
    } catch {}

    saveDeletedCategorySlug(id);
    if (catSlug) saveDeletedCategorySlug(catSlug);

    setDivisions((prev) => {
      const updated = prev.filter((d) => d.id !== id && d.slug !== id && (!catSlug || d.slug !== catSlug));
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('orient_custom_divisions', JSON.stringify(updated));
        } catch {}
      }
      return updated;
    });
    showToast(`Category "${name}" deleted successfully`);
  };

  const handleSaveDivision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!divisionForm.name || !divisionForm.name.trim()) {
      showToast('Please enter a Category Name');
      return;
    }

    const cleanSlug = (divisionForm.slug.trim() || divisionForm.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const finalDescText = (categoryEditorTab === 'visual' && categoryVisualEditorRef.current)
      ? categoryVisualEditorRef.current.innerHTML
      : divisionForm.descriptionText;

    const detailedDescriptions = finalDescText
      .split('\n\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const productRange = divisionForm.productRangeText
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const applications = divisionForm.applicationsText
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const pills = divisionForm.pillsText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const validSubcategories = divisionForm.subcategories.filter((s) => s.name.trim() !== '');

    const payload = {
      name: divisionForm.name.trim(),
      slug: cleanSlug,
      headline: divisionForm.headline,
      description: detailedDescriptions[0] || finalDescText,
      detailedDescriptions: detailedDescriptions.length > 0 ? detailedDescriptions : [finalDescText],
      image: divisionForm.image || '/categories/all-fittings.jpeg',
      subcategoriesTitle: divisionForm.subcategoriesTitle,
      subcategories: validSubcategories,
      productRangeTitle: divisionForm.productRangeTitle,
      productRange,
      applicationsTitle: divisionForm.applicationsTitle,
      applications,
      pills,
      seoTitle: divisionForm.seoTitle.trim(),
      metaDescription: divisionForm.metaDescription.trim(),
    };

    const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
    const reqHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      reqHeaders['Authorization'] = `Bearer ${token}`;
    }

    if (editingDivision) {
      // Update existing category
      try {
        const targetId = editingDivision.id || editingDivision.slug || cleanSlug;
        const res = await fetch(`${API_BASE}/categories/${targetId}`, {
          method: 'PUT',
          headers: reqHeaders,
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const resData = await res.json();
          const updated = resData.data;
          setDivisions((prev) => {
            const updatedList = prev.map((d) => (d.id === editingDivision.id || d.slug === editingDivision.slug ? { ...d, ...updated, id: editingDivision.id } : d));
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem('orient_custom_divisions', JSON.stringify(updatedList));
              } catch {}
            }
            return updatedList;
          });
          showToast('Category updated successfully!');
          setShowDivisionModal(false);
          return;
        }
      } catch {}

      setDivisions((prev) => {
        const updatedList = prev.map((d) => (d.id === editingDivision.id ? { ...d, ...payload } : d));
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('orient_custom_divisions', JSON.stringify(updatedList));
          } catch {}
        }
        return updatedList;
      });
      showToast('Category details updated!');
      setShowDivisionModal(false);
    } else {
      // Create new category
      try {
        const res = await fetch(`${API_BASE}/categories`, {
          method: 'POST',
          headers: reqHeaders,
          body: JSON.stringify(payload),
        });

        if (res.ok) {
          const resData = await res.json();
          const created = resData.data;
          const newCat: Division = {
            id: created._id || String(Date.now()),
            name: created.name || payload.name,
            slug: created.slug || cleanSlug,
            headline: created.headline || payload.headline,
            description: created.description || payload.description,
            detailedDescriptions: created.detailedDescriptions || payload.detailedDescriptions,
            image: created.image || payload.image,
            subcategories: created.subcategories || payload.subcategories,
            productRange: created.productRange || payload.productRange,
            applications: created.applications || payload.applications,
            pills: created.pills || payload.pills,
            seoTitle: created.seoTitle || payload.seoTitle,
            metaDescription: created.metaDescription || payload.metaDescription,
            productCount: 0,
          };
          setDivisions((prev) => {
            const updatedList = [newCat, ...prev];
            if (typeof window !== 'undefined') {
              try {
                localStorage.setItem('orient_custom_divisions', JSON.stringify(updatedList));
              } catch {}
            }
            return updatedList;
          });
          showToast('New category created successfully!');
          setShowDivisionModal(false);
          return;
        }
      } catch {}

      const newCat: Division = {
        id: `div-${Date.now()}`,
        ...payload,
        productCount: 0,
      };
      setDivisions((prev) => {
        const updatedList = [newCat, ...prev];
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('orient_custom_divisions', JSON.stringify(updatedList));
          } catch {}
        }
        return updatedList;
      });
      showToast('New category created!');
      setShowDivisionModal(false);
    }
  };

  // ---------------- BRAND LOGO HANDLERS ---------------- //
  const openAddBrandModal = (defaultCat: 'general' | 'bearings' | 'filterings' = 'bearings') => {
    setEditingBrand(null);
    setBrandForm({
      name: '',
      category: defaultCat,
      logo: '',
      websiteUrl: '',
      description: '',
      order: 0,
      isActive: true,
    });
    setShowBrandModal(true);
  };

  const openEditBrandModal = (brand: Brand) => {
    setEditingBrand(brand);
    setBrandForm({
      name: brand.name,
      category: brand.category,
      logo: brand.logo,
      websiteUrl: brand.websiteUrl || '',
      description: brand.description || '',
      order: brand.order || 0,
      isActive: brand.isActive !== false,
    });
    setShowBrandModal(true);
  };

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    const logoUrl = brandForm.logo.trim();
    if (!logoUrl) {
      showToast('Please upload or enter a brand logo image');
      return;
    }

    const cleanName = brandForm.name?.trim() || extractBrandNameFromUrl(logoUrl);
    const cleanCategory = (['bearings', 'filterings', 'general'].includes(brandForm.category)
      ? brandForm.category
      : 'general') as 'general' | 'bearings' | 'filterings';

    const payload = {
      name: cleanName,
      category: cleanCategory,
      logo: logoUrl,
      websiteUrl: '',
      description: '',
      order: 0,
      isActive: true,
    };

    const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
    const headers: any = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    if (editingBrand && editingBrand._id) {
      try {
        const res = await fetch(`${API_BASE}/brands/${editingBrand._id}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const resData = await res.json();
          setBrands((prev) =>
            prev.map((b) => (b._id === editingBrand._id ? resData.data : b))
          );
          showToast('Brand logo updated successfully!');
          setShowBrandModal(false);
          return;
        }
      } catch {}

      setBrands((prev) =>
        prev.map((b) => (b._id === editingBrand._id ? { ...b, ...payload } : b))
      );
      showToast('Brand logo updated');
      setShowBrandModal(false);
    } else {
      try {
        const res = await fetch(`${API_BASE}/brands`, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const resData = await res.json();
          setBrands((prev) => [resData.data, ...prev]);
          showToast('Brand logo added successfully!');
          setShowBrandModal(false);
          return;
        }
      } catch {}

      const newBrand: Brand = {
        _id: `b-${Date.now()}`,
        ...payload,
      };
      setBrands((prev) => [newBrand, ...prev]);
      showToast('Brand logo added successfully!');
      setShowBrandModal(false);
    }
  };

  const handleDeleteBrand = async (brandId: string) => {
    if (!confirm('Are you sure you want to delete this brand logo?')) return;
    const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
    const headers: any = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      await fetch(`${API_BASE}/brands/${brandId}`, {
        method: 'DELETE',
        headers,
      });
    } catch {}
    setBrands((prev) => prev.filter((b) => b._id !== brandId));
    showToast('Brand logo removed');
  };

  // Filtered lists
  const filteredProducts = products.filter((p) => {
    const filterNorm = divisionFilter.toLowerCase().trim();
    const divNorm = p.division.toLowerCase().trim();
    const slugNorm = (p.divisionSlug || '').toLowerCase().trim();
    const matchesDiv =
      divisionFilter === 'all' ||
      divNorm === filterNorm ||
      divNorm.includes(filterNorm) ||
      filterNorm.includes(divNorm) ||
      slugNorm === filterNorm ||
      slugNorm.includes(filterNorm) ||
      filterNorm.includes(slugNorm);
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.category && p.category.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesDiv && matchesSearch;
  });

  const filteredBlogs = blogs.filter((b) => {
    return (
      b.title.toLowerCase().includes(blogSearchTerm.toLowerCase()) ||
      b.category.toLowerCase().includes(blogSearchTerm.toLowerCase())
    );
  });

  const filteredBrands = brands.filter((b) => {
    const matchesCategory =
      brandCategoryFilter === 'all' || b.category === brandCategoryFilter;
    const matchesSearch =
      b.name.toLowerCase().includes(brandSearchTerm.toLowerCase()) ||
      (b.description && b.description.toLowerCase().includes(brandSearchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  // Session verification loading state
  if (checkingAuth) {
    return (
      <div className="login-container">
        <div className="auth-loading-card">
          <div className="auth-spinner" />
          <p style={{ marginTop: '14px', color: '#cbd5e1', fontSize: '0.85rem' }}>Verifying session...</p>
        </div>
      </div>
    );
  }

  // Login View
  if (!isAuthenticated) {
    return (
      <div className="login-container">
        <div className="login-card">
          <div className="login-header" style={{ marginBottom: '26px' }}>
            <div className="logo-wrap" style={{ margin: '0 auto', display: 'flex', justifyContent: 'center' }}>
              <img src="/logo.png" alt="Orient Energy" style={{ height: '52px', objectFit: 'contain' }} />
            </div>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            {loginError && <div className="alert-error">{loginError}</div>}

            <div className="form-group">
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                required
                className="input-field"
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="input-field"
                autoComplete="current-password"
              />
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary" style={{ marginTop: '6px' }}>
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Admin Dashboard Main View
  return (
    <div className="admin-wrapper">
      {/* Toast Notification */}
      {toastMessage && <div className="admin-toast">{toastMessage}</div>}

      {/* Session Expired / Login Required Popup (always on top of open forms/modals) */}
      {sessionExpiredModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            zIndex: 250000,
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="session-expired-title"
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '420px',
              padding: '26px',
              boxShadow: '0 24px 60px rgba(15, 23, 42, 0.35)',
              border: '1px solid #e2e8f0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  backgroundColor: '#fef2f2',
                  color: '#dc2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                !
              </div>
              <h3
                id="session-expired-title"
                style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700, color: '#0f172a' }}
              >
                Session Expired — Login Required
              </h3>
            </div>
            <p style={{ margin: '0 0 20px', fontSize: '0.9rem', lineHeight: 1.6, color: '#475569' }}>
              Your admin session has expired or is no longer valid. Please sign in again to save your changes.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setSessionExpiredModal(false)}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#ffffff',
                  color: '#334155',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem('orient_admin_token');
                  setSessionExpiredModal(false);
                  setIsAuthenticated(false);
                }}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Navbar */}
      <header className="admin-header">
        <div className="header-left">
          <button
            type="button"
            className="mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
          >
            ☰
          </button>
          <div className="header-logo">
            <img src="/logo.png" alt="Orient Energy" style={{ height: '36px', objectFit: 'contain' }} />
          </div>
          <span className="portal-badge">Admin Dashboard</span>
        </div>

        <div className="header-right">
          <a
            href="http://localhost:3000"
            target="_blank"
            rel="noopener noreferrer"
            className="live-site-link"
          >
            <span>Live Website</span> &rarr;
          </a>
          <div className="user-profile">
            <div className="avatar">OE</div>
            <div className="user-info">
              <span className="user-name">{adminUser?.name || 'Administrator'}</span>
              <span className="user-email">{adminUser?.email || 'orient@adminpanel.com'}</span>
            </div>
          </div>
          <button type="button" onClick={handleLogout} className="btn-logout" title="Sign Out">
            Logout
          </button>
        </div>
      </header>

      {/* Main Body Layout */}
      <div className="admin-body">
        {/* Sidebar Nav */}
        <aside className={`admin-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
          <nav className="sidebar-nav">
            <button
              type="button"
              className={`nav-item ${activeTab === 'mechanical' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('mechanical');
                setMobileMenuOpen(false);
              }}
              style={{
                background: activeTab === 'mechanical' ? 'linear-gradient(135deg, rgba(37, 99, 235, 0.12), rgba(30, 64, 175, 0.18))' : undefined,
                borderLeft: activeTab === 'mechanical' ? '3px solid #2563eb' : undefined,
                fontWeight: activeTab === 'mechanical' ? 700 : undefined,
              }}
            >
              <span>Pipe Fittings &amp; Flanges</span>
              <span className="badge-count" style={{ background: '#2563eb', color: '#fff', fontWeight: 800 }}>
                17
              </span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('dashboard');
                setMobileMenuOpen(false);
              }}
            >
              <span>Overview</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'inquiries' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('inquiries');
                setMobileMenuOpen(false);
              }}
            >
              <span>Quotes &amp; Inquiries</span>
              <span className="badge-count">
                {inquiries.filter((i) => i.status === 'new').length}
              </span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('products');
                setMobileMenuOpen(false);
              }}
            >
              <span>Products Catalog</span>
              <span className="badge-count">{products.length}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'featured-showcase' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('featured-showcase');
                setMobileMenuOpen(false);
              }}
              style={{
                background: activeTab === 'featured-showcase' ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(5, 150, 105, 0.18))' : undefined,
                borderLeft: activeTab === 'featured-showcase' ? '3px solid #10b981' : undefined,
                fontWeight: activeTab === 'featured-showcase' ? 700 : undefined,
              }}
            >
              <span>Featured Showcase</span>
              <span className="badge-count" style={{ background: '#10b981', color: '#fff' }}>
                {featuredShowcaseCount}
              </span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'divisions' || activeTab === 'categories' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('categories');
                setMobileMenuOpen(false);
              }}
            >
              <span>Categories</span>
              <span className="badge-count">{divisions.length}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'blogs' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('blogs');
                setMobileMenuOpen(false);
              }}
            >
              <span>Blogs &amp; Insights</span>
              <span className="badge-count">{blogs.length}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'brands' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('brands');
                setMobileMenuOpen(false);
              }}
            >
              <span>Brand Logos</span>
              <span className="badge-count">{brands.length}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('settings');
                setMobileMenuOpen(false);
              }}
            >
              <span>Company Settings</span>
            </button>
          </nav>

          <div className="sidebar-footer">
            <div className="system-status">
              <span className="status-dot"></span>
              <span>API Connected &bull; MongoDB Live</span>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="admin-content">
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="dashboard-view">
              <div className="page-heading">
                <h1>Executive Operations Dashboard</h1>
                <p>Real-time industrial quotation requests, dynamic catalog products, and publication management.</p>
              </div>

              {/* Stats Cards */}
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-header">
                    <span className="stat-label">Pending Inquiries</span>
                    <span className="stat-icon-wrap" style={{ background: '#fef3c7', color: '#b45309' }}>💬</span>
                  </div>
                  <div className="stat-val">{inquiries.filter((i) => i.status === 'new').length}</div>
                  <div className="stat-hint">Needs quotation review</div>
                </div>

                <div className="stat-card">
                  <div className="stat-header">
                    <span className="stat-label">Total Inquiries</span>
                    <span className="stat-icon-wrap" style={{ background: '#dbeafe', color: '#1e40af' }}>📈</span>
                  </div>
                  <div className="stat-val">{inquiries.length}</div>
                  <div className="stat-hint">Across all 11+ divisions</div>
                </div>

                <div className="stat-card">
                  <div className="stat-header">
                    <span className="stat-label">Catalog Products</span>
                    <span className="stat-icon-wrap" style={{ background: '#dcfce7', color: '#15803d' }}>📦</span>
                  </div>
                  <div className="stat-val">{products.length}</div>
                  <div className="stat-hint">Managed via Admin</div>
                </div>

                <div className="stat-card">
                  <div className="stat-header">
                    <span className="stat-label">Published Articles</span>
                    <span className="stat-icon-wrap" style={{ background: '#ede9fe', color: '#6d28d9' }}>📰</span>
                  </div>
                  <div className="stat-val">{blogs.length}</div>
                  <div className="stat-hint">Live news &amp; insights</div>
                </div>
              </div>

              {/* Recent Inquiries Section */}
              <div className="panel-box" style={{ marginTop: '28px' }}>
                <div className="panel-head">
                  <h2>Recent Industrial Quote Requests</h2>
                  <button type="button" onClick={() => setActiveTab('inquiries')} className="btn-link">
                    View All &rarr;
                  </button>
                </div>
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Client &amp; Company</th>
                        <th>Division</th>
                        <th>Message Preview</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inquiries.slice(0, 4).map((inq) => (
                        <tr key={inq.id}>
                          <td>
                            <strong>{inq.name}</strong>
                            <div className="cell-sub">{inq.company}</div>
                          </td>
                          <td>
                            <span className="pill-division">{inq.division}</span>
                          </td>
                          <td style={{ maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {inq.message}
                          </td>
                          <td>{inq.date}</td>
                          <td>
                            <span className={`status-pill ${inq.status}`}>{inq.status}</span>
                          </td>
                          <td>
                            <a
                              href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                                `Hello ${inq.name}, Orient Energy is reaching out regarding your quotation inquiry: ${inq.message}`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-wa-action"
                            >
                              WhatsApp
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INQUIRIES */}
          {activeTab === 'inquiries' && (
            <div className="inquiries-view">
              <div className="page-heading">
                <h1>Quotations &amp; RFQ Inquiries</h1>
                <p>Manage, respond to, and track inbound quotation requests from Saudi contractors.</p>
              </div>

              <div className="panel-box">
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Client</th>
                        <th>Company</th>
                        <th>Contact</th>
                        <th>Division</th>
                        <th>Message</th>
                        <th>Status</th>
                        <th>Quick Dispatch</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inquiries.map((inq) => (
                        <tr key={inq.id}>
                          <td>
                            <strong>{inq.name}</strong>
                            <div className="cell-sub">{inq.date}</div>
                          </td>
                          <td>{inq.company}</td>
                          <td>
                            <div>{inq.email}</div>
                            <div className="cell-sub">{inq.phone}</div>
                          </td>
                          <td>
                            <span className="pill-division">{inq.division}</span>
                          </td>
                          <td style={{ maxWidth: '300px' }}>{inq.message}</td>
                          <td>
                            <select
                              value={inq.status}
                              onChange={(e) => handleStatusChange(inq.id, e.target.value as any)}
                              className={`select-status ${inq.status}`}
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="quoted">Quoted</option>
                              <option value="closed">Closed</option>
                            </select>
                          </td>
                          <td>
                            <a
                              href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                                `Hello ${inq.name}, Orient Energy is reaching out regarding your quotation inquiry: ${inq.message}`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-wa-action"
                            >
                              Reply on WhatsApp
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: 13 MECHANICAL PRODUCTS & INNER PAGES */}
          {activeTab === 'mechanical' && (
            <div className="mechanical-view">
              <div className="page-heading flex-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <span className="pill-division">
                      Pipe Fittings and Flanges
                    </span>
                    <span className="pill-live-status">
                      <span className="live-dot-pulse"></span>
                      All 17 Products &amp; Inner Pages Live
                    </span>
                  </div>
                  <h1 style={{ fontSize: '1.5rem', fontWeight: 600, color: '#0f172a', margin: '0 0 6px 0', letterSpacing: '-0.02em' }}>
                    17 Products &amp; Inner Pages Manager
                  </h1>
                  <p style={{ color: '#64748b', fontSize: '0.88rem', fontWeight: 300, margin: 0, maxWidth: '820px', lineHeight: 1.6 }}>
                    Manage inner gallery images, custom technical sections, specifications, and live content for all 17 Pipe Fittings and Flanges products.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <a
                    href="http://localhost:3000/products/pipe-fittings-and-flanges"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-live-mechanical"
                  >
                    <span>View Live Catalog ↗</span>
                  </a>
                </div>
              </div>

              {/* 13 Products Grid */}
              <div className="mech-grid">
                {mechanical13List.map((product, index) => {
                  const productNumber = index + 1;
                  const liveSlug = product.slug || product.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                  const liveUrl = `http://localhost:3000/product/${liveSlug}`;

                  return (
                    <div key={product.id || product.slug || index} className="mech-card">
                      {/* Card Header with Number and Status */}
                      <div className="mech-card-top">
                        <span className="mech-badge-num">Product #{productNumber}</span>
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mech-badge-live"
                          title="Click to view live page"
                        >
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
                          Live Page ↗
                        </a>
                      </div>

                      {/* Product Image Showcase Frame */}
                      <div className="mech-img-frame">
                        {!product.image ? (
                          <div
                            style={{
                              width: '100%',
                              height: '100%',
                              minHeight: '160px',
                              background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
                              backgroundSize: '200% 100%',
                              animation: 'shimmer 1.5s infinite',
                              borderRadius: '8px',
                            }}
                          />
                        ) : (
                          <img
                            src={product.image}
                            alt={product.title}
                            className="mech-img"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/categories/all-fittings.jpeg';
                            }}
                          />
                        )}
                      </div>

                      {/* Product Content */}
                      <div className="mech-card-content">
                        <span className="mech-category-label">
                          {product.category || 'Mechanical Supply'}
                        </span>
                        <h3 className="mech-title" title={product.title}>
                          {product.title}
                        </h3>
                        <p className="mech-description">
                          {stripHtml(product.shortDescription) || (product.fullDescription ? stripHtml(product.fullDescription).slice(0, 95) + '...' : 'Heavy-duty industrial mechanical equipment.')}
                        </p>

                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: 'auto' }}>
                          <div className="mech-specs-badge">
                            <span>📌 {product.features?.length || 5} Specs</span>
                          </div>
                          <div className="mech-specs-badge" style={{ background: '#f0f9ff', color: '#0369a1', borderColor: '#e0f2fe' }}>
                            <span>🖼️ {Array.isArray(product.images) && product.images.length > 0 ? product.images.length : 1} Photos</span>
                          </div>
                          {product.innerSections && product.innerSections.length > 0 && (
                            <div className="mech-specs-badge" style={{ background: '#fefce8', color: '#a16207', borderColor: '#fef08a' }}>
                              <span>📑 {product.innerSections.length} Sections</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Card Actions */}
                      <div className="mech-card-actions">
                        <button
                          type="button"
                          onClick={() => openEditProductModal(product)}
                          className="btn-mech-primary"
                        >
                          <span>Manage Inner Photos &amp; Content</span>
                        </button>
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-mech-secondary"
                          title="Open live inner page in new tab"
                        >
                          <span>View ↗</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            const foundInState = products.find(
                              (p) => p.slug === product.slug || (p.title && p.title.toLowerCase().trim() === product.title.toLowerCase().trim())
                            );
                            handleDeleteProduct(foundInState || product);
                          }}
                          className="btn-delete"
                          title="Delete Product"
                          style={{
                            background: '#fff1f2',
                            color: '#e11d48',
                            border: '1px solid #fecdd3',
                            borderRadius: '8px',
                            padding: '8px 12px',
                            fontSize: '0.9rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: PRODUCTS CATALOG */}
          {activeTab === 'products' && (
            <div className="products-view">
              <div className="page-heading flex-between">
                <div>
                  <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0f172a' }}>
                    Industrial Products Catalog ({products.length})
                  </h1>
                  <p style={{ color: '#64748b', fontSize: '0.88rem', margin: '4px 0 0' }}>
                    Add new products, replace photos with real camera uploads, edit specifications, and manage inner pages.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddProductModal}
                  className="btn-primary-action"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '11px 22px' }}
                >
                  <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>+</span> Add New Product
                </button>
              </div>

              {/* Quick Division Filter Pills */}
              <div className="division-pills-bar">
                <button
                  type="button"
                  onClick={() => setDivisionFilter('all')}
                  className={`div-filter-pill ${divisionFilter === 'all' ? 'active' : ''}`}
                >
                  All Products <span className="pill-count">{products.length}</span>
                </button>
                {divisions.map((div) => {
                  const count = products.filter(
                    (p) =>
                      p.divisionSlug === div.slug ||
                      p.division.toLowerCase() === div.name.toLowerCase() ||
                      p.division.toLowerCase().includes(div.name.toLowerCase()) ||
                      div.name.toLowerCase().includes(p.division.toLowerCase())
                  ).length;
                  const isActive =
                    divisionFilter === div.name ||
                    divisionFilter === div.slug ||
                    divisionFilter.toLowerCase() === div.name.toLowerCase();
                  return (
                    <button
                      key={div.id || div.slug}
                      type="button"
                      onClick={() => setDivisionFilter(div.name)}
                      className={`div-filter-pill ${isActive ? 'active' : ''}`}
                    >
                      {div.name} <span className="pill-count">{count}</span>
                    </button>
                  );
                })}
              </div>

              {/* Filter & Search Bar */}
              <div className="filter-bar" style={{ marginTop: '14px' }}>
                <input
                  type="text"
                  placeholder="🔍 Search products by title or keywords..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                  style={{ flex: 1 }}
                />
                <select
                  value={divisionFilter}
                  onChange={(e) => setDivisionFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Divisions ({products.length})</option>
                  {divisions.map((d) => {
                    const count = products.filter(
                      (p) =>
                        p.divisionSlug === d.slug ||
                        p.division.toLowerCase() === d.name.toLowerCase() ||
                        p.division.toLowerCase().includes(d.name.toLowerCase()) ||
                        d.name.toLowerCase().includes(p.division.toLowerCase())
                    ).length;
                    return (
                      <option key={d.id} value={d.name}>
                        {d.name} ({count})
                      </option>
                    );
                  })}
                </select>
                {divisionFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setDivisionFilter('all')}
                    className="btn-edit-action"
                    style={{ fontSize: '0.80rem' }}
                  >
                    Clear Filter
                  </button>
                )}
              </div>

              <div className="panel-box">
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: '85px' }}>Photo</th>
                        <th>Product Details</th>
                        <th>Division &amp; Family</th>
                        <th>Stock</th>
                        <th>Featured</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((p) => (
                        <tr key={p.id}>
                          <td style={{ width: '85px', verticalAlign: 'middle' }}>
                            <div className="product-table-thumb">
                              <img src={p.image} alt={p.title} />
                            </div>
                          </td>
                          <td>
                            <strong style={{ fontSize: '0.94rem', color: '#0f172a' }}>{p.title}</strong>
                            {p.category && (
                              <div style={{ marginTop: '3px' }}>
                                <span className="cat-tag-pill">{p.category}</span>
                              </div>
                            )}
                            {p.shortDescription && (
                              <div className="cell-sub" style={{ marginTop: '4px', maxWidth: '380px' }}>
                                {stripHtml(p.shortDescription)}
                              </div>
                            )}
                          </td>
                          <td>
                            <span className="pill-division">{p.division}</span>
                          </td>
                          <td>
                            <span className={`status-pill ${p.inStock ? 'quoted' : 'closed'}`}>
                              {p.inStock ? 'In Stock' : 'Out of Stock'}
                            </span>
                          </td>
                          <td>{p.featured ? '⭐ Featured' : '—'}</td>
                          <td style={{ textAlign: 'right' }}>
                            <div className="action-buttons-wrap" style={{ justifyContent: 'flex-end' }}>
                              <button
                                type="button"
                                onClick={() => openEditProductModal(p)}
                                className="btn-edit-product-prominent"
                                title="Edit product and manage inner photos"
                              >
                                🖼️ Edit &amp; Inner Photos
                              </button>
                              <a
                                href={`http://localhost:3000/product/${p.slug || p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-view-live"
                                title="View Live Product Inner Page"
                              >
                                View ↗
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p)}
                                className="btn-delete"
                                title="Delete Product"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CATEGORIES MANAGEMENT */}
          {activeTab === 'featured-showcase' && (
            <FeaturedShowcaseManager
              apiBase={API_BASE}
              onToast={showToast}
              onCountChange={setFeaturedShowcaseCount}
            />
          )}

          {(activeTab === 'divisions' || activeTab === 'categories') && (
            <div className="divisions-view">
              <div className="page-heading flex-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h1>Product Categories Management</h1>
                  <p>Create new categories, customize category photo cards, headlines, URL slugs, and list products under each category.</p>
                </div>
                <button
                  type="button"
                  onClick={openAddCategoryModal}
                  className="btn-primary-action"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px', fontSize: '0.9rem', fontWeight: 700 }}
                >
                  <span>➕ Add New Category</span>
                </button>
              </div>

              {/* Search & filter toolbar */}
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '260px' }}>
                  <input
                    type="text"
                    placeholder="Search categories by name, slug or keyword..."
                    value={categorySearchTerm}
                    onChange={(e) => setCategorySearchTerm(e.target.value)}
                    className="input-field"
                    style={{ paddingLeft: '34px', background: '#ffffff' }}
                  />
                  <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
                </div>
                <div style={{ fontSize: '0.84rem', color: '#64748b', fontWeight: 600 }}>
                  Showing {divisions.filter((div) => {
                    if (!categorySearchTerm.trim()) return true;
                    const q = categorySearchTerm.toLowerCase();
                    return div.name.toLowerCase().includes(q) || div.slug.toLowerCase().includes(q) || (div.headline && div.headline.toLowerCase().includes(q));
                  }).length} of {divisions.length} categories
                </div>
              </div>

              <div className="divisions-grid">
                {divisions
                  .filter((div) => {
                    if (!categorySearchTerm.trim()) return true;
                    const q = categorySearchTerm.toLowerCase();
                    return (
                      div.name.toLowerCase().includes(q) ||
                      div.slug.toLowerCase().includes(q) ||
                      (div.headline && div.headline.toLowerCase().includes(q))
                    );
                  })
                  .map((div) => {
                    const productCount = products.filter(
                      (p) =>
                        p.divisionSlug === div.slug ||
                        p.division === div.name ||
                        p.category === div.name ||
                        p.category === div.id
                    ).length || div.productCount || 0;

                    return (
                      <div key={div.id || div.slug} className="division-card" style={{ padding: 0, overflow: 'hidden' }}>
                        {/* Category Banner / Card Image */}
                        <div
                          style={{
                            height: '140px',
                            width: '100%',
                            position: 'relative',
                            background: '#f1f5f9',
                            borderBottom: '1px solid #e2e8f0',
                            overflow: 'hidden',
                          }}
                        >
                          <img
                            src={div.image || '/categories/all-fittings.jpeg'}
                            alt={div.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/categories/all-fittings.jpeg';
                            }}
                          />
                          <span
                            style={{
                              position: 'absolute',
                              top: '10px',
                              right: '10px',
                              background: 'rgba(15, 23, 42, 0.85)',
                              color: '#ffffff',
                              backdropFilter: 'blur(4px)',
                              padding: '3px 10px',
                              borderRadius: '12px',
                              fontSize: '0.74rem',
                              fontWeight: 700,
                            }}
                          >
                            📦 {productCount} products
                          </span>
                        </div>

                        {/* Card Details */}
                        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                          <div style={{ marginBottom: '8px' }}>
                            <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>{div.name}</h3>
                            <code style={{ fontSize: '0.74rem', background: '#f8fafc', color: '#2563eb', padding: '2px 8px', borderRadius: '4px', border: '1px solid #bfdbfe', display: 'inline-block' }}>
                              /products/{div.slug}
                            </code>
                          </div>

                          {div.headline && <div className="div-headline-badge" style={{ marginTop: '4px' }}>{div.headline}</div>}
                          <p
                            style={{
                              margin: '8px 0 16px',
                              fontSize: '0.84rem',
                              color: '#64748b',
                              lineHeight: 1.5,
                              display: '-webkit-box',
                              WebkitLineClamp: 3,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {stripHtml(div.description) || 'Dedicated division providing specialized industrial supplies across Saudi Arabia.'}
                          </p>

                          <div className="division-card-actions" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: 'auto' }}>
                            <button
                              type="button"
                              onClick={() => openEditDivisionModal(div)}
                              className="btn-edit-div"
                              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', background: '#2563eb', color: '#ffffff', border: 'none', fontWeight: 600 }}
                            >
                              ✏️ Edit Category &amp; Photo
                            </button>
                            <button
                              type="button"
                              onClick={() => openAddProductModal(div.slug)}
                              className="btn-edit-div"
                              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', fontWeight: 600 }}
                            >
                              ➕ Add Product to Category
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDivisionFilter(div.slug);
                                setActiveTab('products');
                              }}
                              className="btn-edit-div"
                              style={{ background: '#f8fafc', color: '#1e293b', border: '1px solid #cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                            >
                              📦 View Products ({productCount}) &rarr;
                            </button>
                            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                              <a
                                href={`http://localhost:3000/products/${div.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="div-link"
                                style={{ flex: 1, textAlign: 'center', padding: '7px 10px', fontSize: '0.80rem' }}
                              >
                                View Live Page &rarr;
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDeleteCategory(div.id || div.slug, div.name)}
                                style={{
                                  padding: '7px 12px',
                                  fontSize: '0.80rem',
                                  background: '#fee2e2',
                                  color: '#dc2626',
                                  border: '1px solid #fecaca',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontWeight: 600,
                                }}
                                title="Delete this category"
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* TAB 5: BLOGS & ARTICLES */}
          {activeTab === 'blogs' && (
            <div className="blogs-view">
              <div className="page-heading flex-between">
                <div>
                  <h1>News, Insights &amp; Blogs Management</h1>
                  <p>Publish and update industrial insights, heavy equipment rental guides, and company news.</p>
                </div>
                <button
                  type="button"
                  onClick={openAddBlogModal}
                  className="btn-primary-action"
                >
                  + Add New Article
                </button>
              </div>

              <div className="filter-bar">
                <input
                  type="text"
                  placeholder="Search articles by title or category..."
                  value={blogSearchTerm}
                  onChange={(e) => setBlogSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>

              <div className="panel-box">
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Thumbnail</th>
                        <th>Article Title &amp; Category</th>
                        <th>Author &amp; Read Time</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBlogs.map((b) => (
                        <tr key={b.id}>
                          <td style={{ width: '80px' }}>
                            <div className="blog-thumb-box">
                              <img src={b.image} alt={b.title} />
                            </div>
                          </td>
                          <td>
                            <strong>{b.title}</strong>
                            <div className="cell-sub">
                              <span className="pill-division">{b.category}</span> &bull; {b.date}
                            </div>
                          </td>
                          <td>
                            <div>{b.author}</div>
                            <div className="cell-sub">{b.readTime}</div>
                          </td>
                          <td>
                            <span className={`status-pill ${b.isPublished ? 'quoted' : 'closed'}`}>
                              {b.isPublished ? 'Published' : 'Draft'}
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons-wrap">
                              <button
                                type="button"
                                onClick={() => openEditBlogModal(b)}
                                className="btn-edit-action"
                              >
                                Edit
                              </button>
                              <a
                                href={`/blog/${b.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-view-live"
                              >
                                View
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDeleteBlog(b)}
                                className="btn-delete"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: BRAND LOGOS MANAGEMENT */}
          {activeTab === 'brands' && (
            <div className="brands-view">
              <div className="page-heading flex-between">
                <div>
                  <h1>Brand Logos Management</h1>
                  <p>Manage partner manufacturers, Bearings brands, and Filtration brand logos displayed on the live website.</p>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => openAddBrandModal('bearings')}
                    className="btn-primary-action"
                    style={{ background: '#005a9c' }}
                  >
                    + Add Bearings Brand
                  </button>
                  <button
                    type="button"
                    onClick={() => openAddBrandModal('filterings')}
                    className="btn-primary-action"
                    style={{ background: '#0b7a3d' }}
                  >
                    + Add Filtering Brand
                  </button>
                  <button
                    type="button"
                    onClick={() => openAddBrandModal('general')}
                    className="btn-primary-action"
                    style={{ background: '#475569' }}
                  >
                    + Add General Brand
                  </button>
                </div>
              </div>

              {/* Category Filter Pills & Search */}
              <div className="filter-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setBrandCategoryFilter('all')}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      background: brandCategoryFilter === 'all' ? '#0f172a' : '#ffffff',
                      color: brandCategoryFilter === 'all' ? '#ffffff' : '#334155',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                    }}
                  >
                    All Logos ({brands.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setBrandCategoryFilter('bearings')}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: '1px solid #93c5fd',
                      background: brandCategoryFilter === 'bearings' ? '#005a9c' : '#ffffff',
                      color: brandCategoryFilter === 'bearings' ? '#ffffff' : '#005a9c',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                    }}
                  >
                    Bearings ({brands.filter((b) => b.category === 'bearings').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setBrandCategoryFilter('filterings')}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: '1px solid #86efac',
                      background: brandCategoryFilter === 'filterings' ? '#0b7a3d' : '#ffffff',
                      color: brandCategoryFilter === 'filterings' ? '#ffffff' : '#0b7a3d',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                    }}
                  >
                    Filterings ({brands.filter((b) => b.category === 'filterings').length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setBrandCategoryFilter('general')}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      background: brandCategoryFilter === 'general' ? '#475569' : '#ffffff',
                      color: brandCategoryFilter === 'general' ? '#ffffff' : '#475569',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                    }}
                  >
                    General Brands ({brands.filter((b) => b.category === 'general').length})
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="Search brands by name..."
                  value={brandSearchTerm}
                  onChange={(e) => setBrandSearchTerm(e.target.value)}
                  className="search-input"
                  style={{ maxWidth: '280px' }}
                />
              </div>

              {/* Brands Grid */}
              <div className="panel-box">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px', padding: '10px 0' }}>
                  {filteredBrands.map((b) => (
                    <div
                      key={b._id || b.name}
                      style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        padding: '18px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                      }}
                    >
                      <div>
                        {/* Logo Box */}
                        <div
                          style={{
                            height: '90px',
                            background: '#f8fafc',
                            borderRadius: '8px',
                            border: '1px solid #f1f5f9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '12px',
                            marginBottom: '14px',
                          }}
                        >
                          <img
                            src={b.logo}
                            alt={b.name}
                            style={{
                              maxWidth: '100%',
                              maxHeight: '100%',
                              objectFit: 'contain',
                            }}
                          />
                        </div>

                        {/* Title & Badge */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{b.name}</strong>
                          <span
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              padding: '3px 8px',
                              borderRadius: '999px',
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                              background:
                                b.category === 'bearings'
                                  ? '#eff6ff'
                                  : b.category === 'filterings'
                                  ? '#f0fdf4'
                                  : '#f1f5f9',
                              color:
                                b.category === 'bearings'
                                  ? '#1d4ed8'
                                  : b.category === 'filterings'
                                  ? '#15803d'
                                  : '#475569',
                              border: `1px solid ${
                                b.category === 'bearings'
                                  ? '#bfdbfe'
                                  : b.category === 'filterings'
                                  ? '#bbf7d0'
                                  : '#e2e8f0'
                              }`,
                            }}
                          >
                            {b.category}
                          </span>
                        </div>

                        {b.description && (
                          <p style={{ fontSize: '0.80rem', color: '#64748b', lineHeight: 1.45, margin: '0 0 12px 0' }}>
                            {b.description}
                          </p>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div style={{ display: 'flex', gap: '8px', marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                        <button
                          type="button"
                          onClick={() => openEditBrandModal(b)}
                          className="btn-edit-action"
                          style={{ flex: 1, padding: '7px 10px', fontSize: '0.80rem' }}
                        >
                          Edit
                        </button>
                        {b.websiteUrl && (
                          <a
                            href={b.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-view-live"
                            style={{ padding: '7px 10px', fontSize: '0.80rem' }}
                          >
                            Website
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => b._id && handleDeleteBrand(b._id)}
                          className="btn-delete"
                          style={{ padding: '7px 10px', fontSize: '0.80rem' }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {filteredBrands.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                    No brand logos found matching this category or search filter.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 7: COMPANY SETTINGS */}
          {activeTab === 'settings' && (
            <div className="settings-view">
              <div className="page-heading">
                <h1>Company Operational Settings</h1>
                <p>Manage contact info, WhatsApp dispatch numbers, and Saudi legal credentials.</p>
              </div>

              <div className="panel-box" style={{ maxWidth: '780px' }}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    showToast('Settings saved successfully!');
                  }}
                  className="settings-form"
                >
                  <div className="form-group">
                    <label>Company Trading Name</label>
                    <input
                      type="text"
                      value={settings.companyName}
                      onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>WhatsApp Orders Phone</label>
                      <input
                        type="text"
                        value={settings.whatsappPhone}
                        onChange={(e) => setSettings({ ...settings, whatsappPhone: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div className="form-group">
                      <label>Official Email</label>
                      <input
                        type="email"
                        value={settings.email}
                        onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Commercial Registration (CR) Number</label>
                    <input
                      type="text"
                      value={settings.crNumber}
                      onChange={(e) => setSettings({ ...settings, crNumber: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div className="form-group">
                    <label>Operating Address (Kingdom of Saudi Arabia)</label>
                    <textarea
                      rows={3}
                      value={settings.address}
                      onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <button type="submit" className="btn-primary-action" style={{ alignSelf: 'flex-start' }}>
                    Save Settings
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ================= MODAL: EDIT PRODUCT & INNER PAGE ================= */}
      {showProductModal && (
        <div className="modal-backdrop" onClick={() => setShowProductModal(false)}>
          <div
            className="modal-card modal-card-clean"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="modal-clean-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span className="pill-division" style={{ fontSize: '0.75rem', background: '#e0e7ff', color: '#2e3191' }}>
                    {productForm.division || 'Pipe Fittings and Flanges'}
                  </span>
                  {productForm.slug && (
                    <a
                      href={`http://localhost:3000/product/${productForm.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="live-preview-link"
                    >
                      🔗 Open Live Inner Page ↗
                    </a>
                  )}
                </div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                  {editingProduct ? `Edit Product: ${productForm.title || editingProduct.title}` : 'Add Product'}
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                  Select from existing static photos, upload a real camera photo, and configure inner page details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowProductModal(false)}
                className="btn-close"
                aria-label="Close Modal"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="modal-clean-form">
              <div className="modal-clean-body">
                {/* UNIFIED SIMPLE PRODUCT IMAGES & GALLERY */}
                <div className="clean-section-card">
                  <div className="clean-section-title">
                    <span className="step-num">1</span>
                    <div>
                      <strong>Product Images &amp; Gallery</strong>
                      <span className="step-subtitle">Upload the main cover image and inner page gallery photos.</span>
                    </div>
                  </div>

                  {/* Cloudinary WebP Auto-Conversion Option */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      backgroundColor: '#f0fdf4',
                      border: '1px solid #bbf7d0',
                      borderRadius: '8px',
                      marginTop: '16px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '1.1rem' }}>☁️</span>
                      <div>
                        <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#166534' }}>
                          Cloudinary WebP Auto-Conversion
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#15803d' }}>
                          Converts PNG &amp; JPEG uploads to compressed WebP directly on Cloudinary
                        </div>
                      </div>
                    </div>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        color: '#166534',
                        backgroundColor: '#ffffff',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: '1px solid #86efac',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={autoConvertWebp}
                        onChange={(e) => setAutoConvertWebp(e.target.checked)}
                        style={{ accentColor: '#16a34a', width: '16px', height: '16px' }}
                      />
                      <span>{autoConvertWebp ? 'Convert to WebP (Active)' : 'Keep Original Format'}</span>
                    </label>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(230px, 1fr) 2fr',
                      gap: '20px',
                      marginTop: '16px',
                    }}
                  >
                    {/* Column 1: Main Product Image */}
                    <div
                      style={{
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                        padding: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
                        Main Product Image
                      </div>
                      <div
                        style={{
                          width: '100%',
                          height: '160px',
                          backgroundColor: '#ffffff',
                          border: '1px solid #cbd5e1',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginBottom: '12px',
                        }}
                      >
                        <img
                          src={productForm.image || '/categories/all-fittings.jpeg'}
                          alt="Main Product"
                          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/categories/all-fittings.jpeg';
                          }}
                        />
                      </div>
                      <label
                        style={{
                          display: 'block',
                          textAlign: 'center',
                          backgroundColor: '#005ea6',
                          color: '#ffffff',
                          padding: '8px 16px',
                          borderRadius: '6px',
                          fontWeight: 600,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                        }}
                      >
                        <span>Upload Main Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={(e) =>
                            handleImageFileChange(e, (url) => {
                              setProductForm((prev) => {
                                const curImages = (prev.images || []).filter((img) => !isStaticPlaceholderImage(img));
                                const updated = [url, ...curImages.filter((img) => img !== url)];
                                return {
                                  ...prev,
                                  image: url,
                                  images: updated,
                                  imagesText: updated.join('\n'),
                                };
                              });
                              showToast('Main product image updated!');
                            })
                          }
                        />
                      </label>
                    </div>

                    {/* Column 2: Inner Page Images Gallery */}
                    <div
                      style={{
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                        padding: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0f172a' }}>
                          Inner Page Images (Gallery)
                        </div>
                        <label
                          style={{
                            backgroundColor: '#20b512',
                            color: '#ffffff',
                            padding: '6px 14px',
                            borderRadius: '6px',
                            fontWeight: 600,
                            fontSize: '0.80rem',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          <span>+ Add Inner Photos</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            style={{ display: 'none' }}
                            onChange={handleMultipleInnerImagesUpload}
                          />
                        </label>
                      </div>

                      {/* Attached Photos Grid */}
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(105px, 1fr))',
                          gap: '10px',
                          flex: 1,
                          maxHeight: '160px',
                          overflowY: 'auto',
                          padding: '10px',
                          backgroundColor: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                        }}
                      >
                        {(productForm.images && productForm.images.length > 0 ? productForm.images : [productForm.image || '/categories/all-fittings.jpeg']).map((imgUrl, idx) => {
                          const isMain = productForm.image === imgUrl;
                          return (
                            <div
                              key={idx}
                              style={{
                                position: 'relative',
                                border: isMain ? '2px solid #005ea6' : '1px solid #e2e8f0',
                                borderRadius: '6px',
                                padding: '6px',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                backgroundColor: isMain ? '#f0f9ff' : '#ffffff',
                              }}
                            >
                              <img
                                src={imgUrl}
                                alt={`Gallery ${idx + 1}`}
                                style={{ width: '100%', height: '65px', objectFit: 'contain' }}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = '/categories/all-fittings.jpeg';
                                }}
                              />
                              <div style={{ display: 'flex', gap: '4px', width: '100%', marginTop: '6px' }}>
                                {!isMain ? (
                                  <button
                                    type="button"
                                    onClick={() => handleSetCoverPhoto(imgUrl)}
                                    style={{
                                      flex: 1,
                                      fontSize: '0.65rem',
                                      padding: '2px 4px',
                                      border: '1px solid #cbd5e1',
                                      borderRadius: '3px',
                                      background: '#f8fafc',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    Main
                                  </button>
                                ) : (
                                  <span style={{ flex: 1, textAlign: 'center', fontSize: '0.62rem', fontWeight: 700, color: '#005ea6' }}>
                                    Active Main
                                  </span>
                                )}
                                {productForm.images && productForm.images.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveInnerImage(idx)}
                                    style={{
                                      fontSize: '0.65rem',
                                      padding: '2px 6px',
                                      border: 'none',
                                      borderRadius: '3px',
                                      background: '#fee2e2',
                                      color: '#dc2626',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    ✕
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* URL add fallback */}
                      <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
                        <input
                          type="text"
                          placeholder="Or paste photo URL..."
                          value={productForm.newInnerImgUrl}
                          onChange={(e) => setProductForm({ ...productForm, newInnerImgUrl: e.target.value })}
                          className="input-field"
                          style={{ fontSize: '0.80rem', padding: '6px 10px', flex: 1 }}
                        />
                        <button
                          type="button"
                          onClick={() => handleAddInnerImage(productForm.newInnerImgUrl)}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#005ea6',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '6px',
                            fontWeight: 600,
                            fontSize: '0.80rem',
                            cursor: 'pointer',
                          }}
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 3: CUSTOM INNER PAGE CONTENT SECTIONS */}
                <div className="clean-section-card" style={{ marginTop: '20px' }}>
                  <div className="clean-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="step-num">3</span>
                      <div>
                        <strong>📑 Custom Inner Page Content Sections</strong>
                        <span className="step-subtitle">
                          Add dedicated technical sections with custom description paragraphs and engineering illustration photos.
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddInnerSection}
                      style={{
                        padding: '6px 14px',
                        backgroundColor: '#10b981',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      + Add New Section
                    </button>
                  </div>

                  {productForm.innerSections && productForm.innerSections.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
                      {productForm.innerSections.map((sec, secIdx) => (
                        <div
                          key={secIdx}
                          style={{
                            backgroundColor: '#f8fafc',
                            border: '1px solid #cbd5e1',
                            borderRadius: '8px',
                            padding: '14px',
                            position: 'relative',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0f172a' }}>
                              Section #{secIdx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveInnerSection(secIdx)}
                              style={{
                                fontSize: '0.74rem',
                                color: '#dc2626',
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                fontWeight: 700,
                              }}
                            >
                              🗑️ Delete Section
                            </button>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <div>
                              <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>
                                Section Title
                              </label>
                              <input
                                type="text"
                                placeholder="e.g. Flange Pressure Classes & Dimensional Accuracy"
                                value={sec.title}
                                onChange={(e) => handleUpdateInnerSection(secIdx, 'title', e.target.value)}
                                className="input-field"
                                style={{ fontSize: '0.88rem', padding: '6px 10px' }}
                              />
                            </div>

                            <div>
                              <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>
                                Section Content / Technical Details
                              </label>
                              <textarea
                                rows={3}
                                placeholder="Write the engineering details, operational guidelines, or standards compliance for this section..."
                                value={sec.content}
                                onChange={(e) => handleUpdateInnerSection(secIdx, 'content', e.target.value)}
                                className="input-field"
                                style={{ fontSize: '0.84rem', lineHeight: 1.5 }}
                              />
                            </div>

                            <div>
                              <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>
                                Section Photo (Optional)
                              </label>
                              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <input
                                  type="text"
                                  placeholder="Photo URL or upload below..."
                                  value={sec.image || ''}
                                  onChange={(e) => handleUpdateInnerSection(secIdx, 'image', e.target.value)}
                                  className="input-field"
                                  style={{ fontSize: '0.82rem', padding: '6px 10px', flex: 1 }}
                                />
                                <label
                                  style={{
                                    padding: '6px 12px',
                                    backgroundColor: '#0f172a',
                                    color: '#ffffff',
                                    borderRadius: '6px',
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  <span>Upload Photo</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    style={{ display: 'none' }}
                                    onChange={(e) =>
                                      handleImageFileChange(e, (url) => handleUpdateInnerSection(secIdx, 'image', url))
                                    }
                                  />
                                </label>
                              </div>

                              {sec.image && (
                                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <img
                                    src={sec.image}
                                    alt="Section Preview"
                                    style={{ width: '60px', height: '45px', objectFit: 'contain', border: '1px solid #e2e8f0', borderRadius: '4px', background: '#ffffff' }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateInnerSection(secIdx, 'image', '')}
                                    style={{ fontSize: '0.72rem', color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer' }}
                                  >
                                    Remove Photo
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div
                      style={{
                        padding: '16px',
                        textAlign: 'center',
                        color: '#64748b',
                        fontSize: '0.84rem',
                        marginTop: '12px',
                        backgroundColor: '#f8fafc',
                        borderRadius: '8px',
                        border: '1px dashed #cbd5e1',
                      }}
                    >
                      No custom sections added yet. Click <strong>&quot;+ Add New Section&quot;</strong> above to create dedicated content blocks with photos on this product&apos;s live inner page.
                    </div>
                  )}
                </div>

                {/* SECTION 4: PRODUCT & INNER PAGE DETAILS */}
                <div className="clean-section-card" style={{ marginTop: '20px' }}>
                  <div className="clean-section-title">
                    <span className="step-num">4</span>
                    <div>
                      <strong>Product &amp; Inner Page Content</strong>
                      <span className="step-subtitle">Configure the title, description, and key specifications shown on the live website.</span>
                    </div>
                  </div>

                  <div className="clean-fields-stack">
                    {/* Category Selection Dropdown */}
                    <div className="form-group">
                      <label className="field-label">
                        Product Category / Division *
                      </label>
                      <select
                        value={productForm.divisionSlug || (divisions.find((d) => d.name === productForm.division)?.slug) || ''}
                        onChange={(e) => {
                          const selectedSlug = e.target.value;
                          const matched = divisions.find((d) => d.slug === selectedSlug || d.id === selectedSlug);
                          if (matched) {
                            setProductForm({
                              ...productForm,
                              division: matched.name,
                              divisionSlug: matched.slug,
                              category: matched.name,
                            });
                          }
                        }}
                        className="input-field"
                        style={{ fontWeight: 600, background: '#ffffff' }}
                      >
                        <option value="" disabled>Select a Category...</option>
                        {divisions.map((d) => (
                          <option key={d.id || d.slug} value={d.slug}>
                            {d.name} ({d.slug})
                          </option>
                        ))}
                      </select>
                      <span style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '4px', display: 'block' }}>
                        Assign this product to one of the categories. It will appear on that category&apos;s page on the live website.
                      </span>
                    </div>

                    {/* Title */}
                    <div className="form-group">
                      <label className="field-label">
                        Product Title / Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Butterfly Valve Lever Handle SS Disc 6 Inch"
                        value={productForm.title}
                        onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                        className="input-field"
                      />
                    </div>

                    {/* Inner Page Full Description */}
                    <div className="form-group">
                      <label className="field-label">
                        Inner Page Description (Appears under the Description Tab on the website)
                      </label>
                      <textarea
                        rows={4}
                        placeholder="Detailed technical description, material construction, pressure ratings, and industrial applications..."
                        value={productForm.fullDescription}
                        onChange={(e) => setProductForm({ ...productForm, fullDescription: e.target.value })}
                        className="input-field"
                      />
                    </div>

                    {/* Specifications Bullet Points */}
                    <div className="form-group">
                      <label className="field-label">
                        Key Specifications &amp; Features (One bullet point per line)
                      </label>
                      <textarea
                        rows={5}
                        placeholder={`6-Inch Industrial Process Control Valve\nDuctile Iron Body with Epoxy Powder Coating\nASTM A351 CF8M (316SS) Disc\nEPDM Resilient Seat for Bidirectional Bubble-Tight Shut-Off\nManual 10-Position Locking Notch Lever Handle`}
                        value={productForm.featuresText}
                        onChange={(e) => setProductForm({ ...productForm, featuresText: e.target.value })}
                        className="input-field"
                      />
                      <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 300, marginTop: '4px', display: 'block' }}>
                        💡 Each line here creates a clean bullet point on the product&apos;s live inner page.
                      </span>
                    </div>

                    {/* In Stock toggle */}
                    <div style={{ marginTop: '12px' }}>
                      <label className="checkbox-pill" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#ffffff' }}>
                        <input
                          type="checkbox"
                          checked={productForm.inStock}
                          onChange={(e) => setProductForm({ ...productForm, inStock: e.target.checked })}
                          style={{ width: '16px', height: '16px', accentColor: '#10b981' }}
                        />
                        <span style={{ fontWeight: 500, fontSize: '0.84rem', color: '#1e293b' }}>Product In Stock &amp; Ready for Order</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* SECTION 5: GOOGLE SEO & RICH RESULTS OPTIMIZATION */}
                <div className="clean-section-card" style={{ marginTop: '20px' }}>
                  <div className="clean-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="step-num" style={{ background: '#2563eb' }}>5</span>
                      <div>
                        <strong>🔍 Google SEO &amp; Rich Results Optimization</strong>
                        <span className="step-subtitle">Configure Google search snippets, schema structured data, focus keywords, and image SEO.</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleAutoGenerateSEO}
                      style={{
                        padding: '6px 14px',
                        background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '0.80rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 2px 6px rgba(37,99,235,0.25)',
                      }}
                      title="Automatically populate SEO title, description, keywords, alt text, SKU, and canonical URL from product title"
                    >
                      ✨ Auto-Fill SEO Fields
                    </button>
                  </div>

                  {/* LIVE GOOGLE SERP SEARCH PREVIEW */}
                  <div
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      padding: '16px 20px',
                      marginTop: '16px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b' }}>
                        Google Search Result Snippet Preview
                      </span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <span style={{ fontSize: '0.72rem', background: '#ecfdf5', color: '#059669', padding: '2px 8px', borderRadius: '10px', fontWeight: 600 }}>
                          ✓ Product Schema Active
                        </span>
                        <span style={{ fontSize: '0.72rem', background: '#eff6ff', color: '#2563eb', padding: '2px 8px', borderRadius: '10px', fontWeight: 600 }}>
                          ✓ Breadcrumb Schema Active
                        </span>
                      </div>
                    </div>

                    {/* Google SERP Content Box */}
                    <div style={{ fontFamily: 'Arial, sans-serif' }}>
                      {/* Breadcrumb line */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#202124', marginBottom: '4px' }}>
                        <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#f1f3f4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700, color: '#1a73e8' }}>
                          O
                        </div>
                        <span style={{ fontWeight: 500 }}>Orient Energy Trading Company</span>
                        <span style={{ color: '#5f6368' }}>›</span>
                        <span style={{ color: '#5f6368' }}>product</span>
                        <span style={{ color: '#5f6368' }}>›</span>
                        <span style={{ color: '#5f6368' }}>{productForm.slug || 'product-slug'}</span>
                      </div>

                      {/* Blue Clickable Title */}
                      <div style={{ fontSize: '18px', color: '#1a0dab', lineHeight: 1.3, fontWeight: 400, cursor: 'pointer', marginBottom: '4px' }}>
                        {productForm.seoTitle || (productForm.title ? `${productForm.title} | ${productForm.brand || 'Orient Energy'} Saudi Arabia` : 'Product Title — Orient Energy Trading Company')}
                      </div>

                      {/* Rich Snippet details */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#70757a', marginBottom: '4px' }}>
                        <span style={{ color: '#e37400' }}>★★★★★ 5.0 (48)</span>
                        <span>·</span>
                        <span style={{ color: productForm.inStock ? '#137333' : '#d93025', fontWeight: 500 }}>
                          {productForm.inStock ? 'In stock' : 'Out of stock'}
                        </span>
                        <span>·</span>
                        <span>SKU: {productForm.sku || 'OETC-0000'}</span>
                        <span>·</span>
                        <span>Brand: {productForm.brand || 'Orient Energy'}</span>
                      </div>

                      {/* Meta Description */}
                      <div style={{ fontSize: '13px', color: '#4d5156', lineHeight: 1.5 }}>
                        {productForm.metaDescription || (productForm.shortDescription ? productForm.shortDescription.slice(0, 160) : 'Procure certified industrial equipment, piping materials, and engineering valves in Saudi Arabia from Orient Energy Trading Company.')}
                      </div>
                    </div>
                  </div>

                  {/* 12 SEO FIELDS GRID */}
                  <div className="clean-fields-stack" style={{ marginTop: '20px' }}>
                    {/* Row 1: SEO Title & URL Slug */}
                    <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
                      <div className="form-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <label className="field-label" style={{ margin: 0 }}>
                            SEO Title (Google Search Result Title)
                          </label>
                          <span style={{ fontSize: '0.72rem', color: (productForm.seoTitle.length >= 50 && productForm.seoTitle.length <= 60) ? '#10b981' : (productForm.seoTitle.length > 60 ? '#ef4444' : '#64748b'), fontWeight: 600 }}>
                            {productForm.seoTitle.length}/60 chars (Optimal: 50-60)
                          </span>
                        </div>
                        <input
                          type="text"
                          placeholder="e.g. Butterfly Valve SS Disc Supplier Saudi Arabia"
                          value={productForm.seoTitle}
                          onChange={(e) => setProductForm({ ...productForm, seoTitle: e.target.value })}
                          className="input-field"
                        />
                      </div>

                      <div className="form-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <label className="field-label" style={{ margin: 0 }}>
                            URL Slug (SEO-Friendly Product URL)
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              if (productForm.title) {
                                const s = productForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                                setProductForm({ ...productForm, slug: s });
                              }
                            }}
                            style={{ background: 'transparent', border: 'none', color: '#2563eb', fontSize: '0.72rem', cursor: 'pointer', fontWeight: 600, padding: 0 }}
                          >
                            🔄 Sync with Title
                          </button>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <span style={{ padding: '8px 10px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRight: 'none', borderRadius: '6px 0 0 6px', fontSize: '0.80rem', color: '#64748b' }}>
                            /product/
                          </span>
                          <input
                            type="text"
                            placeholder="butterfly-valve-lever-handle-ss"
                            value={productForm.slug}
                            onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })}
                            className="input-field"
                            style={{ borderRadius: '0 6px 6px 0' }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 2: Meta Description */}
                    <div className="form-group">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <label className="field-label" style={{ margin: 0 }}>
                          Meta Description (Google Search Result Description)
                        </label>
                        <span style={{ fontSize: '0.72rem', color: (productForm.metaDescription.length >= 140 && productForm.metaDescription.length <= 160) ? '#10b981' : (productForm.metaDescription.length > 160 ? '#ef4444' : '#64748b'), fontWeight: 600 }}>
                          {productForm.metaDescription.length}/160 chars (Optimal: 150-160)
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        placeholder="Concise summary shown under Google title. Mention product type, Saudi Arabia availability, Aramco compliance, and call-to-action."
                        value={productForm.metaDescription}
                        onChange={(e) => setProductForm({ ...productForm, metaDescription: e.target.value })}
                        className="input-field"
                      />
                    </div>

                    {/* Row 3: Focus Keyword & Secondary Keywords */}
                    <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <div className="form-group">
                        <label className="field-label">Focus Keyword (Main Target Keyword)</label>
                        <input
                          type="text"
                          placeholder="e.g. Butterfly Valve Saudi Arabia"
                          value={productForm.focusKeyword}
                          onChange={(e) => setProductForm({ ...productForm, focusKeyword: e.target.value })}
                          className="input-field"
                        />
                        <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '3px', display: 'block' }}>
                          🎯 Primary keyword you want this product to rank for on Google.
                        </span>
                      </div>

                      <div className="form-group">
                        <label className="field-label">Secondary Keywords (Related Search Keywords)</label>
                        <input
                          type="text"
                          placeholder="e.g. industrial valves KSA, valve supplier Al Khobar, Aramco approved valve"
                          value={productForm.secondaryKeywords}
                          onChange={(e) => setProductForm({ ...productForm, secondaryKeywords: e.target.value })}
                          className="input-field"
                        />
                        <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '3px', display: 'block' }}>
                          🏷️ Comma-separated synonyms, related specifications, and regional terms.
                        </span>
                      </div>
                    </div>

                    {/* Row 4: Product SKU & Brand / Manufacturer */}
                    <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <div className="form-group">
                        <label className="field-label">Product SKU (Product Identification)</label>
                        <input
                          type="text"
                          placeholder="e.g. OETC-BVL-6021"
                          value={productForm.sku}
                          onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                          className="input-field"
                          style={{ fontFamily: 'monospace' }}
                        />
                        <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '3px', display: 'block' }}>
                          📦 Unique SKU used by Google Product Schema to track inventory &amp; rich cards.
                        </span>
                      </div>

                      <div className="form-group">
                        <label className="field-label">Brand / Manufacturer (Brand-Related Searches)</label>
                        <input
                          type="text"
                          placeholder="e.g. Orient Energy"
                          value={productForm.brand}
                          onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                          className="input-field"
                        />
                        <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '3px', display: 'block' }}>
                          🏷️ Brand attribute for Google Shopping and schema rich results.
                        </span>
                      </div>
                    </div>

                    {/* Row 5: Image Alt Text & Image Title */}
                    <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <div className="form-group">
                        <label className="field-label">Image Alt Text (Google Image SEO)</label>
                        <input
                          type="text"
                          placeholder="e.g. Stainless Steel Disc Butterfly Valve Lever Handle Orient Energy"
                          value={productForm.imageAlt}
                          onChange={(e) => setProductForm({ ...productForm, imageAlt: e.target.value })}
                          className="input-field"
                        />
                        <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '3px', display: 'block' }}>
                          🖼️ Ranks your product photo in Google Image Search and screen readers.
                        </span>
                      </div>

                      <div className="form-group">
                        <label className="field-label">Image Title (Image Identification)</label>
                        <input
                          type="text"
                          placeholder="e.g. Orient Energy Industrial Valve SS Disc"
                          value={productForm.imageTitle}
                          onChange={(e) => setProductForm({ ...productForm, imageTitle: e.target.value })}
                          className="input-field"
                        />
                        <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '3px', display: 'block' }}>
                          ℹ️ Browser tooltip and contextual image identifier.
                        </span>
                      </div>
                    </div>

                    {/* Row 6: Canonical URL, Breadcrumbs & Product Schema Status */}
                    <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '16px' }}>
                      <div className="form-group">
                        <label className="field-label">Canonical URL (Duplicate Content Prevention)</label>
                        <input
                          type="url"
                          placeholder="https://orientenergyco.com/product/your-slug"
                          value={productForm.canonicalUrl}
                          onChange={(e) => setProductForm({ ...productForm, canonicalUrl: e.target.value })}
                          className="input-field"
                        />
                        <span style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '3px', display: 'block' }}>
                          🔗 Points search crawlers to the authoritative master URL of this product.
                        </span>
                      </div>

                      <div className="form-group">
                        <label className="field-label">Schema &amp; Breadcrumb Status</label>
                        <div
                          style={{
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            padding: '10px 14px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#047857' }}>
                            <span>✓</span>
                            <span><strong>Product Schema:</strong> JSON-LD auto-injected</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#1d4ed8' }}>
                            <span>✓</span>
                            <span><strong>Breadcrumb:</strong> Home &gt; {productForm.division || 'Division'} &gt; Product</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Sticky Footer */}
              <div className="modal-clean-footer">
                <div style={{ fontSize: '0.80rem', color: '#64748b', fontWeight: 300 }}>
                  Live URL: <code style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '3px 8px', borderRadius: '6px', color: '#0f172a' }}>/product/{productForm.slug || 'product-slug'}</code>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <button type="button" onClick={() => setShowProductModal(false)} className="btn-cancel">
                    Cancel
                  </button>
                  <button type="submit" className="btn-clean-save">
                    Save &amp; Update Inner Page
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT CATEGORY & INNER PAGE ================= */}
      {showDivisionModal && (
        <div className="modal-backdrop">
          <div className="modal-card modal-card-wide">
            <div className="modal-header">
              <div>
                <h2>{editingDivision ? `Edit Category: ${divisionForm.name}` : 'Add New Category'}</h2>
                <div className="modal-subtitle">
                  {editingDivision
                    ? `${divisionForm.name} (/products/${divisionForm.slug})`
                    : 'Create a new product category with photo banner, URL slug and page details'}
                </div>
              </div>
              <button type="button" onClick={() => setShowDivisionModal(false)} className="btn-close">
                &times;
              </button>
            </div>
            {/* Modal Section Selector Tabs */}
            <div
              style={{
                display: 'flex',
                gap: '8px',
                padding: '12px 20px',
                background: '#f8fafc',
                borderBottom: '1px solid #e2e8f0',
                flexWrap: 'wrap',
                alignItems: 'center',
              }}
            >
              <button
                type="button"
                onClick={() => setDivisionModalTab('products')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: divisionModalTab === 'products' ? '#2563eb' : '#ffffff',
                  color: divisionModalTab === 'products' ? '#ffffff' : '#1e293b',
                  boxShadow: divisionModalTab === 'products' ? '0 2px 4px rgba(37,99,235,0.25)' : '0 1px 2px rgba(0,0,0,0.05)',
                  border: divisionModalTab === 'products' ? '1px solid #2563eb' : '1px solid #cbd5e1',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>📦 Product Listing Images &amp; Items</span>
                <span
                  style={{
                    background: divisionModalTab === 'products' ? '#ffffff' : '#2563eb',
                    color: divisionModalTab === 'products' ? '#2563eb' : '#ffffff',
                    borderRadius: '12px',
                    padding: '2px 8px',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                  }}
                >
                  {currentDivisionProducts.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDivisionModalTab('general')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: divisionModalTab === 'general' ? '#2563eb' : '#ffffff',
                  color: divisionModalTab === 'general' ? '#ffffff' : '#334155',
                  border: divisionModalTab === 'general' ? '1px solid #2563eb' : '1px solid #cbd5e1',
                }}
              >
                📝 Headline &amp; Descriptions
              </button>



              <button
                type="button"
                onClick={() => setDivisionModalTab('range')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: divisionModalTab === 'range' ? '#2563eb' : '#ffffff',
                  color: divisionModalTab === 'range' ? '#ffffff' : '#334155',
                  border: divisionModalTab === 'range' ? '1px solid #2563eb' : '1px solid #cbd5e1',
                }}
              >
                🎯 Product Range &amp; Applications
              </button>

              <button
                type="button"
                onClick={() => setDivisionModalTab('all')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: divisionModalTab === 'all' ? '#0f172a' : '#ffffff',
                  color: divisionModalTab === 'all' ? '#ffffff' : '#64748b',
                  border: '1px solid #cbd5e1',
                }}
              >
                👁️ View All
              </button>
            </div>

            <form onSubmit={handleSaveDivision} className="modal-form">
              {/* SECTION: PRODUCT LISTING IMAGES & ITEMS */}
              {(divisionModalTab === 'products' || divisionModalTab === 'all') && (
                <div className="inner-section-box" style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '16px', marginBottom: '20px' }}>
                  <div className="inner-section-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <label style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        📦 Product Listing Images &amp; Products in this Division
                        <span style={{ fontSize: '0.78rem', background: '#2563eb', color: '#fff', padding: '2px 8px', borderRadius: '12px', fontWeight: 700 }}>
                          {currentDivisionProducts.length} Products
                        </span>
                      </label>
                      <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                        View, update thumbnail images, or edit full specifications for each product listed on this division's inner page.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDivisionModal(false);
                        openAddProductModal();
                      }}
                      className="btn-add-inline"
                      style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}
                    >
                      + Add Product to Division
                    </button>
                  </div>

                  {currentDivisionProducts.length === 0 ? (
                    <div style={{ padding: '28px', textAlign: 'center', color: '#94a3b8', fontSize: '0.88rem', background: '#ffffff', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                      No products currently assigned to this division. Click &quot;+ Add Product to Division&quot; above to create one.
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px', maxHeight: '480px', overflowY: 'auto', padding: '4px' }}>
                      {currentDivisionProducts.map((prod, pIdx) => (
                        <div
                          key={prod.id || pIdx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            background: '#ffffff',
                            padding: '10px',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                          }}
                        >
                          {/* Thumbnail preview */}
                          <div
                            style={{
                              width: '56px',
                              height: '56px',
                              borderRadius: '6px',
                              background: '#f8fafc',
                              overflow: 'hidden',
                              position: 'relative',
                              flexShrink: 0,
                              border: '1px solid #cbd5e1',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <img
                              src={prod.image || '/categories/all-fittings.jpeg'}
                              alt={prod.title}
                              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/categories/all-fittings.jpeg';
                              }}
                            />
                          </div>

                          {/* Info and quick image replace */}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: '0.84rem',
                                fontWeight: 600,
                                color: '#1e293b',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                              title={prod.title}
                            >
                              {prod.title}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: '#64748b', marginBottom: '6px' }}>
                              {prod.category || 'Product Item'}
                            </div>

                            <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                              <label
                                className="btn-upload-file"
                                style={{
                                  padding: '3px 8px',
                                  fontSize: '0.72rem',
                                  background: '#f1f5f9',
                                  color: '#334155',
                                  border: '1px solid #cbd5e1',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '3px',
                                }}
                              >
                                📷 Change Img
                                <input
                                  type="file"
                                  accept="image/*"
                                  style={{ display: 'none' }}
                                  onChange={(e) =>
                                    handleImageFileChange(e, (url) => {
                                      handleQuickProductImageChange(prod.id, url);
                                    })
                                  }
                                />
                              </label>

                              <button
                                type="button"
                                onClick={() => {
                                  setShowDivisionModal(false);
                                  openEditProductModal(prod);
                                }}
                                style={{
                                  padding: '3px 8px',
                                  fontSize: '0.72rem',
                                  background: 'transparent',
                                  color: '#2563eb',
                                  border: '1px solid #bfdbfe',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                }}
                              >
                                ✏️ Edit Details
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SECTION: GENERAL CATEGORY INFO, BANNER & DESCRIPTIONS */}
              {(divisionModalTab === 'general' || divisionModalTab === 'all') && (
                <>
                  <div className="form-row">
                    <div className="form-group" style={{ flex: 1 }}>
                      <label>Category Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Mechanical Supply Division"
                        value={divisionForm.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDivisionForm({
                            ...divisionForm,
                            name: val,
                            slug: !editingDivision && (!divisionForm.slug || divisionForm.slug === divisionForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))
                              ? val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                              : divisionForm.slug,
                          });
                        }}
                        className="input-field"
                      />
                    </div>

                    <div className="form-group" style={{ flex: 1 }}>
                      <label>URL Slug (/products/&lt;slug&gt;) *</label>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>/products/</span>
                        <input
                          type="text"
                          required
                          placeholder="e.g. mechanical-division"
                          value={divisionForm.slug}
                          onChange={(e) =>
                            setDivisionForm({
                              ...divisionForm,
                              slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
                            })
                          }
                          className="input-field"
                          style={{ flex: 1 }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Category Image / Banner */}
                  <div className="form-group">
                    <label>Category Card &amp; Banner Photo *</label>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '8px' }}>
                      {divisionForm.image && (
                        <img
                          src={divisionForm.image}
                          alt="Category Preview"
                          style={{ width: '90px', height: '65px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/categories/all-fittings.jpeg';
                          }}
                        />
                      )}
                      <div style={{ flex: 1, display: 'flex', gap: '8px' }}>
                        <input
                          type="text"
                          placeholder="Image URL or upload (/categories/...)"
                          value={divisionForm.image}
                          onChange={(e) => setDivisionForm({ ...divisionForm, image: e.target.value })}
                          className="input-field"
                          style={{ flex: 1 }}
                        />
                        <label className="btn-upload-file">
                          {isUploadingImage ? 'Uploading...' : '📁 Upload Photo'}
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={(e) => handleImageFileChange(e, (url) => setDivisionForm({ ...divisionForm, image: url }))}
                          />
                        </label>
                      </div>
                    </div>
                    {/* Quick selection chips for category images */}
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' }}>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, alignSelf: 'center' }}>Presets:</span>
                      {[
                        { label: 'Mechanical', url: '/categories/mechanical-supply-division.png' },
                        { label: 'Welding & Safety', url: '/categories/welding-safety.jpg' },
                        { label: 'Power & Motors', url: '/categories/power-system.jpg' },
                        { label: 'PPE Equipment', url: '/categories/ppe-safety-equpments.jpg' },
                        { label: 'Tools & Maint.', url: '/categories/tools-maintenance.jpg' },
                        { label: 'Marine Hardware', url: '/categories/marine-division.jpg' },
                        { label: 'Steel & Structural', url: '/categories/steel-structural-materials-division.jpg' },
                        { label: 'Pipes & Fittings', url: '/categories/all-fittings.jpeg' },
                      ].map((preset, pIdx) => (
                        <button
                          key={pIdx}
                          type="button"
                          onClick={() => setDivisionForm({ ...divisionForm, image: preset.url })}
                          style={{
                            fontSize: '0.70rem',
                            padding: '3px 8px',
                            borderRadius: '4px',
                            background: divisionForm.image === preset.url ? '#2563eb' : '#f1f5f9',
                            color: divisionForm.image === preset.url ? '#ffffff' : '#334155',
                            border: '1px solid #cbd5e1',
                            cursor: 'pointer',
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Main Headline (Shown on Inner Page) *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. INDUSTRIAL MECHANICAL VALVES, PIPES & STRUCTURAL FITTINGS"
                      value={divisionForm.headline}
                      onChange={(e) => setDivisionForm({ ...divisionForm, headline: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  {/* Category SEO Title & Meta Description */}
                  <div
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: '10px',
                      padding: '16px',
                      marginBottom: '18px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>🔍 Category SEO Title &amp; Meta Description</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const catName = divisionForm.name.trim() || 'Industrial Equipment';
                          const autoTitle = `${catName} Supplier & Stockist Saudi Arabia | Orient Energy`;
                          const plainDesc = (divisionForm.descriptionText || '')
                            .replace(/<[^>]+>/g, ' ')
                            .replace(/\s+/g, ' ')
                            .trim();
                          const autoDesc = plainDesc
                            ? plainDesc.slice(0, 155)
                            : `Certified ${catName.toLowerCase()} supplied across Saudi Arabia by Orient Energy Trading Company. Request fast industrial quotes.`;
                          setDivisionForm((prev) => ({
                            ...prev,
                            seoTitle: prev.seoTitle || autoTitle.slice(0, 60),
                            metaDescription: prev.metaDescription || autoDesc.slice(0, 160),
                          }));
                        }}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '6px',
                          background: '#eff6ff',
                          color: '#2563eb',
                          border: '1px solid #bfdbfe',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        ⚡ Auto-Generate SEO
                      </button>
                    </div>

                    <div className="form-group" style={{ marginBottom: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <label style={{ margin: 0, fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
                          SEO Title (Google Search Result Title)
                        </label>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            color:
                              divisionForm.seoTitle.length >= 50 && divisionForm.seoTitle.length <= 60
                                ? '#10b981'
                                : divisionForm.seoTitle.length > 60
                                  ? '#ef4444'
                                  : '#64748b',
                          }}
                        >
                          {divisionForm.seoTitle.length}/60 chars (Optimal: 50-60)
                        </span>
                      </div>
                      <input
                        type="text"
                        placeholder="e.g. Pipe Fittings & Flanges Supplier Saudi Arabia | Orient Energy"
                        value={divisionForm.seoTitle}
                        onChange={(e) => setDivisionForm({ ...divisionForm, seoTitle: e.target.value })}
                        className="input-field"
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <label style={{ margin: 0, fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
                          SEO Meta Description
                        </label>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            color:
                              divisionForm.metaDescription.length >= 120 && divisionForm.metaDescription.length <= 160
                                ? '#10b981'
                                : divisionForm.metaDescription.length > 160
                                  ? '#ef4444'
                                  : '#64748b',
                          }}
                        >
                          {divisionForm.metaDescription.length}/160 chars (Optimal: 120-160)
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="e.g. Procure certified industrial valves, pipes, and flanges in Saudi Arabia from Orient Energy Trading Company..."
                        value={divisionForm.metaDescription}
                        onChange={(e) => setDivisionForm({ ...divisionForm, metaDescription: e.target.value })}
                        className="input-field"
                      />
                    </div>

                    <div
                      style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        padding: '10px 12px',
                      }}
                    >
                      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                        Google Search Preview
                      </div>
                      <div style={{ fontSize: '12px', color: '#202124' }}>
                        https://orientenergyco.com/products/{divisionForm.slug || 'category-slug'}
                      </div>
                      <div style={{ fontSize: '15px', color: '#1a0dab', fontWeight: 500, margin: '2px 0' }}>
                        {divisionForm.seoTitle ||
                          (divisionForm.headline
                            ? `${divisionForm.headline} — Orient Energy Trading Company`
                            : divisionForm.name
                              ? `${divisionForm.name} — Orient Energy Trading Company`
                              : 'Category SEO Title — Orient Energy Trading Company')}
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#4d5156', lineHeight: 1.45 }}>
                        {divisionForm.metaDescription ||
                          'Procure certified industrial equipment and engineering supplies across Saudi Arabia from Orient Energy Trading Company.'}
                      </div>
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: '18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                      <label style={{ fontWeight: 600, color: '#334155', margin: 0 }}>
                        Category Content &amp; SEO Rich Text (HTML / Markdown / Links)
                      </label>
                      <div style={{ display: 'inline-flex', gap: '4px', backgroundColor: '#f1f5f9', padding: '3px', borderRadius: '6px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setCategoryEditorTab('visual');
                            setTimeout(() => {
                              try {
                                if (categoryVisualEditorRef.current) {
                                  categoryVisualEditorRef.current.innerHTML = divisionForm.descriptionText || '';
                                }
                              } catch (err) {
                                console.warn('Category visual tab switch:', err);
                              }
                            }, 10);
                          }}
                          style={{
                            padding: '4px 10px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            borderRadius: '4px',
                            border: 'none',
                            backgroundColor: categoryEditorTab === 'visual' ? '#2563eb' : 'transparent',
                            color: categoryEditorTab === 'visual' ? '#ffffff' : '#64748b',
                            boxShadow: categoryEditorTab === 'visual' ? '0 1px 3px rgba(37,99,235,0.25)' : 'none',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <span>📝</span> Visual Editor
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const html = categoryVisualEditorRef.current ? categoryVisualEditorRef.current.innerHTML : divisionForm.descriptionText;
                            setDivisionForm((prev) => ({ ...prev, descriptionText: html }));
                            setCategoryEditorTab('code');
                          }}
                          style={{
                            padding: '4px 10px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            borderRadius: '4px',
                            border: 'none',
                            backgroundColor: categoryEditorTab === 'code' ? '#2563eb' : 'transparent',
                            color: categoryEditorTab === 'code' ? '#ffffff' : '#64748b',
                            boxShadow: categoryEditorTab === 'code' ? '0 1px 3px rgba(37,99,235,0.25)' : 'none',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <span>💻</span> HTML Code
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const html = categoryVisualEditorRef.current ? categoryVisualEditorRef.current.innerHTML : divisionForm.descriptionText;
                            setDivisionForm((prev) => ({ ...prev, descriptionText: html }));
                            setCategoryEditorTab('preview');
                          }}
                          style={{
                            padding: '4px 10px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            borderRadius: '4px',
                            border: 'none',
                            backgroundColor: categoryEditorTab === 'preview' ? '#20b512' : 'transparent',
                            color: categoryEditorTab === 'preview' ? '#ffffff' : '#64748b',
                            boxShadow: categoryEditorTab === 'preview' ? '0 1px 3px rgba(32,181,18,0.25)' : 'none',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <span>👁️</span> Live SEO Preview
                        </button>
                      </div>
                    </div>

                    {categoryEditorTab !== 'preview' ? (
                      <div style={{ border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden' }}>
                        {/* Rich Formatting Toolbar */}
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '8px 10px',
                            backgroundColor: '#f8fafc',
                            borderBottom: '1px solid #e2e8f0',
                          }}
                        >
                          {/* Bold */}
                          <button
                            type="button"
                            title="Bold"
                            onClick={() => executeCategoryFormat('bold', undefined, '<strong>', '</strong>', 'Bold text')}
                            style={toolbarBtnStyle}
                          >
                            <strong>B</strong>
                          </button>

                          {/* Italic */}
                          <button
                            type="button"
                            title="Italic"
                            onClick={() => executeCategoryFormat('italic', undefined, '<em>', '</em>', 'Italic text')}
                            style={{ ...toolbarBtnStyle, fontStyle: 'italic', fontWeight: 700 }}
                          >
                            I
                          </button>

                          {/* Underline */}
                          <button
                            type="button"
                            title="Underline"
                            onClick={() => executeCategoryFormat('underline', undefined, '<u>', '</u>', 'Underlined text')}
                            style={{ ...toolbarBtnStyle, textDecoration: 'underline', fontWeight: 700 }}
                          >
                            U
                          </button>

                          <div style={toolbarDividerStyle} />

                          {/* H2 */}
                          <button
                            type="button"
                            title="Heading 2"
                            onClick={() => executeCategoryFormat('formatBlock', '<h2>', '\n<h2>', '</h2>\n', 'Major Category Heading')}
                            style={toolbarBtnStyle}
                          >
                            H2
                          </button>

                          {/* H3 */}
                          <button
                            type="button"
                            title="Heading 3"
                            onClick={() => executeCategoryFormat('formatBlock', '<h3>', '\n<h3>', '</h3>\n', 'Category Subheading')}
                            style={toolbarBtnStyle}
                          >
                            H3
                          </button>

                          {/* Paragraph */}
                          <button
                            type="button"
                            title="Paragraph"
                            onClick={() => executeCategoryFormat('formatBlock', '<p>', '\n<p>', '</p>\n', 'Category paragraph description...')}
                            style={toolbarBtnStyle}
                          >
                            &para;
                          </button>

                          <div style={toolbarDividerStyle} />

                          {/* Bullet List */}
                          <button
                            type="button"
                            title="Bullet List"
                            onClick={() =>
                              executeCategoryFormat(
                                'insertUnorderedList',
                                undefined,
                                '\n<ul>\n  <li>',
                                '</li>\n  <li>Second key supply item</li>\n</ul>\n',
                                'First key supply item'
                              )
                            }
                            style={toolbarBtnStyle}
                          >
                            &bull; List
                          </button>

                          {/* Insert Link */}
                          <button
                            type="button"
                            title="Insert Link"
                            onClick={handleInsertCategoryLink}
                            style={{ ...toolbarBtnStyle, backgroundColor: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' }}
                          >
                            🔗 Link
                          </button>

                          {/* Upload Image Button */}
                          <button
                            type="button"
                            title="Upload and Insert Image from File"
                            onClick={() => categoryImageFileInputRef.current?.click()}
                            style={{
                              ...toolbarBtnStyle,
                              backgroundColor: '#2563eb',
                              borderColor: '#1d4ed8',
                              color: '#ffffff',
                              fontWeight: 700,
                            }}
                          >
                            📁 {isUploadingImage ? 'Uploading...' : 'Upload Image from File'}
                          </button>
                          <input
                            type="file"
                            ref={categoryImageFileInputRef}
                            style={{ display: 'none' }}
                            accept="image/*"
                            onChange={handleCategoryContentImageUpload}
                          />

                          {/* Insert Image URL */}
                          <button
                            type="button"
                            title="Insert Image by Web URL"
                            onClick={handleInsertCategoryImageUrl}
                            style={toolbarBtnStyle}
                          >
                            🖼️ Image URL
                          </button>
                        </div>

                        {categoryEditorTab === 'visual' ? (
                          <div
                            ref={categoryVisualEditorRef}
                            contentEditable={true}
                            suppressContentEditableWarning={true}
                            onInput={(e) => {
                              const html = (e.currentTarget as HTMLElement)?.innerHTML || '';
                              setDivisionForm((prev) => ({ ...prev, descriptionText: html }));
                            }}
                            onBlur={(e) => {
                              const html = (e.currentTarget as HTMLElement)?.innerHTML || '';
                              setDivisionForm((prev) => ({ ...prev, descriptionText: html }));
                            }}
                            onClick={(e) => {
                              const target = e.target as HTMLElement;
                              const a = target.closest('a');
                              if (a && a.href) {
                                if (confirm(`Open link in new tab?\n\nURL: ${a.href}`)) {
                                  window.open(a.href, '_blank', 'noopener,noreferrer');
                                }
                              }
                            }}
                            className="category-wysiwyg-canvas"
                            style={{
                              minHeight: '180px',
                              maxHeight: '340px',
                              overflowY: 'auto',
                              padding: '14px 16px',
                              backgroundColor: '#ffffff',
                              outline: 'none',
                              fontSize: '0.90rem',
                              lineHeight: 1.7,
                              fontFamily: 'inherit',
                              color: '#0f172a',
                              boxSizing: 'border-box',
                            }}
                          />
                        ) : (
                          <textarea
                            ref={categoryContentTextareaRef}
                            rows={6}
                            placeholder="Describe this category's products in HTML..."
                            value={divisionForm.descriptionText}
                            onChange={(e) => setDivisionForm({ ...divisionForm, descriptionText: e.target.value })}
                            style={{
                              width: '100%',
                              padding: '12px 14px',
                              border: 'none',
                              outline: 'none',
                              fontFamily: 'monospace',
                              fontSize: '0.88rem',
                              lineHeight: 1.65,
                              resize: 'vertical',
                              boxSizing: 'border-box',
                              color: '#1e293b',
                            }}
                          />
                        )}
                      </div>
                    ) : (
                      /* Live SEO Preview */
                      <div
                        style={{
                          border: '1.5px solid #20b512',
                          borderRadius: '8px',
                          padding: '16px 18px',
                          backgroundColor: '#ffffff',
                          minHeight: '160px',
                          maxHeight: '320px',
                          overflowY: 'auto',
                          boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)',
                        }}
                      >
                        <div
                          className="category-preview-html"
                          style={{
                            fontSize: '0.90rem',
                            lineHeight: 1.7,
                            color: '#1e293b',
                          }}
                          dangerouslySetInnerHTML={{
                            __html:
                              divisionForm.descriptionText ||
                              '<span style="color:#94a3b8; font-style:italic;">No description written yet. Type content or click toolbar buttons above.</span>',
                          }}
                        />
                      </div>
                    )}
                    <small style={{ color: '#64748b', fontSize: '0.74rem', marginTop: '4px', display: 'block' }}>
                      Highlight text and click Bold, Italic, Link, or Upload Image. Links will automatically render in blue with underline on the user side.
                    </small>
                  </div>
                </>
              )}



              {/* SECTION: PRODUCT RANGE & APPLICATIONS */}
              {(divisionModalTab === 'range' || divisionModalTab === 'all') && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Product Range Items (One item per line)</label>
                      <textarea
                        rows={4}
                        placeholder="Gate Valves, Globe Valves, Ball Valves&#10;Check Valves, Butterfly Valves&#10;Seamless Carbon Steel Pipes"
                        value={divisionForm.productRangeText}
                        onChange={(e) => setDivisionForm({ ...divisionForm, productRangeText: e.target.value })}
                        className="input-field"
                      />
                    </div>

                    <div className="form-group">
                      <label>Applications Items (One item per line)</label>
                      <textarea
                        rows={4}
                        placeholder="Oil & Gas Exploration & Production&#10;Petrochemical Refineries&#10;Water Desalination Plants"
                        value={divisionForm.applicationsText}
                        onChange={(e) => setDivisionForm({ ...divisionForm, applicationsText: e.target.value })}
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Filter Pills / Badges (Comma-separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. Aramco Certified, ASTM Compliant, API Spec 6D, ISO 9001"
                      value={divisionForm.pillsText}
                      onChange={(e) => setDivisionForm({ ...divisionForm, pillsText: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </>
              )}

              <div className="modal-actions">
                <button type="button" onClick={() => setShowDivisionModal(false)} className="btn-cancel">
                  Cancel
                </button>
                <button type="submit" className="btn-primary-action">
                  {editingDivision ? 'Save Category Details' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT BLOG ARTICLE ================= */}
      {showBlogModal && (
        <div className="modal-backdrop">
          <div className="modal-card modal-card-wide">
            <div className="modal-header">
              <h2>{editingBlog ? 'Edit Blog Article' : 'Add New Blog Article'}</h2>
              <button type="button" onClick={() => setShowBlogModal(false)} className="btn-close">
                &times;
              </button>
            </div>
            <form onSubmit={handleSaveBlog} className="modal-form">
              <div className="form-group">
                <label>Article Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Reliable Heavy Equipment Rental Across Saudi Arabia"
                  value={blogForm.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setBlogForm({
                      ...blogForm,
                      title: val,
                      slug: blogForm.slug || val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
                    });
                  }}
                  className="input-field"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Slug URL (/blog/[slug])</label>
                  <input
                    type="text"
                    value={blogForm.slug}
                    onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={blogForm.category}
                    onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                    className="input-field"
                  >
                    <option value="Heavy Equipment Rental">Heavy Equipment Rental</option>
                    <option value="Industrial Supply">Industrial Supply</option>
                    <option value="Engineering & Procurement">Engineering &amp; Procurement</option>
                    <option value="Safety & Quality">Safety &amp; Quality</option>
                    <option value="Marine & Offshore">Marine &amp; Offshore</option>
                    <option value="Energy & Vision 2030">Energy &amp; Vision 2030</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Subtitle / Secondary Heading</label>
                <input
                  type="text"
                  placeholder="e.g. Why Orient Energy Co. is the Go-To Heavy Equipment Rental Provider"
                  value={blogForm.subtitle}
                  onChange={(e) => setBlogForm({ ...blogForm, subtitle: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Author</label>
                  <input
                    type="text"
                    value={blogForm.author}
                    onChange={(e) => setBlogForm({ ...blogForm, author: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="form-group">
                  <label>Read Time</label>
                  <input
                    type="text"
                    placeholder="e.g. 10 Minute Read"
                    value={blogForm.readTime}
                    onChange={(e) => setBlogForm({ ...blogForm, readTime: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Featured Image (URL or Upload)</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="/blog/blog-1.jpg or upload"
                    value={blogForm.image}
                    onChange={(e) => setBlogForm({ ...blogForm, image: e.target.value })}
                    className="input-field"
                    style={{ flex: 1 }}
                  />
                  <label className="btn-upload-file">
                    {isUploadingImage ? 'Uploading...' : '📁 Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => handleImageFileChange(e, (url) => setBlogForm({ ...blogForm, image: url }))}
                    />
                  </label>
                </div>
                {blogForm.image && (
                  <div className="img-preview-row">
                    <img src={blogForm.image} alt="Preview" />
                    <span>Featured Image Preview</span>
                  </div>
                )}
              </div>

              <div className="form-group" style={{ marginBottom: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                  <label style={{ fontWeight: 700, margin: 0, fontSize: '0.90rem', color: '#1e293b' }}>
                    Article Content &amp; SEO Rich Text *
                  </label>
                  <div style={{ display: 'inline-flex', gap: '4px', backgroundColor: '#f1f5f9', padding: '3px', borderRadius: '6px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setBlogEditorTab('visual');
                        setTimeout(() => {
                          try {
                            if (blogVisualEditorRef.current) {
                              blogVisualEditorRef.current.innerHTML = blogForm.introduction || '';
                            }
                          } catch (err) {
                            console.warn('Blog visual tab switch:', err);
                          }
                        }, 10);
                      }}
                      style={{
                        padding: '4px 11px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        backgroundColor: blogEditorTab === 'visual' ? '#2563eb' : 'transparent',
                        color: blogEditorTab === 'visual' ? '#ffffff' : '#64748b',
                        boxShadow: blogEditorTab === 'visual' ? '0 1px 3px rgba(37,99,235,0.25)' : 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <span>📝</span> Visual Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const html = blogVisualEditorRef.current ? blogVisualEditorRef.current.innerHTML : blogForm.introduction;
                        setBlogForm((prev) => ({ ...prev, introduction: html }));
                        setBlogEditorTab('code');
                      }}
                      style={{
                        padding: '4px 11px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        backgroundColor: blogEditorTab === 'code' ? '#2563eb' : 'transparent',
                        color: blogEditorTab === 'code' ? '#ffffff' : '#64748b',
                        boxShadow: blogEditorTab === 'code' ? '0 1px 3px rgba(37,99,235,0.25)' : 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <span>💻</span> HTML Code
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const html = blogVisualEditorRef.current ? blogVisualEditorRef.current.innerHTML : blogForm.introduction;
                        setBlogForm((prev) => ({ ...prev, introduction: html }));
                        setBlogEditorTab('preview');
                      }}
                      style={{
                        padding: '4px 11px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        backgroundColor: blogEditorTab === 'preview' ? '#20b512' : 'transparent',
                        color: blogEditorTab === 'preview' ? '#ffffff' : '#64748b',
                        boxShadow: blogEditorTab === 'preview' ? '0 1px 3px rgba(32,181,18,0.25)' : 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <span>👁️</span> Live SEO Preview
                    </button>
                  </div>
                </div>

                {blogEditorTab !== 'preview' ? (
                  <div style={{ border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden' }}>
                    {/* Rich Formatting Toolbar */}
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '8px 10px',
                        backgroundColor: '#f8fafc',
                        borderBottom: '1px solid #e2e8f0',
                      }}
                    >
                      {/* Bold */}
                      <button
                        type="button"
                        title="Bold (Highlight text and click B)"
                        onClick={() => executeBlogFormat('bold', undefined, '<strong>', '</strong>', 'Bold text')}
                        style={toolbarBtnStyle}
                      >
                        <strong>B</strong>
                      </button>

                      {/* Italic */}
                      <button
                        type="button"
                        title="Italic (Highlight text and click I)"
                        onClick={() => executeBlogFormat('italic', undefined, '<em>', '</em>', 'Italic text')}
                        style={{ ...toolbarBtnStyle, fontStyle: 'italic', fontWeight: 700 }}
                      >
                        I
                      </button>

                      {/* Underline */}
                      <button
                        type="button"
                        title="Underline (Highlight text and click U)"
                        onClick={() => executeBlogFormat('underline', undefined, '<u>', '</u>', 'Underlined text')}
                        style={{ ...toolbarBtnStyle, textDecoration: 'underline', fontWeight: 700 }}
                      >
                        U
                      </button>

                      <div style={toolbarDividerStyle} />

                      {/* H2 */}
                      <button
                        type="button"
                        title="Heading 2 (Google Major Section)"
                        onClick={() => executeBlogFormat('formatBlock', '<h2>', '\n<h2>', '</h2>\n', 'Major Section Heading')}
                        style={toolbarBtnStyle}
                      >
                        H2
                      </button>

                      {/* H3 */}
                      <button
                        type="button"
                        title="Heading 3 (Google Subheading)"
                        onClick={() => executeBlogFormat('formatBlock', '<h3>', '\n<h3>', '</h3>\n', 'Sub-section Heading')}
                        style={toolbarBtnStyle}
                      >
                        H3
                      </button>

                      {/* Paragraph */}
                      <button
                        type="button"
                        title="Paragraph"
                        onClick={() => executeBlogFormat('formatBlock', '<p>', '\n<p>', '</p>\n', 'Article paragraph text...')}
                        style={toolbarBtnStyle}
                      >
                        &para;
                      </button>

                      <div style={toolbarDividerStyle} />

                      {/* Bullet List */}
                      <button
                        type="button"
                        title="Bullet List"
                        onClick={() =>
                          executeBlogFormat(
                            'insertUnorderedList',
                            undefined,
                            '\n<ul>\n  <li>',
                            '</li>\n  <li>Second key point</li>\n</ul>\n',
                            'First key point'
                          )
                        }
                        style={toolbarBtnStyle}
                      >
                        &bull; List
                      </button>

                      {/* Numbered List */}
                      <button
                        type="button"
                        title="Numbered List"
                        onClick={() =>
                          executeBlogFormat(
                            'insertOrderedList',
                            undefined,
                            '\n<ol>\n  <li>',
                            '</li>\n  <li>Second step</li>\n</ol>\n',
                            'First step'
                          )
                        }
                        style={toolbarBtnStyle}
                      >
                        1. List
                      </button>

                      {/* Quote */}
                      <button
                        type="button"
                        title="Blockquote"
                        onClick={() =>
                          executeBlogFormat(
                            'formatBlock',
                            '<blockquote>',
                            '\n<blockquote>',
                            '</blockquote>\n',
                            'Key industry insight or quote...'
                          )
                        }
                        style={toolbarBtnStyle}
                      >
                        &ldquo; Quote
                      </button>

                      <div style={toolbarDividerStyle} />

                      {/* Insert Link */}
                      <button
                        type="button"
                        title="Insert Real Hyperlink (select text like 'hello' and enter URL)"
                        onClick={handleInsertBlogLink}
                        style={{ ...toolbarBtnStyle, backgroundColor: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' }}
                      >
                        🔗 Link
                      </button>

                      {/* Upload Image from Computer */}
                      <button
                        type="button"
                        title="Upload photo from Computer and insert visually into article"
                        onClick={() => blogImageFileInputRef.current?.click()}
                        style={{
                          ...toolbarBtnStyle,
                          backgroundColor: '#2563eb',
                          color: '#ffffff',
                          borderColor: '#1d4ed8',
                          fontWeight: 700,
                        }}
                      >
                        📁 {isUploadingImage ? 'Uploading...' : 'Upload Image from File'}
                      </button>
                      <input
                        ref={blogImageFileInputRef}
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleBlogContentImageUpload}
                      />

                      {/* Insert Image URL */}
                      <button
                        type="button"
                        title="Insert Image by Web URL"
                        onClick={handleInsertBlogImageUrl}
                        style={toolbarBtnStyle}
                      >
                        🖼️ Image URL
                      </button>
                    </div>

                    {blogEditorTab === 'visual' ? (
                      <div
                        ref={blogVisualEditorRef}
                        contentEditable={true}
                        suppressContentEditableWarning={true}
                        onInput={(e) => {
                          const html = (e.currentTarget as HTMLElement)?.innerHTML || '';
                          setBlogForm((prev) => ({ ...prev, introduction: html }));
                        }}
                        onBlur={(e) => {
                          const html = (e.currentTarget as HTMLElement)?.innerHTML || '';
                          setBlogForm((prev) => ({ ...prev, introduction: html }));
                        }}
                        onClick={(e) => {
                          const target = e.target as HTMLElement;
                          const a = target.closest('a');
                          if (a && a.href) {
                            if (confirm(`Open link in new tab?\n\nURL: ${a.href}`)) {
                              window.open(a.href, '_blank', 'noopener,noreferrer');
                            }
                          }
                        }}
                        className="blog-wysiwyg-canvas"
                        style={{
                          minHeight: '260px',
                          maxHeight: '460px',
                          overflowY: 'auto',
                          padding: '16px 18px',
                          backgroundColor: '#ffffff',
                          outline: 'none',
                          fontSize: '0.94rem',
                          lineHeight: 1.8,
                          fontFamily: "'Poppins', sans-serif",
                          color: '#0f172a',
                          boxSizing: 'border-box',
                        }}
                      />
                    ) : (
                      <textarea
                        ref={blogContentTextareaRef}
                        rows={10}
                        required
                        placeholder="Write your article body here in HTML..."
                        value={blogForm.introduction}
                        onChange={(e) => setBlogForm({ ...blogForm, introduction: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '12px 14px',
                          border: 'none',
                          outline: 'none',
                          fontSize: '0.88rem',
                          lineHeight: 1.7,
                          fontFamily: 'monospace',
                          color: '#0f172a',
                          backgroundColor: '#ffffff',
                          boxSizing: 'border-box',
                          resize: 'vertical',
                        }}
                      />
                    )}
                  </div>
                ) : (
                  /* Live SEO Preview */
                  <div
                    style={{
                      border: '1.5px solid #20b512',
                      borderRadius: '8px',
                      padding: '18px 20px',
                      backgroundColor: '#ffffff',
                      minHeight: '260px',
                      maxHeight: '460px',
                      overflowY: 'auto',
                      boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)',
                    }}
                  >
                    <div style={{ fontSize: '0.74rem', color: '#16a34a', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
                      ✔ Google SEO Article Content Preview (Live Website Styling)
                    </div>
                    {blogForm.introduction ? (
                      <div
                        className="blog-wysiwyg-canvas"
                        style={{ fontSize: '0.92rem', lineHeight: 1.8, color: '#334155' }}
                        dangerouslySetInnerHTML={{ __html: blogForm.introduction }}
                      />
                    ) : (
                      <span style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '0.84rem' }}>
                        No content written yet. Switch to &quot;Visual Editor&quot; to draft your article with live bold, italics, links, and photos.
                      </span>
                    )}
                  </div>
                )}
                <span style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '6px', display: 'block' }}>
                  Tip: In Visual Editor, highlight text and click <strong>B</strong> or <em>I</em> for real-time bold &amp; italic. Click <strong>🔗 Link</strong> to turn any word (e.g. &quot;hello&quot;) into a real clickable link, and <strong>📁 Upload Image from File</strong> to insert real pictures directly from your computer.
                </span>
              </div>

              {/* Fleet & Services Points */}
              <div className="inner-section-box">
                <div className="inner-section-head">
                  <label style={{ fontWeight: 700 }}>Key Capabilities / Fleet Bullet Points</label>
                  <button
                    type="button"
                    onClick={() =>
                      setBlogForm({
                        ...blogForm,
                        fleetPoints: [...(blogForm.fleetPoints || []), { label: '', text: '' }],
                      })
                    }
                    className="btn-add-inline"
                  >
                    + Add Point
                  </button>
                </div>
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <input
                    type="text"
                    placeholder="Section Title (e.g. Fleet and Services:)"
                    value={blogForm.fleetTitle || ''}
                    onChange={(e) => setBlogForm({ ...blogForm, fleetTitle: e.target.value })}
                    className="input-field"
                  />
                </div>
                {(blogForm.fleetPoints || []).map((pt, idx) => (
                  <div key={idx} className="subcat-row">
                    <input
                      type="text"
                      placeholder="Label (e.g. Extensive Fleet)"
                      value={pt?.label ?? ''}
                      onChange={(e) => {
                        const updated = [...(blogForm.fleetPoints || [])];
                        updated[idx] = { ...updated[idx], label: e.target.value };
                        setBlogForm({ ...blogForm, fleetPoints: updated });
                      }}
                      className="input-field"
                      style={{ width: '200px' }}
                    />
                    <input
                      type="text"
                      placeholder="Description text..."
                      value={pt?.text ?? ''}
                      onChange={(e) => {
                        const updated = [...(blogForm.fleetPoints || [])];
                        updated[idx] = { ...updated[idx], text: e.target.value };
                        setBlogForm({ ...blogForm, fleetPoints: updated });
                      }}
                      className="input-field"
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updated = (blogForm.fleetPoints || []).filter((_, i) => i !== idx);
                        setBlogForm({ ...blogForm, fleetPoints: updated });
                      }}
                      className="btn-remove-inline"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              {/* Why Choose Points */}
              <div className="inner-section-box">
                <div className="inner-section-head">
                  <label style={{ fontWeight: 700 }}>Why Choose Us Highlights</label>
                  <button
                    type="button"
                    onClick={() =>
                      setBlogForm({
                        ...blogForm,
                        whyChoosePoints: [...(blogForm.whyChoosePoints || []), ''],
                      })
                    }
                    className="btn-add-inline"
                  >
                    + Add Highlight
                  </button>
                </div>
                {(blogForm.whyChoosePoints || []).map((pt, idx) => (
                  <div key={idx} className="subcat-row">
                    <input
                      type="text"
                      placeholder="e.g. ISO-certified operations and SAP-driven management."
                      value={typeof pt === 'string' ? pt : String(pt ?? '')}
                      onChange={(e) => {
                        const updated = [...(blogForm.whyChoosePoints || [])];
                        updated[idx] = e.target.value;
                        setBlogForm({ ...blogForm, whyChoosePoints: updated });
                      }}
                      className="input-field"
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updated = (blogForm.whyChoosePoints || []).filter((_, i) => i !== idx);
                        setBlogForm({ ...blogForm, whyChoosePoints: updated });
                      }}
                      className="btn-remove-inline"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              <div className="form-group">
                <label>Conclusion *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Closing thoughts and call to action..."
                  value={blogForm.conclusion}
                  onChange={(e) => setBlogForm({ ...blogForm, conclusion: e.target.value })}
                  className="input-field"
                />
              </div>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={blogForm.isPublished}
                  onChange={(e) => setBlogForm({ ...blogForm, isPublished: e.target.checked })}
                />
                <span>Publish Immediately to Website</span>
              </label>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowBlogModal(false)} className="btn-cancel">
                  Cancel
                </button>
                <button type="submit" className="btn-primary-action">
                  {editingBlog ? 'Save Article Changes' : 'Publish Blog Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BRAND MODAL (Clean Centered Popup - Only Category & Logo) */}
      {showBrandModal && (
        <div
          className="modal-backdrop"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.70)',
            backdropFilter: 'blur(5px)',
            WebkitBackdropFilter: 'blur(5px)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowBrandModal(false);
          }}
        >
          <div
            className="modal-card"
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '480px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid #e2e8f0',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              margin: 'auto',
            }}
          >
            <div
              className="modal-header"
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid #f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  {editingBrand ? 'Edit Brand Logo' : 'Add Brand Logo'}
                </h2>
                <span style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px', display: 'block' }}>
                  Select the category and upload the logo image.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowBrandModal(false)}
                className="btn-close"
                style={{
                  background: '#f1f5f9',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  fontSize: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#64748b',
                  lineHeight: 1,
                }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveBrand} className="modal-form" style={{ padding: '24px' }}>
              {/* Field 1: Brand Category */}
              <div className="form-group" style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: '#0f172a', marginBottom: '6px' }}>
                  Brand Category *
                </label>
                <select
                  value={brandForm.category}
                  onChange={(e) => setBrandForm({ ...brandForm, category: e.target.value as any })}
                  className="input-field"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.88rem',
                    backgroundColor: '#ffffff',
                    color: '#0f172a',
                    fontWeight: 500,
                  }}
                >
                  <option value="bearings">Bearings (Rotating &amp; Precision Equipment)</option>
                  <option value="filterings">Filterings (Industrial &amp; Hydraulic Filters)</option>
                  <option value="general">General Brands (All Brands Grid)</option>
                </select>
              </div>

              {/* Field 2: Brand Logo Image (Upload + URL) */}
              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, color: '#0f172a', marginBottom: '6px' }}>
                  Brand Logo Image *
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="text"
                    required
                    placeholder="e.g. /brands/skf-logo.svg or upload below"
                    value={brandForm.logo}
                    onChange={(e) => {
                      const val = e.target.value;
                      setBrandForm((prev) => ({
                        ...prev,
                        logo: val,
                        name: prev.name || extractBrandNameFromUrl(val),
                      }));
                    }}
                    className="input-field"
                    style={{ flex: 1, padding: '10px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                  />
                  <label
                    style={{
                      background: '#0b7a3d',
                      color: '#ffffff',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <span>{isUploadingImage ? 'Uploading...' : '📁 Upload Logo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      disabled={isUploadingImage}
                      onChange={(e) =>
                        handleImageFileChange(e, (url) => {
                          setBrandForm((prev) => ({
                            ...prev,
                            logo: url,
                            name: prev.name || extractBrandNameFromUrl(url),
                          }));
                        })
                      }
                    />
                  </label>
                </div>
              </div>

              {/* Logo Live Preview */}
              {brandForm.logo && (
                <div
                  style={{
                    padding: '16px',
                    background: '#f8fafc',
                    border: '1.5px dashed #cbd5e1',
                    borderRadius: '10px',
                    textAlign: 'center',
                    marginBottom: '18px',
                  }}
                >
                  <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
                    Logo Live Preview
                  </div>
                  <div style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img
                      src={brandForm.logo}
                      alt="Brand preview"
                      style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/categories/all-fittings.jpeg';
                      }}
                    />
                  </div>
                </div>
              )}

              <div
                className="modal-actions"
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '10px',
                  marginTop: '10px',
                  paddingTop: '16px',
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowBrandModal(false)}
                  className="btn-cancel"
                  style={{
                    padding: '9px 18px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#475569',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary-action"
                  style={{
                    padding: '9px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#005ea6',
                    color: '#ffffff',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  {editingBrand ? 'Save Brand Logo' : 'Add Brand Logo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Styles */}
      <style jsx>{`
        .admin-wrapper {
          min-height: 100vh;
          background-color: #f8fafc;
          display: flex;
          flex-direction: column;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        }

        .admin-toast {
          position: fixed;
          bottom: 24px;
          right: 24px;
          background: #0f172a;
          color: #ffffff;
          padding: 12px 22px;
          border-radius: 8px;
          font-size: 0.88rem;
          font-weight: 500;
          z-index: 200000;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
          animation: slideUp 0.25s ease;
        }

        @keyframes slideUp {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .admin-header {
          height: 64px;
          background-color: #ffffff;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .mobile-toggle {
          display: none;
          background: none;
          border: 1px solid #e2e8f0;
          padding: 6px 10px;
          border-radius: 6px;
          font-size: 1.2rem;
          cursor: pointer;
        }

        .portal-badge {
          background-color: #e0e7ff;
          color: #2e3191;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          padding: 4px 10px;
          border-radius: 6px;
          text-transform: uppercase;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .live-site-link {
          font-size: 0.84rem;
          color: #2e3191;
          font-weight: 600;
          text-decoration: none;
          padding: 6px 12px;
          border-radius: 6px;
          background-color: #f1f5f9;
          transition: background 0.2s;
        }

        .live-site-link:hover {
          background-color: #e2e8f0;
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #2e3191;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.82rem;
        }

        .user-info {
          display: flex;
          flex-direction: column;
          line-height: 1.2;
        }

        .user-name {
          font-size: 0.84rem;
          font-weight: 600;
          color: #0f172a;
        }

        .user-email {
          font-size: 0.72rem;
          color: #64748b;
        }

        .btn-logout {
          background: none;
          border: 1px solid #e2e8f0;
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 0.80rem;
          font-weight: 600;
          color: #ef4444;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-logout:hover {
          background-color: #fee2e2;
        }

        .admin-body {
          display: flex;
          flex: 1;
        }

        .admin-sidebar {
          width: 250px;
          background-color: #ffffff;
          border-right: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px 14px;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px 14px;
          border-radius: 8px;
          border: none;
          background: none;
          color: #475569;
          font-size: 0.88rem;
          font-weight: 500;
          cursor: pointer;
          text-align: left;
          width: 100%;
          transition: all 0.2s;
        }

        .nav-item:hover {
          background-color: #f1f5f9;
          color: #0f172a;
        }

        .nav-item.active {
          background-color: #2e3191;
          color: #ffffff;
          font-weight: 600;
        }

        .nav-icon {
          font-size: 1.05rem;
        }

        .badge-count {
          margin-left: auto;
          background: #e2e8f0;
          color: #334155;
          font-size: 0.70rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 9999px;
        }

        .nav-item.active .badge-count {
          background: rgba(255, 255, 255, 0.25);
          color: #ffffff;
        }

        .system-status {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.76rem;
          color: #64748b;
          padding: 10px 8px;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #22c55e;
        }

        .admin-content {
          flex: 1;
          padding: 28px 32px;
          max-width: 1400px;
        }

        .page-heading {
          margin-bottom: 24px;
        }

        .page-heading h1 {
          font-size: 1.6rem;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 4px;
        }

        .page-heading p {
          font-size: 0.88rem;
          color: #64748b;
        }

        .flex-between {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 14px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }

        .stat-card {
          background: #ffffff;
          padding: 20px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
        }

        .stat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .stat-label {
          font-size: 0.82rem;
          font-weight: 600;
          color: #64748b;
        }

        .stat-icon-wrap {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.95rem;
        }

        .stat-val {
          font-size: 1.85rem;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 4px;
        }

        .stat-hint {
          font-size: 0.76rem;
          color: #94a3b8;
        }

        .panel-box {
          background: #ffffff;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
        }

        .panel-head {
          padding: 18px 24px;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .panel-head h2 {
          font-size: 1.1rem;
          font-weight: 600;
          color: #0f172a;
        }

        .btn-link {
          background: none;
          border: none;
          color: #2e3191;
          font-weight: 600;
          font-size: 0.84rem;
          cursor: pointer;
        }

        .filter-bar {
          display: flex;
          gap: 12px;
          margin-bottom: 18px;
          flex-wrap: wrap;
        }

        .search-input {
          flex: 1;
          min-width: 240px;
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #cbd5e1;
          font-size: 0.88rem;
          outline: none;
        }

        .filter-select {
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          font-size: 0.88rem;
          cursor: pointer;
          outline: none;
        }

        .table-wrapper {
          overflow-x: auto;
          width: 100%;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.86rem;
        }

        .data-table th {
          background: #f8fafc;
          padding: 12px 18px;
          font-weight: 600;
          color: #475569;
          border-bottom: 1px solid #e2e8f0;
          white-space: nowrap;
        }

        .data-table td {
          padding: 14px 18px;
          border-bottom: 1px solid #f1f5f9;
          color: #334155;
          vertical-align: middle;
        }

        .thumb-box {
          width: 48px;
          height: 48px;
          background: #f8fafc;
          border-radius: 6px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e2e8f0;
        }

        .thumb-box img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }

        .blog-thumb-box {
          width: 64px;
          height: 44px;
          border-radius: 6px;
          overflow: hidden;
          background: #0f172a;
        }

        .blog-thumb-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .cell-sub {
          font-size: 0.76rem;
          color: #64748b;
          margin-top: 3px;
        }

        .pill-division {
          display: inline-block;
          background: #eff6ff;
          color: #1d4ed8;
          font-size: 0.74rem;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: 6px;
        }

        .status-pill {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: 9999px;
          text-transform: capitalize;
        }

        .status-pill.new {
          background: #fef3c7;
          color: #92400e;
        }
        .status-pill.contacted {
          background: #e0e7ff;
          color: #3730a3;
        }
        .status-pill.quoted {
          background: #dcfce7;
          color: #166534;
        }
        .status-pill.closed {
          background: #f1f5f9;
          color: #64748b;
        }

        .select-status {
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 0.78rem;
          border: 1px solid #cbd5e1;
          font-weight: 600;
          cursor: pointer;
        }

        .action-buttons-wrap {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .btn-edit-action {
          background: #f1f5f9;
          border: 1px solid #cbd5e1;
          color: #0f172a;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 0.76rem;
          font-weight: 600;
          cursor: pointer;
        }

        .btn-edit-action:hover {
          background: #e2e8f0;
        }

        .btn-view-live {
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          color: #1d4ed8;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 0.76rem;
          font-weight: 600;
          text-decoration: none;
        }

        .btn-wa-action {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background-color: #25d366;
          color: #ffffff;
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 0.76rem;
          font-weight: 600;
          text-decoration: none;
          white-space: nowrap;
        }

        .btn-wa-action:hover {
          background-color: #1ebe5d;
        }

        .btn-delete {
          background: none;
          border: 1px solid #fecaca;
          color: #dc2626;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 0.76rem;
          cursor: pointer;
        }

        .btn-delete:hover {
          background: #fef2f2;
        }

        .btn-primary-action {
          background-color: #2e3191;
          color: #ffffff;
          padding: 10px 20px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.88rem;
          border: none;
          cursor: pointer;
          transition: background 0.2s;
        }

        .btn-primary-action:hover {
          background-color: #1f2268;
        }

        .divisions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 20px;
        }

        .division-card {
          background: #ffffff;
          padding: 22px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
        }

        .division-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 8px;
        }

        .division-card-header h3 {
          font-size: 1.05rem;
          font-weight: 700;
          color: #0f172a;
        }

        .div-headline-badge {
          font-size: 0.72rem;
          font-weight: 600;
          color: #2e3191;
          background: #e0e7ff;
          padding: 4px 8px;
          border-radius: 6px;
          margin-bottom: 10px;
          text-transform: uppercase;
        }

        .count-pill {
          background: #f1f5f9;
          color: #475569;
          font-size: 0.72rem;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: 6px;
          white-space: nowrap;
        }

        .division-card p {
          font-size: 0.84rem;
          color: #64748b;
          line-height: 1.55;
          margin-bottom: 18px;
        }

        .division-card-actions {
          margin-top: auto;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .btn-edit-div {
          width: 100%;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          color: #0f172a;
          padding: 9px;
          border-radius: 8px;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-edit-div:hover {
          background: #e2e8f0;
        }

        .div-link {
          color: #2e3191;
          font-weight: 600;
          font-size: 0.82rem;
          text-decoration: none;
          text-align: center;
        }

        .settings-form {
          padding: 28px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        /* Modals */
        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          z-index: 1000;
          backdrop-filter: blur(2px);
        }

        .modal-card {
          background: #ffffff;
          border-radius: 14px;
          width: 100%;
          max-width: 520px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 28px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);
        }

        .modal-card-wide {
          max-width: 720px;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
          border-bottom: 1px solid #f1f5f9;
          padding-bottom: 12px;
        }

        .modal-header h2 {
          font-size: 1.25rem;
          font-weight: 700;
          color: #0f172a;
          margin: 0;
        }

        .modal-subtitle {
          font-size: 0.78rem;
          color: #64748b;
          margin-top: 2px;
        }

        .btn-close {
          background: none;
          border: none;
          font-size: 1.6rem;
          cursor: pointer;
          color: #64748b;
          line-height: 1;
        }

        .modal-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .btn-upload-file {
          background: #f1f5f9;
          border: 1px solid #cbd5e1;
          padding: 10px 14px;
          border-radius: 8px;
          font-size: 0.84rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .btn-upload-file:hover {
          background: #e2e8f0;
        }

        .img-preview-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 8px;
          background: #f8fafc;
          padding: 8px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }

        .img-preview-row img {
          width: 50px;
          height: 40px;
          object-fit: contain;
          background: #ffffff;
          border-radius: 4px;
        }

        .img-preview-row span {
          font-size: 0.78rem;
          color: #64748b;
        }

        .inner-section-box {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 16px;
        }

        .inner-section-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .btn-add-inline {
          background: #e0e7ff;
          color: #2e3191;
          border: none;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 0.76rem;
          font-weight: 700;
          cursor: pointer;
        }

        .subcat-row {
          display: flex;
          gap: 8px;
          margin-bottom: 8px;
          align-items: center;
        }

        .btn-remove-inline {
          background: #fee2e2;
          color: #dc2626;
          border: none;
          width: 28px;
          height: 28px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 700;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.86rem;
          font-weight: 500;
          color: #334155;
          cursor: pointer;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 14px;
          border-top: 1px solid #f1f5f9;
          padding-top: 14px;
        }

        .btn-cancel {
          background: none;
          border: 1px solid #cbd5e1;
          padding: 9px 18px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.88rem;
          font-weight: 600;
          color: #475569;
        }

        /* ---------------- PRETTY PRODUCT MODAL (2-COLUMN ARCHITECTURE) ---------------- */
        .modal-card-xlarge {
          max-width: 1120px !important;
          width: 96% !important;
          max-height: 94vh !important;
          padding: 0 !important;
          background: #ffffff !important;
          border-radius: 16px !important;
          box-shadow: 0 30px 70px -15px rgba(15, 23, 42, 0.45) !important;
          border: 1px solid #cbd5e1 !important;
          display: flex !important;
          flex-direction: column !important;
          overflow: hidden !important;
        }

        .modal-header-sticky {
          padding: 20px 28px;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #ffffff;
          position: sticky;
          top: 0;
          z-index: 20;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }

        .modal-form-wrapper {
          display: flex;
          flex-direction: column;
          overflow: hidden;
          flex: 1;
        }

        .modal-body-scroll {
          padding: 24px 28px;
          overflow-y: auto;
          flex: 1;
          background: #f8fafc;
        }

        .modal-footer-sticky {
          padding: 16px 28px;
          border-top: 1px solid #e2e8f0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #ffffff;
          position: sticky;
          bottom: 0;
          z-index: 20;
          box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.03);
        }

        .modal-form-grid {
          display: grid;
          grid-template-columns: 460px 1fr;
          gap: 28px;
          align-items: start;
        }

        .live-preview-link {
          font-size: 0.74rem;
          font-weight: 700;
          color: #2e3191;
          background: #eef2ff;
          border: 1px solid #c7d2fe;
          padding: 3px 10px;
          border-radius: 6px;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          transition: all 0.18s ease;
        }

        .live-preview-link:hover {
          background: #2e3191;
          color: #ffffff;
        }

        /* ---------------- LEFT COLUMN: PHOTO STUDIO ---------------- */
        .modal-photo-col {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .section-badge-header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding-bottom: 8px;
          border-bottom: 1.5px solid #e2e8f0;
        }

        .section-badge-num {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #2e3191;
          color: #ffffff;
          font-size: 0.76rem;
          font-weight: 800;
          box-shadow: 0 2px 6px rgba(46, 49, 145, 0.3);
        }

        .section-badge-header h3 {
          font-size: 0.95rem;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }

        /* Current Active Photo Card */
        .current-photo-card {
          background: #ffffff;
          border-radius: 14px;
          border: 1.5px solid #cbd5e1;
          padding: 16px;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.05);
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .photo-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .photo-status-badge {
          font-size: 0.74rem;
          font-weight: 700;
          color: #15803d;
          background: #dcfce7;
          border: 1px solid #bbf7d0;
          padding: 3px 10px;
          border-radius: 20px;
          letter-spacing: 0.02em;
        }

        .photo-path-hint {
          font-size: 0.72rem;
          color: #64748b;
          font-family: monospace;
          max-width: 190px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          background: #f1f5f9;
          padding: 2px 8px;
          border-radius: 4px;
        }

        .main-photo-frame {
          width: 100%;
          height: 220px;
          background: radial-gradient(circle, #ffffff 60%, #f1f5f9 100%);
          border: 1.5px dashed #94a3b8;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          position: relative;
        }

        .main-photo-frame img {
          max-width: 92%;
          max-height: 92%;
          object-fit: contain;
          transition: transform 0.22s ease;
        }

        .main-photo-frame:hover img {
          transform: scale(1.04);
        }

        .no-image-placeholder {
          font-size: 0.85rem;
          color: #94a3b8;
          font-weight: 600;
        }

        /* Big Real Photo Upload Button */
        .btn-upload-real-photo {
          display: flex;
          align-items: center;
          gap: 14px;
          background: linear-gradient(135deg, #1e40af 0%, #2e3191 100%);
          color: #ffffff;
          padding: 13px 18px;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 14px rgba(30, 64, 175, 0.25);
          border: 1px solid #1e3a8a;
          user-select: none;
        }

        .btn-upload-real-photo:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 22px rgba(30, 64, 175, 0.35);
          background: linear-gradient(135deg, #1d4ed8 0%, #3730a3 100%);
        }

        .upload-icon {
          font-size: 1.5rem;
          line-height: 1;
        }

        .upload-text-wrap {
          display: flex;
          flex-direction: column;
          gap: 2px;
          text-align: left;
        }

        .upload-text-wrap strong {
          font-size: 0.88rem;
          font-weight: 700;
        }

        .upload-text-wrap span {
          font-size: 0.72rem;
          opacity: 0.90;
        }

        .manual-path-row {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .input-compact {
          font-size: 0.76rem !important;
          padding: 8px 12px !important;
          font-family: monospace;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
        }

        .btn-reset-sample {
          background: #e2e8f0;
          color: #334155;
          border: 1px solid #cbd5e1;
          padding: 8px 14px;
          border-radius: 6px;
          font-size: 0.76rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.15s ease;
        }

        .btn-reset-sample:hover {
          background: #cbd5e1;
          color: #0f172a;
        }

        /* ---------------- EXISTING STATIC IMAGES VISUAL PICKER ---------------- */
        .static-picker-section {
          background: #ffffff;
          border: 1.5px solid #cbd5e1;
          border-radius: 14px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
        }

        .static-picker-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .static-division-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .static-div-tab {
          background: #f1f5f9;
          color: #475569;
          border: 1px solid #e2e8f0;
          padding: 5px 11px;
          border-radius: 18px;
          font-size: 0.72rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .static-div-tab:hover {
          background: #e2e8f0;
          color: #0f172a;
        }

        .static-div-tab.active {
          background: #2e3191;
          color: #ffffff;
          border-color: #2e3191;
          box-shadow: 0 2px 6px rgba(46, 49, 145, 0.25);
        }

        .static-images-scroll-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 9px;
          max-height: 250px;
          overflow-y: auto;
          padding: 6px;
          background: #f8fafc;
          border-radius: 10px;
          border: 1.5px solid #e2e8f0;
        }

        .static-thumbnail-card {
          background: #ffffff;
          border: 1.5px solid #e2e8f0;
          border-radius: 9px;
          padding: 6px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          transition: all 0.18s ease;
          position: relative;
        }

        .static-thumbnail-card:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.22);
          transform: translateY(-2px);
        }

        .static-thumbnail-card.is-selected {
          border-color: #16a34a;
          background: #f0fdf4;
          box-shadow: 0 0 0 2.5px rgba(22, 163, 74, 0.4);
        }

        .thumb-img-wrapper {
          width: 100%;
          height: 66px;
          background: #ffffff;
          border: 1px solid #f1f5f9;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          position: relative;
        }

        .thumb-img-wrapper img {
          max-width: 90%;
          max-height: 90%;
          object-fit: contain;
        }

        .selected-badge {
          position: absolute;
          top: 3px;
          right: 3px;
          background: #16a34a;
          color: #ffffff;
          font-size: 0.60rem;
          font-weight: 800;
          padding: 2px 6px;
          border-radius: 10px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.25);
        }

        .thumb-item-name {
          font-size: 0.68rem;
          font-weight: 600;
          color: #334155;
          text-align: center;
          line-height: 1.2;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        /* Inner Page Gallery Box */
        .gallery-section-box {
          background: #ffffff;
          border: 1.5px solid #cbd5e1;
          border-radius: 14px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
        }

        .gallery-box-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .btn-add-gallery-file {
          background: #e0e7ff;
          color: #2e3191;
          font-size: 0.74rem;
          font-weight: 700;
          padding: 5px 12px;
          border-radius: 6px;
          cursor: pointer;
          border: 1px solid #c7d2fe;
          transition: all 0.15s ease;
        }

        .btn-add-gallery-file:hover {
          background: #2e3191;
          color: #ffffff;
        }

        /* ---------------- RIGHT COLUMN: PRODUCT INFO & CARDS ---------------- */
        .modal-info-col {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .info-section-card {
          background: #ffffff;
          border: 1.5px solid #cbd5e1;
          border-radius: 14px;
          padding: 18px;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.04);
        }

        .input-lg {
          font-size: 1rem !important;
          font-weight: 600 !important;
          padding: 12px 14px !important;
          border: 1.5px solid #cbd5e1 !important;
          border-radius: 8px !important;
        }

        .checkbox-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #f1f5f9;
          border: 1.5px solid #cbd5e1;
          padding: 9px 18px;
          border-radius: 20px;
          font-size: 0.84rem;
          font-weight: 600;
          color: #334155;
          cursor: pointer;
          transition: all 0.15s ease;
          user-select: none;
        }

        .checkbox-pill:hover {
          background: #e2e8f0;
          border-color: #94a3b8;
        }

        .checkbox-pill input[type="checkbox"] {
          width: 17px;
          height: 17px;
          accent-color: #2e3191;
          cursor: pointer;
        }

        .btn-save-product-primary {
          background: linear-gradient(135deg, #15803d 0%, #16a34a 100%);
          color: #ffffff;
          font-size: 0.94rem;
          font-weight: 700;
          padding: 11px 26px;
          border-radius: 8px;
          border: 1px solid #166534;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(22, 163, 74, 0.28);
          transition: all 0.18s ease;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .btn-save-product-primary:hover {
          background: linear-gradient(135deg, #166534 0%, #15803d 100%);
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(22, 163, 74, 0.38);
        }

        /* ---------------- CATALOG TABLE & DIVISION PILLS BAR ---------------- */
        .division-pills-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 16px;
          padding: 12px 16px;
          background: #ffffff;
          border: 1.5px solid #cbd5e1;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
        }

        .div-filter-pill {
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          color: #475569;
          padding: 7px 15px;
          border-radius: 20px;
          font-size: 0.80rem;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.15s ease;
        }

        .div-filter-pill:hover {
          background: #f1f5f9;
          color: #0f172a;
          border-color: #94a3b8;
        }

        .div-filter-pill.active {
          background: #2e3191;
          color: #ffffff;
          border-color: #2e3191;
          box-shadow: 0 2px 8px rgba(46, 49, 145, 0.25);
        }

        .div-filter-pill .pill-count {
          background: rgba(0, 0, 0, 0.08);
          color: inherit;
          padding: 1px 7px;
          border-radius: 10px;
          font-size: 0.72rem;
          font-weight: 700;
        }

        .div-filter-pill.active .pill-count {
          background: rgba(255, 255, 255, 0.25);
        }

        .product-table-thumb {
          width: 70px;
          height: 70px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          padding: 4px;
        }

        .product-table-thumb img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }

        .cat-tag-pill {
          background: #f1f5f9;
          color: #475569;
          font-size: 0.72rem;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 4px;
          border: 1px solid #e2e8f0;
        }

        .btn-edit-product-prominent {
          background: #eef2ff;
          color: #2e3191;
          border: 1.5px solid #c7d2fe;
          font-size: 0.78rem;
          font-weight: 700;
          padding: 7px 14px;
          border-radius: 6px;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.18s ease;
        }

        .btn-edit-product-prominent:hover {
          background: #2e3191;
          color: #ffffff;
          border-color: #2e3191;
          box-shadow: 0 3px 10px rgba(46, 49, 145, 0.25);
        }

        .btn-view-live {
          background: #f8fafc;
          color: #0284c7;
          border: 1px solid #bae6fd;
          font-size: 0.78rem;
          font-weight: 700;
          padding: 7px 11px;
          border-radius: 6px;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          transition: all 0.15s ease;
        }

        .btn-view-live:hover {
          background: #e0f2fe;
          color: #0369a1;
        }

        .action-buttons-wrap {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        /* ================= 13 MECHANICAL PRODUCTS VIEW ================= */
        .mechanical-view {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .btn-live-mechanical {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 10px 18px;
          background: #ffffff;
          border: 1.5px solid #2563eb;
          color: #2563eb;
          border-radius: 8px;
          font-weight: 700;
          font-size: 0.88rem;
          text-decoration: none;
          transition: all 0.18s ease;
          box-shadow: 0 2px 6px rgba(37, 99, 235, 0.1);
        }

        .btn-live-mechanical:hover {
          background: #2563eb;
          color: #ffffff;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
        }

        .mech-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }

        @media (max-width: 1200px) {
          .mech-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        .pill-division {
          background: #eef2ff;
          color: #4338ca;
          font-weight: 500;
          font-size: 0.74rem;
          padding: 4px 12px;
          border-radius: 9999px;
          border: 1px solid #e0e7ff;
          letter-spacing: 0.02em;
          display: inline-block;
        }

        .pill-live-status {
          background: #ecfdf5;
          color: #047857;
          font-weight: 400;
          font-size: 0.74rem;
          padding: 4px 12px;
          border-radius: 9999px;
          border: 1px solid #d1fae5;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .live-dot-pulse {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #10b981;
          box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
        }

        .btn-live-mechanical {
          background: #ffffff;
          color: #334155;
          border: 1px solid #e2e8f0;
          font-weight: 400;
          font-size: 0.82rem;
          padding: 8px 16px;
          border-radius: 9999px;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          text-decoration: none;
        }

        .btn-live-mechanical:hover {
          background: #f8fafc;
          color: #0f172a;
          border-color: #cbd5e1;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
        }

        .mech-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }

        @media (max-width: 1200px) {
          .mech-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .mech-grid {
            grid-template-columns: 1fr;
          }
        }

        .mech-card {
          background: #ffffff;
          border: 1px solid #eef2f6;
          border-radius: 18px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
        }

        .mech-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 16px 32px -8px rgba(15, 23, 42, 0.08);
          border-color: #cbd5e1;
        }

        .mech-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 18px;
          background: #ffffff;
          border-bottom: 1px solid #f8fafc;
        }

        .mech-badge-num {
          background: #f1f5f9;
          color: #475569;
          font-size: 0.70rem;
          font-weight: 500;
          padding: 3px 10px;
          border-radius: 9999px;
          letter-spacing: 0.03em;
          border: 1px solid #e2e8f0;
        }

        .mech-badge-live {
          color: #059669;
          font-size: 0.72rem;
          font-weight: 400;
          text-decoration: none;
          background: #ecfdf5;
          padding: 3px 10px;
          border-radius: 9999px;
          border: 1px solid #a7f3d0;
          transition: all 0.15s ease;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .mech-badge-live:hover {
          background: #d1fae5;
          color: #047857;
        }

        .mech-img-frame {
          height: 180px;
          background: linear-gradient(180deg, #fbfcfe 0%, #f1f5f9 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          position: relative;
          overflow: hidden;
          margin: 0 16px;
          border-radius: 12px;
          border: 1px solid #f1f5f9;
        }

        .mech-img {
          max-width: 85%;
          max-height: 135px;
          object-fit: contain;
          filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.05));
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .mech-card:hover .mech-img {
          transform: scale(1.06);
        }

        .mech-card-content {
          padding: 16px 18px 14px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .mech-category-label {
          font-size: 0.68rem;
          font-weight: 500;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 4px;
        }

        .mech-title {
          font-size: 1.02rem;
          font-weight: 600;
          color: #0f172a;
          margin: 0 0 6px 0;
          line-height: 1.35;
          letter-spacing: -0.01em;
        }

        .mech-description {
          font-size: 0.80rem;
          font-weight: 300;
          color: #64748b;
          line-height: 1.55;
          margin: 0 0 14px 0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .mech-specs-badge {
          font-size: 0.70rem;
          font-weight: 400;
          color: #475569;
          background: #f8fafc;
          padding: 3px 8px;
          border-radius: 6px;
          border: 1px solid #e2e8f0;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .mech-card-actions {
          display: flex;
          gap: 8px;
          padding: 14px 18px;
          background: #ffffff;
          border-top: 1px solid #f8fafc;
        }

        .btn-mech-primary {
          flex: 1;
          background: #0f172a;
          color: #ffffff;
          border: none;
          border-radius: 9px;
          font-size: 0.78rem;
          font-weight: 400;
          letter-spacing: 0.01em;
          padding: 9px 14px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
          transition: all 0.2s ease;
        }

        .btn-mech-primary:hover {
          background: #1e293b;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(15, 23, 42, 0.16);
        }

        .btn-mech-secondary {
          background: #ffffff;
          color: #475569;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          font-size: 0.78rem;
          font-weight: 400;
          padding: 9px 13px;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.15s ease;
        }

        .btn-mech-secondary:hover {
          background: #f8fafc;
          color: #0f172a;
          border-color: #cbd5e1;
        }

        /* ================= CLEAN MODAL STYLES ================= */
        .modal-card-clean {
          max-width: 900px !important;
          width: 94%;
          max-height: 88vh;
          background: #ffffff;
          border-radius: 20px;
          box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.25);
          border: 1px solid #e2e8f0;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .modal-clean-header {
          padding: 18px 26px;
          background: #ffffff;
          border-bottom: 1px solid #eef2f6;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .modal-clean-form {
          display: flex;
          flex-direction: column;
          flex: 1;
          overflow: hidden;
        }

        .modal-clean-body {
          padding: 24px 26px;
          overflow-y: auto;
          flex: 1;
        }

        .clean-section-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 22px;
          margin-top: 18px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
        }

        .clean-section-title {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 18px;
        }

        .step-num {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #0f172a;
          color: #ffffff;
          font-weight: 600;
          font-size: 0.80rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .clean-section-title strong {
          font-size: 1.02rem;
          font-weight: 600;
          color: #0f172a;
          display: block;
        }

        .step-subtitle {
          font-size: 0.78rem;
          font-weight: 300;
          color: #64748b;
          display: block;
          margin-top: 2px;
        }

        .photo-selection-layout {
          display: flex;
          gap: 20px;
          align-items: stretch;
        }

        @media (max-width: 768px) {
          .photo-selection-layout {
            flex-direction: column;
          }
        }

        .active-preview-box {
          width: 200px;
          flex-shrink: 0;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
        }

        .active-preview-label {
          font-size: 0.72rem;
          font-weight: 500;
          color: #059669;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .active-preview-img-wrap {
          width: 160px;
          height: 160px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          border-radius: 8px;
          overflow: hidden;
          border: 1px solid #e2e8f0;
          padding: 8px;
        }

        .active-preview-img-wrap img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }

        .btn-clean-upload {
          width: 100%;
          background: #f1f5f9;
          color: #334155;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          padding: 8px 12px;
          font-size: 0.80rem;
          font-weight: 500;
          text-align: center;
          cursor: pointer;
          transition: all 0.15s ease;
          display: block;
        }

        .btn-clean-upload:hover {
          background: #e2e8f0;
          color: #0f172a;
        }

        .static-photos-picker {
          flex: 1;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .picker-header {
          font-size: 0.80rem;
          font-weight: 400;
          color: #475569;
        }

        .static-13-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
          max-height: 240px;
          overflow-y: auto;
          padding-right: 4px;
        }

        @media (max-width: 600px) {
          .static-13-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        .static-pick-card {
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 6px;
          cursor: pointer;
          background: #ffffff;
          transition: all 0.15s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .static-pick-card:hover {
          border-color: #cbd5e1;
          background: #f8fafc;
          transform: translateY(-1px);
        }

        .static-pick-card.selected {
          border-color: #10b981;
          background: #ecfdf5;
          box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.18);
        }

        .static-pick-img-wrap {
          width: 100%;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .static-pick-img-wrap img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }

        .pick-check {
          position: absolute;
          top: 0;
          right: 0;
          background: #10b981;
          color: #ffffff;
          font-size: 0.58rem;
          font-weight: 600;
          padding: 2px 5px;
          border-radius: 4px;
        }

        .static-pick-name {
          font-size: 0.68rem;
          font-weight: 500;
          color: #334155;
          margin-top: 4px;
          line-height: 1.2;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .clean-fields-stack {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .form-group {
          display: flex !important;
          flex-direction: column !important;
          width: 100% !important;
          gap: 6px !important;
        }

        .field-label {
          display: block !important;
          font-size: 0.78rem !important;
          font-weight: 500 !important;
          color: #334155 !important;
          letter-spacing: 0.01em !important;
          margin-bottom: 4px !important;
        }

        .input-field {
          width: 100% !important;
          box-sizing: border-box !important;
          display: block !important;
          font-family: 'Montserrat', sans-serif !important;
          font-weight: 300 !important;
          font-size: 0.88rem !important;
          color: #0f172a !important;
          background: #ffffff !important;
          border: 1px solid #cbd5e1 !important;
          border-radius: 10px !important;
          padding: 10px 14px !important;
          line-height: 1.5 !important;
          outline: none !important;
          transition: all 0.2s ease !important;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03) !important;
        }

        .input-field:focus {
          border-color: #2563eb !important;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12) !important;
        }

        .modal-clean-footer {
          padding: 16px 26px;
          background: #ffffff;
          border-top: 1px solid #eef2f6;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          bottom: 0;
          z-index: 10;
        }

        .btn-clean-save {
          background: #059669;
          color: #ffffff;
          border: none;
          font-size: 0.86rem;
          font-weight: 500;
          padding: 10px 22px;
          border-radius: 9px;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(5, 150, 105, 0.25);
          transition: all 0.18s ease;
        }

        .btn-clean-save:hover {
          background: #047857;
          box-shadow: 0 4px 14px rgba(5, 150, 105, 0.35);
          transform: translateY(-1px);
        }

        .btn-cancel {
          background: #ffffff;
          color: #64748b;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          font-size: 0.84rem;
          font-weight: 400;
          padding: 9px 18px;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .btn-cancel:hover {
          background: #f8fafc;
          color: #1e293b;
          border-color: #cbd5e1;
        }

        /* WYSIWYG Live Visual Canvas Styles */
        .blog-wysiwyg-canvas strong,
        .blog-wysiwyg-canvas b,
        .category-wysiwyg-canvas strong,
        .category-wysiwyg-canvas b {
          font-weight: 700 !important;
          color: #0f172a !important;
        }

        .blog-wysiwyg-canvas em,
        .blog-wysiwyg-canvas i,
        .category-wysiwyg-canvas em,
        .category-wysiwyg-canvas i {
          font-style: italic !important;
        }

        .blog-wysiwyg-canvas u,
        .category-wysiwyg-canvas u {
          text-decoration: underline !important;
        }

        .blog-wysiwyg-canvas a,
        .category-wysiwyg-canvas a {
          color: #2563eb !important;
          text-decoration: underline !important;
          font-weight: 600 !important;
          cursor: pointer !important;
        }

        .blog-wysiwyg-canvas a:hover,
        .category-wysiwyg-canvas a:hover {
          color: #1d4ed8 !important;
        }

        .blog-wysiwyg-canvas h2,
        .category-wysiwyg-canvas h2 {
          font-size: 1.35rem !important;
          font-weight: 700 !important;
          color: #0f172a !important;
          margin: 18px 0 8px !important;
        }

        .blog-wysiwyg-canvas h3,
        .category-wysiwyg-canvas h3 {
          font-size: 1.15rem !important;
          font-weight: 600 !important;
          color: #0f172a !important;
          margin: 14px 0 6px !important;
        }

        .blog-wysiwyg-canvas p,
        .category-wysiwyg-canvas p {
          margin: 8px 0 !important;
        }

        .blog-wysiwyg-canvas ul,
        .category-wysiwyg-canvas ul {
          list-style: disc !important;
          padding-left: 24px !important;
          margin: 10px 0 !important;
        }

        .blog-wysiwyg-canvas ol,
        .category-wysiwyg-canvas ol {
          list-style: decimal !important;
          padding-left: 24px !important;
          margin: 10px 0 !important;
        }

        .blog-wysiwyg-canvas li,
        .category-wysiwyg-canvas li {
          margin: 4px 0 !important;
        }

        .blog-wysiwyg-canvas blockquote,
        .category-wysiwyg-canvas blockquote {
          border-left: 4px solid #20b512 !important;
          padding-left: 14px !important;
          margin: 12px 0 !important;
          color: #475569 !important;
          font-style: italic !important;
          background: #f8fafc !important;
          padding-top: 6px !important;
          padding-bottom: 6px !important;
          border-radius: 0 6px 6px 0 !important;
        }

        .blog-wysiwyg-canvas img,
        .category-wysiwyg-canvas img {
          max-width: 100% !important;
          height: auto !important;
          border-radius: 8px !important;
          margin: 14px 0 !important;
          display: block !important;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08) !important;
        }

        /* Responsive Mobile Styles */
        @media (max-width: 1024px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          .modal-form-grid {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 768px) {
          .admin-header {
            padding: 0 16px;
          }
          .mobile-toggle {
            display: inline-block !important;
          }
          .user-info, .portal-badge {
            display: none !important;
          }
          .admin-sidebar {
            position: fixed;
            top: 64px;
            bottom: 0;
            left: 0;
            z-index: 99;
            transform: translateX(-100%);
            transition: transform 0.28s ease;
            box-shadow: 4px 0 20px rgba(0, 0, 0, 0.15);
          }
          .admin-sidebar.open {
            transform: translateX(0) !important;
          }
          .admin-content {
            padding: 20px 16px !important;
          }
          .stats-grid {
            grid-template-columns: 1fr !important;
            gap: 14px !important;
          }
          .form-row {
            grid-template-columns: 1fr !important;
          }
          .divisions-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
