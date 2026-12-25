import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(dirname(new URL(import.meta.url).pathname), "..");

function dirname(path) {
  return path.slice(0, path.lastIndexOf("/"));
}

test("build scripts emit unified postlain.com subpath surfaces without broken core assets", () => {
  execFileSync(process.execPath, ["scripts/build.mjs", "all"], { stdio: "pipe" });

  for (const rel of [
    "dist/main/index.html",
    "dist/main/assets/core/tokens.css",
    "dist/main/assets/core/reset.css",
    "dist/main/assets/core/curtain.css",
    "dist/main/assets/core/curtain.js",
    "dist/main/assets/core/router.js",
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
});

test("finance worker remains isolated from public transparency pages", () => {
  execFileSync(process.execPath, ["scripts/build.mjs", "all"], { stdio: "pipe" });
  const lostpain = readFileSync(resolve(root, "dist/main/lostpain/index.html"), "utf8");
  assert.doesNotMatch(lostpain, /stripe|checkout|payment-link|sandbox/i);
});
