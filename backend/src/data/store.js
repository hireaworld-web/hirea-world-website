import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../../..");
const SITE_CONFIG_FILE = path.join(REPO_ROOT, "frontend", "src", "data", "site-config.json");
const INQUIRIES_FILE = path.join(__dirname, "inquiries.json");
const NEWSLETTER_FILE = path.join(__dirname, "newsletter.json");

export const BRAND_CONTENT = {
  brand: "hiréa",
  tagline: "WORLD",
  subtitle: "Wearable Architecture.",
  hero: {
    eyebrow: "HIRÉA WORLD",
    headline: "Beyond Tradition.\nInto Form.",
    subheadline: "Wearable Architecture.",
    description:
      "hiréa is a contemporary Indian womenswear label exploring the intersection of handloom, architecture and modern form.\nRooted in Indian craftsmanship, it transforms handwoven textiles into sculptural garments defined by proportion, structure and thoughtful construction.",
    ctaLabel: "EXPLORE THE COLLECTION",
    ctaHref: "/collection",
    slides: [
      {
        id: "slide-1",
        eyebrow: "HIRÉA WORLD",
        headline: "Beyond Tradition.\nInto Form.",
        subheadline: "Wearable Architecture.",
        description:
          "hiréa is a contemporary Indian womenswear label exploring the intersection of handloom, architecture and modern form. Rooted in Indian craftsmanship, it transforms handwoven textiles into sculptural garments defined by proportion, structure and thoughtful construction.",
        image: "/images/hero-banner.jpg",
      },
      {
        id: "slide-2",
        eyebrow: "THE ATELIER",
        headline: "Sculpted in\nHandwoven Silk.",
        subheadline: "Proportion & Presence.",
        description:
          "Every fold, seam, and volume is engineered to drape naturally around the body while holding an intentional architectural silhouette.",
        image: "/images/boutique-atelier.jpg",
      },
      {
        id: "slide-3",
        eyebrow: "HERITAGE CRAFT",
        headline: "Honest Looms.\nModern Lines.",
        subheadline: "Tactile Minimalism.",
        description:
          "Created alongside master weavers across India, translating generational handloom techniques into quiet, enduring contemporary forms.",
        image: "/images/textile-banner.jpg",
      },
    ],
  },
  about: {
    title: "Wearable\nArchitecture.",
    paragraphs: [
      "hiréa is a contemporary Indian womenswear label that reimagines traditional handloom through the language of architecture.",
      "Rooted in Indian craftsmanship and guided by modern design, we create garments that explore structure, proportion, and form.",
    ],
    founderImage: "/images/founder-studio.png",
  },
  atelierImage: "/images/boutique-atelier.jpg",
  waySection: {
    eyebrow: "OUR PHILOSOPHY",
    title: "The HIRÉA Way",
    pillars: [
      {
        id: "philosophy",
        title: "Our Philosophy",
        lead: "We believe clothing can be an expression of form, not merely function.",
        description:
          "Inspired by architectural principles, our design philosophy embraces sculptural silhouettes, thoughtful construction, and understated detailing. Every fold, seam, and proportion is intentional.",
        image: "/images/philosophy-drape.jpg",
      },
      {
        id: "craft",
        title: "Our Craft",
        lead: "At the heart of hiréa lies a deep appreciation for Indian handloom.",
        description:
          "We celebrate the character of Indian handloom, transforming handwoven textiles into contemporary expressions of everyday luxury. Our focus lies in materiality, craftsmanship and the precision of construction.",
        image: "/images/craft-loom.jpg",
      },
      {
        id: "vision",
        title: "Our Vision",
        lead: "To create a distinctive design language for Indian handloom.",
        description:
          "To establish a contemporary design language for Indian handloom—one that honours its heritage while exploring new possibilities in form, structure and architectural expression.",
        image: "/images/vision-arches.jpg",
      },
    ],
  },
  founderNote: {
    eyebrow: "A NOTE FROM THE FOUNDER",
    paragraphs: [
      "hiréa was born from a desire to give Indian handloom a new expression—one that moves beyond traditional occasion wear into contemporary, architectural dressing.",
      "I wanted to create garments that go beyond trends—pieces defined by structure, proportion and a sense of presence. Garments that bring together the soul of handcrafted textiles and the precision of contemporary design.",
      "For me, hiréa is a celebration of Indian craftsmanship through a contemporary architectural POV.",
    ],
    founderName: "Sheetal Bheda",
    founderRole: "Founder, hiréa",
    image: "/images/founder-studio.png",
  },
  closingBanner: {
    brand: "hiréa —",
    title: "Wearable Architecture.",
    subtitle: "Handwoven. Wearable. Architectural.",
    image: "/images/textile-banner.jpg",
  },
  atelierDetails: {
    address: "14 Kala Ghoda Courtyard, Fort, Mumbai 400001, India",
    email: "atelier@hireaworld.com",
    phone: "+91 22 4890 3172",
    hours: "Tuesday – Sunday, 11:00 AM – 7:30 PM IST",
  },
};

