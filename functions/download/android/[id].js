import { RELEASE_POINTER, previewKey, RELEASE_FILENAME, validatePublicPreview } from "../../../lib/release-catalog.mjs";
const SHA12 = /^[0-9a-f]{12}\\.apk$/;
const headers = { "cache-control": "no-store", "x-content-type-options": "nosniff" };
export async function onRequestGet({ params, env }) {
  if (!SHA12.test(params.id || "")) return new Response("Not found", { status: 404, headers });
  if (!env.POSTLAIN_RELEASES) return new Response("Unavailable", { status: 503, headers });
  try {
    const manifest = await env.POSTLAIN_RELEASES.get(RELEASE_POINTER);
    if (!manifest) return new Response("Not published", { status: 404, headers });
    const pointer = await manifest.json();
    if (!validatePublicPreview(pointer) || pointer.source_commit.slice(0, 12) + ".apk" !== params.id)
      return new Response("Not found", { status: 404, headers });
    const key = previewKey(pointer.source_commit);
    const object = await env.POSTLAIN_RELEASES.get(key);
    if (!object || object.size !== pointer.size_bytes || object.customMetadata?.sha256 !== pointer.sha256)
      return new Response("Unavailable", { status: 503, headers });
    return new Response(object.body, { headers: {
      "content-type": "application/vnd.android.package-archive",
      "content-disposition": 'attachment; filename="' + RELEASE_FILENAME + '"',
      "content-length": String(object.size),
      "cache-control": "public, max-age=60, s-maxage=3600",
      "x-content-type-options": "nosniff",
      "x-postlain-sha256": pointer.sha256
    }});
  } catch (_) {
    return new Response("Unavailable", { status: 503, headers });
  }
}
