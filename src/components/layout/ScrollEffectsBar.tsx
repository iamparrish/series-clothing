"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export default function ScrollEffectsBar() {
  const [progress, setProgress] = useState(0);
  const [showTopBtn, setShowTopBtn] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)));
      setShowTopBtn(scrollTop > 720);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      {/* Top Scroll Progress Rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[3px] bg-transparent"
      >
        <div
          className="h-full origin-left bg-[#1B0633] transition-transform duration-75"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {/* Floating Back-to-3D-Rack Pill */}
      {showTopBtn && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll back to 3D Rack"
          className="fixed bottom-3 right-3 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#FFD166]/30 bg-[#1B0633] px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-[#FFD166] shadow-xl transition-transform hover:-translate-y-0.5 sm:bottom-5 sm:right-5 sm:px-4 sm:py-2.5 sm:text-xs"
        >
          <ArrowUp className="h-3.5 w-3.5" />
          <span>3D Rack</span>
        </button>
      )}
    </>
  );
}
