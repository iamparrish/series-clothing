import type { Metadata } from "next";
import PolicyPlaceholderPage from "@/components/store/PolicyPlaceholderPage";

export const metadata: Metadata = { title: "FAQs" };

export default function FaqsPage() {
  return (
    <PolicyPlaceholderPage
      eyebrow="Help & Support"
      title="Frequently Asked Questions"
      note="On seriesclothing.com, the footer FAQs link currently points to '#'. Per your instructions, no FAQ answers have been invented here—supply your approved questions and answers to publish them on this page."
    />
  );
}
