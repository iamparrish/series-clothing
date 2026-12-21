import type { Metadata } from "next";
import PolicyPlaceholderPage from "@/components/store/PolicyPlaceholderPage";
import { BRAND_CONFIG } from "@/data/brand";

export const metadata: Metadata = { title: "Legal & Compliance" };

export default function LegalPage() {
  return (
    <PolicyPlaceholderPage
      eyebrow="SERIES Compliance"
      title="Legal & Compliance"
      note="Official GST registration and legal compliance details for Series Clothing are published on the live compliance page."
      externalLink={{
        label: "Open Official Legal & Compliance Page",
        href: BRAND_CONFIG.socials.legalCompliance,
      }}
    />
  );
}
