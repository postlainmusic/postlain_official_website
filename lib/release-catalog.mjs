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
