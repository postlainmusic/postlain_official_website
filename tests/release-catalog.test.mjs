import assert from "node:assert/strict";
import test from "node:test";
import { validatePublicPreview, previewKey } from "../lib/release-catalog.mjs";
const commit = "0123456789abcdef0123456789abcdef01234567";
const hash = "ee9a5dc8c030480a2557b9c14b9366f4bb605ccd0f938faccf4728da6fb6f89c";
const example = () => ({
  schema: 1, platform: "android", abi: "arm64-v8a", channel: "preview",
  signing: "debug", device_validated: false, app_id: "com.postlain.launcher.dev",
  source_commit: commit, tag: "postlain-dev-0123456789ab", filename: "postlain-android-dev-arm64.apk",
  sha256: hash, size_bytes: 2641460, published_at: "2026-12-03T09:43:08Z"
});
test("verified preview metadata derives same-origin download route", () => {
  const r = validatePublicPreview(example());
  assert.equal(r.version, "postlain-dev-0123456789ab");
  assert.equal(r.download_url, "https://launcher.postlain.com/download/android/" + commit.slice(0, 12) + ".apk");
  assert.equal(r.sha256, hash);
});
test("rejects untrusted mode, source, hash, size and unsupported stable", () => {
  for (const patch of [
    { channel: "stable" }, { signing: "release" }, { device_validated: true },
    { source_commit: "f".repeat(40) }, { sha256: "wrong" }, { size_bytes: 0 },
    { size_bytes: 999999999 }, { filename: "app-debug.apk" }, { app_id: "other" },
    { tag: "postlain-stable-1.0.0" }, { published_at: "invalid" }
  ]) assert.equal(validatePublicPreview({ ...example(), ...patch }), null);
});
