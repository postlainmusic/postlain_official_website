import { currentRelease, verifiedBytes } from "../../lib/qualified-android.mjs";

const baseHeaders = {
  "cache-control": "no-store, max-age=0",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer"
};

async function handle(request, env, next, head) {
  const path = new URL(request.url).pathname;
  if (path !== "/download" && path !== "/download/") return next();
  if (!env.POSTLAIN_RELEASES) {
    return new Response("Đang cập nhật", { status: 503, headers: baseHeaders });
  }
  try {
    const release = await currentRelease(env.POSTLAIN_RELEASES);
    if (!release) {
      return new Response("Đang cập nhật", { status: 503, headers: baseHeaders });
    }
    const key = release.object_key;
    const object = head
      ? await env.POSTLAIN_RELEASES.head(key)
      : await env.POSTLAIN_RELEASES.get(key);
    if (!object || object.size !== release.size_bytes) {
      return new Response("Đang cập nhật", { status: 503, headers: baseHeaders });
    }
    const bytes = head ? null : await verifiedBytes(object, release);
    if (!head && !bytes) {
      return new Response("Đang cập nhật", { status: 503, headers: baseHeaders });
    }
    return new Response(bytes, {
      status: 200,
      headers: {
        ...baseHeaders,
        "content-type": "application/vnd.android.package-archive",
        "content-disposition": 'attachment; filename="' + release.filename + '"',
        "content-length": String(release.size_bytes),
        "x-postlain-sha256": release.sha256
      }
    });
  } catch (_) {
    return new Response("Đang cập nhật", { status: 503, headers: baseHeaders });
  }
}

export async function onRequestGet({ request, env, next }) {
  return handle(request, env, next, false);
}

export async function onRequestHead({ request, env, next }) {
  return handle(request, env, next, true);
}
