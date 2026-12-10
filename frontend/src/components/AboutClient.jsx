"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEditor } from "./EditorContext";
import EditableText from "./EditableText";
import EditableImage from "./EditableImage";

export default function AboutClient() {
  const { siteConfig: brand } = useEditor();

  return (
    <div>
      {/* Editorial Intro */}
      <section style={{ paddingBlock: "clamp(56px, 7vw, 96px)", backgroundColor: "var(--bg-linen)" }}>
        <div className="editorial-container">
          <div style={{ maxWidth: 740 }} data-gsap-reveal>
            <EditableText
              path="aboutPage.eyebrow"
              fallback="ABOUT hiréa"
              as="div"
              className="way-eyebrow"
              style={{ marginBottom: 14 }}
            />
            <EditableText
              path="about.title"
              as="h1"
              multiline
              className="font-serif"
              style={{
                fontSize: "clamp(42px, 5.2vw, 68px)",
                fontWeight: 500,
                lineHeight: 1.05,
                marginBottom: 24,
              }}
            />
            <div className="gold-rule" />
            {brand.about.paragraphs.map((_p, i) => (
              <EditableText
                key={i}
                path={`about.paragraphs.${i}`}
                as="p"
                multiline
                style={{
                  fontSize: i === 0 ? 17 : 16,
                  lineHeight: 1.8,
                  color: "var(--text-secondary)",
                  marginBottom: i === 0 ? 18 : 0,
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Three Architectural Pillars Expanded */}
      <section style={{ paddingBlock: "clamp(56px, 7vw, 88px)", backgroundColor: "var(--bg-ivory)" }}>
        <div className="editorial-container">
          <div className="way-grid">
            {brand.waySection.pillars.map((pillar, idx) => (
              <article
                key={pillar.id}
                className="way-pillar"
                data-gsap-reveal
                data-gsap-delay={idx * 0.1}
              >
                <div
                  className="way-pillar-img"
                  style={{ position: "relative" }}
                  data-cursor-text={pillar.title.toUpperCase()}
                >
                  <EditableImage path={`waySection.pillars.${idx}.image`} alt={pillar.title} />
                </div>
                <div className="way-pillar-rule" />
                <EditableText
                  path={`waySection.pillars.${idx}.title`}
                  as="h2"
                  className="way-pillar-title"
                />
                <EditableText
                  path={`waySection.pillars.${idx}.lead`}
                  as="p"
                  multiline
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: "var(--text-primary)",
                    lineHeight: 1.65,
                    marginBottom: 10,
                  }}
                />
                <EditableText
                  path={`waySection.pillars.${idx}.description`}
                  as="p"
                  multiline
                  className="way-pillar-text"
                />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* A Note from the Founder */}
      <section className="split-feature" style={{ borderTop: "1px solid var(--border-sand)" }}>
        <div className="split-media" data-cursor-text="FOUNDER">
          <EditableImage
            path="founderNote.image"
            alt={brand.founderNote.founderName}
            scrollSpeed={-0.7}
          />
        </div>

        <div className="split-copy" data-gsap-reveal>
          <EditableText
            path="founderNote.eyebrow"
            as="span"
            style={{
              fontSize: 11,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "var(--accent-gold)",
              marginBottom: 12,
            }}
          />
          <EditableText
            path="founderNote.title"
            fallback="Crafted with Presence."
            as="h2"
            className="split-title"
            style={{ fontSize: "clamp(32px, 3.6vw, 48px)" }}
          />
          <div className="gold-rule" />
          <div className="split-paragraphs">
            {brand.founderNote.paragraphs.map((_p, i) => (
              <EditableText
                key={i}
                path={`founderNote.paragraphs.${i}`}
                as="p"
                multiline
              />
            ))}
          </div>

          <div style={{ marginTop: 28, paddingTop: 20, borderTop: "1px solid var(--border-sand)" }}>
            <EditableText
              path="founderNote.founderName"
              as="p"
              className="font-serif"
              style={{ fontSize: 26, color: "var(--text-primary)" }}
            />
            <EditableText
              path="founderNote.founderRole"
              as="p"
              style={{ fontSize: 12.5, letterSpacing: "0.14em", color: "var(--text-muted)", marginTop: 4 }}
            />
          </div>

          <div style={{ marginTop: 30, display: "flex", gap: 14, flexWrap: "wrap" }}>
            <Link href="/collection" className="btn-espresso" data-cursor-magnetic>
              <EditableText path="aboutPage.primaryCta" fallback="Explore Collection" as="span" />{" "}
              <ArrowRight size={14} />
            </Link>
            <Link href="/contact" className="btn-outline" data-cursor-magnetic>
              <EditableText path="aboutPage.secondaryCta" fallback="Visit the Atelier" as="span" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

