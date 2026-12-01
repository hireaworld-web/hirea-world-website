import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchBrandContent } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About — hiréa WORLD",
  description:
    "Discover the story, philosophy, craft, and vision behind hiréa — contemporary Indian womenswear and Wearable Architecture.",
};

export default async function AboutPage() {
  const brand = await fetchBrandContent();

  return (
    <div>
      {/* Editorial Intro */}
      <section style={{ paddingBlock: "clamp(56px, 7vw, 96px)", backgroundColor: "var(--bg-linen)" }}>
        <div className="editorial-container">
          <div style={{ maxWidth: 740 }} data-gsap-reveal>
            <div className="way-eyebrow" style={{ marginBottom: 14 }}>
              ABOUT hiréa
            </div>
            <h1
              className="font-serif"
              style={{
                fontSize: "clamp(42px, 5.2vw, 68px)",
                fontWeight: 500,
                lineHeight: 1.05,
                marginBottom: 24,
              }}
            >
              Wearable Architecture.
            </h1>
            <div className="gold-rule" />
            <p
              style={{
                fontSize: 17,
                lineHeight: 1.8,
                color: "var(--text-secondary)",
                marginBottom: 18,
              }}
            >
              hiréa is a contemporary Indian womenswear label exploring the intersection of
              handloom, architecture and modern form.
            </p>
            <p style={{ fontSize: 16, lineHeight: 1.8, color: "var(--text-secondary)" }}>
              Rooted in Indian craftsmanship, we transform handwoven textiles into sculptural
              garments defined by proportion, structure and thoughtful construction.
            </p>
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
                <div className="way-pillar-img" data-cursor-text={pillar.title.toUpperCase()}>
                  <img src={pillar.image} alt={pillar.title} />
                </div>
                <div className="way-pillar-rule" />
                <h2 className="way-pillar-title">{pillar.title}</h2>
                <p
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: "var(--text-primary)",
                    lineHeight: 1.65,
                    marginBottom: 10,
                  }}
                >
                  {pillar.lead}
                </p>
                <p className="way-pillar-text">{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* A Note from the Founder */}
      <section className="split-feature" style={{ borderTop: "1px solid var(--border-sand)" }}>
        <div className="split-media" data-cursor-text="FOUNDER">
          <img
            src={brand.founderNote.image}
            alt={brand.founderNote.founderName}
            data-scroll
            data-scroll-speed="-0.7"
          />
        </div>

        <div className="split-copy" data-gsap-reveal>
          <span
            style={{
              fontSize: 11,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "var(--accent-gold)",
              marginBottom: 12,
            }}
          >
            {brand.founderNote.eyebrow}
          </span>
          <h2 className="split-title" style={{ fontSize: "clamp(32px, 3.6vw, 48px)" }}>
            Crafted with Presence.
          </h2>
          <div className="gold-rule" />
          <div className="split-paragraphs">
            {brand.founderNote.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <div style={{ marginTop: 28, paddingTop: 20, borderTop: "1px solid var(--border-sand)" }}>
            <p className="font-serif" style={{ fontSize: 26, color: "var(--text-primary)" }}>
              {brand.founderNote.founderName}
            </p>
            <p style={{ fontSize: 12.5, letterSpacing: "0.14em", color: "var(--text-muted)", marginTop: 4 }}>
              {brand.founderNote.founderRole}
            </p>
          </div>

          <div style={{ marginTop: 30, display: "flex", gap: 14, flexWrap: "wrap" }}>
            <Link href="/collection" className="btn-espresso" data-cursor-magnetic>
              Explore Collection <ArrowRight size={14} />
            </Link>
            <Link href="/contact" className="btn-outline" data-cursor-magnetic>
              Visit the Atelier
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

