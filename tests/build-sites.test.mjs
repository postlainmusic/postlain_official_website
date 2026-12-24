import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const sha = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");

test("independent marketing and main website builds retain shared brand and security", () => {
  execFileSync(process.execPath, ["scripts/build.mjs", "all"], { stdio: "pipe" });
  for (const base of ["dist/main/", "dist/launcher/", "dist/artist/", "dist/lostpain/"]) {
    assert.ok(existsSync(base + "_headers"), base + " missing _headers");
    assert.equal(sha(base + "assets/brand-p.png"), sha("assets/brand-p.png"));
  }
  const launcher = readFileSync("dist/launcher/index.html", "utf8");
  assert.match(launcher, /id="console"/);
  assert.match(launcher, /id="personal"/);
  assert.match(launcher, /href="\/download"/);
});

test("marketing HTML inlines exact hashed CSS without external local CSS request", () => {
  execFileSync(process.execPath, ["scripts/build.mjs", "launcher"], { stdio: "pipe" });
  const cssParts = [
    "assets/core/tokens.css",
    "assets/core/reset.css",
    "assets/core/curtain.css",
    "assets/pages/launcher.css"
  ];
  const inlined = cssParts.map((p) => readFileSync(p, "utf8")).join("\n");
  const hash = createHash("sha256").update(inlined, "utf8").digest("base64");
  const headers = readFileSync("dist/launcher/_headers", "utf8");
  assert.ok(headers.includes("'sha256-" + hash + "'"));
  assert.ok(!headers.includes("'unsafe-inline'"));
  const html = readFileSync("dist/launcher/index.html", "utf8");
  assert.ok(html.includes("<style>" + inlined + "</style>"));
  assert.doesNotMatch(html, /href="\/assets\/[^"]+\.css"/);
});

test("Android startup links resolve to distinct pages in the main build", () => {
  execFileSync(process.execPath, ["scripts/build.mjs", "main"], { stdio: "pipe" });
  assert.ok(existsSync("dist/main/privacy/index.html"));
  assert.ok(existsSync("dist/main/terms/index.html"));
  assert.ok(existsSync("dist/main/about/index.html"));
  assert.ok(existsSync("dist/main/404.html"));
});

test("public transparency pages do not expose payment or sandbox controls", () => {
  execFileSync(process.execPath, ["scripts/build.mjs", "all"], { stdio: "pipe" });
  const lostpain = readFileSync("dist/lostpain/index.html", "utf8");
  assert.doesNotMatch(lostpain, /<form|payment|checkout|sandbox/i);
  assert.ok(!existsSync("dist/main/sandbox"));
  assert.ok(!existsSync("dist/lostpain/sandbox"));
});

test("public ecosystem surfaces consume the shared POSTLAIN core tokens and curtain engine", () => {
  execFileSync(process.execPath, ["scripts/build.mjs", "all"], { stdio: "pipe" });
  for (const base of ["dist/main/", "dist/launcher/", "dist/artist/", "dist/lostpain/"]) {
    assert.ok(existsSync(base + "assets/core/tokens.css"), base + " missing core/tokens.css");
    assert.ok(existsSync(base + "assets/core/curtain.js"), base + " missing core/curtain.js");
    assert.ok(existsSync(base + "assets/core/i18n.js"), base + " missing core/i18n.js");
  }
});

test("Full Rebuild Main, About, and Artist satisfy structural, governance, SEO, and performance gates", () => {
  execFileSync(process.execPath, ["scripts/build.mjs", "main"], { stdio: "pipe" });
  execFileSync(process.execPath, ["scripts/build.mjs", "artist"], { stdio: "pipe" });
  const main = readFileSync("dist/main/index.html", "utf8");
  const about = readFileSync("dist/main/about/index.html", "utf8");
  const artist = readFileSync("dist/artist/index.html", "utf8");

  // Public ecosystem boundaries: Life/Finance and POSTLAIN ID stay off Main
  assert.doesNotMatch(main, /finance\.postlain\.com|POSTLAIN\s+Life|href="\/id\/|href="\/lostpain\//i);
  for (const href of [
    "https://launcher.postlain.com/",
    "https://artist.postlain.com/",
    "https://lostpain.postlain.com/",
    "/about/"
  ]) {
    assert.ok(main.includes('href="' + href + '"'), "Main missing route " + href);
  }

  // SEO metadata & structured data
  for (const [name, html] of [["main", main], ["about", about], ["artist", artist]]) {
    assert.match(html, /property="og:title"/, name + " missing og:title");
    assert.match(html, /property="og:description"/, name + " missing og:description");
    assert.match(html, /property="og:image"/, name + " missing og:image");
    assert.match(html, /name="twitter:card"/, name + " missing twitter:card");
  }
  assert.match(main, /application\/ld\+json/);

  // SEO files must never contain escaped literal newlines
  for (const rel of [
    "dist/main/robots.txt",
    "dist/main/sitemap.xml",
    "dist/artist/robots.txt",
    "dist/artist/sitemap.xml"
  ]) {
    const content = readFileSync(rel, "utf8");
    assert.ok(!content.includes("\\n"), rel + " contains escaped literal \\n");
  }

  // Derived WebP emblems present & worker packaged
  assert.ok(existsSync("dist/main/assets/brand-p-64.webp"));
  assert.ok(existsSync("dist/main/assets/brand-p-512.webp"));
  assert.ok(existsSync("dist/main/_worker.js"));

  const headers = readFileSync("dist/main/_headers", "utf8");
  assert.ok(headers.includes("/\n  Cache-Control: no-cache"));
  assert.ok(headers.includes("/about/\n  Cache-Control: no-cache"));
  const artistHeaders = readFileSync("dist/artist/_headers", "utf8");
  assert.ok(artistHeaders.includes("/\n  Cache-Control: no-cache"));

  // Syntax check rebuilt JS modules
  execFileSync(process.execPath, ["--check", "dist/main/assets/core/curtain.js"]);
  execFileSync(process.execPath, ["--check", "dist/main/assets/core/i18n.js"]);
  execFileSync(process.execPath, ["--check", "dist/main/assets/pages/main.js"]);
  execFileSync(process.execPath, ["--check", "dist/main/assets/pages/about.js"]);
});
