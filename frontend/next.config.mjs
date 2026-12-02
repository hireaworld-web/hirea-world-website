import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: process.env.VERCEL ? __dirname : path.join(__dirname, "../"),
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
          source: "/api/:path*",
          destination: `${externalApi}/api/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;
