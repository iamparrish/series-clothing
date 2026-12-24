"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import type { Product } from "@/types/store";
import Navbar from "@/components/layout/Navbar";
import CartDrawer from "@/components/layout/CartDrawer";
import SearchModal from "@/components/layout/SearchModal";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/store/ProductCard";
import Quick3DModal from "@/components/store/Quick3DModal";

interface ShopAllClientProps {
  products: Product[];
  initialCollection?: string;
  title?: string;
  subtitle?: string;
}

const COLLECTIONS = [
  { label: "All Pieces", slug: "all" },
  { label: "Series Essentials", slug: "series-essentials" },
  { label: "Meme Series", slug: "meme-series" },
  { label: "Quotes Series", slug: "quotes-series" },
  { label: "Women", slug: "women" },
  { label: "Hoodies", slug: "hoodies" },
];

const SIZES = ["ALL", "S", "M", "L", "XL", "XXL"];

export default function ShopAllClient({
  products,
  initialCollection = "all",
  title = "Shop All",
  subtitle = "Every SERIES streetwear drop in one fast 2D catalogue.",
}: ShopAllClientProps) {
  const [collection, setCollection] = useState(initialCollection);
  const [sizeFilter, setSizeFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      if (collection !== "all" && !p.collectionSlugs.includes(collection)) return false;
      if (sizeFilter !== "ALL" && !p.sizes.includes(sizeFilter)) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.collections.some((c) => c.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, collection, sizeFilter, search, sort]);

  return (
    <div className="min-h-screen bg-[#D2F7FF] text-[#1B0633]">
      <Navbar />

      <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        <div className="border-b border-[#1B0633]/15 pb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#1B0633]/70">
            SERIES Streetwear Catalogue
          </p>
          <h1 className="font-heading mt-1 text-4xl font-black sm:text-5xl">{title}</h1>
          <p className="mt-2 max-w-xl text-sm text-[#1B0633]/80">{subtitle}</p>

          {/* Controls */}
          <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {COLLECTIONS.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setCollection(c.slug)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    collection === c.slug
                      ? "bg-[#1B0633] text-[#FFD166]"
                      : "border border-[#1B0633]/25 bg-[#FFD166]/75 text-[#1B0633]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1B0633]/60" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by title..."
                  aria-label="Filter catalogue"
                  className="h-9 rounded-full border border-[#1B0633]/25 bg-[#FFD166]/80 pl-8 pr-3.5 text-xs font-semibold text-[#1B0633] placeholder:text-[#1B0633]/60"
                />
              </div>

              <div className="flex items-center gap-1 rounded-full border border-[#1B0633]/25 bg-[#FFD166]/80 px-2.5 py-1">
                <SlidersHorizontal className="h-3.5 w-3.5 opacity-60" />
                {SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSizeFilter(sz)}
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      sizeFilter === sz ? "bg-[#1B0633] text-[#FFD166]" : "text-[#1B0633]"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              <select
                aria-label="Sort products"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="h-9 rounded-full border border-[#1B0633]/25 bg-[#FFD166] px-3.5 text-xs font-bold text-[#1B0633]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="my-14 rounded-3xl border border-[#1B0633]/20 bg-[#FFD166] p-10 text-center">
            <h2 className="font-heading text-2xl font-black">No Matching Pieces</h2>
            <p className="mt-2 text-sm text-[#1B0633]/80">
              Try clearing your filters or switching back to all collections.
            </p>
            <button
              type="button"
              onClick={() => {
                setCollection("all");
                setSizeFilter("ALL");
                setSearch("");
              }}
              className="mt-5 rounded-full bg-[#1B0633] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FFD166]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <p className="mt-6 text-xs font-bold uppercase tracking-wider text-[#1B0633]/70">
              Showing {filtered.length} of {products.length} garments
            </p>
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} onInspect={setInspectProduct} />
              ))}
            </div>
          </>
        )}
      </main>

      <Footer />
      <CartDrawer />
      <SearchModal />
      <Quick3DModal product={inspectProduct} onClose={() => setInspectProduct(null)} />
    </div>
  );
}
