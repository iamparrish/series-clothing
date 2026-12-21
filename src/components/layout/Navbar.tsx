"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, ShoppingBag, User, Menu, X, ChevronDown } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { BRAND_CONFIG } from "@/data/brand";
import { CATALOG_PRODUCTS } from "@/data/catalog";

interface NavbarProps {
  onSelectCollection?: (slug: string) => void;
  onJumpToSection?: (sectionId: string) => void;
}

const countCol = (slug: string) =>
  CATALOG_PRODUCTS.filter((p) => p.collectionSlugs.includes(slug)).length;

const COLLECTION_LINKS = [
  { label: "Series Essentials", slug: "series-essentials", count: countCol("series-essentials") },
  { label: "Meme Series", slug: "meme-series", count: countCol("meme-series") },
  { label: "Quotes Series", slug: "quotes-series", count: countCol("quotes-series") },
  { label: "Women", slug: "women", count: countCol("women") },
  { label: "Hoodies", slug: "hoodies", count: countCol("hoodies") },
  { label: "Winter Drops", slug: "winter-drops", comingSoon: true },
  { label: "Go-Fit", slug: "go-fit-series", comingSoon: true },
];

export default function Navbar({ onSelectCollection, onJumpToSection }: NavbarProps) {
  const pathname = usePathname();
  const items = useCartStore((s) => s.items);
  const flyToCartPulse = useCartStore((s) => s.flyToCartPulse);
  const openCart = useCartStore((s) => s.openCart);
  const openSearch = useCartStore((s) => s.openSearch);

  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [pulseActive, setPulseActive] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (flyToCartPulse === 0) return;
    setPulseActive(true);
    const t = setTimeout(() => setPulseActive(false), 650);
    return () => clearTimeout(t);
  }, [flyToCartPulse]);

  const totalCount = mounted ? items.reduce((sum, i) => sum + i.quantity, 0) : 0;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#432F2E]/15 bg-[#C4DAE8]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Brand Logo */}
        <Link
          href="/"
          aria-label="SERIES Home"
          className="flex items-center gap-2.5 rounded-full py-1 pr-2 transition-opacity hover:opacity-80"
        >
          <span
            aria-hidden="true"
            className="inline-block h-7 w-24 bg-[#432F2E] sm:h-8 sm:w-28"
            style={{
              WebkitMaskImage: `url(${BRAND_CONFIG.logoPath})`,
              maskImage: `url(${BRAND_CONFIG.logoPath})`,
              WebkitMaskSize: "contain",
              maskSize: "contain",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              WebkitMaskPosition: "left center",
              maskPosition: "left center",
            }}
          />
          <span className="sr-only">SERIES</span>
        </Link>

        {/* Desktop Pill Navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-1.5 lg:flex">
          <Link
            href="/"
            className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
              pathname === "/"
                ? "bg-[#432F2E] text-[#FEEFB8]"
                : "text-[#432F2E] hover:bg-[#432F2E]/10"
            }`}
          >
            Home
          </Link>

          <Link
            href="/shop"
            className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
              pathname === "/shop"
                ? "bg-[#432F2E] text-[#FEEFB8]"
                : "text-[#432F2E] hover:bg-[#432F2E]/10"
            }`}
          >
            Shop All
          </Link>

          {/* Collections Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setCollectionsOpen(true)}
            onMouseLeave={() => setCollectionsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCollectionsOpen((o) => !o)}
              aria-expanded={collectionsOpen}
              className="flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#432F2E] transition-colors hover:bg-[#432F2E]/10"
            >
              Collections
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {collectionsOpen && (
              <div className="absolute left-0 top-full pt-2">
                <div className="w-60 rounded-2xl border border-[#432F2E]/20 bg-[#FEEFB8] p-2 shadow-xl">
                  {COLLECTION_LINKS.map((col) =>
                    pathname === "/" && onSelectCollection && !col.comingSoon ? (
                      <button
                        key={col.slug}
                        type="button"
                        onClick={() => {
                          onSelectCollection(col.slug);
                          setCollectionsOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#432F2E] transition-colors hover:bg-[#432F2E] hover:text-[#FEEFB8]"
                      >
                        <span>{col.label}</span>
                        {col.count && <span className="opacity-70">{col.count}</span>}
                      </button>
                    ) : (
                      <Link
                        key={col.slug}
                        href={`/collections/${col.slug}`}
                        onClick={() => setCollectionsOpen(false)}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#432F2E] transition-colors hover:bg-[#432F2E] hover:text-[#FEEFB8]"
                      >
                        <span>{col.label}</span>
                        {col.comingSoon ? (
                          <span className="rounded-full border border-[#432F2E]/30 px-2 py-0.5 text-[10px]">
                            Soon
                          </span>
                        ) : (
                          col.count && <span className="opacity-70">{col.count}</span>
                        )}
                      </Link>
                    )
                  )}
                </div>
              </div>
            )}
          </div>

          {pathname === "/" && onSelectCollection ? (
            <button
              type="button"
              onClick={() => onSelectCollection("women")}
              className="rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#432F2E] transition-colors hover:bg-[#432F2E]/10"
            >
              Women
            </button>
          ) : (
            <Link
              href="/collections/women"
              className="rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#432F2E] transition-colors hover:bg-[#432F2E]/10"
            >
              Women
            </Link>
          )}

          {pathname === "/" && onJumpToSection ? (
            <button
              type="button"
              onClick={() => onJumpToSection("new-arrivals")}
              className="rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#432F2E] transition-colors hover:bg-[#432F2E]/10"
            >
              New Arrivals
            </button>
          ) : (
            <Link
              href="/#new-arrivals"
              className="rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#432F2E] transition-colors hover:bg-[#432F2E]/10"
            >
              New Arrivals
            </Link>
          )}
        </nav>

        {/* Actions: Search, Login, Cart */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search garments"
            className="flex h-9 items-center gap-1.5 rounded-full border border-[#432F2E]/25 bg-[#FEEFB8]/70 px-3 text-xs font-semibold text-[#432F2E] transition-colors hover:bg-[#FEEFB8]"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <Link
            href="/account"
            aria-label="Account and login"
            className="hidden h-9 items-center gap-1.5 rounded-full border border-[#432F2E]/25 px-3 text-xs font-semibold text-[#432F2E] transition-colors hover:bg-[#432F2E]/10 sm:flex"
          >
            <User className="h-3.5 w-3.5" />
            <span>Login</span>
          </Link>

          <button
            type="button"
            id="navbar-cart-btn"
            onClick={openCart}
            aria-label={`Open shopping cart with ${totalCount} items`}
            className={`flex h-9 items-center gap-2 rounded-full bg-[#432F2E] px-4 text-xs font-semibold text-[#FEEFB8] transition-transform hover:bg-[#5C4443] ${
              pulseActive ? "scale-110 ring-2 ring-[#FEEFB8]" : ""
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Cart</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FEEFB8] px-1.5 text-[11px] font-bold text-[#432F2E]">
              {totalCount}
            </span>
          </button>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#432F2E]/25 text-[#432F2E] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#432F2E]/15 bg-[#C4DAE8] px-4 pb-5 pt-3 lg:hidden">
          <div className="flex flex-col gap-1.5">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-semibold text-[#432F2E] hover:bg-[#432F2E]/10"
            >
              Home (3D Rack)
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-semibold text-[#432F2E] hover:bg-[#432F2E]/10"
            >
              Shop All ({CATALOG_PRODUCTS.length} Pieces)
            </Link>
            <Link
              href="/#new-arrivals"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-semibold text-[#432F2E] hover:bg-[#432F2E]/10"
            >
              New Arrivals
            </Link>
            <div className="mt-1 border-t border-[#432F2E]/15 pt-2">
              <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#432F2E]/70">
                Collections
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {COLLECTION_LINKS.map((col) => (
                  <Link
                    key={col.slug}
                    href={`/collections/${col.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-[#432F2E]/15 bg-[#FEEFB8]/70 px-3 py-2 text-xs font-semibold text-[#432F2E]"
                  >
                    {col.label}
                    {col.comingSoon ? " (Soon)" : ""}
                  </Link>
                ))}
              </div>
            </div>
            <Link
              href="/account"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center gap-2 rounded-xl border border-[#432F2E]/20 px-3 py-2 text-sm font-semibold text-[#432F2E]"
            >
              <User className="h-4 w-4" />
              Login / Orders
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
