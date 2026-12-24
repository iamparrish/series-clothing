import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#D2F7FF] text-[#1B0633]">
      <Navbar />
      <main className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
        <div className="w-full rounded-3xl border border-[#1B0633]/20 bg-[#FFD166] p-10 shadow-xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] opacity-70">Error 404</p>
          <h1 className="font-heading mt-2 text-4xl font-black">Page Not Found</h1>
          <p className="mt-3 text-sm opacity-85">
            That hanger is empty—the page or garment you requested doesn&apos;t exist.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="rounded-full bg-[#1B0633] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#FFD166]"
            >
              Back to 3D Rack
            </Link>
            <Link
              href="/shop"
              className="rounded-full border border-[#1B0633] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#1B0633]"
            >
              Shop All
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
