import { NextResponse } from "next/server";
import { CATALOG_PRODUCTS } from "@/data/catalog";

const WC_BASE = process.env.NEXT_PUBLIC_WC_BASE_URL || "https://seriesclothing.com";

export async function GET() {
  try {
    // Sync live prices & stock flags from the public WooCommerce Store API (short revalidate)
    const res = await fetch(`${WC_BASE}/wp-json/wc/store/v1/products?per_page=100`, {
      next: { revalidate: 120 },
    });
    if (!res.ok) {
      return NextResponse.json({ source: "local-snapshot", products: CATALOG_PRODUCTS });
    }
    const liveList = (await res.json()) as Array<{
      id: number;
      is_in_stock?: boolean;
      is_purchasable?: boolean;
      prices?: { price?: string; regular_price?: string; sale_price?: string; currency_minor_unit?: number };
    }>;

    const liveMap = new Map(liveList.map((p) => [p.id, p]));
    const merged = CATALOG_PRODUCTS.map((item) => {
      const live = liveMap.get(item.id);
      if (!live) return item;
      const minor = live.prices?.currency_minor_unit ?? 2;
      const div = 10 ** minor;
      const livePrice = Math.floor(Number(live.prices?.price || 0) / div);
      const liveSale = Math.floor(Number(live.prices?.sale_price || 0) / div);
      const liveReg = Math.floor(Number(live.prices?.regular_price || 0) / div);
      const resolvedPrice = livePrice > 0 ? livePrice : liveSale > 0 ? liveSale : item.price;
      const resolvedReg = liveReg >= resolvedPrice ? liveReg : item.originalPrice;

      return {
        ...item,
        price: resolvedPrice,
        originalPrice: resolvedReg,
        inStock: live.is_in_stock ?? item.inStock,
        purchasable: live.is_purchasable ?? item.purchasable,
      };
    });

    return NextResponse.json({ source: "woocommerce-live-sync", products: merged });
  } catch {
    return NextResponse.json({ source: "local-snapshot", products: CATALOG_PRODUCTS });
  }
}
