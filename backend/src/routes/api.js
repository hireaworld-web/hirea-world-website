import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Router } from "express";
import {
  COLLECTION_ITEMS,
  getInquiries,
  readSiteConfig,
  saveInquiry,
  saveSiteConfigAndSync,
  saveSubscriber,
  saveUploadedImage,
  verifyEditorPassword,
} from "../data/store.js";

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.resolve(__dirname, "../../../frontend/public/uploads");
const MIME_MAP = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "hirea-world-api",
    timestamp: new Date().toISOString(),
  });
});

router.get("/brand", async (_req, res, next) => {
  try {
    const data = await readSiteConfig();
    res.json({
      ok: true,
      data,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/collections", (req, res) => {
  const { category, search, featured } = req.query;
  let items = [...COLLECTION_ITEMS];

  if (category && String(category).toLowerCase() !== "all") {
    const cat = String(category).toLowerCase();
    items = items.filter((item) => item.category.toLowerCase() === cat);
  }

  if (featured === "true") {
    items = items.filter((item) => item.featured);
  }

  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    items = items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.fabric.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }

  const categories = ["All", ...new Set(COLLECTION_ITEMS.map((i) => i.category))];

  res.json({
    ok: true,
    count: items.length,
    categories,
    data: items,
  });
});

router.get("/collections/:slug", (req, res) => {
  const item = COLLECTION_ITEMS.find((entry) => entry.slug === req.params.slug);
  if (!item) {
    return res.status(404).json({
      ok: false,
      error: "Piece not found in the hiréa collection.",
    });
  }
  return res.json({ ok: true, data: item });
});

router.get("/contact", async (req, res, next) => {
  if (!verifyEditorPassword(req.get("x-editor-password") || "")) {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }
  try {
    const inquiries = await getInquiries();
    res.json({
      ok: true,
      count: inquiries.length,
      data: inquiries,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/contact", async (req, res, next) => {
  try {
    const { name, email, phone, inquiryType, preferredDate, message } = req.body ?? {};
    const errors = {};

    if (!name || String(name).trim().length < 2) {
      errors.name = "Please enter your full name (minimum 2 characters).";
    }
    if (!email || !EMAIL_RE.test(String(email).trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!message || String(message).trim().length < 10) {
      errors.message = "Please share a message of at least 10 characters.";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        ok: false,
        error: "Validation failed",
        errors,
      });
    }

    const referenceId = `HIR-${Math.floor(100000 + Math.random() * 900000)}`;
    const inquiry = {
      id: referenceId,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : "",
      inquiryType: inquiryType ? String(inquiryType).trim() : "Private Atelier Appointment",
      preferredDate: preferredDate ? String(preferredDate).trim() : "",
      message: String(message).trim(),
      status: "received",
      createdAt: new Date().toISOString(),
    };

    await saveInquiry(inquiry);

    return res.status(201).json({
      ok: true,
      message:
        "Thank you for reaching out to hiréa. Our atelier team will respond within 24 hours.",
      data: inquiry,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/newsletter", async (req, res, next) => {
  try {
    const { email } = req.body ?? {};
    if (!email || !EMAIL_RE.test(String(email).trim())) {
      return res.status(400).json({
        ok: false,
        error: "Please enter a valid email address.",
      });
    }
    const result = await saveSubscriber(String(email));
    return res.status(result.alreadySubscribed ? 200 : 201).json({
      ok: true,
      message: result.alreadySubscribed
        ? "You are already on the hiréa atelier journal list."
        : "Welcome to hiréa WORLD. You are subscribed to private previews and studio notes.",
      data: result.subscriber,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/uploads/:filename", async (req, res) => {
  const safe = path.basename(String(req.params.filename || ""));
  const filePath = path.join(UPLOADS_DIR, safe);
  try {
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    res.setHeader("Content-Type", MIME_MAP[ext] || "application/octet-stream");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    return res.send(data);
  } catch {
    return res.status(404).json({ ok: false, error: "Image not found" });
  }
});

router.post("/editor/auth", (req, res) => {
  const { password } = req.body ?? {};
  if (!verifyEditorPassword(password)) {
    return res.status(401).json({
      ok: false,
      error: "Incorrect password. Please enter the valid editor password.",
    });
  }
  return res.json({ ok: true, message: "Editor mode unlocked." });
});

router.post("/editor/upload", async (req, res) => {
  try {
    const { password, filename, dataUrl, githubToken } = req.body ?? {};
    if (!verifyEditorPassword(password)) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }
    const result = await saveUploadedImage({ filename, dataUrl, githubToken });
    return res.json({ ok: true, ...result });
  } catch (err) {
    return res.status(400).json({ ok: false, error: err.message || "Upload failed" });
  }
});

router.post("/editor/save", async (req, res) => {
  try {
    const { password, config, githubToken } = req.body ?? {};
    if (!verifyEditorPassword(password)) {
      return res.status(401).json({ ok: false, error: "Unauthorized" });
    }
    if (!config || typeof config !== "object") {
      return res.status(400).json({ ok: false, error: "Invalid site config payload" });
    }
    const result = await saveSiteConfigAndSync({ config, githubToken });
    return res.json({ ok: true, ...result });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || "Save failed" });
  }
});

export default router;

