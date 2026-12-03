import { FALLBACK_BRAND_CONTENT, FALLBACK_COLLECTION } from "./fallbackData";

const SERVER_API_BASE =
  process.env.API_BASE_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:5050" : "");

function getUrl(path) {
  if (typeof window === "undefined") {
    return SERVER_API_BASE ? `${SERVER_API_BASE}${path}` : "";
  }
  return path;
}

export async function fetchBrandContent() {
  try {
    const url = getUrl("/api/brand");
    if (!url) return FALLBACK_BRAND_CONTENT;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load brand content");
    const json = await res.json();
    return json.data || FALLBACK_BRAND_CONTENT;
  } catch {
    return FALLBACK_BRAND_CONTENT;
  }
}

export async function fetchCollections({ category = "All", search = "" } = {}) {
  try {
    const params = new URLSearchParams();
    if (category && category !== "All") params.set("category", category);
    if (search.trim()) params.set("search", search.trim());
    const qs = params.toString() ? `?${params.toString()}` : "";
    const url = getUrl(`/api/collections${qs}`);
    if (!url) throw new Error("Use local collection data");
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load collections");
    const json = await res.json();
    return {
      items: json.data || [],
      categories: json.categories || ["All", "Outerwear", "Ensembles", "Dresses & Tunics"],
    };
  } catch {
    const items = FALLBACK_COLLECTION.filter((item) => {
      const catOk = category === "All" || item.category === category;
      const q = search.trim().toLowerCase();
      const searchOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.fabric.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return catOk && searchOk;
    });
    return {
      items,
      categories: ["All", "Outerwear", "Ensembles", "Dresses & Tunics"],
    };
  }
}

export async function submitContactInquiry(payload) {
  const res = await fetch(getUrl("/api/contact"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) {
    const err = new Error(json.error || "Unable to send inquiry");
    err.fields = json.errors || {};
    throw err;
  }
  return json;
}

export async function subscribeNewsletter(email) {
  const res = await fetch(getUrl("/api/newsletter"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Unable to subscribe");
  }
  return json;
}

export async function unlockEditor(password) {
  const res = await fetch(getUrl("/api/editor/auth"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Invalid password");
  }
  return json;
}

export async function uploadEditorImage({ password, filename, dataUrl, githubToken }) {
  const res = await fetch(getUrl("/api/editor/upload"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password, filename, dataUrl, githubToken }),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Upload failed");
  }
  return json;
}

export async function saveEditorConfig({ password, config, githubToken }) {
  const res = await fetch(getUrl("/api/editor/save"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password, config, githubToken }),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Save failed");
  }
  return json;
}
