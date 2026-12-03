const APK = /^app-debug\.apk$|^postlain-android-(?:dev|stable)-arm64(?:-[\w.-]+)?\.apk$/i;
const LABEL = /^postlain-android-(?:dev|stable)-arm64(?:-[\w.-]+)?\.apk$/i;
const SHA = /^sha256:([a-f0-9]{64})$/i;
const DEV_TAG = /^postlain-dev-[a-f0-9]{12}$/;
const STABLE_TAG = /^postlain-stable-\d+\.\d+\.\d+$/;

function classify(release) {
  if (!release || release.draft || typeof release.tag_name !== "string") return null;
  if (release.prerelease === true && DEV_TAG.test(release.tag_name)) return "preview";
  if (release.prerelease === false && STABLE_TAG.test(release.tag_name) &&
      /\bPOSTLAIN-STABLE-APPROVED:\s*yes\b/i.test(release.body || "")) return "stable";
  return null;
}

export function selectRelease(releases) {
  if (!Array.isArray(releases)) return null;
  const valid = [];
  for (const release of releases) {
    const channel = classify(release);
    if (!channel || !Array.isArray(release.assets)) continue;
    for (const asset of release.assets) {
      if (!asset || asset.state !== "uploaded" ||
          !Number.isSafeInteger(asset.size) || asset.size < 1024 ||
          !APK.test(asset.name || "") || !LABEL.test(asset.label || asset.name || "")) continue;
      const digest = SHA.exec(asset.digest || "");
      if (!digest || typeof asset.browser_download_url !== "string") continue;
      const prefix = "https://github.com/postlainmusic/postlain_launcher/releases/download/" +
        encodeURIComponent(release.tag_name) + "/";
      if (!asset.browser_download_url.startsWith(prefix)) continue;
      const filename = asset.browser_download_url.slice(prefix.length);
      if (!/^[a-zA-Z0-9_.-]+\.apk$/.test(filename) || filename !== asset.name) continue;
      valid.push({
        channel, version: release.tag_name,
        published_at: release.published_at || null,
        download_url: asset.browser_download_url,
        sha256: digest[1].toLowerCase(),
        size_bytes: asset.size
      });
      break;
    }
  }
  valid.sort((a, b) => (a.channel === b.channel ? 0 : a.channel === "stable" ? -1 : 1) ||
    Date.parse(b.published_at || 0) - Date.parse(a.published_at || 0));
  return valid[0] || null;
}
