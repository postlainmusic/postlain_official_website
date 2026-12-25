import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("build scripts emit unified postlain.com subpath surfaces without broken core assets", () => {
  execFileSync(process.execPath, ["scripts/build.mjs", "all"], { stdio: "pipe" });

  for (const rel of [
    "dist/main/index.html",
    "dist/main/_worker.js",
    "dist/main/assets/core/tokens.css",
    "dist/main/assets/core/reset.css",
    "dist/main/assets/core/curtain.css",
    "dist/main/assets/core/curtain.js",
    "dist/main/assets/core/router.js",
    "dist/main/assets/pages/launcher.css",
    "dist/main/assets/pages/launcher.js",
    "dist/main/assets/pages/artist.css",
    "dist/main/assets/pages/artist.js",
    "dist/main/assets/pages/lostpain.css",
    "dist/main/assets/pages/lostpain.js",
    "dist/main/assets/pages/about.css",
    "dist/main/assets/pages/about.js",
    "dist/main/launcher/index.html",
    "dist/main/artist/index.html",
    "dist/main/lostpain/index.html",
    "dist/main/about/index.html",
    "dist/main/privacy/index.html",
    "dist/main/terms/index.html",
    "dist/finance/worker.mjs"
  ]) {
    assert.ok(existsSync(resolve(root, rel)), `Expected ${rel} to exist`);
  }

  const main = readFileSync(resolve(root, "dist/main/index.html"), "utf8");
  assert.doesNotMatch(main, /finance\.postlain\.com|POSTLAIN\s+Life|href="\/id\/"/i);
  for (const href of [
    "/launcher/",
    "/artist/",
    "/lostpain/",
    "/about/"
  ]) {
    assert.match(main, new RegExp(href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }

  const worker = readFileSync(resolve(root, "dist/main/_worker.js"), "utf8");
  assert.doesNotMatch(worker, /lostpain\.postlain\.com/);
});

test("finance worker remains isolated from public transparency pages", () => {
  execFileSync(process.execPath, ["scripts/build.mjs", "all"], { stdio: "pipe" });
  const lostpain = readFileSync(resolve(root, "dist/main/lostpain/index.html"), "utf8");
  assert.doesNotMatch(lostpain, /stripe|checkout|payment-link|sandbox/i);
});
