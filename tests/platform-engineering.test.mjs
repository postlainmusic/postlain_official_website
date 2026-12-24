import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { isHost, readJsonBody } from "../lib/postlain-id.mjs";
import { sanitizeDetails } from "../lib/observability.mjs";

test("root _headers and sitemap.xml satisfy security and SEO baseline", () => {
  const headers = readFileSync("_headers", "utf8");
  assert.match(headers, /Strict-Transport-Security: max-age=31536000/);
  assert.match(headers, /X-Content-Type-Options: nosniff/);
  assert.match(headers, /X-Frame-Options: DENY/);
  assert.match(headers, /Permissions-Policy:/);
  assert.match(headers, /Content-Security-Policy:/);

  const sitemap = readFileSync("sitemap.xml", "utf8");
  for (const loc of [
    "https://postlain.com/",
    "https://postlain.com/privacy/",
    "https://postlain.com/terms/"
  ]) {
    assert.ok(sitemap.includes("<loc>" + loc + "</loc>"), "Missing sitemap loc: " + loc);
  }
});

test("finance worker bundle uses SHA-256 style CSP (no unsafe-inline), HSTS, and serves SEO endpoints", async () => {
  const out = execFileSync(process.execPath, ["sites/finance/build.mjs"], { encoding: "utf8" });
  const tmpFile = join(tmpdir(), "postlain-finance-worker-" + process.pid + "-" + Date.now() + ".mjs");
  writeFileSync(tmpFile, out);
  try {
    const mod = await import(pathToFileURL(tmpFile).href);
    const worker = mod.default;
    const mockObj = {
      size: 55650153,
      customMetadata: {
        version: "5.0.20",
        versionCode: "46",
        sha256: "38d5321a42983c3e488a790aa893875a115f8992796fca1bc5667e038c6bfb83"
      },
      body: new Uint8Array([80, 75, 3, 4])
    };
    const env = { FILES: { head: async () => mockObj, get: async () => mockObj } };

    const res = await worker.fetch(new Request("https://finance.postlain.com/"), env);
    assert.equal(res.status, 200);
    const csp = res.headers.get("content-security-policy");
    assert.match(csp, /style-src 'sha256-[A-Za-z0-9+/=]+'/);
    assert.ok(!csp.includes("'unsafe-inline'"));
    assert.match(res.headers.get("strict-transport-security"), /max-age=31536000/);
    assert.match(res.headers.get("permissions-policy"), /camera=\(\)/);

    const html = await res.text();
    assert.ok(html.includes("Phiên bản 5.0.20 · 55,7 MB"));
    assert.ok(html.includes('rel="canonical" href="https://finance.postlain.com/"'));
    assert.ok(html.includes('type="application/ld+json"'));

    const robots = await worker.fetch(new Request("https://finance.postlain.com/robots.txt"), env);
    assert.equal(robots.status, 200);
    assert.match(await robots.text(), /Sitemap: https:\/\/finance\.postlain\.com\/sitemap\.xml/);

    const sitemap = await worker.fetch(new Request("https://finance.postlain.com/sitemap.xml"), env);
    assert.equal(sitemap.status, 200);
    assert.match(await sitemap.text(), /<loc>https:\/\/finance\.postlain\.com\/<\/loc>/);
  } finally {
    unlinkSync(tmpFile);
  }
});

test("public marketing HTML surfaces have canonical, descriptions, valid JSON-LD, and headless platform View Transitions", () => {
  const surfaces = [
    "index.html",
    "sites/about/index.html",
    "sites/artist/index.html",
    "sites/lostpain/index.html",
    "sites/launcher/index.html",
    "sites/finance/index.html"
  ];
  for (const file of surfaces) {
    const html = readFileSync(file, "utf8");
    assert.match(html, /class="skip"/, file + " missing skip link");
    assert.match(html, /<main\b/, file + " missing <main>");
    assert.match(html, /<header\b/, file + " missing <header>");
    assert.match(html, /<footer\b/, file + " missing <footer>");
    assert.match(html, /rel="canonical"/, file + " missing canonical");
    assert.match(html, /name="description"/, file + " missing description");
    for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
      assert.doesNotThrow(() => JSON.parse(m[1]), file + " invalid JSON-LD");
    }
  }

  const platformCss = readFileSync("assets/platform.css", "utf8");
  assert.match(platformCss, /@view-transition/);
  assert.match(platformCss, /prefers-reduced-motion:\s*no-preference/);
});

test("auth helpers enforce HTTPS host, chunked body size cap, charset content-type, and log redaction", async () => {
  assert.equal(isHost(new Request("https://postlain.com/api/contacts")), true);
  assert.equal(isHost(new Request("http://postlain.com/api/contacts")), false);
  assert.equal(isHost(new Request("https://evil.example/api/contacts")), false);

  const oversized = new Request("https://postlain.com/api/auth/username", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ username: "a".repeat(2000) })
  });
  const resBig = await readJsonBody(oversized, 1024);
  assert.equal(resBig.status, 413);

  const valid = new Request("https://postlain.com/api/contacts", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ action: "invite" })
  });
  const resOk = await readJsonBody(valid, 1024);
  assert.deepEqual(resOk.data, { action: "invite" });

  const safe = sanitizeDetails({
    status: 503,
    route: "/api/auth/me",
    token: "secret-token",
    authorization: "Bearer xyz",
    cookie: "__Host-postlain_session=abc",
    email: "user@example.com",
    google_sub: "12345",
    client_secret: "shhh"
  });
  assert.deepEqual(safe, { status: 503, route: "/api/auth/me" });
});
