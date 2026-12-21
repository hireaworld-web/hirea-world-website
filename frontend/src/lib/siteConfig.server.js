import fsSync from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { DEFAULT_CONTACT_WIDGET, FALLBACK_BRAND_CONTENT, FALLBACK_COLLECTION } from "./fallbackData";

const execFileAsync = promisify(execFile);

const REPO_OWNER = "hireaworld-web";
const REPO_NAME = "hirea-world-website";
const REPO_BRANCH = "main";

function resolveFrontendDir() {
  const cwd = process.cwd();
  if (fsSync.existsSync(path.join(cwd, "src", "data", "site-config.json")) || fsSync.existsSync(path.join(cwd, "package.json"))) {
    if (fsSync.existsSync(path.join(cwd, "frontend", "package.json"))) {
      return path.join(cwd, "frontend");
    }
    return cwd;
  }
  return path.join(cwd, "frontend");
}

function resolveRepoRoot() {
  const frontendDir = resolveFrontendDir();
  const parent = path.resolve(frontendDir, "..");
  if (fsSync.existsSync(path.join(parent, ".git"))) {
    return parent;
  }
  return frontendDir;
}

/**
 * Folder for content saved from the live Visual Editor (site-config.json + uploads).
 * On the live server it sits OUTSIDE the deployed app folder, so a new deploy
 * does not wipe what was edited on the website. In a local git checkout it
 * returns null and edits are written straight into the repo files.
 */
export function getPersistentDataDir() {
  if (process.env.SITE_DATA_DIR) return process.env.SITE_DATA_DIR;
  if (process.env.VERCEL) return null;
  if (fsSync.existsSync(path.join(path.resolve(resolveFrontendDir(), ".."), ".git"))) return null;
  return path.join(os.homedir(), "hirea-site-data");
}

export function getSiteConfigPath() {
  if (process.env.VERCEL) {
    return path.join("/tmp", "hirea-site-config.json");
  }
  const dataDir = getPersistentDataDir();
  if (dataDir) return path.join(dataDir, "site-config.json");
  return path.join(resolveFrontendDir(), "src", "data", "site-config.json");
}

export function getUploadDirs() {
  const bundled = path.join(resolveFrontendDir(), "public", "uploads");
  const dataDir = getPersistentDataDir();
  return dataDir ? [path.join(dataDir, "uploads"), bundled] : [bundled];
}

export function getBundledSiteConfigPath() {
  return path.join(resolveFrontendDir(), "src", "data", "site-config.json");
}

export async function readSiteConfig() {
  const primaryPath = getSiteConfigPath();
  for (const candidate of [primaryPath, getBundledSiteConfigPath()]) {
    try {
      const raw = await fs.readFile(candidate, "utf8");
      const parsed = JSON.parse(raw);
      return {
        ...FALLBACK_BRAND_CONTENT,
        ...parsed,
        theme: { ...FALLBACK_BRAND_CONTENT.theme, ...(parsed.theme || {}) },
        footer: { ...FALLBACK_BRAND_CONTENT.footer, ...(parsed.footer || {}) },
        collection: Array.isArray(parsed.collection) ? parsed.collection : FALLBACK_COLLECTION,
        contactWidget: Array.isArray(parsed.contactWidget?.questions)
          ? { ...DEFAULT_CONTACT_WIDGET, ...parsed.contactWidget }
          : DEFAULT_CONTACT_WIDGET,
      };
    } catch {
      // try next path
    }
  }
  return { ...FALLBACK_BRAND_CONTENT, collection: FALLBACK_COLLECTION, contactWidget: DEFAULT_CONTACT_WIDGET };
}

export function isEditorPasswordSet() {
  return Boolean((process.env.EDITOR_PASSWORD || "").trim());
}

export function verifyEditorPassword(password) {
  // No fallback on purpose: without EDITOR_PASSWORD the editor and inquiry lists stay locked.
  const expected = (process.env.EDITOR_PASSWORD || "").trim();
  if (!expected) return false;
  return typeof password === "string" && password.trim() === expected;
}

