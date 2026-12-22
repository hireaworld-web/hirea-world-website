"use client";

import { Instagram } from "lucide-react";
import { useEditor } from "./EditorContext";
import EditableText from "./EditableText";

const DEFAULT_PROFILE = "https://www.instagram.com/hireaworld";

/**
 * Footer column with the 3 latest Instagram posts. It uses Instagram's own profile embed, so new posts
 * appear by themselves without any access key; the embed's profile header is cropped off and replaced
 * by a smaller one in the site's style.
 */
export default function InstagramFeed() {
  const { siteConfig, isEditMode } = useEditor();
  const link = siteConfig?.footer?.instagramUrl || DEFAULT_PROFILE;
  const username = String(link).match(/instagram\.com\/([\w.]+)/i)?.[1] || "hireaworld";
  const profileUrl = `https://www.instagram.com/${username}/`;

  return (
    <div>
      <EditableText path="footer.instagramHeading" fallback="Instagram" as="h4" className="footer-heading" />
      <div className="insta-head">
        <a href={profileUrl} target="_blank" rel="noopener noreferrer">
          <Instagram size={16} strokeWidth={1.6} /> @{username}
        </a>
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="insta-follow">
          Follow
        </a>
      </div>
      <div className="insta-strip">
        <iframe
          src={`https://www.instagram.com/${username}/embed/`}
          title={`Latest Instagram posts of @${username}`}
          loading="lazy"
          scrolling="no"
        />
      </div>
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
