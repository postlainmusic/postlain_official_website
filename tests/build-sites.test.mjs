import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

test("independent website outputs include brand, security headers and correct canonical hosts", () => {
  execFileSync(process.execPath, ["scripts/build.mjs", "all"], { stdio: "pipe" });
  for (const site of ["main", "launcher"]) {
    const prefix = "dist/" + site + "/";
    for (const name of ["index.html", "assets/brand-p.png", "_headers", "robots.txt", "sitemap.xml"]) {
      assert.ok(existsSync(prefix + name), prefix + name);
    }
    const digest = file => createHash("sha256").update(readFileSync(file)).digest("hex");
    assert.equal(digest(prefix + "assets/brand-p.png"), digest("assets/brand-p.png"));
  }
  assert.match(readFileSync("dist/launcher/download/index.html", "utf8"), /id="apk-link"/);
  assert.match(readFileSync("dist/launcher/index.html", "utf8"), /launcher\.postlain\.com/);
  assert.ok(existsSync("dist/launcher/assets/console.js"));
  assert.match(readFileSync("dist/launcher/index.html", "utf8"), /id="rail"/);
  assert.match(readFileSync("dist/launcher/download/index.html", "utf8"), /id="release-sha"/);
  assert.match(readFileSync("dist/main/index.html", "utf8"), /postlain\.com/);
});

test("Launcher HTML is styled without any external CSS request, with strict CSP hashes", () => {
  execFileSync(process.execPath, ["scripts/build.mjs", "launcher"], { stdio: "pipe" });
  const css = readFileSync("dist/launcher/assets/launcher.css", "utf8");
  const hash = createHash("sha256").update(css).digest("base64");
  const headers = readFileSync("dist/launcher/_headers", "utf8");
  assert.match(headers, /Content-Security-Policy:/);
  assert.ok(headers.includes("style-src 'self' 'sha256-" + hash + "';"));
  assert.ok(!headers.includes("'unsafe-inline'"));
  assert.match(headers, /\/index\.html\n  Cache-Control: no-cache/);
  for (const path of ["index.html", "download/index.html"]) {
    const html = readFileSync("dist/launcher/" + path, "utf8");
    assert.ok(html.includes("<style>" + css + "</style>"), path + " missing CSS");
    assert.ok(!html.includes('rel="stylesheet"'), path + " unexpectedly depends on CSS network");
    assert.match(html, /background:/);
    assert.match(html, /\.console-bar\{/);
  }
  const main = readFileSync("dist/main/index.html", "utf8");
  assert.match(main, /ecosystem\.css/);
});

test("mobile and compact landscape console layouts avoid absolute overlap", () => {
  const css = readFileSync("sites/launcher/assets/launcher.css", "utf8");
  assert.match(css, /Responsive console: mobile content stays in normal flow/);
  assert.match(css, /@media \(max-width:640px\)/);
  assert.match(css, /\.console-stage\{display:flex;flex-direction:column/);
  assert.match(css, /\.rail-zone\{position:relative/);
  assert.match(css, /@media \(min-width:641px\) and \(max-height:500px\)/);
  assert.match(css, /\.console-stage\{height:100svh;min-height:0\}/);
});

test("mobile viewport and focus rail never move the whole page horizontally", () => {
 const css=readFileSync("sites/launcher/assets/launcher.css","utf8");
 const js=readFileSync("sites/launcher/assets/console.js","utf8");
 assert.match(css,/html,body\{max-width:100%;overflow-x:clip\}/);
 assert.match(css,/\.rail-zone\{min-width:0;max-width:100%;overflow:hidden\}/);
 assert.match(js,/if\(focus\)edgePush\(tiles\[current\]\)/);
});
