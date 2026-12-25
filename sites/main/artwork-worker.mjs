const ARTWORK_ENDPOINT = "https://hidden-music-api.postlain.com/api/artwork/current";
const CACHE_TTL_SECONDS = 300;
const ASSET_VER = "20261225-44";

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=60, s-maxage=300",
      ...extraHeaders,
    },
  });
}

function buildFallbackArtwork() {
  return {
    ok: true,
    source: "fallback",
    track: {
      title: "Cũng Không Biết",
      artist: "PostLain feat. Dante",
      cover_url: "https://cdn-images.dzcdn.net/images/cover/b5f329e8da595ea55d7b3b06ce3986b1/500x500-000000-80-0-0.jpg",
    },
  };
}

async function fetchArtwork(ctx) {
  const cache = caches.default;
  const cacheKey = new Request(ARTWORK_ENDPOINT, { method: "GET" });
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  try {
    const upstream = await fetch(ARTWORK_ENDPOINT, {
      headers: { Accept: "application/json" },
      cf: { cacheTtl: CACHE_TTL_SECONDS, cacheEverything: true },
    });
    if (!upstream.ok) {
      return jsonResponse(buildFallbackArtwork(), 200, { "X-Artwork-Fallback": "upstream-status" });
    }
    const data = await upstream.json();
    const response = jsonResponse(data, 200, { "X-Artwork-Cache": "MISS" });
    if (ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
    }
    return response;
  } catch {
    return jsonResponse(buildFallbackArtwork(), 200, { "X-Artwork-Fallback": "network-error" });
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Subpath /lostpain/ now serves directly from Pages assets (no external subdomain 301).
    if (url.pathname === "/api/artwork/current") {
      return fetchArtwork(ctx);
    }

    if (url.pathname === "/id" || url.pathname.startsWith("/id/")) {
      try {
        if (env && env.ASSETS && typeof env.ASSETS.fetch === "function") {
          return env.ASSETS.fetch(request);
        }
      } catch {
        // Fall through to static asset response
      }
    }

    if (env && env.ASSETS && typeof env.ASSETS.fetch === "function") {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes && assetRes.status !== 404) {
        return assetRes;
      }

      if (!url.pathname.includes(".")) {
        const prefix = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`;
        const indexUrl = new URL(`${prefix}index.html`, url.origin);
        const indexRes = await env.ASSETS.fetch(new Request(indexUrl.toString(), request));
        if (indexRes && indexRes.status !== 404) {
          return indexRes;
        }
      }
    }

    return new Response("Not Found", { status: 404, headers: { "X-Asset-Ver": ASSET_VER } });
  },
};
