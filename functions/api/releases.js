import { RELEASE_POINTER, validatePublicPreview } from "../../lib/release-catalog.mjs";
export async function onRequestGet({ env }) {
  try {
    if (!env.POSTLAIN_RELEASES) return json({ available: false, reason: "storage_unconfigured" }, 503);
    const object = await env.POSTLAIN_RELEASES.get(RELEASE_POINTER);
    if (!object) return json({ available: false, reason: "not_published" }, 200);
    const release = validatePublicPreview(await object.json());
    return json(release || { available: false, reason: "invalid_manifest" }, release ? 200 : 503);
  } catch (_) {
    return json({ available: false, reason: "storage_unavailable" }, 503);
  }
}
function json(value, status) {
  return new Response(JSON.stringify(value), {
    status, headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": status === 200 ? "public, max-age=30, s-maxage=60" : "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}
