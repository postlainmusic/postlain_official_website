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