export const COLLECTION_ITEMS = [
  {
    id: "h-01",
    slug: "sandstone-pleated-wrap",
    name: "Sandstone Pleated Wrap Coat",
    category: "Outerwear",
    fabric: "Handwoven Tussar & Raw Mulberry Silk",
    origin: "Bhagalpur Handloom Cluster",
    priceInr: 34500,
    silhouette: "Structured Asymmetric Drape",
    description:
      "Cut from coarse-slub tussar silk woven on pit looms, this wrap coat balances crisp architectural lapels with fluid, bias-cut side panels.",
    image: "/images/hero-banner.jpg",
    featured: true,
  },
  {
    id: "h-02",
    slug: "archway-tunic-ensemble",
    name: "Archway Column Tunic Set",
    category: "Ensembles",
    fabric: "Unbleached Kala Cotton & Zari Selvedge",
    origin: "Kutch Artisan Collective",
    priceInr: 28000,
    silhouette: "Elongated Column",
    description:
      "Inspired by load-bearing sandstone colonnades, featuring concealed French seams, sharp shoulder tucks, and wide-legged handspun trousers.",
    image: "/images/philosophy-drape.jpg",
    featured: true,
  },
  {
    id: "h-03",
    slug: "terracotta-ikat-overlayer",
    name: "Terracotta Ikat Overlayer",
    category: "Outerwear",
    fabric: "Double-Ikat Handloom Cotton Silk",
    origin: "Pochampally Weavers Guild",
    priceInr: 31200,
    silhouette: "Boxy Architectural Tailoring",
    description:
      "Rich earth-toned ikat motifs grounded by deep espresso piping and precision mitered corners that celebrate the geometry of the loom.",
    image: "/images/craft-loom.jpg",
    featured: true,
  },
  {
    id: "h-04",
    slug: "limestone-draped-kurta",
    name: "Limestone Draped Kurta",
    category: "Dresses & Tunics",
    fabric: "Handspun Khadi Linen Blend",
    origin: "West Bengal Khadi Looms",
    priceInr: 24500,
    silhouette: "Sculptural Fold",
    description:
      "An understated everyday silhouette with deliberate origami pleats across the collarbone, allowing natural airiness and structured fall.",
    image: "/images/vision-arches.jpg",
    featured: false,
  },
  {
    id: "h-05",
    slug: "ochre-weave-trench",
    name: "Ochre Weave Studio Trench",
    category: "Outerwear",
    fabric: "Heavyweight Handwoven Matka Silk",
    origin: "Murshidabad Looms",
    priceInr: 42000,
    silhouette: "Monolithic A-Line",
    description:
      "Our signature cold-weather architectural statement featuring deep storm flaps, horn buttons, and raw textured selvedge edges.",
    image: "/images/textile-banner.jpg",
    featured: true,
  },
  {
    id: "h-06",
    slug: "atelier-crimson-edit",
    name: "Atelier Embroidered Column Dress",
    category: "Dresses & Tunics",
    fabric: "Handwoven Cotton-Wool with Tonal Stitch",
    origin: "Mumbai Atelier Edition",
    priceInr: 36800,
    silhouette: "Tailored Mandarin Column",
    description:
      "Designed in the Kala Ghoda studio, pairing dense handwoven drape with delicate architectural line embroidery along the placket and sleeves.",
    image: "/images/founder-studio.png",
    featured: false,
  },
];

