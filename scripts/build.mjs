import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { createHash } from "node:crypto";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mode = process.argv[2] || "all";
if (!["main", "launcher", "artist", "lostpain", "finance", "all"].includes(mode)) {
  console.error("Usage: node scripts/build.mjs [main|launcher|artist|lostpain|finance|all]");
  process.exit(2);
}

const copy = (from, to) => {
  const source = join(root, from);
  const destination = join(root, to);
  if (!existsSync(source)) throw new Error("Missing source: " + from);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(source, destination);
};

function verifySurface(targetDir, htmlFiles, allowedTokens = []) {
  const base = join(root, targetDir);
  const headersPath = join(base, "_headers");
  if (!existsSync(headersPath)) throw new Error("Missing _headers in " + targetDir);
  const headers = readFileSync(headersPath, "utf8");
  for (const required of ["Strict-Transport-Security:", "X-Content-Type-Options: nosniff", "Content-Security-Policy:"]) {
    if (!headers.includes(required)) throw new Error("Missing header " + required + " in " + targetDir);
  }
  for (const rel of htmlFiles) {
    const file = join(base, rel);
    if (!existsSync(file)) throw new Error("Missing HTML entrypoint: " + targetDir + "/" + rel);
    const html = readFileSync(file, "utf8");
    for (const m of html.matchAll(/(?:href|src)="(\/assets\/[^"?#]+)"/g)) {
      const assetPath = join(base, m[1].slice(1));
      if (!existsSync(assetPath)) {
        throw new Error("Missing referenced asset " + m[1] + " in " + targetDir + "/" + rel);
      }
    }
    for (const m of html.matchAll(/\{\{([A-Z0-9_]+)\}\}/g)) {
      if (!allowedTokens.includes(m[1])) {
        throw new Error("Unresolved template token {{" + m[1] + "}} in " + targetDir + "/" + rel);
      }
    }
    for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        JSON.parse(m[1]);
      } catch (err) {
        throw new Error("Invalid JSON-LD in " + targetDir + "/" + rel + ": " + err.message);
      }
    }
  }
  for (const rel of ["robots.txt", "sitemap.xml"]) {
    const seoFile = join(base, rel);
    if (existsSync(seoFile)) {
      const content = readFileSync(seoFile, "utf8");
      if (content.includes("\\n")) {
        throw new Error("Escaped literal \\\\n found in " + targetDir + "/" + rel);
      }
      if (rel === "sitemap.xml" && (!content.includes("<urlset") || !content.includes("</urlset>"))) {
        throw new Error("Invalid sitemap.xml in " + targetDir);
      }
    }
  }
}

function buildMain() {
  rmSync(join(root, "dist/main"), { recursive: true, force: true });
  for (const file of [
    "index.html",
    "404.html",
    "robots.txt",
    "sitemap.xml",
    "_headers",
    "assets/design-system.css",
    "assets/ecosystem.css",
    "assets/ecosystem.js",
    "assets/about.css",
    "assets/about.js",
    "assets/brand-p.png",
    "assets/brand-p-64.webp",
    "assets/brand-p-512.webp"
  ]) {
    copy(file, "dist/main/" + file);
  }
  for (const page of ["terms", "privacy", "about"]) {
    copy("sites/" + page + "/index.html", "dist/main/" + page + "/index.html");
  }
  copy("assets/launcher-info.css", "dist/main/assets/launcher-info.css");
  copy("sites/main/artwork-worker.mjs", "dist/main/_worker.js");
  const mainHeaders = join(root, "dist/main/_headers");
  writeFileSync(mainHeaders, readFileSync(mainHeaders, "utf8") +
    "\n/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/404.html\n  Cache-Control: no-cache\n/about\n  Cache-Control: no-cache\n/about/\n  Cache-Control: no-cache\n/about/index.html\n  Cache-Control: no-cache\n/privacy/\n  Cache-Control: no-cache\n/privacy/index.html\n  Cache-Control: no-cache\n/terms/\n  Cache-Control: no-cache\n/terms/index.html\n  Cache-Control: no-cache\n");
  verifySurface("dist/main", [
    "index.html",
    "404.html",
    "privacy/index.html",
    "terms/index.html",
    "about/index.html"
  ]);
  console.log("Built dist/main from existing official site");
}

/*
 * Fail-safe CSS distribution for Launcher: embed the actual build stylesheet
 * into both HTML entrypoints. A missing CSS response can no longer turn the
 * page into bare HTML. Keep CSP strict by pinning the exact stylesheet hash.
 */
