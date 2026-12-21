"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useEditor } from "./EditorContext";

/** Fades in [data-gsap-reveal] elements as they come into view. Scrolling itself is left to the browser. */
export default function ScrollReveal({ children }) {
  const containerRef = useRef(null);
  const pathname = usePathname();
  const { isEditMode } = useEditor();

  useEffect(() => {
    if (isEditMode || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    // Anything already scrolled past stays visible (for example after leaving Edit Mode at the footer).
    const nodes = [...containerRef.current.querySelectorAll("[data-gsap-reveal]")].filter(
      (node) => node.getBoundingClientRect().bottom > 0
    );
    const ctx = gsap.context(() => gsap.set(nodes, { opacity: 0, y: 36 }));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          ctx.add(() =>
            gsap.to(target, {
              opacity: 1,
              y: 0,
              duration: 0.95,
              delay: Number(target.getAttribute("data-gsap-delay") || 0),
              ease: "power3.out",
              clearProps: "transform",
            })
          );
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    nodes.forEach((node) => observer.observe(node));
    return () => {
      observer.disconnect();
      ctx.revert(); // puts every element back to fully visible
    };
  }, [pathname, isEditMode]);

  return <div ref={containerRef}>{children}</div>;
}
