"use client";

import { useEditor } from "./EditorContext";
import EditableText from "./EditableText";
import EditableImage from "./EditableImage";
import FounderNote from "./FounderNote";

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

      <FounderNote />
    </div>
  );
}

