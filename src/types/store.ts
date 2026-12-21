export type CollectionSlug =
  | "all"
  | "series-essentials"
  | "meme-series"
  | "quotes-series"
  | "women"
  | "hoodies"
  | "winter-drops"
  | "go-fit-series";

export interface ProductImage {
  local: string;
  remote: string;
  alt: string;
  name: string;
}

export interface ProductVariation {
  id: number;
  attributes: Record<string, string | null>;
}

export interface ProductDetailItem {
  label: string;
  value: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  wpSlug: string;
  permalink: string;
  collections: string[];
  collectionSlugs: string[];
  price: number;
  originalPrice: number;
  onSale: boolean;
  inStock: boolean;
  purchasable: boolean;
  sizes: string[];
  soldOutSizes?: string[];
  colours: string[];
  variations: ProductVariation[];
  summary: string;
  details: ProductDetailItem[];
  designStatement?: string | null;
  images: ProductImage[];
  cutoutImage: string;
  backImage?: string | null;
  hasRealBackView: boolean;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isHoodie?: boolean;
}

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  size: string;
  colour?: string;
  variationId?: number;
  price: number;
  originalPrice: number;
  quantity: number;
  image: string;
  cutoutImage: string;
}

export interface CustomerReview {
  id: string;
  author: string;
  rating: number;
  text: string;
  source: string;
}

export interface OrderRecord {
  orderNumber: string;
  wcOrderId?: number;
  mode: "woocommerce-live" | "test-mode";
  status: "confirmed" | "pending" | "failed" | "cancelled";
  paymentMethod: "razorpay" | "cod";
  paymentId?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  shipping: number;
  total: number;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  createdAt: string;
}
