import { selectRelease } from "../../lib/release-catalog.mjs";

const GITHUB_API = "https://api.github.com/repos/postlainmusic/postlain_launcher/releases?per_page=30";

export async function onRequestGet() {
  try {
    const response = await fetch(GITHUB_API, {
      headers: {
        "Accept": "application/vnd.github+json",
        "User-Agent": "postlain-release-catalog"
      },
      cf: { cacheTtl: 300, cacheEverything: true }
    });
    if (!response.ok) return json({ available: false, reason: "upstream_unavailable" }, 503);
    const selected = selectRelease(await response.json());
    return json(selected ? { available: true, ...selected } : { available: false }, 200);
  } catch (_) {
    return json({ available: false, reason: "upstream_unavailable" }, 503);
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
