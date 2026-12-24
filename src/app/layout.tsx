import type { Metadata } from "next";
import { Bodoni_Moda, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Analytics from "@/components/Analytics";
import { assetUrl, baseUrl } from "@/lib/assets";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-bodoni",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  icons: {
    icon: [
      { url: baseUrl("/favicon.ico"), sizes: "any" },
      { url: baseUrl("/icon.png"), type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: baseUrl("/apple-icon.png"), sizes: "180x180", type: "image/png" }],
  },
  title: {
    default: "SERIES — Express Yourself Effortlessly | Indian Streetwear",
    template: "%s | SERIES Clothing",
  },
  description:
    "Explore SERIES Indian streetwear in our interactive 3D clothing rack studio. Oversized graphic tees, heavyweight hoodies, Meme Series, Quotes Series & Women's cropped tees. Designed for Street Culture.",
  keywords: [
    "SERIES clothing",
    "Indian streetwear",
    "oversized t-shirts India",
    "graphic tees India",
    "streetwear hoodies",
    "Meme Series",
    "Quotes Series",
  ],
  openGraph: {
    title: "SERIES — Express Yourself Effortlessly",
    description:
      "Browse the 3D virtual clothing rack for SERIES Indian streetwear. Designed for Street Culture.",
    type: "website",
    locale: "en_IN",
    siteName: "SERIES Clothing",
    images: [
      {
        url: assetUrl("/images/series-logo.png"),
        width: 800,
        height: 400,
        alt: "SERIES Clothing Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SERIES — Express Yourself Effortlessly",
    description: "Indian Streetwear Studio. Designed for Street Culture.",
    images: [assetUrl("/images/series-logo.png")],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bodoni.variable} ${jakarta.variable}`}>
      <body className="font-body bg-[#D2F7FF] text-[#1B0633] antialiased selection:bg-[#1B0633] selection:text-[#FFD166]">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