function inlineLauncherStyles() {
  const css = readFileSync(join(root, "dist/launcher/assets/launcher.css"), "utf8");
  const ds = readFileSync(join(root, "dist/launcher/assets/design-system.css"), "utf8");
  if (css.length < 1500 || css.toLowerCase().includes("</style") || ds.toLowerCase().includes("</style")) {
    throw new Error("Unsafe or empty Launcher stylesheet");
  }
  const link = '<link rel="stylesheet" href="/assets/launcher.css">';
  const dsLink = '<link rel="stylesheet" href="/assets/design-system.css">';
  const inlined = ds + "\n" + css;
  const hash = createHash("sha256").update(inlined, "utf8").digest("base64");
  for (const entry of ["index.html", "download/index.html"]) {
    const file = join(root, "dist/launcher/" + entry);
    const html = readFileSync(file, "utf8");
    if (html.includes(dsLink) && html.split(dsLink).length !== 2) throw new Error("Duplicated design-system CSS link: " + entry);
    if (html.split(link).length !== 2) throw new Error("Missing or duplicated CSS link: " + entry);
    writeFileSync(file, html.replace(dsLink, "").replace(link, "<style>" + inlined + "</style>"));
  }
  const headersFile = join(root, "dist/launcher/_headers");
  const headers = readFileSync(headersFile, "utf8");
  const policy = "style-src 'self';";
  if (headers.split(policy).length !== 2) throw new Error("Unexpected Pages CSS CSP");
  writeFileSync(
    headersFile,
    headers.replace(policy, "style-src 'self' 'sha256-" + hash + "';") +
      "\n/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/download/\n  Cache-Control: no-cache\n/download/index.html\n  Cache-Control: no-cache\n"
  );
}

function buildLauncher() {
  rmSync(join(root, "dist/launcher"), { recursive: true, force: true });
  const files = [
    ["sites/launcher/index.html", "index.html"],
    ["assets/design-system.css", "assets/design-system.css"],
    ["sites/launcher/assets/launcher.css", "assets/launcher.css"],
    ["sites/launcher/assets/launcher.js", "assets/launcher.js"],
    ["sites/launcher/download/index.html", "download/index.html"],
    ["assets/site.js", "assets/site.js"],
    ["assets/brand-p.png", "assets/brand-p.png"],
    ["_headers", "_headers"]
  ];
  for (const [from, to] of files) copy(from, "dist/launcher/" + to);
  writeFileSync(
    join(root, "dist/launcher/robots.txt"),
    "User-agent: *\nAllow: /\nSitemap: https://launcher.postlain.com/sitemap.xml\n"
  );
  writeFileSync(
    join(root, "dist/launcher/sitemap.xml"),
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      "<url><loc>https://launcher.postlain.com/</loc></url></urlset>\n"
  );
  inlineLauncherStyles();
  verifySurface("dist/launcher", ["index.html", "download/index.html"], ["VERSION", "SIZE"]);
  console.log("Built dist/launcher with self-contained CSP-hashed Launcher styles");
}

function buildArtist() {
  rmSync(join(root, "dist/artist"), { recursive: true, force: true });
  copy("sites/artist/index.html", "dist/artist/index.html");
  copy("assets/design-system.css", "dist/artist/assets/design-system.css");
  copy("assets/artist.css", "dist/artist/assets/artist.css");
  copy("assets/brand-p.png", "dist/artist/assets/brand-p.png");
  copy("assets/brand-p-64.webp", "dist/artist/assets/brand-p-64.webp");
  copy("_headers", "dist/artist/_headers");
  const artistHeaders = join(root, "dist/artist/_headers");
  writeFileSync(
    artistHeaders,
    readFileSync(artistHeaders, "utf8") + "\n/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n"
  );
  writeFileSync(
    join(root, "dist/artist/robots.txt"),
    "User-agent: *\nAllow: /\nSitemap: https://artist.postlain.com/sitemap.xml\n"
  );
  writeFileSync(
    join(root, "dist/artist/sitemap.xml"),
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      "<url><loc>https://artist.postlain.com/</loc></url></urlset>\n"
  );
  verifySurface("dist/artist", ["index.html"]);
  console.log("Built dist/artist");
}

function buildLostpain() {
  rmSync(join(root, "dist/lostpain"), { recursive: true, force: true });
  copy("sites/lostpain/index.html", "dist/lostpain/index.html");
  copy("assets/platform.css", "dist/lostpain/assets/platform.css");
  copy("assets/design-system.css", "dist/lostpain/assets/design-system.css");
  copy("assets/lostpain.css", "dist/lostpain/assets/lostpain.css");
  copy("assets/brand-p.png", "dist/lostpain/assets/brand-p.png");
  copy("_headers", "dist/lostpain/_headers");
  writeFileSync(
    join(root, "dist/lostpain/robots.txt"),
    "User-agent: *\nAllow: /\nSitemap: https://postlain.com/sitemap.xml\n"
  );
  verifySurface("dist/lostpain", ["index.html"]);
  console.log("Built dist/lostpain");
}

function buildFinance() {
  rmSync(join(root, "dist/finance"), { recursive: true, force: true });
  mkdirSync(join(root, "dist/finance"), { recursive: true });
  const out = execFileSync(process.execPath, [join(root, "sites/finance/build.mjs")], {
    encoding: "utf8"
  });
  const outPath = join(root, "dist/finance/worker.mjs");
  writeFileSync(outPath, out);
  execFileSync(process.execPath, ["--check", outPath], { stdio: "pipe" });
  if (out.includes("'unsafe-inline'")) {
    throw new Error("dist/finance/worker.mjs must not use 'unsafe-inline' in CSP");
  }
  console.log("Built dist/finance/worker.mjs with CSP-hashed styles");
}

if (mode === "main" || mode === "all") buildMain();
if (mode === "launcher" || mode === "all") buildLauncher();
if (mode === "artist" || mode === "all") buildArtist();
if (mode === "lostpain" || mode === "all") buildLostpain();
if (mode === "finance" || mode === "all") buildFinance();
