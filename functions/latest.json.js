import { currentRelease } from "../lib/qualified-android.mjs";

const headers = {
  "cache-control": "no-store, max-age=0",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer"
};

export async function onRequestGet({ env }) {
  try {
    const release = await currentRelease(env.POSTLAIN_RELEASES);
    if (release) {
      return Response.json(
        {
          version: release.version,
          versionCode: release.versionCode,
          package: release.app_id,
          size: release.size_bytes,
          sha256: release.sha256,
          url: "https://launcher.postlain.com/download"
        },
        { headers }
      );
    }
  } catch (_) {}
  return Response.json({ available: false, reason: "release_unavailable" }, { status: 503, headers });
}
