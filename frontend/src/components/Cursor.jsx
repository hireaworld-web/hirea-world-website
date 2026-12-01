"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { initCursor } from "@/lib/cursor";

export default function Cursor() {
  const pathname = usePathname();

  useEffect(() => {
    const timer = setTimeout(() => {
      const cleanup = initCursor();
      return cleanup;
    }, 80);

    let cleanupFn = null;
    const init = () => {
      cleanupFn = initCursor();
    };
    const raf = requestAnimationFrame(init);
    clearTimeout(timer);

    return () => {
      cancelAnimationFrame(raf);
      if (typeof cleanupFn === "function") cleanupFn();
    };
  }, [pathname]);

  return (
    <>
      <div className="hirea-cursor-dot" aria-hidden="true" />
      <div className="hirea-cursor-ring" aria-hidden="true">
        <span className="hirea-cursor-label" />
      </div>
    </>
  );
}

