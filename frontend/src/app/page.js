import { fetchBrandContent } from "@/lib/api";
import HomeClient from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const brand = await fetchBrandContent();
  return <HomeClient brand={brand} />;
}

