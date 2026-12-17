import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
import { verifyLiveAndroid } from "../scripts/verify-live-android.mjs";

const apk = Buffer.alloc(4096, 37);
const expected = { version: "1.0.999", source_commit: "a".repeat(40),
  size_bytes: apk.length, sha256: createHash("sha256").update(apk).digest("hex") };
const artifact = `/download/android/${expected.sha256}.apk`;
const meta = { ...expected, available: true, channel: "stable", signing: "release",
  platform: "android", abi: "arm64-v8a", app_id: "com.postlain.launcher",
  device_validated: false, download_url: "https://launcher.postlain.com" + artifact };
const html = `<a id="apk-link" href="${meta.download_url}">Android</a>${meta.version} ${meta.sha256}`;
function fixture({ actual = meta, page = html, bytes = apk } = {}) {
  const reads = [];
  const read = async (path, limit) => {
    reads.push(path);
    if (path === "/api/releases") return Buffer.from(JSON.stringify(actual));
    if (path === "/download/") return Buffer.from(page);
    assert.equal(path, artifact);
    assert.equal(limit, apk.length);
    return bytes;
  };
  return { read, reads };
}
test("checks live evidence without pretending the device has been validated", async () => {
  assert.deepEqual(await verifyLiveAndroid(fixture().read, expected), { ...expected, device_validated: false });
});
test("rejects wrong API metadata, off-site routes and mismatched buttons before requesting an APK", async () => {
  for (const f of [
    fixture({ actual: { ...meta, version: "1.0.998" } }),
    fixture({ actual: { ...meta, download_url: "https://example.com" + artifact } }),
    fixture({ page: html.replace('id="apk-link"', 'id="unrelated-link"') }),
  ]) {
    await assert.rejects(verifyLiveAndroid(f.read, expected), /mismatch|download button/);
    assert.deepEqual(f.reads, ["/api/releases", "/download/"]);
  }
});
test("rejects equal-sized tampered APK bytes", async () => {
  await assert.rejects(verifyLiveAndroid(fixture({ bytes: Buffer.alloc(apk.length) }).read, expected), /APK bytes/);
});
