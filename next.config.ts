import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/product/:slug/",
        destination: "/products/:slug",
        permanent: false,
      },
      {
        source: "/product/:slug",
        destination: "/products/:slug",
        permanent: false,
      },
      {
        source: "/product-shop",
        destination: "/shop",
        permanent: false,
      },
      {
        source: "/product-category/:slug",
        destination: "/collections/:slug",
        permanent: false,
      },
      {
        source: "/series-essentials",
        destination: "/collections/series-essentials",
        permanent: false,
      },
      {
        source: "/meme-series",
        destination: "/collections/meme-series",
        permanent: false,
      },
      {
        source: "/quotes-series",
        destination: "/collections/quotes-series",
        permanent: false,
      },
      {
        source: "/women",
        destination: "/collections/women",
        permanent: false,
      },
      {
        source: "/hoodies",
        destination: "/collections/hoodies",
        permanent: false,
      },
      {
        source: "/go-fit-series",
        destination: "/collections/go-fit-series",
        permanent: false,
      },
      {
        source: "/winter-drops",
        destination: "/collections/winter-drops",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
