import { fetchBrandContent } from "@/lib/api";
import ContactClient from "@/components/ContactClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Us — hiréa WORLD",
  description:
    "Book a private consultation at the hiréa Kala Ghoda atelier or send a bespoke sizing and garment inquiry.",
};

export default async function ContactPage({ searchParams }) {
  const brand = await fetchBrandContent();
  const params = await searchParams;
  const subject = typeof params?.subject === "string" ? params.subject : "";

  return <ContactClient atelierDetails={brand.atelierDetails} initialSubject={subject} />;
}

