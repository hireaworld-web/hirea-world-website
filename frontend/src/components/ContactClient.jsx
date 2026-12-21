"use client";

import { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { submitContactInquiry } from "@/lib/api";
import { useEditor } from "./EditorContext";
import EditableText from "./EditableText";
import EditableImage from "./EditableImage";

const INQUIRY_TYPES = [
  "Private Atelier Appointment",
  "Bespoke Sizing & Customisation",
  "Bridal / Trousseau Consultation",
  "Press & Editorial Loan",
  "Stockist & Wholesale Inquiry",
];

export default function ContactClient({ initialSubject = "" }) {
  const { siteConfig } = useEditor();
  const atelierDetails = siteConfig.atelierDetails;
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    inquiryType: INQUIRY_TYPES[0],
    preferredDate: "",
    message: initialSubject
      ? `I would like to inquire regarding "${initialSubject}".`
      : "",
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setServerError("");

    try {
      const res = await submitContactInquiry(form);
      setReceipt(res.data);
      setForm({
        name: "",
        email: "",
        phone: "",
        inquiryType: INQUIRY_TYPES[0],
        preferredDate: "",
        message: "",
      });
    } catch (err) {
      if (err.fields && Object.keys(err.fields).length > 0) {
        setFieldErrors(err.fields);
      } else {
        setServerError(err.message || "Could not submit inquiry. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Top Banner */}
      <section style={{ backgroundColor: "var(--bg-linen)", paddingBlock: "clamp(48px, 6vw, 84px)" }}>
        <div className="editorial-container">
          <div style={{ maxWidth: 680 }} data-gsap-reveal>
            <EditableText
              path="contactPage.eyebrow"
              fallback="ATELIER CONCIERGE"
              as="div"
              className="way-eyebrow"
              style={{ marginBottom: 12 }}
            />
            <EditableText
              path="contactPage.title"
              fallback="Contact Us"
              as="h1"
              className="font-serif"
              style={{ fontSize: "clamp(40px, 4.8vw, 64px)", fontWeight: 500 }}
            />
            <div className="gold-rule" />
            <EditableText
              path="contactPage.intro"
              fallback="Book a private consultation at our Kala Ghoda atelier, request bespoke handloom proportions, or write to our team for editorial and stockist collaborations."
              as="p"
              multiline
              style={{ fontSize: 15.5, lineHeight: 1.78, color: "var(--text-secondary)" }}
            />
          </div>
        </div>
      </section>

      {/* Form & Atelier Details */}
      <section style={{ paddingBlock: "clamp(48px, 6vw, 84px)", backgroundColor: "var(--bg-ivory)" }}>
        <div
          className="editorial-container"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))",
            gap: "clamp(32px, 5vw, 64px)",
            alignItems: "start",
          }}
        >
          {/* Left: Atelier Details Card */}
          <div data-gsap-reveal>
            <div
              style={{
                backgroundColor: "var(--bg-espresso)",
                color: "#faf6f0",
                padding: "clamp(28px, 4vw, 44px)",
              }}
              data-cursor-theme="dark"
            >
              <span
                style={{
                  fontSize: 10.5,
                  letterSpacing: "0.24em",
                  textTransform: "uppercase",
                  color: "var(--accent-gold-light)",
                }}
              >
                <EditableText path="contactPage.cardEyebrow" fallback="MUMBAI FLAGSHIP" as="span" />
              </span>
              <h2 className="font-serif" style={{ fontSize: 34, marginTop: 8, marginBottom: 24 }}>
                <EditableText path="contactPage.cardTitle" fallback="The hiréa Studio" as="span" />
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: 20, fontSize: 14, lineHeight: 1.7 }}>
                <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <MapPin size={18} color="#d0b27a" style={{ marginTop: 3, flexShrink: 0 }} />
                  <EditableText path="atelierDetails.address" as="span" />
                </div>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <Mail size={18} color="#d0b27a" style={{ flexShrink: 0 }} />
                  <EditableText path="atelierDetails.email" as="span" />
                </div>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <Phone size={18} color="#d0b27a" style={{ flexShrink: 0 }} />
                  <EditableText path="atelierDetails.phone" as="span" />
                </div>
                <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <Clock size={18} color="#d0b27a" style={{ marginTop: 3, flexShrink: 0 }} />
                  <EditableText path="atelierDetails.hours" as="span" />
                </div>
              </div>

              <div style={{ marginTop: 32, overflow: "hidden", aspectRatio: "16 / 10", position: "relative" }}>
                <EditableImage
                  path="atelierImage"
                  alt="hiréa Studio Interior"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div
            style={{
              backgroundColor: "var(--bg-linen)",
              border: "1px solid var(--border-sand)",
              padding: "clamp(28px, 4vw, 44px)",
            }}
            data-gsap-reveal
          >
            {receipt ? (
              <div style={{ paddingBlock: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--accent-gold)" }}>
                  <CheckCircle2 size={24} />
                  <span style={{ fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase" }}>
                    Inquiry Received
                  </span>
                </div>
                <h3 className="font-serif" style={{ fontSize: 34, marginTop: 10, marginBottom: 14 }}>
                  Thank you, {receipt.name}.
                </h3>
                <p style={{ fontSize: 14.5, lineHeight: 1.75, color: "var(--text-secondary)", marginBottom: 22 }}>
                  Thank you for writing to us. Our studio concierge will reach out to{" "}
                  <strong>{receipt.email}</strong> within 24 hours.
                </p>

                <div
                  style={{
                    backgroundColor: "var(--bg-ivory)",
                    border: "1px solid var(--border-sand)",
                    padding: 18,
                    fontSize: 13,
                    lineHeight: 1.8,
                    marginBottom: 24,
                  }}
                >
                  <div>
                    <strong>Reference ID:</strong> {receipt.id}
                  </div>
                  <div>
                    <strong>Topic:</strong> {receipt.inquiryType}
                  </div>
                  {receipt.preferredDate && (
                    <div>
                      <strong>Preferred Date:</strong> {receipt.preferredDate}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="btn-espresso"
                  onClick={() => setReceipt(null)}
                  data-cursor-magnetic
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <h2 className="font-serif" style={{ fontSize: 30, fontWeight: 500 }}>
                  Write to the Atelier
                </h2>

                <div>
                  <label style={labelStyle}>Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={handleChange("name")}
                    placeholder="Ananya Deshmukh"
                    style={inputStyle}
                  />
                  {fieldErrors.name && <p style={errorStyle}>{fieldErrors.name}</p>}
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: 16,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Email Address *</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange("email")}
                      placeholder="you@example.com"
                      style={inputStyle}
                    />
                    {fieldErrors.email && <p style={errorStyle}>{fieldErrors.email}</p>}
                  </div>

                  <div>
                    <label style={labelStyle}>Phone / WhatsApp</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={handleChange("phone")}
                      placeholder="+91 98200 00000"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: 16,
                  }}
                >
                  <div>
                    <label style={labelStyle}>Inquiry Type</label>
                    <select
                      value={form.inquiryType}
                      onChange={handleChange("inquiryType")}
                      style={inputStyle}
                    >
                      {INQUIRY_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={labelStyle}>Preferred Visit Date</label>
                    <input
                      type="date"
                      value={form.preferredDate}
                      onChange={handleChange("preferredDate")}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Your Message *</label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={handleChange("message")}
                    placeholder="Tell us about the silhouette, occasion, or bespoke sizing you are looking for..."
                    style={{ ...inputStyle, resize: "vertical" }}
                  />
                  {fieldErrors.message && <p style={errorStyle}>{fieldErrors.message}</p>}
                </div>

                {serverError && <p style={errorStyle}>{serverError}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-espresso"
                  style={{ alignSelf: "flex-start" }}
                  data-cursor-magnetic
                  data-cursor-text="SEND"
                >
                  <Send size={14} />
                  {submitting ? "Sending Inquiry..." : "Submit Inquiry"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

const labelStyle = {
  display: "block",
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: "var(--text-muted)",
  marginBottom: 8,
};

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  backgroundColor: "var(--bg-ivory)",
  border: "1px solid var(--border-sand)",
  fontSize: 14,
  color: "var(--text-primary)",
  outline: "none",
};

const errorStyle = {
  marginTop: 6,
  fontSize: 12,
  color: "#9b2c2c",
};

