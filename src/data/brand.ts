import type { CustomerReview } from "@/types/store";
import { assetUrl } from "@/lib/assets";

// Verbatim Google reviews displayed on https://seriesclothing.com/ via Trustindex
export const LIVE_REVIEWS: CustomerReview[] = [
  {
    id: "rev-1",
    author: "Ayush Korram",
    rating: 5,
    text: "Best quality and best price in the town",
    source: "Google Review · Verified",
  },
  {
    id: "rev-2",
    author: "Eshwar P",
    rating: 5,
    text: "Bohot hi achi shop hai kam price me quality bhi bohot best hai ☺️",
    source: "Google Review · Verified",
  },
  {
    id: "rev-3",
    author: "AASHU KAUSHIK",
    rating: 5,
    text: "Best quality at affordable prices. Must visit and try",
    source: "Google Review · Verified",
  },
];

export const BRAND_CONFIG = {
  name: "SERIES",
  headline: "Express yourself Effortlessly",
  footerLine: "Designed for Street Culture.",
  liveStoreUrl: "https://seriesclothing.com",
  logoPath: assetUrl("/images/series-logo.png"),
  reviewVideoPath: assetUrl("/videos/review-reel.mp4"),
  socials: {
    instagram: "https://www.instagram.com/seriesclothing.official/",
    facebook: "https://www.facebook.com/profile.php?id=61556289335573",
    legalCompliance: "https://seriesclothing.com/legal-compliance/",
  },
  offerCode: "WELCOME10",
  offerDiscountPercent: 10,
};
