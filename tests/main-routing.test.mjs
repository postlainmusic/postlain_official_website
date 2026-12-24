import test from "node:test";
import assert from "node:assert/strict";
import worker from "../sites/main/artwork-worker.mjs";

const makeEnv = (assetsHandler) => ({
  ASSETS: {
    fetch: assetsHandler
  }
});

const ctx = { waitUntil() {} };

for (const path of ["/lostpain", "/lostpain/", "/lostpain/foo"]) {
  test(`GET ${path} redirects 301 to https://lostpain.postlain.com/`, async () => {
    const req = new Request(`https://postlain.com${path}`, { method: "GET" });
    const env = makeEnv(() => {
      throw new Error("ASSETS.fetch should not be called for /lostpain redirect");
    });
    const res = await worker.fetch(req, env, ctx);
    assert.equal(res.status, 301);
    assert.equal(res.headers.get("location"), "https://lostpain.postlain.com/");
    assert.equal(res.headers.get("cache-control"), "no-cache");
  });
}

for (const path of ["/id", "/id/", "/id/foo"]) {
  test(`GET ${path} returns 404 with branded /404.html`, async () => {
    const req = new Request(`https://postlain.com${path}`, { method: "GET" });
    let fetchedPath = null;
    const env = makeEnv(async (assetReq) => {
      fetchedPath = new URL(assetReq.url).pathname;
      return new Response("<!doctype html><html><body>404 POSTLAIN</body></html>", {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      });
    });
    const res = await worker.fetch(req, env, ctx);
    assert.equal(fetchedPath, "/404.html");
    assert.equal(res.status, 404);
    assert.equal(res.headers.get("content-type"), "text/html; charset=utf-8");
    assert.equal(res.headers.get("cache-control"), "no-cache");
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    const body = await res.text();
    assert.match(body, /404 POSTLAIN/);
  });
}

test("GET /id/ falls back to plain 404 if /404.html asset is missing", async () => {
  const req = new Request("https://postlain.com/id/", { method: "GET" });
  const env = makeEnv(async () => new Response("missing", { status: 404 }));
  const res = await worker.fetch(req, env, ctx);
  assert.equal(res.status, 404);
  assert.equal(res.headers.get("content-type"), "text/plain; charset=utf-8");
  assert.equal(res.headers.get("cache-control"), "no-cache");
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
});
