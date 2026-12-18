import { cpSync, copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { createHash } from "node:crypto";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mode = process.argv[2] || "all";
if (!["main", "launcher", "lostpain", "all"].includes(mode)) {
  console.error("Usage: node scripts/build.mjs [main|launcher|lostpain|all]");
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
  for(const page of ["terms","privacy","lostpain"]) copy("sites/"+page+"/index.html","dist/main/"+page+"/index.html");
  copy("assets/lostpain.css","dist/main/assets/lostpain.css");
  copy("assets/launcher-info.css","dist/main/assets/launcher-info.css");
  console.log("Built dist/main from existing official site");
}

/*
 * Fail-safe CSS distribution for Launcher: embed the actual build stylesheet
 * into both HTML entrypoints. A missing CSS response can no longer turn the
 * page into bare HTML. Keep CSP strict by pinning the exact stylesheet hash.
 */
function inlineLauncherStyles() {
  const css = readFileSync(join(root, "dist/launcher/assets/launcher.css"), "utf8");
  if (css.length < 5000 || css.toLowerCase().includes("</style")) throw new Error("Unsafe or empty Launcher stylesheet");
  const link = '<link rel="stylesheet" href="/assets/launcher.css">';
  const hash = createHash("sha256").update(css, "utf8").digest("base64");
  for (const htmlPath of ["index.html", "download/index.html"]) {
    const file = join(root, "dist/launcher", htmlPath);
    const html = readFileSync(file, "utf8");
    if (html.split(link).length !== 2) throw new Error("Missing or duplicated CSS link: " + htmlPath);
    writeFileSync(file, html.replace(link, "<style>" + css + "</style>"));
  }
  const headersFile = join(root, "dist/launcher/_headers");
  const headers = readFileSync(headersFile, "utf8");
  const policy = "style-src 'self';";
  if (headers.split(policy).length !== 2) throw new Error("Unexpected Pages CSS CSP");
  writeFileSync(headersFile, headers.replace(policy,
    "style-src 'self' 'sha256-" + hash + "';") +
    "\n/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/download/\n  Cache-Control: no-cache\n/download/index.html\n  Cache-Control: no-cache\n");
}

function buildLauncher() {
  rmSync(join(root, "dist/launcher"), { recursive: true, force: true });
  const files = [
    ["sites/launcher/index.html", "index.html"],
    ["sites/launcher/download/index.html", "download/index.html"],
    ["sites/launcher/assets/launcher.css", "assets/launcher.css"],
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
  inlineLauncherStyles();
  console.log("Built dist/launcher with self-contained CSP-hashed Launcher styles");
}
if (mode === "main" || mode === "all") buildMain();
if (mode === "launcher" || mode === "all") buildLauncher();

if (mode === "lostpain" || mode === "all") {
  rmSync(join(root,"dist/lostpain"),{recursive:true,force:true});
  copy("sites/lostpain/index.html","dist/lostpain/index.html");
  copy("assets/lostpain.css","dist/lostpain/assets/lostpain.css");
  copy("_headers","dist/lostpain/_headers");
}
