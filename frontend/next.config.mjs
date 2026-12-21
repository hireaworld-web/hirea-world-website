// Deployed automatically to Hostinger on every push to main (GitHub auto-deploy).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const monorepoRoot = path.join(__dirname, "../");
const hasMonorepoParent = fs.existsSync(path.join(monorepoRoot, "backend", "package.json"));

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot:
    process.env.VERCEL || !hasMonorepoParent ? __dirname : monorepoRoot,
  images: {
    unoptimized: true,
  },
  async rewrites() {
    const externalApi =
      process.env.API_BASE_URL ||
      (process.env.NODE_ENV === "development" ? "http://localhost:5050" : "");

    if (!externalApi) {
      return { beforeFiles: [] };
    }

    return {
      beforeFiles: [
        {
          // These are handled by Next.js itself, so they are not proxied to the Express API.
          source: "/api/:path((?!(?:quick-inquiry|editor|admin)(?:/|$)).*)",
          destination: `${externalApi}/api/:path`,
        },
      ],
    };
  },
};

export default nextConfig;
