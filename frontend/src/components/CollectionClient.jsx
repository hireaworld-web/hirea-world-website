"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Search, ShoppingBag, X } from "lucide-react";
import { fetchCollections } from "@/lib/api";
import { useApp } from "./AppContext";

export default function CollectionClient({ initialItems, initialCategories }) {
  const [items, setItems] = useState(initialItems);
  const [categories] = useState(initialCategories);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedPiece, setSelectedPiece] = useState(null);

  const { addToBag, toggleWishlist, wishlist } = useApp();

  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      const res = await fetchCollections({ category: activeCategory, search });
      if (active) {
        setItems(res.items);
        setLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [activeCategory, search]);

  return (
    <section style={{ paddingBlock: "clamp(48px, 6vw, 84px)", backgroundColor: "var(--bg-ivory)" }}>
      <div className="editorial-container">
        {/* Header */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: 24,
            paddingBottom: 32,
            borderBottom: "1px solid var(--border-sand)",
            marginBottom: 34,
          }}
        >
          <div data-gsap-reveal>
            <div className="way-eyebrow" style={{ marginBottom: 10 }}>
              WEARABLE ARCHITECTURE
            </div>
            <h1 className="font-serif" style={{ fontSize: "clamp(38px, 4.5vw, 58px)", fontWeight: 500 }}>
              The Collection
            </h1>
          </div>

          {/* Search & Category Filters */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                border: "1px solid var(--border-sand)",
                backgroundColor: "var(--bg-linen)",
                padding: "9px 14px",
                minWidth: 230,
              }}
            >
              <Search size={15} color="#847566" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search textiles or silhouettes..."
                style={{
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: 13,
                  color: "var(--text-primary)",
                  width: "100%",
                }}
              />
            </div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 36 }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`btn-outline ${activeCategory === cat ? "is-active" : ""}`}
              data-cursor-magnetic
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <p style={{ fontSize: 14, color: "var(--text-muted)", paddingBlock: 40 }}>
            Loading curated handloom pieces...
          </p>
        ) : items.length === 0 ? (
          <div style={{ paddingBlock: 56, textAlign: "center" }}>
            <p className="font-serif" style={{ fontSize: 28, marginBottom: 10 }}>
              No pieces matched your filter.
            </p>
            <button
              type="button"
              className="btn-espresso"
              onClick={() => {
                setActiveCategory("All");
                setSearch("");
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
              gap: "clamp(24px, 3vw, 36px)",
            }}
          >
            {items.map((item) => {
              const saved = wishlist.some((w) => w.id === item.id);
              return (
                <article
                  key={item.id}
                  id={item.slug}
                  style={{
                    backgroundColor: "var(--bg-linen)",
                    border: "1px solid var(--border-sand)",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      aspectRatio: "4 / 4.6",
                      overflow: "hidden",
                      backgroundColor: "#e8dfd2",
                    }}
                    data-cursor-text="INSPECT"
                    onClick={() => setSelectedPiece(item)}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transition: "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                    />
                    <button
                      type="button"
                      aria-label="Save piece"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(item);
                      }}
                      style={{
                        position: "absolute",
                        top: 14,
                        right: 14,
                        width: 36,
                        height: 36,
                        borderRadius: "9999px",
                        border: "1px solid rgba(44,34,26,0.16)",
                        backgroundColor: saved ? "var(--bg-espresso)" : "rgba(250,248,245,0.92)",
                        color: saved ? "#faf8f5" : "var(--text-primary)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Bookmark size={15} fill={saved ? "currentColor" : "none"} />
                    </button>
                  </div>

                  <div style={{ padding: "22px 22px 24px", flex: 1, display: "flex", flexDirection: "column" }}>
                    <span
                      style={{
                        fontSize: 10.5,
                        letterSpacing: "0.2em",
                        textTransform: "uppercase",
                        color: "var(--accent-gold)",
                      }}
                    >
                      {item.category}
                    </span>
                    <h2
                      className="font-serif"
                      style={{ fontSize: 25, fontWeight: 500, marginTop: 6, marginBottom: 8 }}
                    >
                      {item.name}
                    </h2>
                    <p style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 12 }}>
                      {item.fabric} &middot; {item.origin}
                    </p>
                    <p
                      style={{
                        fontSize: 13.5,
                        lineHeight: 1.65,
                        color: "var(--text-secondary)",
                        marginBottom: 20,
                        flex: 1,
                      }}
                    >
                      {item.description}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        paddingTop: 16,
                        borderTop: "1px solid var(--border-sand)",
                      }}
                    >
                      <span style={{ fontSize: 15, fontWeight: 500 }}>
                        ₹{item.priceInr.toLocaleString("en-IN")}
                      </span>
                      <button
                        type="button"
                        className="btn-espresso"
                        style={{ padding: "10px 16px" }}
                        onClick={() => addToBag(item)}
                        data-cursor-magnetic
                      >
                        <ShoppingBag size={13} /> Add to Bag
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick View Modal */}
      {selectedPiece && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 230,
            backgroundColor: "rgba(36, 20, 7, 0.6)",
            backdropFilter: "blur(5px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setSelectedPiece(null)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 880,
              backgroundColor: "var(--bg-ivory)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              overflow: "hidden",
              position: "relative",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSelectedPiece(null)}
              aria-label="Close quick view"
              style={{ position: "absolute", top: 14, right: 14, zIndex: 5 }}
            >
              <X size={20} />
            </button>

            <div style={{ minHeight: 360, backgroundColor: "var(--bg-linen)" }}>
              <img
                src={selectedPiece.image}
                alt={selectedPiece.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            <div style={{ padding: "36px 32px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <span style={{ fontSize: 10.5, letterSpacing: "0.22em", color: "var(--accent-gold)" }}>
                {selectedPiece.category.toUpperCase()}
              </span>
              <h3 className="font-serif" style={{ fontSize: 34, marginTop: 8, marginBottom: 10 }}>
                {selectedPiece.name}
              </h3>
              <p style={{ fontSize: 18, fontWeight: 500, marginBottom: 16 }}>
                ₹{selectedPiece.priceInr.toLocaleString("en-IN")}
              </p>
              <div className="gold-rule" style={{ marginBlock: "0 18px" }} />
              <p style={{ fontSize: 14, lineHeight: 1.75, color: "var(--text-secondary)", marginBottom: 18 }}>
                {selectedPiece.description}
              </p>
              <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 6 }}>
                <strong>Textile:</strong> {selectedPiece.fabric}
              </p>
              <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 6 }}>
                <strong>Silhouette:</strong> {selectedPiece.silhouette}
              </p>
              <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 26 }}>
                <strong>Weaving Cluster:</strong> {selectedPiece.origin}
              </p>

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn-espresso"
                  onClick={() => {
                    addToBag(selectedPiece);
                    setSelectedPiece(null);
                  }}
                >
                  Add to Bag
                </button>
                <Link
                  href={`/contact?subject=${encodeURIComponent(selectedPiece.name)}`}
                  className="btn-outline"
                  onClick={() => setSelectedPiece(null)}
                >
                  Book Custom Fitting
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

