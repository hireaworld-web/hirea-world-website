"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEditor } from "./EditorContext";
import EditableText from "./EditableText";
import EditableImage from "./EditableImage";

// "Crafted with Presence" founder's note, shared by the Home and About pages.
export default function FounderNote() {
  const { siteConfig: brand } = useEditor();

  return (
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
  );
}
