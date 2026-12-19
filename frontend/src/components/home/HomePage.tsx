"use client";

import CategoriesSection from "./CategoriesSection";
import FinalCTA from "./FinalCTA";
import Footer from "./Footer";
import Header from "./Header";
import HeroSection from "./HeroSection";
import ProductsSection from "./ProductsSection";
import TrustSection from "./TrustSection";
import WholesaleSection from "./WholesaleSection";
import useHomeData from "../../hooks/useHomeData";
import RevealOnScroll from "./RevealOnScroll";

export default function HomePage() {
  const { data, loading, error } = useHomeData();

  return (
    <>
      <Header />

      <main className="home-page">
        <HeroSection />

        <RevealOnScroll>
          <CategoriesSection
            categories={data?.categories ?? []}
            loading={loading}
            error={error}
          />
        </RevealOnScroll>

        <RevealOnScroll>
          <ProductsSection
            products={data?.products ?? []}
            loading={loading}
            error={error}
          />
        </RevealOnScroll>

        <RevealOnScroll>
          <WholesaleSection />
        </RevealOnScroll>

        <RevealOnScroll>
          <TrustSection />
        </RevealOnScroll>

        <RevealOnScroll>
          <FinalCTA />
        </RevealOnScroll>
      </main>

      <Footer />
    </>
  );
}