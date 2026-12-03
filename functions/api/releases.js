const GITHUB_REPO = "postlainmusic/postlain_launcher";
const GITHUB_API = "https://api.github.com/repos/" + GITHUB_REPO + "/releases?per_page=12";

export async function onRequestGet(context) {
  try {
    const response = await fetch(GITHUB_API, {
      headers: {
        "Accept": "application/vnd.github+json",
        "User-Agent": "postlain-official-site"
      },
      cf: { cacheTtl: 300, cacheEverything: true }
    });
    if (!response.ok) return json({ available: false, reason: "release_catalog_unavailable" }, 503);
    const releases = await response.json();
    const result = releases.find(release =>
      !release.draft && Array.isArray(release.assets) &&
      release.assets.some(asset => /^postlain-android-dev-arm64.*\.apk$/i.test(asset.name))
    );
    if (!result) return json({ available: false }, 200);
    const asset = result.assets.find(asset => /^postlain-android-dev-arm64.*\.apk$/i.test(asset.name));
    if (!asset || !asset.browser_download_url.startsWith("https://github.com/" + GITHUB_REPO + "/releases/download/")) {
      return json({ available: false }, 200);
    }
    const digest = typeof asset.digest === "string" && /^sha256:[0-9a-f]{64}$/i.test(asset.digest)
      ? asset.digest.slice(7).toLowerCase() : null;
    return json({
      available: true,
      version: result.tag_name,
      published_at: result.published_at,
      download_url: asset.browser_download_url,
      sha256: digest,
      size_bytes: asset.size
    }, 200);
  } catch (_) {
    return json({ available: false, reason: "release_catalog_unavailable" }, 503);
  }
}
function json(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": status === 200 ? "public, max-age=60, s-maxage=300" : "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}
