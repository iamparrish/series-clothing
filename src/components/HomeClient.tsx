"use client";

import React, { useEffect, useState } from "react";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import type { Product } from "@/types/store";
import { fetchStoreProducts } from "@/lib/storeApi";
import Navbar from "@/components/layout/Navbar";
import CartDrawer from "@/components/layout/CartDrawer";
import SearchModal from "@/components/layout/SearchModal";
import WelcomeOfferBanner from "@/components/layout/WelcomeOfferBanner";
import Footer from "@/components/layout/Footer";
import ScrollEffectsBar from "@/components/layout/ScrollEffectsBar";
import RackStudio from "@/components/rack/RackStudio";
import HomeSections from "@/components/store/HomeSections";

export default function HomeClient() {
  const [products, setProducts] = useState<Product[]>(CATALOG_PRODUCTS);
  const [activeCollection, setActiveCollection] = useState<string>("all");

  // Refresh live stock & prices from WooCommerce Store API on mount
  useEffect(() => {
    let active = true;
    fetchStoreProducts().then((loaded) => {
      if (active && loaded.length > 0) setProducts(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const scrollToBelow = () => {
    const el = document.getElementById("new-arrivals");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#C4DAE8] text-[#432F2E]">
      <Navbar
        onSelectCollection={(slug) => {
          setActiveCollection(slug);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onJumpToSection={(id) => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      <main>
        <RackStudio
          products={products}
          activeCollection={activeCollection}
          onCollectionChange={setActiveCollection}
          onExploreBelow={scrollToBelow}
        />

        <HomeSections
          products={products}
          onSelectCollectionForRack={(slug) => setActiveCollection(slug)}
        />
      </main>

      <Footer />
      <CartDrawer />
      <SearchModal />
      <WelcomeOfferBanner />
      <ScrollEffectsBar />
    </div>
  );
}
