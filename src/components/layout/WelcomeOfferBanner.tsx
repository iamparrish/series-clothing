"use client";

import React, { useEffect, useState } from "react";
import { X, Tag, Check } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";

export default function WelcomeOfferBanner() {
  const [visible, setVisible] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [nearFooter, setNearFooter] = useState(false);
  const [copied, setCopied] = useState(false);
  const setCoupon = useCartStore((s) => s.setCoupon);

  useEffect(() => {
    const dismissed = sessionStorage.getItem("series-welcome10-dismissed");
    if (dismissed) return;
    const t = setTimeout(() => setVisible(true), 4000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => setNearFooter(entries.some((e) => e.isIntersecting)),
      { threshold: 0.05 }
    );
    obs.observe(footer);
    return () => obs.disconnect();
  }, []);

  if (!visible || !pastHero || nearFooter) return null;

  function dismiss() {
    sessionStorage.setItem("series-welcome10-dismissed", "1");
    setVisible(false);
  }

  function applyAndCopy() {
    navigator.clipboard?.writeText("WELCOME10").catch(() => {});
    setCoupon("WELCOME10", 10, null);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <aside
      aria-label="First order offer"
      className="fixed bottom-16 left-4 right-4 z-30 rounded-2xl border border-[#432F2E]/30 bg-[#FEEFB8] p-3.5 text-[#432F2E] shadow-xl sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-xs sm:p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider">
          <Tag className="h-3.5 w-3.5" />
          <span>First Order Offer</span>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss offer"
          className="rounded-full p-1 hover:bg-[#432F2E]/10"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <p className="mt-1.5 text-sm font-bold leading-snug">
        Get 10% off your first SERIES drop with code{" "}
        <span className="rounded-md bg-[#432F2E] px-1.5 py-0.5 text-xs text-[#FEEFB8]">
          WELCOME10
        </span>
      </p>
      <button
        type="button"
        onClick={applyAndCopy}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#432F2E] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FEEFB8] transition-colors hover:bg-[#5C4443]"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5" /> Applied to Bag
          </>
        ) : (
          "Apply WELCOME10"
        )}
      </button>
    </aside>
  );
}
