import { FALLBACK_COLLECTION } from "./fallbackData";

export function getCollectionItems(config) {
  return Array.isArray(config?.collection) ? config.collection : FALLBACK_COLLECTION;
}

export function getCollectionCategories(items) {
  return ["All", ...new Set(items.map((i) => i.category).filter(Boolean))];
}

export function filterCollection(items, { category = "All", search = "", featured = false } = {}) {
  const cat = String(category || "All").toLowerCase();
  const q = String(search || "").trim().toLowerCase();
  return items.filter((item) => {
    if (cat !== "all" && String(item.category || "").toLowerCase() !== cat) return false;
    if (featured && !item.featured) return false;
    if (!q) return true;
    return [item.name, item.fabric, item.category, item.description]
      .some((v) => String(v || "").toLowerCase().includes(q));
  });
}
