"use client";

import React, { useState } from "react";
import Link from "next/link";
import { User, Package, KeyRound, AlertCircle } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/layout/CartDrawer";
import SearchModal from "@/components/layout/SearchModal";

export default function AccountPage() {
  const [tab, setTab] = useState<"login" | "register" | "reset" | "orders">("login");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [orders, setOrders] = useState<
    Array<{ id: number; status: string; total: string; date_created: string }>
  >([]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: tab, email, name }),
      });
      const data = await res.json();
      if (data.orders) setOrders(data.orders);
      setStatusMsg(data.message || (data.ok ? "Request complete." : "Could not complete request."));
    } catch {
      setStatusMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#C4DAE8] text-[#432F2E]">
      <Navbar />

      <main className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#432F2E]/20 bg-[#FEEFB8] p-6 shadow-xl sm:p-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] opacity-70">
            SERIES Member & Order Portal
          </p>
          <h1 className="font-heading mt-1 text-3xl font-black">Account & Orders</h1>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {[
              { id: "login", label: "Login", icon: User },
              { id: "register", label: "Sign Up", icon: User },
              { id: "orders", label: "Order History", icon: Package },
              { id: "reset", label: "Reset Password", icon: KeyRound },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id as typeof tab);
                    setStatusMsg(null);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    tab === t.id
                      ? "bg-[#432F2E] text-[#FEEFB8]"
                      : "border border-[#432F2E]/25 bg-[#C4DAE8]/60 text-[#432F2E]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {tab === "register" && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#432F2E]/25 bg-[#C4DAE8]/45 px-3.5 text-sm font-medium"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#432F2E]/25 bg-[#C4DAE8]/45 px-3.5 text-sm font-medium"
              />
            </div>

            {(tab === "login" || tab === "register") && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#432F2E]/25 bg-[#C4DAE8]/45 px-3.5 text-sm font-medium"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#432F2E] px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-[#FEEFB8] transition-colors hover:bg-[#5C4443] disabled:opacity-50"
            >
              {loading
                ? "Checking..."
                : tab === "login"
                ? "Sign In"
                : tab === "register"
                ? "Create Account"
                : tab === "orders"
                ? "Lookup Orders"
                : "Request Password Reset"}
            </button>
          </form>

          {statusMsg && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#432F2E]/25 bg-[#C4DAE8]/75 p-4 text-xs leading-relaxed font-semibold">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{statusMsg}</p>
            </div>
          )}

          {orders.length > 0 && (
            <div className="mt-5 space-y-2 border-t border-[#432F2E]/15 pt-4">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between rounded-xl border border-[#432F2E]/20 bg-[#C4DAE8]/50 px-3.5 py-2.5 text-xs"
                >
                  <span className="font-extrabold">Order #{o.id}</span>
                  <span className="uppercase">{o.status}</span>
                  <span className="font-bold">₹{o.total}</span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 border-t border-[#432F2E]/15 pt-4 text-xs opacity-80">
            Guest checkout works without an account.{" "}
            <Link href="/shop" className="font-bold underline">
              Browse the store →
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
