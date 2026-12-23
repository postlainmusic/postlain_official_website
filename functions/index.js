import { currentRelease } from "../lib/qualified-android.mjs";

export async function onRequestGet({ env, next }) {
  const res = await next();
  if (!res.ok) return res;
  const type = res.headers.get("content-type") || "";
  if (!type.includes("text/html")) return res;
  const html = await res.text();
  if (!html.includes("{{VERSION}}")) {
    return new Response(html, { status: res.status, headers: res.headers });
  }
  let release = null;
  try {
    release = await currentRelease(env.POSTLAIN_RELEASES);
  } catch (_) {}
  const body = release
    ? html
        .replaceAll("{{VERSION}}", release.version)
        .replaceAll("{{SIZE}}", (release.size_bytes / 1e6).toFixed(1).replace(".", ","))
    : html.replace("Phiên bản {{VERSION}} · {{SIZE}} MB", "Bản Android mới nhất");
  const headers = new Headers(res.headers);
  headers.set("cache-control", "no-store");
  headers.delete("content-length");
  headers.set("x-content-type-options", "nosniff");
  return new Response(body, { status: res.status, headers });
}
