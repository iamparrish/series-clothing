import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import ShopAllClient from "@/components/store/ShopAllClient";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/layout/CartDrawer";
import SearchModal from "@/components/layout/SearchModal";

const COLLECTION_META: Record<
  string,
  { title: string; subtitle: string; comingSoon?: boolean }
> = {
  "series-essentials": {
    title: "Series Essentials",
    subtitle: "Core oversized graphic & minimal streetwear silhouettes.",
  },
  "meme-series": {
    title: "Meme Series",
    subtitle: "Desi internet humour and viral graphic culture on heavyweight cotton.",
  },
  "quotes-series": {
    title: "Quotes Series",
    subtitle: "Bold editorial typography & statement back-prints.",
  },
  women: {
    title: "Women",
    subtitle: "Cropped street silhouettes designed for effortless everyday styling.",
  },
  hoodies: {
    title: "Hoodies",
    subtitle: "Heavyweight vintage patchwork hoodies built for cool evenings.",
  },
  "winter-drops": {
    title: "Winter Drops",
    subtitle: "Seasonal heavyweight capsule — coming soon.",
    comingSoon: true,
  },
  "go-fit-series": {
    title: "Go-Fit Series",
    subtitle: "Active & comfort-led streetwear capsule — coming soon.",
    comingSoon: true,
  },
};

export function generateStaticParams() {
  return Object.keys(COLLECTION_META).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = COLLECTION_META[slug];
  return {
    title: meta ? meta.title : "Collection",
    description: meta ? meta.subtitle : "Explore SERIES Clothing collections.",
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const meta = COLLECTION_META[slug];

  if (meta?.comingSoon) {
    return (
      <div className="min-h-screen bg-[#D2F7FF] text-[#1B0633]">
        <Navbar />
        <main className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
          <div className="w-full rounded-3xl border border-[#1B0633]/25 bg-[#FFD166] p-10 shadow-xl">
            <Sparkles className="mx-auto h-9 w-9" />
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.25em] opacity-70">
              Coming Soon
            </p>
            <h1 className="font-heading mt-1 text-4xl font-black">{meta.title}</h1>
            <p className="mt-3 text-sm text-[#1B0633]/85">
              {slug === "winter-drops"
                ? "Winter Drops has no dedicated collection tag on the live store yet. Check out our 8 live Hoodies or browse the full 3D rack."
                : "Go-Fit Series currently has 0 products on seriesclothing.com. Join our community on the home page for early drop alerts."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {slug === "winter-drops" && (
                <Link
                  href="/collections/hoodies"
                  className="rounded-full bg-[#1B0633] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#FFD166]"
                >
                  Shop 8 Hoodies
                </Link>
              )}
              <Link
                href="/shop"
                className="rounded-full border border-[#1B0633] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#1B0633]"
              >
                Shop All Products
              </Link>
            </div>
          </div>
        </main>
        <Footer />
        <CartDrawer />
        <SearchModal />
      </div>
    );
  }

  return (
    <ShopAllClient
      products={CATALOG_PRODUCTS}
      initialCollection={meta ? slug : "all"}
      title={meta?.title || "Collection"}
      subtitle={meta?.subtitle || "Explore curated SERIES pieces."}
    />
  );
}
