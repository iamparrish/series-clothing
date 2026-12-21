import type { Metadata } from "next";
import PolicyPlaceholderPage from "@/components/store/PolicyPlaceholderPage";

export const metadata: Metadata = { title: "Return & Exchange Policy" };

export default function ReturnsPage() {
  return (
    <PolicyPlaceholderPage
      eyebrow="Store Policy"
      title="Return & Exchange Policy"
      note="On seriesclothing.com, the footer Return/Exchange link currently points to a staging/external URL. Per your instructions, no return or exchange terms have been invented here—supply your approved policy text to publish it on this page."
    />
  );
}
