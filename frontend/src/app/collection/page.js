import { fetchCollections } from "@/lib/api";
import CollectionClient from "@/components/CollectionClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Collection — hiréa WORLD",
  description:
    "Explore contemporary Indian handloom garments sculpted through architectural proportion and construction.",
};

export default async function CollectionPage() {
  const { items, categories } = await fetchCollections();
  return <CollectionClient initialItems={items} initialCategories={categories} />;
}

