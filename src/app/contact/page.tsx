import type { Metadata } from "next";
import PolicyPlaceholderPage from "@/components/store/PolicyPlaceholderPage";

export const metadata: Metadata = { title: "Contact Us" };

export default function ContactPage() {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
  const phone = process.env.NEXT_PUBLIC_SUPPORT_PHONE;
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

  return (
    <PolicyPlaceholderPage
      eyebrow="SERIES Support"
      title="Contact Us"
      note={
        email || phone || whatsapp
          ? `Reach SERIES support via ${[
              email ? `Email: ${email}` : null,
              phone ? `Phone: ${phone}` : null,
              whatsapp ? `WhatsApp: +${whatsapp}` : null,
            ]
              .filter(Boolean)
              .join(" · ")}.`
          : "Official support contact details (WhatsApp number, support email, and studio phone) are awaiting your input in .env.local so we do not publish unverified contact info."
      }
      externalLink={{
        label: "Message SERIES on Instagram",
        href: "https://www.instagram.com/seriesclothing.official/",
      }}
    />
  );
}
