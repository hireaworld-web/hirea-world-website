"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCw, ZoomIn, ZoomOut } from "lucide-react";

const ASPECTS = [
  { label: "Original", value: "original" },
  { label: "1:1", value: 1 },
  { label: "4:5", value: 4 / 5 },
  { label: "3:4", value: 3 / 4 },
  { label: "2:3", value: 2 / 3 },
  { label: "3:2", value: 3 / 2 },
  { label: "16:9", value: 16 / 9 },
];

const SIZES = [
  { label: "Small (800px)", value: 800 },
  { label: "Medium (1400px)", value: 1400 },
  { label: "Large (2000px)", value: 2000 },
  { label: "Full quality", value: 0 },
];

const MAX_FRAME_H = 340;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src) && !src.startsWith(window.location.origin)) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load this image for editing."));
    img.src = src;
  });
}

function rotateToCanvas(img, quarterTurns) {
  const turns = ((quarterTurns % 4) + 4) % 4;
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const canvas = document.createElement("canvas");
  canvas.width = turns % 2 ? h : w;
  canvas.height = turns % 2 ? w : h;
  const ctx = canvas.getContext("2d");
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((turns * Math.PI) / 2);
  ctx.drawImage(img, -w / 2, -h / 2);
  return canvas;
}

/**
 * Crop / zoom / rotate / resize an image in the browser.
 * onApply receives a File ready for upload.
 */
