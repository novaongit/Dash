import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Content lives in /content and is read at build time for static generation.
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
