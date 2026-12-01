import { Router } from "express";
import {
  BRAND_CONTENT,
  COLLECTION_ITEMS,
  getInquiries,
  saveInquiry,
  saveSubscriber,
} from "../data/store.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "hirea-world-api",
    timestamp: new Date().toISOString(),
  });
});

router.get("/brand", (_req, res) => {
  res.json({
    ok: true,
    data: BRAND_CONTENT,
  });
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

router.get("/contact", async (_req, res, next) => {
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

export default router;

