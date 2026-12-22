"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle, Instagram, Facebook, ArrowUpRight } from "lucide-react";
import { BRAND_CONFIG } from "@/data/brand";
import { baseUrl } from "@/lib/assets";

export default function Footer() {
  const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        "Hi SERIES! I have a question about a product."
      )}`
    : baseUrl("/contact?topic=whatsapp");

  return (
    <footer
      data-surface="dark"
      className="bg-chocopie border-t border-[#FEEFB8]/15 bg-[#432F2E] text-[#FEEFB8]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <span
              aria-hidden="true"
              className="inline-block h-9 w-32 bg-[#FEEFB8]"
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
            <p className="font-heading mt-4 text-2xl font-extrabold tracking-tight text-[#FEEFB8]">
              {BRAND_CONFIG.footerLine}
            </p>
            <p className="mt-2 max-w-sm text-sm text-[#FEEFB8]/80">
              {BRAND_CONFIG.headline}. Indian streetwear built in small editorial drops with
              heavyweight silhouettes and expressive graphics.
            </p>

            {/* Socials & WhatsApp */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <a
                href={whatsappHref}
                target={whatsappNumber ? "_blank" : undefined}
                rel={whatsappNumber ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-2 rounded-full bg-[#FEEFB8] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#432F2E] transition-opacity hover:opacity-90"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {whatsappNumber ? "WhatsApp Us" : "WhatsApp (Set Number)"}
              </a>
              <a
                href={BRAND_CONFIG.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="SERIES on Instagram"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FEEFB8]/30 px-4 py-2 text-xs font-semibold text-[#FEEFB8] transition-colors hover:bg-[#FEEFB8]/10"
              >
                <Instagram className="h-3.5 w-3.5" />
                Instagram
              </a>
              <a
                href={BRAND_CONFIG.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="SERIES on Facebook"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FEEFB8]/30 px-4 py-2 text-xs font-semibold text-[#FEEFB8] transition-colors hover:bg-[#FEEFB8]/10"
              >
                <Facebook className="h-3.5 w-3.5" />
                Facebook
              </a>
            </div>
          </div>

          {/* Store Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#FEEFB8]/70">
              Store
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/shop" className="hover:underline">
                  Shop All
                </Link>
              </li>
              <li>
                <Link href="/collections/series-essentials" className="hover:underline">
                  Series Essentials
                </Link>
              </li>
              <li>
                <Link href="/collections/meme-series" className="hover:underline">
                  Meme Series
                </Link>
              </li>
              <li>
                <Link href="/collections/quotes-series" className="hover:underline">
                  Quotes Series
                </Link>
              </li>
              <li>
                <Link href="/collections/women" className="hover:underline">
                  Women
                </Link>
              </li>
              <li>
                <Link href="/collections/hoodies" className="hover:underline">
                  Hoodies
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#FEEFB8]/70">
              Support & Legal
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              <li>
                <Link href="/contact" className="hover:underline">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:underline">
                  Return & Exchange
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="hover:underline">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:underline">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="hover:underline">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:underline">
                  Account & Orders
                </Link>
              </li>
              <li className="col-span-2">
                <a
                  href={BRAND_CONFIG.socials.legalCompliance}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  Legal & Compliance (GST Registration)
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#FEEFB8]/15 pt-6 text-xs text-[#FEEFB8]/70 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SERIES Clothing. {BRAND_CONFIG.footerLine}</p>
          <p>Official storefront built for seriesclothing.com</p>
        </div>
      </div>
    </footer>
  );
}
