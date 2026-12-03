import { cpSync, copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mode = process.argv[2] || "all";
if (!["main", "launcher", "all"].includes(mode)) {
  console.error("Usage: node scripts/build.mjs [main|launcher|all]");
  process.exit(2);
}
const copy = (from, to) => {
  const source = join(root, from), destination = join(root, to);
  if (!existsSync(source)) throw new Error("Missing source: " + from);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(source, destination);
};
function buildMain() {
  rmSync(join(root, "dist/main"), { recursive: true, force: true });
  for (const file of ["index.html", "robots.txt", "sitemap.xml", "_headers",
                      "assets/ecosystem.css", "assets/ecosystem.js", "assets/brand-p.png"]) {
    copy(file, "dist/main/" + file);
  }
  for (const [from, to] of [["sites/id/index.html", "id/index.html"], ["assets/id.css", "assets/id.css"], ["assets/id.js", "assets/id.js"]]) copy(from, "dist/main/" + to);
  console.log("Built dist/main from existing official site");
}
function buildLauncher() {
  rmSync(join(root, "dist/launcher"), { recursive: true, force: true });
  const files = [
    ["sites/launcher/index.html", "index.html"],
    ["sites/launcher/download/index.html", "download/index.html"],
    ["sites/launcher/assets/launcher.css", "assets/launcher.css"],
    ["sites/launcher/assets/console.js", "assets/console.js"],
    ["assets/site.css", "assets/site.css"],
    ["assets/site.js", "assets/site.js"],
    ["assets/brand-p.png", "assets/brand-p.png"],
    ["_headers", "_headers"]
  ];
  for (const [from, to] of files) copy(from, "dist/launcher/" + to);
  writeFileSync(join(root, "dist/launcher/robots.txt"),
    "User-agent: *\nAllow: /\nSitemap: https://launcher.postlain.com/sitemap.xml\n");
  writeFileSync(join(root, "dist/launcher/sitemap.xml"),
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    '<url><loc>https://launcher.postlain.com/</loc></url>' +
    '<url><loc>https://launcher.postlain.com/download/</loc></url></urlset>\n');
  console.log("Built dist/launcher from independent Launcher pages");
}
if (mode === "main" || mode === "all") buildMain();
if (mode === "launcher" || mode === "all") buildLauncher();
