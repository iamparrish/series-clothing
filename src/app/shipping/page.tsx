import type { Metadata } from "next";
import PolicyPlaceholderPage from "@/components/store/PolicyPlaceholderPage";

export const metadata: Metadata = { title: "Shipping Policy" };

export default function ShippingPage() {
  return (
    <PolicyPlaceholderPage
      eyebrow="Store Policy"
      title="Shipping Policy"
      note="On seriesclothing.com, the footer Shipping Policy link currently points to '#'. Per your instructions, no shipping timelines or fee clauses have been invented here—supply your approved shipping policy text to publish it on this page."
    />
  );
}
