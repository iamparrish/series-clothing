"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { useCartStore } from "@/store/useCartStore";

export default function SearchModal() {
  const isSearchOpen = useCartStore((s) => s.isSearchOpen);
  const closeSearch = useCartStore((s) => s.closeSearch);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isSearchOpen, closeSearch]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CATALOG_PRODUCTS.slice(0, 8);
    return CATALOG_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.collections.some((c) => c.toLowerCase().includes(q)) ||
        p.summary.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#432F2E]/55 px-4 pt-16 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Search Series Catalogue"
      onClick={closeSearch}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#432F2E]/25 bg-[#C4DAE8] text-[#432F2E] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#432F2E]/15 bg-[#FEEFB8] px-5 py-3.5">
          <Search className="h-4 w-4 shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search oversized tees, hoodies, Meme Series, Quotes Series..."
            aria-label="Search products"
            className="w-full bg-transparent text-sm font-medium text-[#432F2E] placeholder:text-[#432F2E]/60 focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Close search"
            className="rounded-full border border-[#432F2E]/20 p-1.5 hover:bg-[#432F2E] hover:text-[#FEEFB8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4">
          {results.length === 0 ? (
            <div className="rounded-2xl border border-[#432F2E]/15 bg-[#FEEFB8]/70 p-8 text-center">
              <p className="font-heading text-lg font-extrabold">No Garments Found</p>
              <p className="mt-1 text-sm text-[#432F2E]/75">
                Nothing matched &ldquo;{query}&rdquo;. Try searching &ldquo;hoodie&rdquo;, &ldquo;cat&rdquo;, &ldquo;karma&rdquo;, or browse all pieces.
              </p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-4 rounded-full bg-[#432F2E] px-4 py-2 text-xs font-semibold text-[#FEEFB8]"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {results.slice(0, 12).map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${p.slug}`}
                  onClick={closeSearch}
                  className="flex items-center gap-3 rounded-2xl border border-[#432F2E]/15 bg-[#FEEFB8]/80 p-2.5 transition-colors hover:bg-[#FEEFB8]"
                >
                  <img
                    src={p.images[0]?.local || p.cutoutImage}
                    alt={p.name}
                    className="h-16 w-14 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-[#432F2E]/65">
                      {p.collections[0]}
                    </p>
                    <p className="truncate text-sm font-bold">{p.name}</p>
                    <p className="mt-0.5 text-xs font-extrabold">
                      ₹{p.price.toLocaleString("en-IN")}
                      {p.originalPrice > p.price && (
                        <span className="ml-1.5 font-normal line-through opacity-60">
                          ₹{p.originalPrice.toLocaleString("en-IN")}
                        </span>
                      )}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