export default function ImageCropper({ src, fileName = "image", mimeType = "", busy = false, onCancel, onApply, defaultAspect = "original" }) {
  const [source, setSource] = useState(null); // HTMLCanvasElement (rotated)
  const [baseImg, setBaseImg] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [aspect, setAspect] = useState(defaultAspect);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [outWidth, setOutWidth] = useState(1400);
  const [error, setError] = useState("");
  const dragRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const boxRef = useRef(null);
  const [boxW, setBoxW] = useState(460);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setBoxW(Math.max(200, el.clientWidth - 20));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let alive = true;
    setError("");
    loadImage(src)
      .then((img) => alive && setBaseImg(img))
      .catch((err) => alive && setError(err.message));
    return () => {
      alive = false;
    };
  }, [src]);

  useEffect(() => {
    if (!baseImg) return;
    const canvas = rotateToCanvas(baseImg, rotation);
    setSource(canvas);
    try {
      setPreviewUrl(canvas.toDataURL("image/png"));
    } catch {
      setPreviewUrl("");
      setError("This image is hosted on another website and cannot be cropped. Download it and upload from your device instead.");
    }
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, [baseImg, rotation]);

  const srcW = source?.width || 1;
  const srcH = source?.height || 1;
  const ratio = aspect === "original" ? srcW / srcH : aspect;

  // Frame (crop window) size on screen
  const maxFrameH = Math.min(MAX_FRAME_H, boxW);
  let frameW = boxW;
  let frameH = frameW / ratio;
  if (frameH > maxFrameH) {
    frameH = maxFrameH;
    frameW = frameH * ratio;
  }

  const coverScale = Math.max(frameW / srcW, frameH / srcH);
  const scale = coverScale * zoom;
  const dispW = srcW * scale;
  const dispH = srcH * scale;

  const clampOffset = useCallback(
    (o, s = scale) => {
      const maxX = Math.max(0, (srcW * s - frameW) / 2);
      const maxY = Math.max(0, (srcH * s - frameH) / 2);
      return {
        x: Math.min(maxX, Math.max(-maxX, o.x)),
        y: Math.min(maxY, Math.max(-maxY, o.y)),
      };
    },
    [scale, srcW, srcH, frameW, frameH]
  );

  // Re-clamp when aspect / zoom changes
  useEffect(() => {
    setOffset((o) => clampOffset(o));
  }, [clampOffset]);

  const onPointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, orig: offset };
  };
  const onPointerMove = (e) => {
    if (!dragRef.current) return;
    const { startX, startY, orig } = dragRef.current;
    setOffset(clampOffset({ x: orig.x + (e.clientX - startX), y: orig.y + (e.clientY - startY) }));
  };
  const onPointerUp = () => {
    dragRef.current = null;
  };
  const onWheel = (e) => {
    setZoom((z) => Math.min(4, Math.max(1, z - e.deltaY * 0.0015)));
  };

  const handleApply = async () => {
    if (!source) return;
    setError("");
    // Crop rectangle in source pixel coordinates
    const cropW = frameW / scale;
    const cropH = frameH / scale;
    const cropX = (dispW / 2 - frameW / 2 - offset.x) / scale;
    const cropY = (dispH / 2 - frameH / 2 - offset.y) / scale;

    const targetW = outWidth ? Math.min(outWidth, Math.round(cropW)) : Math.round(cropW);
    const targetH = Math.round(targetW / (cropW / cropH));

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, targetW);
    canvas.height = Math.max(1, targetH);
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, cropX, cropY, cropW, cropH, 0, 0, canvas.width, canvas.height);

    const keepAlpha = /png|gif|svg|webp/i.test(mimeType) || /\.(png|gif|svg|webp)(\?|$)/i.test(src);
    const outType = keepAlpha ? "image/png" : "image/jpeg";
    let blob;
    try {
      blob = await new Promise((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Export failed"))), outType, 0.88)
      );
    } catch {
      setError("Could not export this image. Try uploading it from your device.");
      return;
    }
    const base = String(fileName).replace(/\.[^.]+$/, "") || "image";
    const file = new File([blob], `${base}.${outType === "image/png" ? "png" : "jpg"}`, { type: outType });
    onApply(file);
  };

  const chip = (active) => ({
    padding: "6px 10px",
    fontSize: 11,
    letterSpacing: "0.06em",
    border: `1px solid ${active ? "var(--bg-espresso)" : "var(--border-sand)"}`,
    backgroundColor: active ? "var(--bg-espresso)" : "transparent",
    color: active ? "var(--bg-ivory)" : "var(--text-primary)",
    cursor: "pointer",
  });

  const cropWpx = Math.round(frameW / scale);
  const cropHpx = Math.round(frameH / scale);
  const finalW = outWidth ? Math.min(outWidth, cropWpx) : cropWpx;
  const finalH = Math.round(finalW / (cropWpx / Math.max(1, cropHpx)));

  return (
    <div>
      <div
        ref={boxRef}
        style={{
          width: "100%",
          height: maxFrameH + 20,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#1d140b",
          marginBottom: 14,
          overflow: "hidden",
        }}
      >
        {previewUrl ? (
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onWheel={onWheel}
            style={{
              position: "relative",
              width: frameW,
              height: frameH,
              overflow: "hidden",
              cursor: dragRef.current ? "grabbing" : "grab",
              outline: "2px solid #d0b27a",
              boxShadow: "0 0 0 9999px rgba(0,0,0,0.55)",
              touchAction: "none",
            }}
          >
            <img
              src={previewUrl}
              alt="Crop preview"
              draggable={false}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: dispW,
                height: dispH,
                maxWidth: "none",
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                userSelect: "none",
                pointerEvents: "none",
              }}
            />
            {/* rule-of-thirds guides */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                backgroundImage:
                  "linear-gradient(to right, transparent 33.2%, rgba(255,255,255,0.35) 33.3%, transparent 33.5%, transparent 66.5%, rgba(255,255,255,0.35) 66.6%, transparent 66.8%), linear-gradient(to bottom, transparent 33.2%, rgba(255,255,255,0.35) 33.3%, transparent 33.5%, transparent 66.5%, rgba(255,255,255,0.35) 66.6%, transparent 66.8%)",
              }}
            />
          </div>
        ) : (
          <p style={{ color: "#d0b27a", fontSize: 13 }}>{error || "Loading image..."}</p>
        )}
      </div>

      <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 12 }}>
        Drag the photo to position it. Scroll or use the slider to zoom.
      </p>

      <div style={{ fontSize: 11, letterSpacing: "0.14em", color: "var(--text-muted)", marginBottom: 6 }}>CROP SHAPE</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {ASPECTS.map((a) => (
          <button key={a.label} type="button" style={chip(aspect === a.value)} onClick={() => setAspect(a.value)}>
            {a.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <ZoomOut size={15} />
        <input
          type="range"
          min={1}
          max={4}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          style={{ flex: 1 }}
          aria-label="Zoom"
        />
        <ZoomIn size={15} />
        <button type="button" style={{ ...chip(false), display: "inline-flex", alignItems: "center", gap: 6 }} onClick={() => setRotation((r) => r + 1)}>
          <RotateCw size={13} /> Rotate
        </button>
      </div>

      <div style={{ fontSize: 11, letterSpacing: "0.14em", color: "var(--text-muted)", marginBottom: 6 }}>IMAGE SIZE</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
        {SIZES.map((s) => (
          <button key={s.label} type="button" style={chip(outWidth === s.value)} onClick={() => setOutWidth(s.value)}>
            {s.label}
          </button>
        ))}
      </div>
      <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 16 }}>
        Final size: {finalW} × {finalH}px
      </p>

      {error && previewUrl && <p style={{ color: "#b3261e", fontSize: 12, marginBottom: 12 }}>{error}</p>}

      <div style={{ display: "flex", gap: 10 }}>
        <button type="button" className="btn-outline" style={{ flex: 1 }} onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button type="button" className="btn-espresso" style={{ flex: 2 }} onClick={handleApply} disabled={busy || !previewUrl}>
          {busy ? "Uploading..." : "Apply & Upload"}
        </button>
      </div>
    </div>
  );
}
