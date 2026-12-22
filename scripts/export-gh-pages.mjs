import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const outDir = path.join(rootDir, "out");

// Build static Next.js export configured for GitHub Pages subpath (/series-clothing)
// while resolving images/videos directly from tracked /public assets (zero 420MB duplication).
const env = {
  ...process.env,
  NEXT_PUBLIC_BASE_PATH: process.env.NEXT_PUBLIC_BASE_PATH ?? "/series-clothing",
  NEXT_PUBLIC_ASSET_BASE: process.env.NEXT_PUBLIC_ASSET_BASE ?? "/series-clothing/public",
};

console.log("Building static export for GitHub Pages (index.html at repo root)...");
execSync("npx next build", { stdio: "inherit", env });

// Entries in out/ to sync to repo root for GitHub Pages "Deploy from branch: main / (root)"
// Exclude images/ and videos/ since tracked public/images & public/videos serve directly via NEXT_PUBLIC_ASSET_BASE
const SKIP_COPY = new Set(["images", "videos"]);

// Clean previous generated root folders/files before copying fresh export
const CLEAN_TARGETS = [
  "_next",
  "shop",
  "products",
  "collections",
  "account",
  "checkout",
  "contact",
  "faqs",
  "legal",
  "privacy",
  "returns",
  "shipping",
  "404",
  "index.html",
  "404.html",
  "index.txt",
  "favicon.ico",
  "icon.png",
  "apple-icon.png",
  "robots.txt",
  "sitemap.xml",
];

for (const name of CLEAN_TARGETS) {
  const target = path.join(rootDir, name);
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

for (const entry of fs.readdirSync(outDir, { withFileTypes: true })) {
  if (SKIP_COPY.has(entry.name)) continue;
  const src = path.join(outDir, entry.name);
  const dest = path.join(rootDir, entry.name);
  fs.cpSync(src, dest, { recursive: true });
}

// Required for GitHub Pages so _next/ static directory is served without Jekyll filtering
fs.writeFileSync(path.join(rootDir, ".nojekyll"), "");
console.log("Synced static index.html, _next/, routes, and .nojekyll to repository root.");
