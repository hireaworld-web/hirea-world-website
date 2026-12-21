"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight } from "lucide-react";
import { useEditor } from "./EditorContext";
import EditableText from "./EditableText";
import EditableImage from "./EditableImage";
import FounderNote from "./FounderNote";

export default function HomeClient() {
  const { siteConfig: brand, isEditMode } = useEditor();
  const slides = brand.hero?.slides || [];
  const [activeSlide, setActiveSlide] = useState(0);
  const heroCopyRef = useRef(null);

  const currentSlide = slides[activeSlide] || {
    eyebrow: brand.hero.eyebrow,
    headline: brand.hero.headline,
    subheadline: brand.hero.subheadline,
    description: brand.hero.description,
    image: "/images/hero-banner.jpg",
  };

  useEffect(() => {
    if (!heroCopyRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        heroCopyRef.current.children,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.08,
          ease: "power3.out",
        }
      );
    }, heroCopyRef);
    return () => ctx.revert();
  }, [activeSlide]);

  useEffect(() => {
    if (slides.length <= 1 || isEditMode) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(interval);
  }, [slides.length, isEditMode]);

  const slidePrefix = slides[activeSlide] ? `hero.slides.${activeSlide}` : "hero";

  return (
    <div>
      {/* 1. Full-Bleed Editorial Hero Banner */}
      <section className="hero-section" data-cursor-theme="dark">
        <EditableImage
          path={`${slidePrefix}.image`}
          alt={currentSlide.headline.replace("\n", " ")}
          className="hero-bg-image"
          scrollSpeed={-1.2}
          buttonPosition="top-right"
        />
        <div className="hero-scrim" />

        <div className="editorial-container hero-content-wrap">
          <div className="hero-text-block" ref={heroCopyRef}>
            <div className="hero-eyebrow">
              <EditableText path={`${slidePrefix}.eyebrow`} as="span" />
            </div>
            <EditableText
              path={`${slidePrefix}.headline`}
              as="h1"
              className="hero-headline"
              multiline
            />
            <EditableText
              path={`${slidePrefix}.subheadline`}
              as="p"
              className="hero-subheadline"
            />
            <EditableText
              path={`${slidePrefix}.description`}
              as="p"
              className="hero-description"
              multiline
            />

            {isEditMode ? (
              <div className="hero-cta-btn">
                <EditableText path="hero.ctaLabel" as="span" />
                <ArrowRight size={14} />
              </div>
            ) : (
              <Link
                href={brand.hero.ctaHref || "/collection"}
                className="hero-cta-btn"
                data-cursor-magnetic
                data-cursor-text="EXPLORE"
              >
                <span>{brand.hero.ctaLabel || "EXPLORE THE COLLECTION"}</span>
                <ArrowRight size={14} />
              </Link>
            )}

            {slides.length > 1 && (
              <div className="hero-dots" role="tablist" aria-label="Hero showcase slides">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeSlide}
                    aria-label={`Slide ${idx + 1}: ${slide.eyebrow}`}
                    className={`hero-dot ${idx === activeSlide ? "is-active" : ""}`}
                    onClick={() => setActiveSlide(idx)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. 50/50 Split Editorial Feature: Wearable Architecture */}
      <div className="split-feature-wrap">
        <section className="split-feature">
          <div className="split-media" data-cursor-text="ATELIER">
            <EditableImage
              path="about.founderImage"
              alt="Sheetal Bheda in the hiréa Studio"
              scrollSpeed={-0.8}
            />
          </div>

          <div className="split-copy" data-gsap-reveal>
            <EditableText path="about.title" as="h2" className="split-title" multiline />
            <div className="gold-rule" />
            <div className="split-paragraphs">
              {brand.about.paragraphs.map((_paragraph, index) => (
                <EditableText
                  key={index}
                  path={`about.paragraphs.${index}`}
                  as="p"
                  multiline
                />
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 3. Framed Boutique / Atelier Showcase */}
      <section className="boutique-showcase">
        <div className="editorial-container">
          {isEditMode ? (
            <div className="boutique-frame" style={{ position: "relative" }}>
              <EditableImage
                path="atelierImage"
                alt="hiréa Atelier Flagship Boutique"
                scrollSpeed={-0.7}
              />
            </div>
          ) : (
            <Link
              href="/collection"
              className="boutique-frame"
              style={{ display: "block", position: "relative" }}
              data-gsap-reveal
              data-cursor-text="COLLECTION"
            >
              <EditableImage
                path="atelierImage"
                alt="hiréa Atelier Flagship Boutique"
                scrollSpeed={-0.7}
              />
            </Link>
          )}
        </div>
      </section>

      {/* 4. The HIRÉA Way (3-Column Philosophy, Craft, Vision) */}
      <section className="way-section">
        <div className="editorial-container">
          <div className="way-header" data-gsap-reveal>
            <EditableText path="waySection.title" as="h2" className="way-title" />
          </div>

          <div className="way-grid">
            {brand.waySection.pillars.map((pillar, idx) => (
              <article
                key={pillar.id}
                className="way-pillar"
                data-gsap-reveal
                data-gsap-delay={idx * 0.12}
              >
                {isEditMode ? (
                  <div className="way-pillar-img" style={{ position: "relative" }}>
                    <EditableImage
                      path={`waySection.pillars.${idx}.image`}
                      alt={pillar.title}
                    />
                  </div>
                ) : (
                  <Link
                    href="/about"
                    className="way-pillar-img"
                    style={{ display: "block", position: "relative" }}
                    data-cursor-text="READ"
                  >
                    <EditableImage
                      path={`waySection.pillars.${idx}.image`}
                      alt={pillar.title}
                    />
                  </Link>
                )}
                <div className="way-pillar-rule" />
                <EditableText
                  path={`waySection.pillars.${idx}.title`}
                  as="h3"
                  className="way-pillar-title"
                />
                <EditableText
                  path={`waySection.pillars.${idx}.description`}
                  as="p"
                  className="way-pillar-text"
                  multiline
                />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Closing Horizontal Split Dark Banner */}
      <section className="closing-banner-wrap">
        <div className="closing-banner" data-gsap-reveal data-cursor-theme="dark">
          <div className="closing-banner-media">
            <EditableImage
              path="closingBanner.image"
              alt="Handwoven handloom texture close-up"
              scrollSpeed={-0.6}
            />
          </div>

          <div className="closing-banner-copy">
            <EditableText
              path="closingBanner.brand"
              as="span"
              className="closing-banner-brand"
            />
            <EditableText
              path="closingBanner.title"
              as="h2"
              className="closing-banner-title"
            />
            <div className="closing-banner-rule" />
            <EditableText
              path="closingBanner.subtitle"
              as="p"
              className="closing-banner-sub"
            />
          </div>
        </div>
      </section>

      {/* 6. Founder's Note (same section as the About page) */}
      <FounderNote />
    </div>
  );
}
