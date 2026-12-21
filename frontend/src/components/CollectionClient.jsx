"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, Plus, Search, ShoppingBag, Trash2, X } from "lucide-react";
import { useApp } from "./AppContext";
import { useEditor } from "./EditorContext";
import EditableText from "./EditableText";
import EditableImage from "./EditableImage";
import { filterCollection, getCollectionCategories, getCollectionItems } from "@/lib/collection";

const formatPrice = (v) => `₹${Number(v || 0).toLocaleString("en-IN")}`;

export default function CollectionClient() {
  const { siteConfig, isEditMode, updateField } = useEditor();
  const allItems = getCollectionItems(siteConfig);
  const categories = getCollectionCategories(allItems);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedPiece, setSelectedPiece] = useState(null);

  const { addToBag, toggleWishlist, wishlist } = useApp();

  const items = filterCollection(allItems, { category: activeCategory, search });

  const addPiece = () => {
    const stamp = Date.now();
    const newPiece = {
      id: `p-${stamp}`,
      slug: `piece-${stamp}`,
      name: "New Piece",
      category: allItems[0]?.category || "Outerwear",
      fabric: "Handwoven Fabric",
      origin: "Weaving Cluster",
      priceInr: 0,
      description: "Describe this piece...",
      silhouette: "Silhouette details",
      image: "/images/textile-banner.jpg",
      featured: false,
    };
    updateField("collection", [...allItems, newPiece]);
    setActiveCategory("All");
    setSearch("");
  };

  const removePiece = (id) => {
    if (!window.confirm("Remove this piece from the collection?")) return;
    updateField("collection", allItems.filter((p) => p.id !== id));
  };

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
            <EditableText
              path="collectionPage.eyebrow"
              fallback="WEARABLE ARCHITECTURE"
              as="div"
              className="way-eyebrow"
              style={{ marginBottom: 10 }}
            />
            <EditableText
              path="collectionPage.title"
              fallback="The Collection"
              as="h1"
              className="font-serif"
              style={{ fontSize: "clamp(38px, 4.5vw, 58px)", fontWeight: 500 }}
            />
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
          {isEditMode && (
            <button type="button" className="btn-espresso" onClick={addPiece}>
              <Plus size={14} /> Add New Piece
            </button>
          )}
        </div>

        {/* Grid */}
        {items.length === 0 ? (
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
              gridTemplateColumns: "repeat(auto-fill, minmax(min(310px, 100%), 1fr))",
              gap: "clamp(24px, 3vw, 36px)",
            }}
          >
            {items.map((item) => {
              const saved = wishlist.some((w) => w.id === item.id);
              const idx = allItems.indexOf(item);
              const base = `collection.${idx}`;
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
                    data-cursor-text={isEditMode ? undefined : "INSPECT"}
                    onClick={() => !isEditMode && setSelectedPiece(item)}
                  >
                    <EditableImage
                      path={`${base}.image`}
                      alt={item.name}
                      buttonPosition="center"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transition: "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                    />
                    {isEditMode && (
                      <button
                        type="button"
                        aria-label="Remove piece"
                        onClick={(e) => {
                          e.stopPropagation();
                          removePiece(item.id);
                        }}
                        style={{
                          position: "absolute",
                          top: 14,
                          left: 14,
                          zIndex: 26,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "7px 10px",
                          fontSize: 11,
                          backgroundColor: "#9b2c2c",
                          color: "#fff",
                          border: "none",
                          cursor: "pointer",
                        }}
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    )}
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
                      <EditableText path={`${base}.category`} as="span" />
                    </span>
                    <EditableText
                      path={`${base}.name`}
                      as="h2"
                      className="font-serif"
                      style={{ fontSize: 25, fontWeight: 500, marginTop: 6, marginBottom: 8 }}
                    />
                    <p style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 12 }}>
                      <EditableText path={`${base}.fabric`} as="span" /> &middot;{" "}
                      <EditableText path={`${base}.origin`} as="span" />
                    </p>
                    <EditableText
                      path={`${base}.description`}
                      as="p"
                      multiline
                      style={{
                        fontSize: 13.5,
                        lineHeight: 1.65,
                        color: "var(--text-secondary)",
                        marginBottom: 20,
                        flex: 1,
                      }}
                    />

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        paddingTop: 16,
                        borderTop: "1px solid var(--border-sand)",
                      }}
                    >
                      <EditableText
                        path={`${base}.priceInr`}
                        as="span"
                        numeric
                        format={formatPrice}
                        style={{ fontSize: 15, fontWeight: 500 }}
                      />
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
                {String(selectedPiece.category || "").toUpperCase()}
              </span>
              <h3 className="font-serif" style={{ fontSize: 34, marginTop: 8, marginBottom: 10 }}>
                {selectedPiece.name}
              </h3>
              <p style={{ fontSize: 18, fontWeight: 500, marginBottom: 16 }}>
                {formatPrice(selectedPiece.priceInr)}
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

