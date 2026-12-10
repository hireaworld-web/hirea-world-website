"use client";

import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { getValueAtPath, useEditor } from "./EditorContext";

export default function EditableText({
  path,
  as: Tag = "span",
  className = "",
  style = {},
  multiline = false,
  fallback = "",
  numeric = false,
  format,
}) {
  const { siteConfig, isEditMode, updateField } = useEditor();
  const value = getValueAtPath(siteConfig, path) ?? fallback;

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  if (!isEditMode) {
    return (
      <Tag className={className} style={style}>
        {format ? format(value) : value}
      </Tag>
    );
  }

  const commit = () => {
    setEditing(false);
    if (draft !== String(value)) {
      if (numeric) {
        const n = Number(String(draft).replace(/[^\d.]/g, ""));
        updateField(path, Number.isFinite(n) ? n : 0);
      } else {
        updateField(path, draft);
      }
    }
  };

  if (editing) {
    const sharedEditStyle = {
      width: "100%",
      minWidth: 120,
      background: "rgba(250, 248, 245, 0.96)",
      color: "#2c221a",
      border: "1.5px solid #b5945b",
      borderRadius: 4,
      padding: "4px 8px",
      outline: "none",
      font: "inherit",
      letterSpacing: "inherit",
      textAlign: "inherit",
      display: "block",
    };

    return (
      <Tag className={className} style={style}>
        {multiline ? (
          <textarea
            id={`edit-${path}`}
            name={path}
            autoFocus
            rows={Math.min(8, Math.max(2, draft.split("\n").length))}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setDraft(String(value));
                setEditing(false);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            style={sharedEditStyle}
          />
        ) : (
          <input
            id={`edit-${path}`}
            name={path}
            type="text"
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commit();
              } else if (e.key === "Escape") {
                setDraft(String(value));
                setEditing(false);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            style={sharedEditStyle}
          />
        )}
      </Tag>
    );
  }

  return (
    <Tag
      className={className}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setEditing(true);
      }}
      title="Click to edit text"
      style={{
        ...style,
        outline: "1px dashed rgba(181, 148, 91, 0.65)",
        outlineOffset: 2,
        borderRadius: 3,
        cursor: "text",
      }}
    >
      {format ? format(value) : value}
      <Pencil
        size={11}
        style={{
          display: "inline-block",
          marginLeft: 6,
          verticalAlign: "middle",
          color: "#b5945b",
          opacity: 0.85,
        }}
      />
    </Tag>
  );
}
