import type { Metadata } from "next";
import PolicyPlaceholderPage from "@/components/store/PolicyPlaceholderPage";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <PolicyPlaceholderPage
      eyebrow="Store Policy"
      title="Privacy Policy"
      note="On seriesclothing.com, the footer Privacy Policy link currently points to '#'. Per your instructions, no privacy terms have been invented here—supply your approved privacy policy text to publish it on this page."
    />
  );
}
