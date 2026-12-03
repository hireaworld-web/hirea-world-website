"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEditor } from "./EditorContext";

gsap.registerPlugin(ScrollTrigger);

const ScrollContext = createContext({
  refresh: () => {},
  scrollToTop: () => {},
});

export function useSmoothScroll() {
  return useContext(ScrollContext);
}

export default function SmoothScrollProvider({ children }) {
  const containerRef = useRef(null);
  const locoRef = useRef(null);
  const pathname = usePathname();
  const { isEditMode } = useEditor();

  useEffect(() => {
    const scrollEl = containerRef.current;
    if (!scrollEl) return;

    // Use standard native scrolling during Edit Mode so inline edits, modals, and footer padding never desync
    if (isEditMode) {
      document.documentElement.classList.remove("has-scroll-smooth", "has-scroll-init");
      scrollEl.style.transform = "";
      scrollEl.querySelectorAll("[data-scroll]").forEach((el) => {
        el.style.transform = "";
      });
      scrollEl.querySelectorAll("[data-gsap-reveal]").forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "";
      });
      return () => {};
    }

    let destroyed = false;
    let resizeObserver = null;

    const setupLocomotiveAndGsap = async () => {
      const LocomotiveScroll = (await import("locomotive-scroll")).default;
      if (destroyed || !scrollEl) return;

      locoRef.current = new LocomotiveScroll({
        el: scrollEl,
        smooth: true,
        multiplier: 0.92,
        lerp: 0.085,
        smartphone: { smooth: false },
        tablet: { smooth: false },
      });

      const loco = locoRef.current;
      loco.on("scroll", ScrollTrigger.update);

      ScrollTrigger.scrollerProxy(scrollEl, {
        scrollTop(value) {
          if (arguments.length && loco) {
            loco.scrollTo(value, { duration: 0, disableLerp: true });
          }
          return loco?.scroll?.instance?.scroll?.y ?? window.scrollY;
        },
        getBoundingClientRect() {
          return {
            top: 0,
            left: 0,
            width: window.innerWidth,
            height: window.innerHeight,
          };
        },
        pinType: scrollEl.style.transform ? "transform" : "fixed",
      });

      const handleRefresh = () => {
        if (locoRef.current) locoRef.current.update();
      };
      ScrollTrigger.addEventListener("refresh", handleRefresh);

      const revealNodes = scrollEl.querySelectorAll("[data-gsap-reveal]");
      revealNodes.forEach((node) => {
        const delay = Number(node.getAttribute("data-gsap-delay") || 0);
        gsap.fromTo(
          node,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            delay,
            ease: "power3.out",
            scrollTrigger: {
              trigger: node,
              scroller: scrollEl,
              start: "top 88%",
              once: true,
            },
          }
        );
      });

      resizeObserver = new ResizeObserver(() => {
        if (locoRef.current) locoRef.current.update();
        ScrollTrigger.refresh();
      });
      resizeObserver.observe(scrollEl);

      setTimeout(() => {
        if (!destroyed && locoRef.current) {
          locoRef.current.update();
          ScrollTrigger.refresh();
        }
      }, 250);

      return () => {
        ScrollTrigger.removeEventListener("refresh", handleRefresh);
      };
    };

    let removeRefreshListener = null;
    setupLocomotiveAndGsap().then((fn) => {
      removeRefreshListener = fn;
    });

    return () => {
      destroyed = true;
      if (resizeObserver) resizeObserver.disconnect();
      if (typeof removeRefreshListener === "function") removeRefreshListener();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      if (locoRef.current) {
        locoRef.current.destroy();
        locoRef.current = null;
      }
      document.documentElement.classList.remove("has-scroll-smooth", "has-scroll-init");
    };
  }, [pathname, isEditMode]);

  const refresh = () => {
    if (locoRef.current) locoRef.current.update();
    ScrollTrigger.refresh();
  };

  const scrollToTop = () => {
    if (locoRef.current) {
      locoRef.current.scrollTo(0, { duration: 800 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <ScrollContext.Provider value={{ refresh, scrollToTop }}>
      <div ref={containerRef} data-scroll-container>
        {children}
      </div>
    </ScrollContext.Provider>
  );
}
