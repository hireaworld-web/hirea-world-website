"use client";

import { useEffect, useRef, useState } from "react";
import { useEditor } from "./EditorContext";
import EditableText from "./EditableText";

const DEFAULT_PROFILE = "https://www.instagram.com/hireaworld";

/** Footer column with Instagram's own profile embed: it always shows the latest posts and needs no access key. */
export default function InstagramFeed() {
  const { siteConfig, isEditMode } = useEditor();
  const frameRef = useRef(null);
  const [height, setHeight] = useState(265);

  const link = siteConfig?.footer?.instagramUrl || DEFAULT_PROFILE;
  const username = String(link).match(/instagram\.com\/([\w.]+)/i)?.[1] || "hireaworld";

  // The embed reports its real height, which grows as more posts are added.
  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin !== "https://www.instagram.com" || event.source !== frameRef.current?.contentWindow) return;
      try {
        const message = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        const measured = Number(message?.details?.height);
        if (message?.type === "MEASURE" && measured > 100 && measured < 1200) setHeight(Math.ceil(measured) + 2);
      } catch {
        // not a size message
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <div>
      <EditableText path="footer.instagramHeading" fallback="Instagram" as="h4" className="footer-heading" />
      <iframe
        ref={frameRef}
        className="insta-embed"
        src={`https://www.instagram.com/${username}/embed/`}
        title={`Latest Instagram posts of ${username}`}
        height={height}
        loading="lazy"
        scrolling="no"
      />
      {isEditMode && (
        <EditableText
          path="footer.instagramUrl"
          fallback={DEFAULT_PROFILE}
          as="p"
          style={{ marginTop: 10, fontSize: 12, overflowWrap: "anywhere" }}
        />
      )}
    </div>
  );
}
