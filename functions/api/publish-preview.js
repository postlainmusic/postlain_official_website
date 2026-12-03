import { verifyGitHubOIDC } from "../../lib/github-oidc.mjs";
import { previewKey, RELEASE_POINTER, RELEASE_FILENAME, validatePublicPreview } from "../../lib/release-catalog.mjs";
const LIMIT = 33554432;
const SHA = /^[a-f0-9]{64}$/;
const HEX = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
const reply = (status, value) => new Response(JSON.stringify(value), {
  status, headers: { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff" }
});
export async function onRequestPost({ request, env }) {
  if (new URL(request.url).hostname !== "postlain.com") return reply(403, { error: "wrong_host" });
  if (!env.POSTLAIN_RELEASES) return reply(503, { error: "storage_unconfigured" });
  const bearer = /^Bearer ([A-Za-z0-9._-]+)$/.exec(request.headers.get("authorization") || "");
  if (!bearer) return reply(401, { error: "missing_identity" });
  let identity;
  try { identity = await verifyGitHubOIDC(bearer[1]); }
  catch (_) { return reply(401, { error: "unverified_identity" }); }
  const reported = (request.headers.get("x-postlain-sha256") || "").toLowerCase();
  const length = Number(request.headers.get("content-length"));
  const mime = (request.headers.get("content-type") || "").split(";")[0].trim();
  if (!SHA.test(reported) || !Number.isSafeInteger(length) ||
      length < 1024 || length > LIMIT ||
      mime !== "application/vnd.android.package-archive") {
    return reply(400, { error: "invalid_package_headers" });
  }
  let bytes;
  try { bytes = await request.arrayBuffer(); }
  catch (_) { return reply(400, { error: "unreadable_package" }); }
  if (bytes.byteLength !== length || bytes.byteLength > LIMIT) return reply(400, { error: "size_mismatch" });
  const hash = HEX(await crypto.subtle.digest("SHA-256", bytes));
  if (hash !== reported) return reply(422, { error: "checksum_mismatch" });
  const tag = "postlain-dev-" + identity.sha.slice(0, 12);
  const key = previewKey(identity.sha);
  const bucket = env.POSTLAIN_RELEASES;
  try {
    const existing = await bucket.head(key);
    if (existing && (existing.size !== bytes.byteLength || existing.customMetadata?.sha256 !== hash)) {
      return reply(409, { error: "immutable_artifact_conflict" });
    }
    if (!existing) {
      const uploaded = await bucket.put(key, bytes, {
        httpMetadata: { contentType: "application/vnd.android.package-archive",
          cacheControl: "public, max-age=31536000, immutable",
          contentDisposition: "attachment; filename=" + RELEASE_FILENAME },
        customMetadata: { sha256: hash, source_commit: identity.sha }
      });
      if (!uploaded) throw Error("upload failed");
    }
    const verified = await bucket.head(key);
    if (!verified || verified.size !== bytes.byteLength || verified.customMetadata?.sha256 !== hash)
      throw Error("upload verification failed");
    const previous = await bucket.get(RELEASE_POINTER);
    if (previous) {
      const before = await previous.json();
      if (before?.source_commit !== identity.sha &&
          Number.isFinite(Date.parse(before?.published_at || "")) &&
          Date.parse(before.published_at) > identity.iat * 1000 + 30000) {
        return reply(409, { error: "newer_release_already_published" });
      }
    }
    const record = {
      schema: 1, platform: "android", abi: "arm64-v8a",
      channel: "preview", signing: "debug", device_validated: false,
      app_id: "com.postlain.launcher.dev", source_commit: identity.sha,
      tag, filename: RELEASE_FILENAME, sha256: hash,
      size_bytes: bytes.byteLength, published_at: new Date().toISOString()
    };
    if (!validatePublicPreview(record)) throw Error("manifest validation failed");
    await bucket.put(RELEASE_POINTER, JSON.stringify(record), {
      httpMetadata: { contentType: "application/json", cacheControl: "public, max-age=30" }
    });
    return reply(201, { published: true, version: tag, sha256: hash, size_bytes: bytes.byteLength });
  } catch (_) {
    return reply(503, { error: "publication_unavailable" });
  }
}
