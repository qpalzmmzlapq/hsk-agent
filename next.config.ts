import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  // нативный модуль SQLite не должен бандлиться Turbopack'ом
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;