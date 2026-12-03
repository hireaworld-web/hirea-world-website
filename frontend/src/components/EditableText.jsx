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
        {value}
      </Tag>
    );
  }

  const commit = () => {
    setEditing(false);
    if (draft !== String(value)) {
      updateField(path, draft);
    }
  };

  if (editing) {
    const sharedEditStyle = {
      ...style,
      width: "100%",
      minWidth: 140,
      background: "rgba(250, 248, 245, 0.96)",
      color: "#2c221a",
      border: "2px solid #b5945b",
      borderRadius: 4,
      padding: "6px 10px",
      outline: "none",
      fontFamily: "inherit",
      fontSize: "inherit",
      fontWeight: "inherit",
      lineHeight: "inherit",
      letterSpacing: "inherit",
      textAlign: "inherit",
    };

    if (multiline) {
      return (
        <textarea
          autoFocus
          rows={Math.min(8, Math.max(2, draft.split("\n").length + 1))}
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
          className={className}
          style={sharedEditStyle}
        />
      );
    }

    return (
      <input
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
        className={className}
        style={sharedEditStyle}
      />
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
        outline: "1.5px dashed rgba(181, 148, 91, 0.72)",
        outlineOffset: 4,
        borderRadius: 3,
        position: "relative",
        cursor: "text",
      }}
    >
      {value}
      <Pencil
        size={12}
        style={{
          display: "inline-block",
          marginLeft: 8,
          verticalAlign: "middle",
          color: "#b5945b",
          opacity: 0.9,
        }}
      />
    </Tag>
  );
}
