"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Pencil } from "lucide-react";
import { subscribeNewsletter } from "@/lib/api";
import { useEditor } from "./EditorContext";
import EditableText from "./EditableText";

export default function Footer() {
  const { siteConfig, isEditMode, setLoginModalOpen, exitEditMode } = useEditor();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setStatus({ type: "", message: "" });
    try {
      const res = await subscribeNewsletter(email);
      setStatus({ type: "success", message: res.message });
      setEmail("");
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer
      className="site-footer"
      style={isEditMode ? { paddingBottom: 112 } : undefined}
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
              <Link href="/">Home</Link>
              <Link href="/collection">The Collection</Link>
              <Link href="/about">About &amp; Founder</Link>
              <Link href="/contact">Contact Us</Link>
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

          <div>
            <EditableText path="footer.journalHeading" fallback="Atelier Journal" as="h4" className="footer-heading" />
            <EditableText
              path="footer.journalText"
              fallback="Receive private collection previews, textile stories, and studio invitations."
              as="p"
              multiline
              style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.65, marginBottom: 14 }}
            />
            <form onSubmit={handleSubmit} style={{ display: "flex", borderBottom: "1px solid var(--text-primary)" }}>
              <input
                id="footer-newsletter-email"
                name="newsletterEmail"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                style={{
                  flex: 1,
                  border: "none",
                  background: "transparent",
                  padding: "10px 4px",
                  fontSize: 13,
                  outline: "none",
                  color: "var(--text-primary)",
                }}
              />
              <button
                type="submit"
                disabled={loading}
                aria-label="Subscribe to journal"
                style={{
                  background: "transparent",
                  border: "none",
                  padding: "8px",
                  color: "var(--text-primary)",
                }}
              >
                <ArrowRight size={16} />
              </button>
            </form>
            {status.message && (
              <p
                style={{
                  marginTop: 8,
                  fontSize: 12,
                  color: status.type === "error" ? "#9b2c2c" : "var(--accent-gold)",
                }}
              >
                {status.message}
              </p>
            )}
          </div>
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
              <Pencil size={12} />
              {isEditMode ? "Exit Edit" : "Edit"}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
