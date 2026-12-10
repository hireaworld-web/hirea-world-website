"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Crop, ImagePlus, Link as LinkIcon, Upload, X } from "lucide-react";
import { getValueAtPath, useEditor } from "./EditorContext";
import ImageCropper from "./ImageCropper";

const PRESET_IMAGES = [
  { label: "Hero Sandstone Arch", url: "/images/hero-banner.jpg" },
  { label: "Founder Studio", url: "/images/founder-studio.png" },
  { label: "Boutique Atelier", url: "/images/boutique-atelier.jpg" },
  { label: "Philosophy Drape", url: "/images/philosophy-drape.jpg" },
  { label: "Craft Loom", url: "/images/craft-loom.jpg" },
  { label: "Vision Arches", url: "/images/vision-arches.jpg" },
  { label: "Textile Macro", url: "/images/textile-banner.jpg" },
];

export default function EditableImage({
  path,
  alt,
  className = "",
  style = {},
  scrollSpeed,
  buttonPosition = "bottom-right",
  fallback = "",
}) {
  const { siteConfig, isEditMode, updateField, uploadImage } = useEditor();
  const src = getValueAtPath(siteConfig, path) || fallback;

  const [modalOpen, setModalOpen] = useState(false);
  const [urlInput, setUrlInput] = useState(src);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [cropSource, setCropSource] = useState(null); // { src, name, type, file? }
  const fileRef = useRef(null);

  const imgProps = {
    src,
    alt,
    className,
    style,
    ...(scrollSpeed !== undefined
      ? { "data-scroll": true, "data-scroll-speed": String(scrollSpeed) }
      : {}),
  };

  if (!isEditMode) {
    return <img {...imgProps} />;
  }

  const closeModal = () => {
    if (cropSource?.src?.startsWith("blob:")) URL.revokeObjectURL(cropSource.src);
    setCropSource(null);
    setModalOpen(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;
    setError("");
    // SVG / GIF cannot be cropped without losing vectors / animation: upload directly
    if (/svg|gif/i.test(file.type)) {
      uploadFile(file);
      return;
    }
    setCropSource({ src: URL.createObjectURL(file), name: file.name, type: file.type, file });
  };

  const uploadFile = async (file) => {
    setUploading(true);
    setError("");
    try {
      const uploadedUrl = await uploadImage(file);
      updateField(path, uploadedUrl);
      setUrlInput(uploadedUrl);
      closeModal();
    } catch (err) {
      setError(err.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleApplyUrl = (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    updateField(path, urlInput.trim());
    closeModal();
  };

  const posStyle =
    buttonPosition === "top-right"
      ? { top: 14, right: 14 }
      : buttonPosition === "center"
      ? { top: "50%", left: "50%", transform: "translate(-50%, -50%)" }
      : { bottom: 14, right: 14 };

  const modalPortal =
    modalOpen && typeof document !== "undefined"
      ? createPortal(
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 700,
              backgroundColor: "rgba(20, 12, 5, 0.72)",
              backdropFilter: "blur(5px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 20,
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (!uploading) closeModal();
            }}
          >
            <div
              style={{
                width: "100%",
                maxWidth: cropSource ? 640 : 520,
                maxHeight: "90vh",
                overflowY: "auto",
                backgroundColor: "var(--bg-ivory)",
                border: "1px solid var(--border-sand)",
                padding: 28,
                color: "var(--text-primary)",
                boxShadow: "0 28px 64px rgba(0, 0, 0, 0.35)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 18,
                }}
              >
                <h3 style={{ fontSize: 22, fontWeight: 500 }}>
                  {cropSource ? "Crop & Resize" : "Update Image"}
                </h3>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={closeModal}
                  aria-label="Close image modal"
                >
                  <X size={18} />
                </button>
              </div>

              {cropSource ? (
                <>
                  <ImageCropper
                    src={cropSource.src}
                    fileName={cropSource.name}
                    mimeType={cropSource.type}
                    busy={uploading}
                    onCancel={() => {
                      if (cropSource.src.startsWith("blob:")) URL.revokeObjectURL(cropSource.src);
                      setCropSource(null);
                    }}
                    onApply={uploadFile}
                  />
                  {cropSource.file && (
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => uploadFile(cropSource.file)}
                      style={{
                        marginTop: 12,
                        width: "100%",
                        background: "none",
                        border: "none",
                        fontSize: 12,
                        textDecoration: "underline",
                        color: "var(--text-muted)",
                        cursor: "pointer",
                      }}
                    >
                      Skip editing — upload original photo
                    </button>
                  )}
                  {error && <p style={{ marginTop: 12, fontSize: 12, color: "#9b2c2c" }}>{error}</p>}
                </>
              ) : (
              <>
              <label
                htmlFor={`upload-${path}`}
                className="btn-espresso"
                style={{
                  position: "relative",
                  width: "100%",
                  marginBottom: 18,
                  cursor: uploading ? "wait" : "pointer",
                  opacity: uploading ? 0.7 : 1,
                }}
              >
                <Upload size={14} />
                {uploading ? "Uploading Image..." : "Choose Photo from PC / Device"}
                <input
                  ref={fileRef}
                  id={`upload-${path}`}
                  name={`upload-${path}`}
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={handleFileChange}
                  style={{
                    position: "absolute",
                    width: 1,
                    height: 1,
                    opacity: 0,
                    overflow: "hidden",
                    pointerEvents: "none",
                  }}
                />
              </label>

              {src && (
                <button
                  type="button"
                  className="btn-outline"
                  style={{ width: "100%", marginBottom: 18 }}
                  onClick={() => {
                    setError("");
                    setCropSource({ src, name: String(src).split("/").pop() || "image", type: "" });
                  }}
                >
                  <Crop size={14} /> Crop / Resize Current Image
                </button>
              )}

              <form onSubmit={handleApplyUrl} style={{ display: "flex", gap: 8, marginBottom: 18 }}>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    border: "1px solid var(--border-sand)",
                    backgroundColor: "var(--bg-linen)",
                    padding: "0 12px",
                  }}
                >
                  <LinkIcon size={14} color="#847566" />
                  <input
                    id={`url-${path}`}
                    name="imageUrl"
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="Or paste image URL..."
                    style={{
                      width: "100%",
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      paddingBlock: 10,
                      fontSize: 13,
                    }}
                  />
                </div>
                <button type="submit" className="btn-outline" style={{ padding: "10px 16px" }}>
                  Apply
                </button>
              </form>

              <p
                style={{
                  fontSize: 11,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                  marginBottom: 10,
                }}
              >
                Or Choose Studio Image
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                {PRESET_IMAGES.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => {
                      updateField(path, preset.url);
                      closeModal();
                    }}
                    style={{
                      border:
                        src === preset.url
                          ? "2px solid var(--accent-gold)"
                          : "1px solid var(--border-sand)",
                      padding: 0,
                      background: "transparent",
                      overflow: "hidden",
                      aspectRatio: "4 / 3",
                    }}
                    title={preset.label}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </button>
                ))}
              </div>

              {error && <p style={{ marginTop: 12, fontSize: 12, color: "#9b2c2c" }}>{error}</p>}
              </>
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <img {...imgProps} />
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setUrlInput(src);
          setError("");
          setModalOpen(true);
        }}
        style={{
          position: "absolute",
          ...posStyle,
          zIndex: 25,
          display: "inline-flex",
          alignItems: "center",
          gap: 7,
          padding: "8px 14px",
          backgroundColor: "rgba(36, 20, 7, 0.9)",
          color: "#faf6f0",
          border: "1px solid #b5945b",
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          cursor: "pointer",
          boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
        }}
      >
        <ImagePlus size={14} color="#d0b27a" />
        Change Image
      </button>
      {modalPortal}
    </>
  );
}
