import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HeroSection from '@/components/home/HeroSection';
import SectorsTwoBoxShowcase from '@/components/home/SectorsTwoBoxShowcase';
import FeaturedProductsShowcase, { ShowcaseProduct } from '@/components/home/FeaturedProductsShowcase';
import AboutSection from '@/components/home/AboutSection';
import ApprovedBySection from '@/components/home/ApprovedBySection';
import IndustriesSection from '@/components/home/IndustriesSection';
import WhyChooseSection from '@/components/home/WhyChooseSection';
import GoogleReviewsSection from '@/components/home/GoogleReviewsSection';
import ScrollAnimation from '@/components/ScrollAnimation';

export const revalidate = 60;

async function getShowcaseProducts(): Promise<ShowcaseProduct[]> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'https://orient-dynamic-mern-website.onrender.com/api';
    const res = await fetch(`${apiBase}/featured-products`, {
      signal: controller.signal,
      next: { revalidate: 60 },
    });
    clearTimeout(timeoutId);
    if (!res.ok) return [];
    const json = await res.json();
    if (!json.success || !Array.isArray(json.data)) return [];
    return json.data.map((p: any) => ({
      id: p._id || p.id || p.slug,
      title: p.title,
      slug: p.slug,
      category: p.categoryName || 'Industrial Equipment',
      image: p.image || (Array.isArray(p.images) && p.images[0]) || '/categories/all-fittings.jpeg',
      imageAlt: p.imageAlt || p.title,
      href: `/featured-product/${p.slug}`,
    }));
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const showcaseProducts = await getShowcaseProducts();

  return (
    <>
      <ScrollAnimation />
      <Navbar />

      <main style={{ overflowX: 'hidden', width: '100%', position: 'relative' }}>
        {/* Hero Section (Landscape video & Clients marquee) */}
        <HeroSection />

        {/* 2-Box Animated Sectors Showcase (Placed after clients logo, above About section) */}
        <SectorsTwoBoxShowcase />

        {/* Featured Industrial Products Showcase */}
        <FeaturedProductsShowcase initialProducts={showcaseProducts} />

        {/* About Orient Energy (Established 2001) */}
        <AboutSection />

        {/* Approved By (Accreditations & Major Approvals) */}
        <ApprovedBySection />

        {/* Industries We Serve (Powering Industry, Driving Progress.) */}
        <IndustriesSection />

        {/* Why Choose Orient Energy? (Because Your Operations Deserve the Best.) */}
        <WhyChooseSection />

        {/* Real Google Customer Reviews & Ratings */}
        <GoogleReviewsSection />
      </main>

      <Footer />
    </>
  );
}
