import type { Metadata } from "next";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import ShopAllClient from "@/components/store/ShopAllClient";

export const metadata: Metadata = {
  title: "Shop All Streetwear",
  description:
    "Browse all 42 SERIES oversized tees, heavyweight patchwork hoodies, Meme Series, Quotes Series, and Women's cropped tees.",
};

export default function ShopPage() {
  return <ShopAllClient products={CATALOG_PRODUCTS} />;
}
