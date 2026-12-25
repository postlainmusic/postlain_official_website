import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";

const root = resolve(dirname(new URL(import.meta.url).pathname), "..");
const target = process.argv[2] || "all";

const CORE_ASSETS = [
  "assets/core/tokens.css",
  "assets/core/reset.css",
  "assets/core/curtain.css",
  "assets/core/curtain.js",
  "assets/core/router.js",
  "assets/core/ambient.js",
  "assets/core/i18n.js",
  "assets/brand-p-64.webp",
  "assets/brand-p-512.webp",
  "assets/brand-p.png",
  "assets/wordmark-postlain.svg"
];

const HASH_EXTS = new Set([".css", ".js", ".json"]);

function ensureDir(path) {
  mkdirSync(path, { recursive: true });
}

function copyFileFromRoot(rel, destDir) {
  const src = join(root, rel);
  if (!existsSync(src)) return;
  const dst = join(destDir, rel);
  ensureDir(dirname(dst));
  cpSync(src, dst);
}

function shortHash(buf) {
  return createHash("sha256").update(buf).digest("hex").slice(0, 8);
}

function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

function escapeRe(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function applyContentHashes(distDir) {
  const assetsDir = join(distDir, "assets");
  if (!existsSync(assetsDir)) return;

  const map = new Map();
  const files = walkFiles(assetsDir);

  for (const abs of files) {
    const ext = extname(abs);
    if (!HASH_EXTS.has(ext)) continue;
    const rel = abs.slice(distDir.length).replace(/\\/g, "/");
    if (!rel.startsWith("/assets/core/") && !rel.startsWith("/assets/pages/") && !rel.startsWith("/assets/data/")) {
      continue;
    }
    const content = readFileSync(abs);
    const hash = shortHash(content);
    const hashedRel = rel.slice(0, -ext.length) + "." + hash + ext;
    const hashedAbs = join(distDir, hashedRel.slice(1));
    writeFileSync(hashedAbs, content);
    rmSync(abs, { force: true });
    map.set(rel, hashedRel);
  }

  if (!map.size) return;

  const allTextFiles = walkFiles(distDir).filter((f) => {
    const ext = extname(f);
    return ext === ".html" || ext === ".js" || ext === ".css";
  });

  const sortedEntries = Array.from(map.entries()).sort((a, b) => b[0].length - a[0].length);

  for (const file of allTextFiles) {
    let text = readFileSync(file, "utf8");
    let changed = false;
    for (const [origRel, hashedRel] of sortedEntries) {
      const re = new RegExp(escapeRe(origRel) + "(\\?[^\"'\\s)]*)?", "g");
      if (re.test(text)) {
        text = text.replace(re, hashedRel);
        changed = true;
      }
    }
    if (changed) writeFileSync(file, text, "utf8");
  }
}

function buildMain() {
  const out = join(root, "dist/main");
  rmSync(out, { recursive: true, force: true });
  ensureDir(out);

  copyFileFromRoot("index.html", out);
  copyFileFromRoot("404.html", out);
  copyFileFromRoot("_headers", out);
  copyFileFromRoot("robots.txt", out);
  copyFileFromRoot("sitemap.xml", out);

  for (const rel of CORE_ASSETS) copyFileFromRoot(rel, out);
  for (const rel of [
    "assets/pages/main.css",
    "assets/pages/main.js",
    "assets/pages/launcher.css",
    "assets/pages/launcher.js",
    "assets/pages/artist.css",
    "assets/pages/artist.js",
    "assets/pages/lostpain.css",
    "assets/pages/lostpain.js",
    "assets/pages/about.css",
    "assets/pages/about.js",
    "assets/data/i18n.main.json",
    "assets/data/i18n.launcher.json",
    "assets/data/i18n.artist.json",
    "assets/data/i18n.lostpain.json",
    "assets/data/i18n.about.json"
  ]) {
    copyFileFromRoot(rel, out);
  }

  for (const sub of ["launcher", "artist", "lostpain", "about", "privacy", "terms"]) {
    const subSrc = join(root, "sites", sub);
    if (existsSync(subSrc)) {
      cpSync(subSrc, join(out, sub), { recursive: true });
    }
  }

  if (existsSync(join(root, "sites/main/artwork-worker.mjs"))) {
    cpSync(join(root, "sites/main/artwork-worker.mjs"), join(out, "_worker.js"));
  }

  applyContentHashes(out);
}

function buildLauncher() {
  const out = join(root, "dist/launcher");
  rmSync(out, { recursive: true, force: true });
  ensureDir(out);
  cpSync(join(root, "sites/launcher"), out, { recursive: true });
  for (const rel of CORE_ASSETS) copyFileFromRoot(rel, out);
  copyFileFromRoot("assets/pages/launcher.css", out);
  copyFileFromRoot("assets/pages/launcher.js", out);
  copyFileFromRoot("assets/data/i18n.launcher.json", out);
  writeFileSync(
    join(out, "sitemap.xml"),
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      "<url><loc>https://postlain.com/launcher/</loc></url></urlset>\n"
  );
  writeFileSync(
    join(out, "robots.txt"),
    "User-agent: *\nAllow: /\nSitemap: https://postlain.com/launcher/sitemap.xml\n"
  );
  applyContentHashes(out);
}

function buildArtist() {
  const out = join(root, "dist/artist");
  rmSync(out, { recursive: true, force: true });
  ensureDir(out);
  cpSync(join(root, "sites/artist"), out, { recursive: true });
  for (const rel of CORE_ASSETS) copyFileFromRoot(rel, out);
  copyFileFromRoot("assets/pages/artist.css", out);
  copyFileFromRoot("assets/pages/artist.js", out);
  copyFileFromRoot("assets/data/i18n.artist.json", out);
  writeFileSync(
    join(out, "sitemap.xml"),
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      "<url><loc>https://postlain.com/artist/</loc></url></urlset>\n"
  );
  writeFileSync(
    join(out, "robots.txt"),
    "User-agent: *\nAllow: /\nSitemap: https://postlain.com/artist/sitemap.xml\n"
  );
  applyContentHashes(out);
}

function buildLostpain() {
  const out = join(root, "dist/lostpain");
  rmSync(out, { recursive: true, force: true });
  ensureDir(out);
  cpSync(join(root, "sites/lostpain"), out, { recursive: true });
  for (const rel of CORE_ASSETS) copyFileFromRoot(rel, out);
  copyFileFromRoot("assets/pages/lostpain.css", out);
  copyFileFromRoot("assets/pages/lostpain.js", out);
  copyFileFromRoot("assets/data/i18n.lostpain.json", out);
  writeFileSync(
    join(out, "sitemap.xml"),
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      "<url><loc>https://postlain.com/lostpain/</loc></url></urlset>\n"
  );
  writeFileSync(
    join(out, "robots.txt"),
    "User-agent: *\nAllow: /\nSitemap: https://postlain.com/lostpain/sitemap.xml\n"
  );
  applyContentHashes(out);
}

function buildAbout() {
  const out = join(root, "dist/about");
  rmSync(out, { recursive: true, force: true });
  ensureDir(out);
  cpSync(join(root, "sites/about"), out, { recursive: true });
  for (const rel of CORE_ASSETS) copyFileFromRoot(rel, out);
  copyFileFromRoot("assets/pages/about.css", out);
  copyFileFromRoot("assets/pages/about.js", out);
  copyFileFromRoot("assets/data/i18n.about.json", out);
  applyContentHashes(out);
}

function buildLegal(name) {
  const out = join(root, `dist/${name}`);
  rmSync(out, { recursive: true, force: true });
  ensureDir(out);
  cpSync(join(root, `sites/${name}`), out, { recursive: true });
  for (const rel of CORE_ASSETS) copyFileFromRoot(rel, out);
  applyContentHashes(out);
}

function buildFinance() {
  const out = join(root, "dist/finance");
  rmSync(out, { recursive: true, force: true });
  ensureDir(out);
  const srcWorker = join(root, "sites/finance/worker.mjs");
  if (existsSync(srcWorker)) {
    writeFileSync(join(out, "worker.mjs"), readFileSync(srcWorker, "utf8"));
  }
}

const builders = {
  main: buildMain,
  launcher: buildLauncher,
  artist: buildArtist,
  lostpain: buildLostpain,
  about: buildAbout,
  privacy: () => buildLegal("privacy"),
  terms: () => buildLegal("terms"),
  finance: buildFinance
};

if (target === "all") {
  for (const fn of Object.values(builders)) fn();
} else if (builders[target]) {
  builders[target]();
} else {
  console.error(`Unknown build target: ${target}`);
  process.exit(1);
}
