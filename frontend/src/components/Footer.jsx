"use client";

import Link from "next/link";
import { LogIn, LogOut } from "lucide-react";
import { NAV_ITEMS } from "@/lib/nav";
import { useApp } from "./AppContext";
import { useEditor } from "./EditorContext";
import EditableText from "./EditableText";
import InstagramFeed from "./InstagramFeed";

export default function Footer() {
  const { siteConfig, isEditMode, setLoginModalOpen, exitEditMode } = useEditor();
  const { setComingSoonOpen, setContactOpen } = useApp();

  const handleNavClick = (event, item) => {
    if (isEditMode) return;
    if (item.comingSoon) {
      event.preventDefault();
      setComingSoonOpen(true);
    } else if (item.opensContactForm) {
      event.preventDefault();
      setContactOpen(true);
    }
  };

  return (
    <footer
      className="site-footer"
      style={{ paddingBottom: isEditMode ? 170 : 96 }}
    >
      <div className="editorial-container">
        <div className="footer-grid">
          <div>
            <div
              className="brand-mark"
              style={{
                alignItems: "flex-start",
                textAlign: "left",
                gap: isEditMode ? 8 : undefined,
              }}
            >
              {siteConfig?.theme?.logoMode === "image" && siteConfig?.theme?.logoImage ? (
                <img
                  src={siteConfig.theme.logoImage}
                  alt={siteConfig.brand || "hiréa"}
                  style={{ maxHeight: 44, width: "auto", objectFit: "contain" }}
                />
              ) : (
                <>
                  <EditableText path="brand" as="span" className="brand-mark-title" />
                  <EditableText path="tagline" as="span" className="brand-mark-sub" />
                </>
              )}
            </div>
            <EditableText
              path="footer.tagline"
              as="p"
              multiline
              style={{
                marginTop: 18,
                fontSize: 13.5,
                lineHeight: 1.75,
                color: "var(--text-secondary)",
                maxWidth: 300,
              }}
            />
          </div>

          <div>
            <EditableText path="footer.exploreHeading" fallback="Explore" as="h4" className="footer-heading" />
            <div className="footer-links">
              {NAV_ITEMS.map((item) => (
                <Link key={item.href} href={item.href} onClick={(event) => handleNavClick(event, item)}>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <EditableText path="footer.atelierHeading" fallback="Mumbai Atelier" as="h4" className="footer-heading" />
            <div className="footer-links">
              <EditableText path="atelierDetails.address" as="span" />
              <EditableText path="atelierDetails.email" as="span" />
              <EditableText path="atelierDetails.phone" as="span" />
              <EditableText path="atelierDetails.hours" as="span" />
            </div>
          </div>

          <InstagramFeed />
        </div>

        <div className="footer-bottom">
          <span>
            &copy; {new Date().getFullYear()}{" "}
            <EditableText path="footer.copyright" as="span" />
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
            <EditableText path="footer.subtext" as="span" />
            <button
              type="button"
              onClick={() => (isEditMode ? exitEditMode() : setLoginModalOpen(true))}
              className="btn-outline"
              style={{
                padding: "6px 14px",
                fontSize: 11,
                borderColor: isEditMode ? "var(--accent-gold)" : "var(--border-sand)",
                backgroundColor: isEditMode ? "var(--bg-espresso)" : "transparent",
                color: isEditMode ? "#faf6f0" : "var(--text-primary)",
              }}
              data-cursor-magnetic
            >
              {isEditMode ? <LogOut size={12} /> : <LogIn size={12} />}
              {isEditMode ? "Exit Edit" : "Login"}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
