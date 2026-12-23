import { currentRelease } from "../../lib/qualified-android.mjs";
import { logError } from "../../lib/observability.mjs";

const headers = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer"
};

export async function onRequestGet({ env }) {
  try {
    const release = await currentRelease(env.POSTLAIN_RELEASES);
    if (release) return Response.json(release, { headers });
  } catch (err) {
    logError("api.releases", "release_lookup_failed", { reason: err?.message });
  }
  return Response.json({ available: false, reason: "release_unavailable" }, { status: 503, headers });
}
