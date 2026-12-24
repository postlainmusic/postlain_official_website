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

const CORE_ASSETS = [
  "assets/core/tokens.css",
  "assets/core/reset.css",
  "assets/core/curtain.css",
  "assets/core/curtain.js",
  "assets/core/ambient.js",
  "assets/core/i18n.js"
];

const copy = (from, to) => {
  const source = join(root, from);
  const destination = join(root, to);
  if (!existsSync(source)) throw new Error("Missing source: " + from);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(source, destination);
};

function copyCore(targetDir) {
  for (const file of CORE_ASSETS) {
    copy(file, targetDir + "/" + file);
  }
}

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
    "assets/launcher-info.css",
    "assets/pages/main.css",
    "assets/pages/main.js",
    "assets/pages/about.css",
    "assets/pages/about.js",
    "assets/data/i18n.main.json",
    "assets/data/i18n.about.json",
    "assets/brand-p.png",
    "assets/brand-p-64.webp",
    "assets/brand-p-512.webp"
  ]) {
    copy(file, "dist/main/" + file);
  }
  copyCore("dist/main");
  for (const page of ["about", "privacy", "terms"]) {
    copy("sites/" + page + "/index.html", "dist/main/" + page + "/index.html");
  }
  copy("sites/main/artwork-worker.mjs", "dist/main/_worker.js");
  const mainHeaders = join(root, "dist/main/_headers");
  writeFileSync(
    mainHeaders,
    readFileSync(mainHeaders, "utf8") +
      "\n/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/404.html\n  Cache-Control: no-cache\n/about\n  Cache-Control: no-cache\n/about/\n  Cache-Control: no-cache\n/about/index.html\n  Cache-Control: no-cache\n/privacy/\n  Cache-Control: no-cache\n/privacy/index.html\n  Cache-Control: no-cache\n/terms/\n  Cache-Control: no-cache\n/terms/index.html\n  Cache-Control: no-cache\n"
  );
  verifySurface("dist/main", [
    "index.html",
    "404.html",
    "privacy/index.html",
    "terms/index.html",
    "about/index.html"
  ]);
  console.log("Built dist/main");
}

function inlineLauncherStyles() {
  const cssParts = [
    "assets/core/tokens.css",
    "assets/core/reset.css",
    "assets/core/curtain.css",
    "assets/pages/launcher.css"
  ];
  const inlined = cssParts.map((p) => readFileSync(join(root, p), "utf8")).join("\n");
  if (inlined.length < 1500 || inlined.toLowerCase().includes("</style")) {
    throw new Error("Unsafe or empty Launcher stylesheet");
  }
  const hash = createHash("sha256").update(inlined, "utf8").digest("base64");
  const file = join(root, "dist/launcher/index.html");
  let html = readFileSync(file, "utf8");
  for (const p of cssParts.slice(0, -1)) {
    html = html.replace(new RegExp(`\\s*<link rel="stylesheet" href="/${p}"\\s*/?>`), "");
  }
  const lastLinkRe = /<link rel="stylesheet" href="\/assets\/pages\/launcher\.css"\s*\/?>/;
  if (!lastLinkRe.test(html)) {
    throw new Error("Missing launcher.css link in dist/launcher/index.html");
  }
  html = html.replace(lastLinkRe, "<style>" + inlined + "</style>");
  writeFileSync(file, html);

  const headersFile = join(root, "dist/launcher/_headers");
  const headers = readFileSync(headersFile, "utf8");
  const updatedHeaders = headers.replace(
    /style-src\s+([^;]+);/,
    (_, existing) => `style-src ${existing} 'sha256-${hash}';`
  );
  writeFileSync(
    headersFile,
    updatedHeaders + "\n/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n"
  );
}

function buildLauncher() {
  rmSync(join(root, "dist/launcher"), { recursive: true, force: true });
  copy("sites/launcher/index.html", "dist/launcher/index.html");
  copyCore("dist/launcher");
  copy("assets/pages/launcher.css", "dist/launcher/assets/pages/launcher.css");
  copy("assets/pages/launcher.js", "dist/launcher/assets/pages/launcher.js");
  copy("assets/data/i18n.launcher.json", "dist/launcher/assets/data/i18n.launcher.json");
  copy("assets/brand-p.png", "dist/launcher/assets/brand-p.png");
  copy("assets/brand-p-64.webp", "dist/launcher/assets/brand-p-64.webp");
  copy("_headers", "dist/launcher/_headers");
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
  verifySurface("dist/launcher", ["index.html"], ["VERSION", "SIZE"]);
  console.log("Built dist/launcher with CSP-hashed inline styles");
}

function buildArtist() {
  rmSync(join(root, "dist/artist"), { recursive: true, force: true });
  copy("sites/artist/index.html", "dist/artist/index.html");
  copyCore("dist/artist");
  copy("assets/pages/artist.css", "dist/artist/assets/pages/artist.css");
  copy("assets/pages/artist.js", "dist/artist/assets/pages/artist.js");
  copy("assets/data/i18n.artist.json", "dist/artist/assets/data/i18n.artist.json");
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
  copyCore("dist/lostpain");
  copy("assets/pages/lostpain.css", "dist/lostpain/assets/pages/lostpain.css");
  copy("assets/pages/lostpain.js", "dist/lostpain/assets/pages/lostpain.js");
  copy("assets/data/i18n.lostpain.json", "dist/lostpain/assets/data/i18n.lostpain.json");
  copy("assets/brand-p.png", "dist/lostpain/assets/brand-p.png");
  copy("assets/brand-p-64.webp", "dist/lostpain/assets/brand-p-64.webp");
  copy("_headers", "dist/lostpain/_headers");
  writeFileSync(
    join(root, "dist/lostpain/robots.txt"),
    "User-agent: *\nAllow: /\nSitemap: https://lostpain.postlain.com/sitemap.xml\n"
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
