import assert from "node:assert/strict";
import test from "node:test";
import { isHost, readJsonBody } from "../lib/postlain-id.mjs";
import { sanitizeDetails } from "../lib/observability.mjs";

test("auth helpers enforce HTTPS host, chunked body size cap, charset content-type, and log redaction", async () => {
  assert.equal(isHost(new Request("https://postlain.com/api/contacts")), true);
  assert.equal(isHost(new Request("http://postlain.com/api/contacts")), false);
  assert.equal(isHost(new Request("https://evil.example/api/contacts")), false);

  const oversized = new Request("https://postlain.com/api/auth/username", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ username: "a".repeat(2000) }),
  });
  const resBig = await readJsonBody(oversized, 1024);
  assert.equal(resBig.status, 413);

  const valid = new Request("https://postlain.com/api/contacts", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ action: "invite" }),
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
    client_secret: "shhh",
  });
  assert.deepEqual(safe, { status: 503, route: "/api/auth/me" });
});
