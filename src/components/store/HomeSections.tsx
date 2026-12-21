"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Star, Play, Mail, CheckCircle2 } from "lucide-react";
import type { Product } from "@/types/store";
import { BRAND_CONFIG, LIVE_REVIEWS } from "@/data/brand";
import ProductCard from "@/components/store/ProductCard";
import Quick3DModal from "@/components/store/Quick3DModal";

gsap.registerPlugin(ScrollTrigger);

interface HomeSectionsProps {
  products: Product[];
  onSelectCollectionForRack: (slug: string) => void;
}

const COLLECTION_HIGHLIGHTS = [
  {
    slug: "series-essentials",
    title: "Series Essentials",
    subtitle: "Core Oversized Streetwear Pieces",
    description:
      "Heavyweight everyday silhouettes with distressed vintage graphics, minimal typography, and relaxed dropped shoulders.",
    image: "/images/products/week-days-like-this-vintage-graphic/img-3.png",
    cta: "Explore Series Essentials",
  },
  {
    slug: "meme-series",
    title: "Meme Series",
    subtitle: "Internet Culture & Desi Humour",
    description:
      "Unapologetic cultural references and bold statement prints engineered for everyday street conversation.",
    image: "/images/products/pavitra-paapi-oversized-t-shirt/img-3.png",
    cta: "Explore Meme Series",
  },
  {
    slug: "quotes-series",
    title: "Quotes Series",
    subtitle: "Statement Back & Chest Typography",
    description:
      "Crisp editorial quotes with high-contrast back prints and effortless everyday fits.",
    image: "/images/products/karma-is-like-69-oversized-t-shirt-2/img-2.png",
    cta: "Explore Quotes Series",
  },
];

