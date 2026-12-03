import assert from "node:assert/strict";
import test from "node:test";
import { createSign, generateKeyPairSync, webcrypto } from "node:crypto";
import { verifyGitHubOIDC } from "../lib/github-oidc.mjs";
globalThis.crypto ||= webcrypto;
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "test-key", alg: "RS256", use: "sig" };
const now = Math.floor(Date.now() / 1000);
const original = () => ({
  iss: "https://token.actions.githubusercontent.com", aud: "postlain-preview-upload-v1",
  repository: "postlainmusic/postlain_launcher", repository_id: "1475152926", repository_owner_id: "247031064",
  ref: "refs/heads/main",
  workflow_ref: "postlainmusic/postlain_launcher/.github/workflows/android-build.yml@refs/heads/main",
  event_name: "push", sha: "0123456789abcdef0123456789abcdef01234567",
  iat: now - 10, exp: now + 300
});
const encode = value => Buffer.from(JSON.stringify(value)).toString("base64url");
const make = payload => {
  const body = encode({ alg: "RS256", typ: "JWT", kid: "test-key" }) + "." + encode(payload);
  return body + "." + createSign("RSA-SHA256").update(body).sign(privateKey).toString("base64url");
};
const fakeFetch = async () => ({ ok: true, json: async () => ({ keys: [jwk] }) });
test("trusts signed GitHub Actions token only for pinned repo, workflow and main", async () => {
  assert.equal((await verifyGitHubOIDC(make(original()), fakeFetch, now)).sha, original().sha);
});
test("rejects invalid signature and stale or foreign workflow claims", async () => {
  const valid = make(original());
  await assert.rejects(verifyGitHubOIDC(valid.slice(0, -5) + "aaaaa", fakeFetch, now));
  for (const changes of [
    { aud: "wrong" }, { repository_id: "other" }, { repository_owner_id: "1" },
    { ref: "refs/heads/feature" }, { workflow_ref: "other" },
    { event_name: "pull_request" }, { exp: now - 1 }, { iat: now - 700 }
  ]) await assert.rejects(verifyGitHubOIDC(make({ ...original(), ...changes }), fakeFetch, now));
});
