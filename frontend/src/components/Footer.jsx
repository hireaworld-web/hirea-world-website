"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { subscribeNewsletter } from "@/lib/api";

export default function Footer() {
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
    <footer className="site-footer">
      <div className="editorial-container">
        <div className="footer-grid">
          <div>
            <div className="brand-mark" style={{ alignItems: "flex-start", textAlign: "left" }}>
              <span className="brand-mark-title">hiréa</span>
              <span className="brand-mark-sub">WORLD</span>
            </div>
            <p
              style={{
                marginTop: 18,
                fontSize: 13.5,
                lineHeight: 1.75,
                color: "var(--text-secondary)",
                maxWidth: 300,
              }}
            >
              Contemporary Indian womenswear exploring the intersection of handloom, architecture,
              and modern sculptural form.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">Explore</h4>
            <div className="footer-links">
              <Link href="/">Home</Link>
              <Link href="/collection">The Collection</Link>
              <Link href="/about">About &amp; Founder</Link>
              <Link href="/contact">Contact Us</Link>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Mumbai Atelier</h4>
            <div className="footer-links">
              <span>14 Kala Ghoda Courtyard, Fort</span>
              <span>Mumbai 400001, India</span>
              <span>atelier@hireaworld.com</span>
              <span>+91 22 4890 3172</span>
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Atelier Journal</h4>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.65, marginBottom: 14 }}>
              Receive private collection previews, textile stories, and studio invitations.
            </p>
            <form onSubmit={handleSubmit} style={{ display: "flex", borderBottom: "1px solid var(--text-primary)" }}>
              <input
                type="email"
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
          <span>&copy; {new Date().getFullYear()} hiréa WORLD. Wearable Architecture.</span>
          <span>Handwoven in India &middot; Designed for Contemporary Form</span>
        </div>
      </div>
    </footer>
  );
}