export default function HomeSections({
  products,
  onSelectCollectionForRack,
}: HomeSectionsProps) {
  const [gridCollection, setGridCollection] = useState("all");
  const [gridSort, setGridSort] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subMsg, setSubMsg] = useState<{ ok?: boolean; text: string } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      // Staggered 3D perspective reveal for scroll sections
      gsap.utils.toArray<HTMLElement>("[data-scroll-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 44, opacity: 0, rotateX: 6, transformPerspective: 1000 },
          {
            y: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.8,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          }
        );
      });

      // Scrubbed image parallax inside Collection editorial cards
      gsap.utils.toArray<HTMLElement>("[data-parallax-img]").forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6, scale: 1.08 },
          {
            yPercent: 6,
            scale: 1.08,
            ease: "none",
            scrollTrigger: {
              trigger: img.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const newArrivals = useMemo(() => products.slice(0, 8), [products]);

  const gridProducts = useMemo(() => {
    let list =
      gridCollection === "all"
        ? products
        : products.filter((p) => p.collectionSlugs.includes(gridCollection));
    if (gridSort === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (gridSort === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, gridCollection, gridSort]);

  async function handleNewsletter(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubMsg(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setSubMsg({ ok: res.ok && data.ok, text: data.message });
      if (res.ok && data.ok) setEmail("");
    } catch {
      setSubMsg({ ok: false, text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div ref={rootRef} className="bg-[#C4DAE8] text-[#432F2E]">
      {/* Continuous Editorial Streetwear Marquee Strip */}
      <div className="overflow-hidden border-b border-[#432F2E]/15 bg-[#432F2E] py-3 text-[#FEEFB8]">
        <div className="animate-series-marquee items-center gap-8 text-[11px] font-bold uppercase tracking-[0.26em]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
              <span>Express Yourself Effortlessly</span>
              <span aria-hidden="true">·</span>
              <span>3D Virtual Showroom</span>
              <span aria-hidden="true">·</span>
              <span>Code WELCOME10 for 10% Off</span>
              <span aria-hidden="true">·</span>
              <span>Designed for Street Culture</span>
              <span aria-hidden="true">·</span>
              <span>Series Essentials · Meme Series · Quotes Series</span>
              <span aria-hidden="true">·</span>
            </div>
          ))}
        </div>
      </div>

      {/* 1. New Arrivals Interactive Row */}
      <section
        id="new-arrivals"
        data-scroll-reveal
        className="mx-auto max-w-[1440px] border-b border-[#432F2E]/15 px-4 py-14 sm:px-6 lg:px-10"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#432F2E]/70">
              Latest Releases
            </p>
            <h2 className="font-heading mt-1 text-3xl font-black sm:text-4xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#432F2E] px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors hover:bg-[#432F2E] hover:text-[#FEEFB8]"
          >
            View All Drops <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-7 flex gap-4 overflow-x-auto pb-4">
          {newArrivals.map((p) => (
            <div key={p.id} className="w-[260px] shrink-0 sm:w-[285px]">
              <ProductCard product={p} onInspect={setInspectProduct} />
            </div>
          ))}
        </div>
      </section>

      {/* 2. Collection Highlights: Series Essentials, Meme Series, Quotes Series */}
      <section className="border-b border-[#432F2E]/15 bg-[#FEEFB8] py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#432F2E]/70">
                Curated Capsules
              </p>
              <h2 className="font-heading mt-1 text-3xl font-black sm:text-4xl">
                The Collections
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/collections/women"
                className="rounded-full border border-[#432F2E]/30 px-4 py-1.5 text-xs font-bold uppercase tracking-wider hover:bg-[#432F2E] hover:text-[#FEEFB8]"
              >
                Women ({products.filter((p) => p.collectionSlugs.includes("women")).length})
              </Link>
              <Link
                href="/collections/hoodies"
                className="rounded-full border border-[#432F2E]/30 px-4 py-1.5 text-xs font-bold uppercase tracking-wider hover:bg-[#432F2E] hover:text-[#FEEFB8]"
              >
                Hoodies ({products.filter((p) => p.collectionSlugs.includes("hoodies")).length})
              </Link>
            </div>
          </div>

          <div data-scroll-reveal className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {COLLECTION_HIGHLIGHTS.map((col) => (
              <article
                key={col.slug}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#432F2E]/20 bg-[#C4DAE8] shadow-sm transition-shadow duration-300 hover:shadow-xl"
              >
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    data-parallax-img
                    src={col.image}
                    alt={col.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#432F2E]/70">
                      {col.subtitle}
                    </p>
                    <h3 className="font-heading mt-1 text-2xl font-black">{col.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#432F2E]/85">
                      {col.description}
                    </p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link
                      href={`/collections/${col.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#432F2E] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FEEFB8] transition-colors hover:bg-[#5C4443]"
                    >
                      {col.cta} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCollectionForRack(col.slug);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="rounded-full border border-[#432F2E]/35 px-4 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#432F2E]/10"
                    >
                      Load on 3D Rack
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Full Catalogue 2D Grid */}
      <section data-scroll-reveal className="mx-auto max-w-[1440px] border-b border-[#432F2E]/15 px-4 py-16 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#432F2E]/70">
              Complete Live Catalogue ({products.length} Pieces)
            </p>
            <h2 className="font-heading mt-1 text-3xl font-black sm:text-4xl">
              Shop All
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: "All", slug: "all" },
              { label: "Series Essentials", slug: "series-essentials" },
              { label: "Meme Series", slug: "meme-series" },
              { label: "Quotes Series", slug: "quotes-series" },
              { label: "Women", slug: "women" },
              { label: "Hoodies", slug: "hoodies" },
            ].map((f) => (
              <button
                key={f.slug}
                type="button"
                onClick={() => setGridCollection(f.slug)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  gridCollection === f.slug
                    ? "bg-[#432F2E] text-[#FEEFB8]"
                    : "border border-[#432F2E]/25 bg-[#FEEFB8]/75 text-[#432F2E]"
                }`}
              >
                {f.label}
              </button>
            ))}

            <select
              aria-label="Sort products"
              value={gridSort}
              onChange={(e) => setGridSort(e.target.value as typeof gridSort)}
              className="rounded-full border border-[#432F2E]/25 bg-[#FEEFB8] px-3.5 py-1.5 text-xs font-bold text-[#432F2E]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {gridProducts.slice(0, 12).map((p) => (
            <ProductCard key={p.id} product={p} onInspect={setInspectProduct} />
          ))}
        </div>

        {gridProducts.length > 12 && (
          <div className="mt-8 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-[#432F2E] px-7 py-3 text-xs font-extrabold uppercase tracking-wider text-[#FEEFB8] transition-colors hover:bg-[#5C4443]"
            >
              View All {gridProducts.length} Products in Shop All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>

      {/* 4. Real Customer Reviews + Live Review Video */}
      <section data-scroll-reveal className="border-b border-[#432F2E]/15 bg-[#FEEFB8] py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#432F2E]/70">
                Verified Google Reviews · seriesclothing.com
              </p>
              <h2 className="font-heading mt-1 text-3xl font-black sm:text-4xl">
                Worn on the Street
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {LIVE_REVIEWS.map((rev) => (
                  <article
                    key={rev.id}
                    className="flex flex-col justify-between rounded-3xl border border-[#432F2E]/20 bg-[#C4DAE8]/75 p-5"
                  >
                    <div>
                      <div className="flex gap-0.5 text-[#432F2E]" aria-label={`${rev.rating} out of 5 stars`}>
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <p className="mt-3 text-sm font-medium leading-relaxed">
                        &ldquo;{rev.text}&rdquo;
                      </p>
                    </div>
                    <div className="mt-4 border-t border-[#432F2E]/15 pt-3">
                      <p className="text-xs font-extrabold uppercase tracking-wider">
                        {rev.author}
                      </p>
                      <p className="text-[11px] text-[#432F2E]/70">{rev.source}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-[#432F2E]/25 bg-[#432F2E] p-3 text-[#FEEFB8] shadow-xl">
                <div className="mb-2 flex items-center justify-between px-2 pt-1 text-xs font-bold uppercase tracking-wider">
                  <span className="inline-flex items-center gap-1.5">
                    <Play className="h-3.5 w-3.5" /> Customer Review Reel
                  </span>
                  <span className="opacity-70">Live Store Footage</span>
                </div>
                <video
                  controls
                  preload="metadata"
                  playsInline
                  className="aspect-[9/12] max-h-[420px] w-full rounded-2xl bg-[#432F2E] object-cover"
                >
                  <source src={BRAND_CONFIG.reviewVideoPath} type="video/mp4" />
                  Your browser does not support video playback.
                </video>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Join the Series Community */}
      <section data-scroll-reveal className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="rounded-3xl border border-[#432F2E]/20 bg-[#FEEFB8] px-6 py-12 text-center shadow-sm sm:px-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#432F2E]/70">
            Early Access to Limited Drops
          </p>
          <h2 className="font-heading mt-2 text-3xl font-black sm:text-5xl">
            Join the Series Community
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[#432F2E]/85">
            Unlock early access to limited drops, restock alerts, and{" "}
            <strong>10% off your first order</strong> with code{" "}
            <span className="rounded-md bg-[#432F2E] px-2 py-0.5 text-xs font-bold text-[#FEEFB8]">
              WELCOME10
            </span>
            .
          </p>

          <form
            onSubmit={handleNewsletter}
            className="mx-auto mt-6 flex max-w-md flex-col gap-2.5 sm:flex-row"
          >
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#432F2E]/60" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                aria-label="Email address for early access"
                className="h-12 w-full rounded-full border border-[#432F2E]/30 bg-[#C4DAE8]/45 pl-11 pr-4 text-sm font-medium text-[#432F2E] placeholder:text-[#432F2E]/60"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="h-12 rounded-full bg-[#432F2E] px-7 text-xs font-extrabold uppercase tracking-wider text-[#FEEFB8] transition-colors hover:bg-[#5C4443] disabled:opacity-50"
            >
              {submitting ? "Joining..." : "Join Now"}
            </button>
          </form>

          {subMsg && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold">
              {subMsg.ok && <CheckCircle2 className="h-4 w-4" />}
              {subMsg.text}
            </p>
          )}
        </div>
      </section>
      <Quick3DModal product={inspectProduct} onClose={() => setInspectProduct(null)} />
    </div>
  );
}
