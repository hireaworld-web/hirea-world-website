"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight } from "lucide-react";

export default function HomeClient({ brand }) {
  const slides = brand.hero.slides || [];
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
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(interval);
  }, [slides.length]);

  return (
    <div>
      {/* 1. Full-Bleed Editorial Hero Banner */}
      <section className="hero-section" data-cursor-theme="dark">
        <img
          src={currentSlide.image}
          alt={currentSlide.headline.replace("\n", " ")}
          className="hero-bg-image"
          data-scroll
          data-scroll-speed="-1.2"
        />
        <div className="hero-scrim" />

        <div className="editorial-container hero-content-wrap">
          <div className="hero-text-block" ref={heroCopyRef}>
            <div className="hero-eyebrow">{currentSlide.eyebrow}</div>
            <h1 className="hero-headline">{currentSlide.headline}</h1>
            <p className="hero-subheadline">{currentSlide.subheadline}</p>
            <p className="hero-description">{currentSlide.description}</p>

            <Link
              href={brand.hero.ctaHref || "/collection"}
              className="hero-cta-btn"
              data-cursor-magnetic
              data-cursor-text="EXPLORE"
            >
              <span>{brand.hero.ctaLabel || "EXPLORE THE COLLECTION"}</span>
              <ArrowRight size={14} />
            </Link>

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
      <section className="split-feature split-feature--spaced">
        <div className="split-media" data-cursor-text="ATELIER">
          <img
            src={brand.about.founderImage}
            alt="Sheetal Bheda in the hiréa Studio"
            data-scroll
            data-scroll-speed="-0.8"
          />
        </div>

        <div className="split-copy" data-gsap-reveal>
          <h2 className="split-title">{brand.about.title}</h2>
          <div className="gold-rule" />
          <div className="split-paragraphs">
            {brand.about.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Framed Boutique / Atelier Showcase */}
      <section className="boutique-showcase">
        <div className="editorial-container">
          <Link
            href="/collection"
            className="boutique-frame"
            style={{ display: "block" }}
            data-gsap-reveal
            data-cursor-text="COLLECTION"
          >
            <img
              src={brand.atelierImage}
              alt="hiréa Atelier Flagship Boutique"
              data-scroll
              data-scroll-speed="-0.7"
            />
          </Link>
        </div>
      </section>

      {/* 4. The HIRÉA Way (3-Column Philosophy, Craft, Vision) */}
      <section className="way-section">
        <div className="editorial-container">
          <div className="way-card-surface">
            <div className="way-header" data-gsap-reveal>
              <div className="way-eyebrow">{brand.waySection.eyebrow}</div>
              <h2 className="way-title">{brand.waySection.title}</h2>
            </div>

            <div className="way-grid">
              {brand.waySection.pillars.map((pillar, idx) => (
                <article
                  key={pillar.id}
                  className="way-pillar"
                  data-gsap-reveal
                  data-gsap-delay={idx * 0.12}
                >
                  <Link
                    href="/about"
                    className="way-pillar-img"
                    style={{ display: "block" }}
                    data-cursor-text="READ"
                  >
                    <img src={pillar.image} alt={pillar.title} />
                  </Link>
                  <div className="way-pillar-rule" />
                  <h3 className="way-pillar-title">{pillar.title}</h3>
                  <p className="way-pillar-text">{pillar.description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Closing Horizontal Split Dark Banner */}
      <section className="closing-banner-wrap">
        <div className="editorial-container">
          <div className="closing-banner" data-gsap-reveal data-cursor-theme="dark">
            <div className="closing-banner-media">
              <img
                src={brand.closingBanner.image}
                alt="Handwoven handloom texture close-up"
                data-scroll
                data-scroll-speed="-0.6"
              />
            </div>

            <div className="closing-banner-copy">
              <span className="closing-banner-brand">{brand.closingBanner.brand}</span>
              <h2 className="closing-banner-title">{brand.closingBanner.title}</h2>
              <div className="closing-banner-rule" />
              <p className="closing-banner-sub">{brand.closingBanner.subtitle}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

