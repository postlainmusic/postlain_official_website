import assert from "node:assert/strict";
import test from "node:test";
import { selectRelease } from "../lib/release-catalog.mjs";

const sha = "ee9a5dc8c030480a2557b9c14b9366f4bb605ccd0f938faccf4728da6fb6f89c";
function release(overrides = {}) {
  return {
    tag_name: "postlain-dev-257b90bcce52",
    prerelease: true, draft: false, published_at: "2026-12-03T09:43:08Z",
    assets: [{
      name: "app-debug.apk", label: "postlain-android-dev-arm64.apk",
      state: "uploaded", size: 2641460, digest: "sha256:" + sha,
      browser_download_url: "https://github.com/postlainmusic/postlain_launcher/releases/download/postlain-dev-257b90bcce52/app-debug.apk"
    }], ...overrides
  };
}
test("identifies actual published developer preview by asset label and verified digest", () => {
  const item = selectRelease([release()]);
  assert.equal(item.channel, "preview");
  assert.equal(item.sha256, sha);
  assert.equal(item.size_bytes, 2641460);
});
test("never interprets a debug preview as approved stable", () => {
  const x = release({ tag_name: "postlain-stable-1.0.0", prerelease: false });
  assert.equal(selectRelease([x]), null);
});
test("fails closed on missing digest, wrong host, draft, invalid asset and unrecognized tags", () => {
  for (const bad of [
    release({ draft: true }),
    release({ tag_name: "latest" }),
    release({ assets: [ { ...release().assets[0], digest: null } ] }),
    release({ assets: [ { ...release().assets[0], state: "new" } ] }),
    release({ assets: [ { ...release().assets[0], browser_download_url: "https://evil.example/file.apk" } ] }),
    release({ assets: [ { ...release().assets[0], size: 0 } ] })
  ]) assert.equal(selectRelease([bad]), null);
});
test("stable requires explicit approval marker and proper stable artifact", () => {
  const stable = release({
    tag_name: "postlain-stable-1.0.0", prerelease: false, body: "POSTLAIN-STABLE-APPROVED: yes",
    assets: [{
      ...release().assets[0],
      name: "postlain-android-stable-arm64.apk",
      label: "postlain-android-stable-arm64.apk",
      browser_download_url: "https://github.com/postlainmusic/postlain_launcher/releases/download/postlain-stable-1.0.0/postlain-android-stable-arm64.apk"
    }]
  });
  assert.equal(selectRelease([release(), stable]).channel, "stable");
});
test("empty and malformed sources are unavailable", () => {
  assert.equal(selectRelease(undefined), null);
  assert.equal(selectRelease([]), null);
  assert.equal(selectRelease([null]), null);
});
