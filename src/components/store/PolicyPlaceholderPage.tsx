import React from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/layout/CartDrawer";
import SearchModal from "@/components/layout/SearchModal";

export default function PolicyPlaceholderPage({
  eyebrow,
  title,
  note,
  externalLink,
}: {
  eyebrow: string;
  title: string;
  note: string;
  externalLink?: { label: string; href: string };
}) {
  return (
    <div className="min-h-screen bg-[#D2F7FF] text-[#1B0633]">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-[#1B0633]/20 bg-[#FFD166] p-8 sm:p-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] opacity-70">
            {eyebrow}
          </p>
          <h1 className="font-heading mt-1 text-3xl font-black sm:text-4xl">{title}</h1>
          <p className="mt-4 text-sm leading-relaxed text-[#1B0633]/85">{note}</p>
          {externalLink && (
            <div className="mt-5">
              <a
                href={externalLink.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex rounded-full bg-[#1B0633] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FFD166]"
              >
                {externalLink.label} →
              </a>
            </div>
          )}
          <div className="mt-8 border-t border-[#1B0633]/15 pt-5">
            <Link href="/" className="text-xs font-bold uppercase tracking-wider underline">
              ← Return to 3D Rack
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
