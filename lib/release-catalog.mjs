// Sanitised release metadata from immutable R2 artifacts. Launcher GitHub repo is private.
const SHA = /^[0-9a-f]{64}$/;
const COMMIT = /^[0-9a-f]{40}$/;
export const RELEASE_POINTER = "latest/android-arm64.json";
export const RELEASE_FILENAME = "postlain-android-dev-arm64.apk";
export function previewKey(sourceCommit) {
  if (!COMMIT.test(sourceCommit || "")) throw Error("invalid commit");
  return "android/preview/postlain-dev-" + sourceCommit.slice(0, 12) + "/" + RELEASE_FILENAME;
}
export function validatePublicPreview(doc) {
  if (!doc || doc.schema !== 1 || doc.channel !== "preview" ||
      doc.signing !== "debug" || doc.device_validated !== false ||
      doc.platform !== "android" || doc.abi !== "arm64-v8a" ||
      doc.app_id !== "com.postlain.launcher.dev" ||
      !COMMIT.test(doc.source_commit || "") || !SHA.test(doc.sha256 || "") ||
      !Number.isSafeInteger(doc.size_bytes) || doc.size_bytes < 1024 ||
      doc.size_bytes > 33554432 ||
      doc.tag !== "postlain-dev-" + doc.source_commit.slice(0, 12) ||
      doc.filename !== RELEASE_FILENAME ||
      typeof doc.published_at !== "string" || !Number.isFinite(Date.parse(doc.published_at))) return null;
  return {
    available: true,
    channel: "preview",
    version: doc.tag,
    published_at: doc.published_at,
    download_url: "/launcher/download/android/" + doc.source_commit.slice(0, 12) + ".apk",
    sha256: doc.sha256,
    size_bytes: doc.size_bytes,
    signing: "debug",
    device_validated: false,
  };
}

export function buildAndroidReleasePayload(doc) {
  const shortCommit = String(doc?.source_commit || "latest").slice(0, 12);
  return {
    available: true,
    channel: "preview",
    version: doc.tag,
    published_at: doc.published_at,
    download_url: `/launcher/download/android/${shortCommit}.apk`,
    sha256: doc.sha256,
    size_bytes: doc.size_bytes,
    signing: "debug",
    device_validated: false,
  };
}
