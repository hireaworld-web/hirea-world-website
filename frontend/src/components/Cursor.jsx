"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { initCursor } from "@/lib/cursor";
import { useEditor } from "./EditorContext";

export default function Cursor() {
  const pathname = usePathname();
  const { isEditMode } = useEditor();

  useEffect(() => {
    if (isEditMode) return () => {};
    let cleanupFn = null;
    const raf = requestAnimationFrame(() => {
      cleanupFn = initCursor();
    });

    return () => {
      cancelAnimationFrame(raf);
      if (typeof cleanupFn === "function") cleanupFn();
    };
  }, [pathname, isEditMode]);

  if (isEditMode) return null;

  return (
    <>
      <div className="hirea-cursor-dot" aria-hidden="true" />
      <div className="hirea-cursor-ring" aria-hidden="true">
        <span className="hirea-cursor-label" />
      </div>
    </>
  );
}

