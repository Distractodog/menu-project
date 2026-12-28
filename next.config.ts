import type { NextConfig } from "next";

// GitHub Pages serves plain files from /menu-project. Everywhere else Next runs normally.
const config: NextConfig = process.env.GITHUB_ACTIONS
  ? { output: "export", basePath: "/menu-project" }
  : {};

export default config;
