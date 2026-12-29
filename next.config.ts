import type { NextConfig } from "next";

const config: NextConfig = {
  // The small practice database loads its own files, so Next.js should leave it alone.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Lets you preview the app from GitHub Codespaces.
  allowedDevOrigins: ["*.app.github.dev"],
};

export default config;