async function readJsonArray(filePath) {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeJsonArray(filePath, items) {
  await fs.writeFile(filePath, JSON.stringify(items, null, 2), "utf8");
}

export async function getInquiries() {
  return readJsonArray(INQUIRIES_FILE);
}

export async function saveInquiry(entry) {
  const inquiries = await readJsonArray(INQUIRIES_FILE);
  inquiries.unshift(entry);
  await writeJsonArray(INQUIRIES_FILE, inquiries);
  return entry;
}

export async function saveSubscriber(email) {
  const list = await readJsonArray(NEWSLETTER_FILE);
  const normalized = email.trim().toLowerCase();
  const existing = list.find((item) => item.email === normalized);
  if (existing) {
    return { alreadySubscribed: true, subscriber: existing };
  }
  const subscriber = {
    id: `SUB-${Date.now()}`,
    email: normalized,
    subscribedAt: new Date().toISOString(),
  };
  list.unshift(subscriber);
  await writeJsonArray(NEWSLETTER_FILE, list);
  return { alreadySubscribed: false, subscriber };
}

export async function readSiteConfig() {
  try {
    const raw = await fs.readFile(SITE_CONFIG_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return BRAND_CONTENT;
  }
}

export function verifyEditorPassword(password) {
  // No fallback on purpose: without EDITOR_PASSWORD the editor and inquiry lists stay locked.
  const expected = (process.env.EDITOR_PASSWORD || "").trim();
  if (!expected) return false;
  return typeof password === "string" && password.trim() === expected;
}

async function pushFileViaGitHubApi({ token, repoPath, contentBase64, message }) {
  const apiUrl = `https://api.github.com/repos/hireaworld-web/hirea-world-website/contents/${repoPath}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
    "User-Agent": "hirea-world-editor",
  };
  let sha;
  const getRes = await fetch(`${apiUrl}?ref=main`, { headers });
  if (getRes.ok) {
    const existing = await getRes.json();
    sha = existing.sha;
  }
  const putRes = await fetch(apiUrl, {
    method: "PUT",
    headers,
    body: JSON.stringify({ message, content: contentBase64, branch: "main", ...(sha ? { sha } : {}) }),
  });
  if (!putRes.ok) {
    throw new Error(`GitHub API ${putRes.status}`);
  }
  return putRes.json();
}

export async function saveUploadedImage({ filename, dataUrl, githubToken }) {
  const match = String(dataUrl || "").match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) throw new Error("Invalid image file format.");
  const extFromMime = match[1].split("/")[1]?.replace("jpeg", "jpg").replace("+xml", "") || "png";
  const safeBase = String(filename || "upload")
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .toLowerCase()
    .slice(0, 40);
  const finalName = `${safeBase || "asset"}-${Date.now()}.${extFromMime}`;
  const uploadDir = path.join(REPO_ROOT, "frontend", "public", "uploads");
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, finalName), Buffer.from(match[2], "base64"));

  const repoPath = `frontend/public/uploads/${finalName}`;
  const token = (githubToken || process.env.GITHUB_TOKEN || "").trim();
  if (token) {
    try {
      await pushFileViaGitHubApi({
        token,
        repoPath,
        contentBase64: match[2],
        message: `Upload media asset ${finalName} via Visual Editor`,
      });
    } catch {
      // ignore GitHub API upload errors; local file saved
    }
  }
  return { url: `/api/uploads/${finalName}`, savedLocally: true, filename: finalName, repoPath };
}

export async function saveSiteConfigAndSync({ config, githubToken }) {
  const formatted = JSON.stringify(config, null, 2) + "\n";
  await fs.mkdir(path.dirname(SITE_CONFIG_FILE), { recursive: true });
  await fs.writeFile(SITE_CONFIG_FILE, formatted, "utf8");

  const token = (githubToken || process.env.GITHUB_TOKEN || "").trim();
  const commitMsg = `Update website content via Visual Editor (${new Date().toISOString()})`;

  if (token) {
    try {
      await pushFileViaGitHubApi({
        token,
        repoPath: "frontend/src/data/site-config.json",
        contentBase64: Buffer.from(formatted, "utf8").toString("base64"),
        message: commitMsg,
      });
      return {
        saved: true,
        gitCommitted: true,
        githubPushed: true,
        githubMessage: "Changes saved and pushed to GitHub automatically.",
      };
    } catch (err) {
      return {
        saved: true,
        gitCommitted: false,
        githubPushed: false,
        githubMessage: `Saved on live site, but GitHub API sync failed: ${err.message}`,
      };
    }
  }

  let gitCommitted = false;
  let githubPushed = false;
  let githubMessage = "Saved on live site.";

  try {
    const pathsToStage = ["frontend/src/data/site-config.json"];
    try {
      await fs.access(path.join(REPO_ROOT, "frontend", "public", "uploads"));
      pathsToStage.push("frontend/public/uploads");
    } catch {
      // no uploads directory yet
    }
    await execFileAsync("git", ["add", ...pathsToStage], { cwd: REPO_ROOT });
    try {
      await execFileAsync("git", ["commit", "-m", commitMsg], { cwd: REPO_ROOT });
      gitCommitted = true;
    } catch (commitErr) {
      if (!String(commitErr?.stderr || commitErr?.stdout || "").includes("nothing to commit")) {
        throw commitErr;
      }
      gitCommitted = true;
    }
    try {
      await execFileAsync("git", ["push", "origin", "main"], { cwd: REPO_ROOT, timeout: 4500 });
      githubPushed = true;
      githubMessage = "Saved locally, committed, and pushed to GitHub!";
    } catch (pushErr) {
      const reason = String(pushErr?.stderr || pushErr?.message || "GitHub push failed").trim();
      githubMessage = `Saved live & committed locally. GitHub push needs repo permission or a GitHub Token in Editor Settings (${reason.split("\n")[0]}).`;
    }
  } catch (gitErr) {
    githubMessage = `Saved on live site (${gitErr.message}).`;
  }

  return { saved: true, gitCommitted, githubPushed, githubMessage };
}
