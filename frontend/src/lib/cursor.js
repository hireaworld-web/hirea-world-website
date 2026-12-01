import gsap from "gsap";

/**
 * cursor.js — Custom GSAP-powered luxury editorial cursor
 * Supports smooth quickTo tracking, magnetic pull, hover states, and contextual labels.
 */
export function initCursor() {
  if (typeof window === "undefined") return () => {};
  const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!supportsHover) return () => {};

  const dot = document.querySelector(".hirea-cursor-dot");
  const ring = document.querySelector(".hirea-cursor-ring");
  const labelEl = document.querySelector(".hirea-cursor-label");

  if (!dot || !ring || !labelEl) return () => {};

  document.body.classList.add("hirea-custom-cursor");

  const xDot = gsap.quickTo(dot, "x", { duration: 0.14, ease: "power3.out" });
  const yDot = gsap.quickTo(dot, "y", { duration: 0.14, ease: "power3.out" });
  const xRing = gsap.quickTo(ring, "x", { duration: 0.42, ease: "power3.out" });
  const yRing = gsap.quickTo(ring, "y", { duration: 0.42, ease: "power3.out" });

  let visible = false;

  const onMouseMove = (e) => {
    if (!visible) {
      visible = true;
      dot.style.opacity = "1";
      ring.style.opacity = "1";
    }

    xDot(e.clientX);
    yDot(e.clientY);
    xRing(e.clientX);
    yRing(e.clientY);

    const target = e.target;
    if (!(target instanceof Element)) return;

    const darkZone = target.closest("[data-cursor-theme='dark']");
    if (darkZone) {
      dot.classList.add("is-dark-surface");
      ring.classList.add("is-dark-surface");
    } else {
      dot.classList.remove("is-dark-surface");
      ring.classList.remove("is-dark-surface");
    }

    const labelTarget = target.closest("[data-cursor-text]");
    const interactiveTarget = target.closest("a, button, input, textarea, select, [data-cursor-hover]");

    if (labelTarget) {
      const text = labelTarget.getAttribute("data-cursor-text") || "VIEW";
      labelEl.textContent = text;
      ring.classList.add("is-label");
      ring.classList.remove("is-active");
    } else if (interactiveTarget) {
      labelEl.textContent = "";
      ring.classList.remove("is-label");
      ring.classList.add("is-active");
    } else {
      labelEl.textContent = "";
      ring.classList.remove("is-label", "is-active");
    }
  };

  const onMouseLeave = () => {
    visible = false;
    dot.style.opacity = "0";
    ring.style.opacity = "0";
  };

  const onMouseDown = () => {
    gsap.to(ring, { scale: 0.84, duration: 0.15, ease: "power2.out" });
  };

  const onMouseUp = () => {
    gsap.to(ring, { scale: 1, duration: 0.25, ease: "elastic.out(1, 0.5)" });
  };

  // Magnetic button/link pull
  const magneticNodes = Array.from(document.querySelectorAll("[data-cursor-magnetic]"));
  const magneticCleanups = magneticNodes.map((node) => {
    const moveHandler = (e) => {
      const rect = node.getBoundingClientRect();
      const relX = e.clientX - rect.left - rect.width / 2;
      const relY = e.clientY - rect.top - rect.height / 2;
      gsap.to(node, {
        x: relX * 0.22,
        y: relY * 0.22,
        duration: 0.35,
        ease: "power3.out",
      });
    };
    const leaveHandler = () => {
      gsap.to(node, {
        x: 0,
        y: 0,
        duration: 0.45,
        ease: "elastic.out(1, 0.45)",
      });
    };
    node.addEventListener("mousemove", moveHandler);
    node.addEventListener("mouseleave", leaveHandler);
    return () => {
      node.removeEventListener("mousemove", moveHandler);
      node.removeEventListener("mouseleave", leaveHandler);
      gsap.set(node, { x: 0, y: 0 });
    };
  });

  window.addEventListener("mousemove", onMouseMove);
  document.addEventListener("mouseleave", onMouseLeave);
  window.addEventListener("mousedown", onMouseDown);
  window.addEventListener("mouseup", onMouseUp);

  return () => {
    document.body.classList.remove("hirea-custom-cursor");
    window.removeEventListener("mousemove", onMouseMove);
    document.removeEventListener("mouseleave", onMouseLeave);
    window.removeEventListener("mousedown", onMouseDown);
    window.removeEventListener("mouseup", onMouseUp);
    magneticCleanups.forEach((fn) => fn());
  };
}

