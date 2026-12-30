// Approved after APK signature, native CI and emulator checks on the same application sources.
// The release page reads the exact R2 object used by Android updates.
export const baseline = Object.freeze({
  version: "1.0.149",
  source_commit: "a2f80a5550da5c25bb38f4deecc4b1926f0ec706",
  sha256: "ae0b9bc8a78ed2c877f366b11877cf4e03b68ee8634d4e1a28b542739809a9f1",
  size_bytes: 8475023,
  published_at: "2026-12-17T10:17:35+00:00"
});
export const legacy150 = Object.freeze({
  version: "1.0.150",
  source_commit: "c54904b870ca36d3612ee299dfbcbfe6560fc482",
  sha256: "f62f44e1363aa3d5d39c1b023b05e67b45b80e6243c5dab8b84f096e32230495",
  size_bytes: 8475051,
  published_at: "2026-12-17T16:00:11+00:00"
});
export const legacy151 = Object.freeze({
  version: "1.0.151",
  source_commit: "f4e737ac3458327cf9a8445b08e03e10fca8898f",
  sha256: "0ff3a97d572b726007faa991151ee5348c849858a9ba2880f216bebeaa133430",
  size_bytes: 8475051,
  published_at: "2026-12-17T16:30:31+00:00"
});
export const legacy152 = Object.freeze({
  version: "1.0.152",
  source_commit: "74de1c9d8376c179b87fde10d57c4aa1a3eba997",
  sha256: "4eab462e9cab93546f3ac596d4f2bb18e0a64c001d1b3889f2545da429c0e1f4",
  size_bytes: 8475051,
  published_at: "2026-12-18T00:00:36+00:00"
});
export const legacy153 = Object.freeze({
  version: "1.0.153",
  source_commit: "ba02f3d891b876be644913a4a70779633578b25a",
  sha256: "10e6378b509aa2dc4eb2302ee9179ce1a173b6b576e44512999545e07df74c97",
  size_bytes: 8472444,
  published_at: "2026-12-18T01:24:31+00:00"
});
export const legacy154 = Object.freeze({
  version: "1.0.154",
  source_commit: "b3d9703c81a1e86e24e07e3c6a76a9710a67c903",
  sha256: "6d9fb8587e917de379747049b0827bc9309beb7844045ca9b34db8ac9c564eaa",
  size_bytes: 8730692,
  published_at: "2026-12-18T05:43:23+00:00"
});
export const previous = Object.freeze({
  version: "1.0.154",
  source_commit: "b3d9703c81a1e86e24e07e3c6a76a9710a67c903",
  sha256: "6d9fb8587e917de379747049b0827bc9309beb7844045ca9b34db8ac9c564eaa",
  size_bytes: 8730692,
  published_at: "2026-12-18T05:43:23+00:00"
});
export const android = Object.freeze({
  version: "1.0.159",
  source_commit: "43db052",
  sha256: "67c2cd164adbc1cf8f57e600f6b622eb6cc01964bf3c88fdfab1d25cb09f9963",
  size_bytes: 0,
  published_at: "2026-12-30T00:00:00+00:00"
});
export const objectKey = "artifacts/apk/stable/159/postlain-" + android.sha256 + ".apk";
export const previousKey = "artifacts/apk/stable/154/postlain-" + previous.sha256 + ".apk";
export const legacy154Key = "artifacts/apk/stable/154/postlain-" + legacy154.sha256 + ".apk";
export const legacy153Key = "artifacts/apk/stable/153/postlain-" + legacy153.sha256 + ".apk";
export const legacy152Key = "artifacts/apk/stable/152/postlain-" + legacy152.sha256 + ".apk";
export const legacy151Key = "artifacts/apk/stable/151/postlain-" + legacy151.sha256 + ".apk";
export const legacy150Key = "artifacts/apk/stable/150/postlain-" + legacy150.sha256 + ".apk";
export const baselineKey = "web/android/" + baseline.sha256 + ".apk";
export const fileId = android.sha256 + ".apk";
export const filename = "POSTLAIN-Launcher-" + android.version + ".apk";
const CATALOG_KEY = "catalog/v1/catalog.json";
const STABLE_KEY = /^apk\/stable\/([0-9]+)\/postlain-([a-f0-9]{64})\.apk$/;
const MAX_APK_BYTES = 134217728;

async function catalogRelease(bucket) {
  if (!bucket || typeof bucket.get !== "function") return null;
  try {
    const obj = await bucket.get(CATALOG_KEY);
    if (!obj) return null;
    const text = typeof obj.text === "function" ? await obj.text() : new TextDecoder().decode(await obj.arrayBuffer());
    const entries = JSON.parse(text);
    if (!Array.isArray(entries)) return null;
    const entry = entries.find(e => e && e.id === "postlain.apk" && e.kind === 2);
    if (!entry) return null;
    const key = String(entry.object_key || "");
    const m = STABLE_KEY.exec(key);
    const sha = String(entry.sha256 || "").toLowerCase();
    const size = Number(entry.byte_size);
    const code = Number(entry.version);
    if (!m || m[2] !== sha || !Number.isSafeInteger(code) || code < 149) return null;
    if (!Number.isSafeInteger(size) || size < 1024 || size > MAX_APK_BYTES) return null;
    const r2Key = "artifacts/" + key;
    const head = await bucket.head(r2Key);
    if (!head || head.size !== size) return null;
    const version = "1.0." + code;
    const id = sha + ".apk";
    return {
      version,
      versionCode: code,
      sha256: sha,
      size_bytes: size,
      object_key: r2Key,
      available: true,
      channel: "stable",
      signing: "release",
      platform: "android",
      abi: "arm64-v8a",
      app_id: "com.postlain.launcher",
      filename: "POSTLAIN-Launcher-" + version + ".apk",
      device_validated: false,
      download_url: "/launcher/download/android/" + id
    };
  } catch (_) {
    return null;
  }
}

export async function currentRelease(bucket) {
  if (!bucket) return null;
  const fromCatalog = await catalogRelease(bucket);
  if (fromCatalog) {
    if (fromCatalog.sha256 === android.sha256) {
      return { ...android, ...fromCatalog };
    }
    return fromCatalog;
  }
  const object = await bucket.head(objectKey);
  if (!object || object.size !== android.size_bytes || !/^[a-f0-9]{64}$/.test(android.sha256)) return null;
  return {
    ...android,
    versionCode: Number(android.version.split(".").pop()),
    object_key: objectKey,
    available: true,
    channel: "stable",
    signing: "release",
    platform: "android",
    abi: "arm64-v8a",
    app_id: "com.postlain.launcher",
    filename,
    device_validated: false,
    download_url: "/launcher/download/android/" + fileId
  };
}

export async function verifiedBytes(object, approval) {
  if (!object || object.size !== approval.size_bytes || object.size < 1024 || object.size > MAX_APK_BYTES) return null;
  const bytes = await object.arrayBuffer();
  if (bytes.byteLength !== approval.size_bytes) return null;
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  const digest = Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2, "0")).join("");
  return digest === approval.sha256 ? bytes : null;
}

export function buildQualifiedAndroidRelease(id, filename) {
  return {
    filename,
    device_validated: false,
    download_url: `/launcher/download/android/${id}`,
  };
}