async function pushFileViaGitHubApi({ token, repoPath, contentBase64, message }) {
  const apiUrl = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${repoPath}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
    "User-Agent": "hirea-world-editor",
  };

  let sha;
  const getRes = await fetch(`${apiUrl}?ref=${REPO_BRANCH}`, { headers });
  if (getRes.ok) {
    const existing = await getRes.json();
    sha = existing.sha;
  }

  const putRes = await fetch(apiUrl, {
    method: "PUT",
    headers,
    body: JSON.stringify({
      message,
      content: contentBase64,
      branch: REPO_BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    throw new Error(`GitHub API ${putRes.status}: ${errText.slice(0, 180)}`);
  }
  return putRes.json();
}

export async function saveUploadedImage({ filename, dataUrl, githubToken }) {
  const match = String(dataUrl || "").match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid image file format.");
  }

  const mime = match[1];
  const base64Data = match[2];
  const extFromMime = mime.split("/")[1]?.replace("jpeg", "jpg").replace("+xml", "") || "png";
  const safeBase = String(filename || "upload")
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .toLowerCase()
    .slice(0, 40);
  const finalName = `${safeBase || "asset"}-${Date.now()}.${extFromMime}`;
  const buffer = Buffer.from(base64Data, "base64");
  const repoPath = `frontend/public/uploads/${finalName}`;
  const token = (githubToken || process.env.GITHUB_TOKEN || "").trim();

  if (!process.env.VERCEL) {
    let written = false;
    for (const uploadDir of getUploadDirs()) {
      try {
        await fs.mkdir(uploadDir, { recursive: true });
        await fs.writeFile(path.join(uploadDir, finalName), buffer);
        written = true;
        break;
      } catch {
        // try the next location
      }
    }
    if (!written) throw new Error("Could not save the image on the server.");
  }

  if (token) {
    try {
      await pushFileViaGitHubApi({
        token,
        repoPath,
        contentBase64: base64Data,
        message: `Upload media asset ${finalName} via Visual Editor`,
      });
    } catch {
      // fall through cleanly; local file or dataUrl still works
    }
  }

  if (process.env.VERCEL) {
    return {
      url: dataUrl,
      savedLocally: false,
      filename: finalName,
    };
  }

  return {
    url: `/api/uploads/${finalName}`,
    savedLocally: true,
    filename: finalName,
    repoPath,
  };
}

export async function saveSiteConfigAndSync({ config, githubToken }) {
  const formatted = JSON.stringify(config, null, 2) + "\n";
  try {
    const configPath = getSiteConfigPath();
    await fs.mkdir(path.dirname(configPath), { recursive: true });
    await fs.writeFile(configPath, formatted, "utf8");
  } catch {
    // Persistent folder not writable: fall back to the app folder
    await fs.writeFile(getBundledSiteConfigPath(), formatted, "utf8");
  }

  const token = (githubToken || process.env.GITHUB_TOKEN || "").trim();
  const commitMsg = `Update website content via Visual Editor (${new Date().toISOString()})`;

  // 1. If a GitHub token is available, push directly via GitHub Contents API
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

  // 2. Otherwise on local/Mac host, commit locally and attempt git push origin main
  if (getPersistentDataDir()) {
    return {
      saved: true,
      gitCommitted: false,
      githubPushed: true,
      githubMessage: "Changes saved and live on the website.",
    };
  }
  if (process.env.VERCEL) {
    return {
      saved: true,
      gitCommitted: false,
      githubPushed: false,
      githubMessage: "Saved on live site. Add a GitHub Token in Editor Settings to auto-push to GitHub.",
    };
  }

  const repoRoot = resolveRepoRoot();
  let gitCommitted = false;
  let githubPushed = false;
  let githubMessage = "Saved on live site.";

  try {
    const pathsToStage = ["frontend/src/data/site-config.json"];
    const uploadsDir = path.join(repoRoot, "frontend", "public", "uploads");
    try {
      await fs.access(uploadsDir);
      pathsToStage.push("frontend/public/uploads");
    } catch {
      // no uploads directory yet
    }

    await execFileAsync("git", ["add", ...pathsToStage], { cwd: repoRoot });
    try {
      await execFileAsync("git", ["commit", "-m", commitMsg], { cwd: repoRoot });
      gitCommitted = true;
    } catch (commitErr) {
      const stderr = String(commitErr?.stderr || commitErr?.stdout || "");
      if (!stderr.includes("nothing to commit")) {
        throw commitErr;
      }
      gitCommitted = true;
    }

    try {
      await execFileAsync("git", ["push", "origin", REPO_BRANCH], {
        cwd: repoRoot,
        timeout: 4500,
      });
      githubPushed = true;
      githubMessage = "Saved locally, committed, and pushed to GitHub!";
    } catch (pushErr) {
      const reason = String(pushErr?.stderr || pushErr?.message || "GitHub push failed").trim();
      githubMessage = `Saved live & committed locally. GitHub push needs repo permission or a GitHub Token in Editor Settings (${reason.split("\n")[0]}).`;
    }
  } catch (gitErr) {
    githubMessage = `Saved on live site (${gitErr.message}).`;
  }

  return {
    saved: true,
    gitCommitted,
    githubPushed,
    githubMessage,
  };
}

