"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Menu, Search, ShoppingBag, User, X, Trash2 } from "lucide-react";
import { useApp } from "./AppContext";
import { useEditor } from "./EditorContext";
import EditableText from "./EditableText";
import { filterCollection, getCollectionItems } from "@/lib/collection";

const NAV_ITEMS = [
  { label: "Shop", href: "/collection", comingSoon: "Shop" },
  { label: "About", href: "/about", comingSoon: "About Us" },
  { label: "Contact", href: "/contact" },
];

export default function Header() {
  const pathname = usePathname();
  const { bag, wishlist, bagOpen, setBagOpen, searchOpen, setSearchOpen, removeFromBag } =
    useApp();
  const { siteConfig, isEditMode } = useEditor();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [comingSoonFeature, setComingSoonFeature] = useState(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const totalBagCount = bag.reduce((sum, item) => sum + item.qty, 0);
  const totalBagPrice = bag.reduce((sum, item) => sum + Number(item.priceInr || 0) * item.qty, 0);

  useEffect(() => {
    if (!searchOpen) return;
    let active = true;
    setSearching(true);
    const timer = setTimeout(() => {
      if (active) {
        setResults(filterCollection(getCollectionItems(siteConfig), { search: query }));
        setSearching(false);
      }
    }, 120);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, searchOpen, siteConfig]);

  // Shop and About show "Coming Soon" to visitors; in Edit Mode they still open so the pages can be edited.
  const handleNavClick = (event, item) => {
    setMobileOpen(false);
    if (item.comingSoon && !isEditMode) {
      event.preventDefault();
      setComingSoonFeature(item.comingSoon);
    }
  };

  return (
    <>
      <header className="site-header">
        <div className="editorial-container header-inner">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} strokeWidth={1.5} />
            </button>

            <nav className="nav-links" aria-label="Primary Navigation">
              <Link
                href="/"
                className={`nav-link ${pathname === "/" ? "is-active" : ""}`}
                data-cursor-magnetic
              >
                Home
              </Link>
              {NAV_ITEMS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={(event) => handleNavClick(event, item)}
                    className={`nav-link ${isActive ? "is-active" : ""}`}
                    data-cursor-magnetic
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <Link href="/" className="brand-mark" aria-label="hiréa WORLD Home">
            {siteConfig?.theme?.logoMode === "image" && siteConfig?.theme?.logoImage ? (
              <img
                src={siteConfig.theme.logoImage}
                alt={siteConfig.brand || "hiréa"}
                style={{ maxHeight: 46, width: "auto", objectFit: "contain" }}
              />
            ) : (
              <>
                <EditableText path="brand" as="span" className="brand-mark-title" />
                <EditableText path="tagline" as="span" className="brand-mark-sub" />
              </>
            )}
          </Link>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label="Search garments"
              onClick={() => setComingSoonFeature("Archive Search")}
              data-cursor-magnetic
            >
              <Search size={18} strokeWidth={1.5} />
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label="Saved pieces"
              onClick={() => setComingSoonFeature("Saved Wishlist")}
              data-cursor-magnetic
            >
              <Bookmark size={18} strokeWidth={1.5} />
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label="Client account"
              onClick={() => setComingSoonFeature("Private Client Account")}
              data-cursor-magnetic
            >
              <User size={18} strokeWidth={1.5} />
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label="Open shopping bag"
              onClick={() => setComingSoonFeature("Atelier Bag")}
              data-cursor-magnetic
            >
              <ShoppingBag size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            backgroundColor: "rgba(36, 20, 7, 0.45)",
            backdropFilter: "blur(4px)",
          }}
          onClick={() => setMobileOpen(false)}
        >
          <div
            style={{
              width: "min(320px, 86vw)",
              height: "100%",
              backgroundColor: "var(--bg-ivory)",
              padding: "28px 24px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 36,
                }}
              >
                <span className="brand-mark-title" style={{ fontSize: 26 }}>
                  hiréa
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {[
                  { label: "Home", href: "/" },
                  ...NAV_ITEMS,
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={(event) => handleNavClick(event, item)}
                    className="font-serif"
                    style={{
                      fontSize: 28,
                      color: pathname === item.href ? "var(--accent-gold)" : "var(--text-primary)",
                    }}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <p style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.6 }}>
              14 Kala Ghoda Courtyard, Mumbai
              <br />
              atelier@hireaworld.com
            </p>
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {searchOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 220,
            backgroundColor: "rgba(36, 20, 7, 0.55)",
            backdropFilter: "blur(6px)",
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
            paddingTop: "8vh",
            paddingInline: 20,
          }}
          onClick={() => setSearchOpen(false)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 680,
              backgroundColor: "var(--bg-ivory)",
              border: "1px solid var(--border-sand)",
              padding: "28px",
              boxShadow: "0 28px 64px rgba(0,0,0,0.22)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                borderBottom: "1px solid var(--border-sand)",
                paddingBottom: 14,
                marginBottom: 20,
              }}
            >
              <Search size={18} color="#847566" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search handloom coats, tussar silk, ensembles..."
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: 15,
                  color: "var(--text-primary)",
                }}
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <X size={18} />
              </button>
            </div>

            {searching ? (
              <p style={{ fontSize: 13, color: "var(--text-muted)" }}>Searching atelier archive...</p>
            ) : results.length === 0 ? (
              <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
                No pieces matched "{query}". Try "silk", "ikat", or "wrap".
              </p>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                  gap: 14,
                  maxHeight: "52vh",
                  overflowY: "auto",
                }}
              >
                {results.map((item) => (
                  <Link
                    key={item.id}
                    href={`/collection#${item.slug}`}
                    onClick={() => setSearchOpen(false)}
                    style={{
                      display: "flex",
                      gap: 12,
                      padding: 10,
                      border: "1px solid var(--border-sand)",
                      backgroundColor: "var(--bg-linen)",
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: 64, height: 76, objectFit: "cover" }}
                    />
                    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
                      <span style={{ fontSize: 10, letterSpacing: "0.14em", color: "var(--accent-gold)" }}>
                        {item.category.toUpperCase()}
                      </span>
                      <span className="font-serif" style={{ fontSize: 17, marginTop: 2 }}>
                        {item.name}
                      </span>
                      <span style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                        ₹{Number(item.priceInr || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Shopping Bag Drawer */}
      {bagOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 220,
            backgroundColor: "rgba(36, 20, 7, 0.45)",
            backdropFilter: "blur(4px)",
            display: "flex",
            justifyContent: "flex-end",
          }}
          onClick={() => setBagOpen(false)}
        >
          <div
            style={{
              width: "min(400px, 92vw)",
              height: "100%",
              backgroundColor: "var(--bg-ivory)",
              padding: "28px 24px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingBottom: 18,
                  borderBottom: "1px solid var(--border-sand)",
                }}
              >
                <span className="font-serif" style={{ fontSize: 26 }}>
                  Atelier Bag ({totalBagCount})
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setBagOpen(false)}
                  aria-label="Close bag"
                >
                  <X size={20} />
                </button>
              </div>

              {bag.length === 0 ? (
                <div style={{ paddingTop: 48, textAlign: "center" }}>
                  <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 20 }}>
                    Your atelier bag is currently empty.
                  </p>
                  <Link
                    href="/collection"
                    className="btn-espresso"
                    onClick={() => setBagOpen(false)}
                  >
                    Explore Collection
                  </Link>
                </div>
              ) : (
                <div
                  style={{
                    marginTop: 20,
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                    maxHeight: "58vh",
                    overflowY: "auto",
                  }}
                >
                  {bag.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        gap: 12,
                        paddingBottom: 14,
                        borderBottom: "1px solid var(--border-sand)",
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{ width: 68, height: 84, objectFit: "cover" }}
                      />
                      <div style={{ flex: 1 }}>
                        <p className="font-serif" style={{ fontSize: 18 }}>
                          {item.name}
                        </p>
                        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                          Qty: {item.qty} &middot; ₹{Number(item.priceInr || 0).toLocaleString("en-IN")}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeFromBag(item.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {bag.length > 0 && (
              <div style={{ borderTop: "1px solid var(--border-sand)", paddingTop: 18 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 16,
                    fontSize: 14,
                  }}
                >
                  <span>Estimated Total</span>
                  <strong>₹{totalBagPrice.toLocaleString("en-IN")}</strong>
                </div>
                <Link
                  href="/contact?subject=Bespoke%20Order%20Inquiry"
                  className="btn-espresso"
                  style={{ width: "100%" }}
                  onClick={() => setBagOpen(false)}
                >
                  Request Private Fitting
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Coming Soon Modal: rendered in <body> because the smooth-scroll container is transformed,
          which would position a fixed overlay against the whole page instead of the screen */}
      {comingSoonFeature && createPortal(
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 460,
            backgroundColor: "rgba(36, 20, 7, 0.55)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setComingSoonFeature(null)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 460,
              backgroundColor: "var(--bg-ivory)",
              border: "1px solid var(--border-sand)",
              padding: "36px 32px",
              textAlign: "center",
              position: "relative",
              boxShadow: "0 28px 64px rgba(0, 0, 0, 0.22)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="icon-btn"
              onClick={() => setComingSoonFeature(null)}
              aria-label="Close modal"
              style={{ position: "absolute", top: 14, right: 14 }}
            >
              <X size={18} />
            </button>

            <span
              style={{
                fontSize: 10.5,
                letterSpacing: "0.24em",
                textTransform: "uppercase",
                color: "var(--accent-gold)",
              }}
            >
              hiréa WORLD &middot; {comingSoonFeature}
            </span>

            <h3 className="font-serif" style={{ fontSize: 38, fontWeight: 500, marginTop: 10 }}>
              Coming Soon
            </h3>

            <div className="gold-rule" style={{ marginInline: "auto", marginBlock: "18px 20px" }} />

            <p
              style={{
                fontSize: 14,
                lineHeight: 1.75,
                color: "var(--text-secondary)",
                marginBottom: 26,
              }}
            >
              We are thoughtfully crafting our digital {comingSoonFeature.toLowerCase()} experience.
              For private appointments or bespoke inquiries, connect with our Kala Ghoda atelier.
            </p>

            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link
                href="/contact"
                className="btn-espresso"
                onClick={() => setComingSoonFeature(null)}
                data-cursor-magnetic
              >
                Contact Atelier
              </Link>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setComingSoonFeature(null)}
                data-cursor-magnetic
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

