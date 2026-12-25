import test from "node:test";
import assert from "node:assert/strict";
import worker from "../sites/main/artwork-worker.mjs";

function makeEnv(assets = {}) {
  return {
    ASSETS: {
      async fetch(request) {
        const url = new URL(request.url);
        const entry = assets[url.pathname];
        if (!entry) return new Response("Not Found", { status: 404 });
        return new Response(entry.body, {
          status: entry.status ?? 200,
          headers: entry.headers ?? { "content-type": "text/html; charset=utf-8" }
        });
      }
    }
  };
}

test("GET /lostpain serves subpath asset without 301 redirect", async () => {
  const env = makeEnv({
    "/lostpain/index.html": { body: "<h1>LOSTPAIN</h1>" }
  });
  const res = await worker.fetch(new Request("https://postlain.com/lostpain"), env);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /LOSTPAIN/);
});

test("GET /lostpain/ serves subpath asset without 301 redirect", async () => {
  const env = makeEnv({
    "/lostpain/index.html": { body: "<h1>LOSTPAIN</h1>" }
  });
  const res = await worker.fetch(new Request("https://postlain.com/lostpain/"), env);
  assert.equal(res.status, 200);
});

test("GET /lostpain/foo resolves subpath asset when present", async () => {
  const env = makeEnv({
    "/lostpain/foo/index.html": { body: "<h1>FOO</h1>" }
  });
  const res = await worker.fetch(new Request("https://postlain.com/lostpain/foo"), env);
  assert.equal(res.status, 200);
});

test("GET /id returns 404", async () => {
  const env = makeEnv({
    "/404.html": { body: "<h1>404</h1>" }
  });
  const res = await worker.fetch(new Request("https://postlain.com/id"), env);
  assert.equal(res.status, 404);
});

test("GET /id/ returns 404", async () => {
  const env = makeEnv({
    "/404.html": { body: "<h1>404</h1>" }
  });
  const res = await worker.fetch(new Request("https://postlain.com/id/"), env);
  assert.equal(res.status, 404);
});

test("GET /id/foo returns 404", async () => {
  const env = makeEnv({
    "/404.html": { body: "<h1>404</h1>" }
  });
  const res = await worker.fetch(new Request("https://postlain.com/id/foo"), env);
  assert.equal(res.status, 404);
});

test("GET /id/ falls back to plain 404 if /404.html asset is missing", async () => {
  const env = makeEnv({});
  const res = await worker.fetch(new Request("https://postlain.com/id/"), env);
  assert.equal(res.status, 404);
  assert.equal(res.headers.get("content-type"), "text/plain;charset=UTF-8");
});
