import { RELEASE_POINTER, validatePublicPreview } from "../../lib/release-catalog.mjs";
const escape = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export async function onRequestGet({ request, env, next }) {
  const path = new URL(request.url).pathname;
  if (path !== "/download/" && path !== "/download") return next();
  if (!env.POSTLAIN_RELEASES) return unavailable(next, "storage_unconfigured");
  try {
    const blob = await env.POSTLAIN_RELEASES.get(RELEASE_POINTER);
    const release = blob && validatePublicPreview(await blob.json());
    if (!release) return unavailable(next, "no_verified_release");
    const res = await next();
    if (!res.ok) return res;
    let html = await res.text();
    const replacements = [
      ['id="apk-link" aria-disabled="true" aria-describedby="release-note">DOWNLOAD UNAVAILABLE',
       'id="apk-link" href="' + escape(release.download_url) + '" aria-describedby="release-note">DOWNLOAD DEVELOPER PREVIEW ↗'],
      ['id="release-note" aria-live="polite">Checking release authenticity…',
       'id="release-note" aria-live="polite">DEBUG SIGNED. Check SHA-256 before installing.'],
      ['id="release-version">Checking…', 'id="release-version">' + escape(release.version)],
      ['id="release-sha">Checking…','id="release-sha">' + escape(release.sha256)]
    ];
    for (const [before, after] of replacements) {
      if (!html.includes(before)) return new Response("Temporarily unavailable", {status:503,headers:{"cache-control":"no-store"}});
      html = html.replace(before, after);
    }
    const headers = new Headers(res.headers);
    headers.set("cache-control","no-store");
    headers.delete("content-length");
    headers.set("x-content-type-options","nosniff");
    return new Response(html, {status:res.status,headers});
  } catch (_) {return unavailable(next, "storage_unavailable");}
}
async function unavailable(next, reason) {
  const res = await next();
  if (!res.ok) return res;
  const headers = new Headers(res.headers);
  headers.set("cache-control","no-store");headers.delete("content-length");
  headers.set("x-postlain-release-state",reason);
  return new Response(res.body,{status:res.status,headers});
}
