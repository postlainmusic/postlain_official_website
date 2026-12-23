// Validate GitHub Actions OIDC JWT signatures and pinned workflow claims.
const ISSUER = "https://token.actions.githubusercontent.com";
const AUDIENCE = "postlain-preview-upload-v1";
const WORKFLOW = "postlainmusic/postlain_launcher/.github/workflows/android-build.yml@refs/heads/main";
const decode = value => {
  if (typeof value !== "string" || !/^[\w-]+$/.test(value)) throw Error("invalid token");
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - (normalized.length % 4)) % 4));
  return Uint8Array.from(binary, character => character.charCodeAt(0));
};
export async function verifyGitHubOIDC(token, fetcher = fetch, now = Math.floor(Date.now() / 1000)) {
  if (typeof token !== "string" || token.length > 16000) throw Error("invalid token");
  const parts = token.split(".");
  if (parts.length !== 3) throw Error("invalid token");
  const header = JSON.parse(new TextDecoder().decode(decode(parts[0])));
  const claims = JSON.parse(new TextDecoder().decode(decode(parts[1])));
  if (header.alg !== "RS256" || header.typ !== "JWT" || typeof header.kid !== "string" ||
      header.kid.length > 200 || claims.iss !== ISSUER || claims.aud !== AUDIENCE ||
      claims.repository !== "postlainmusic/postlain_launcher" ||
      String(claims.repository_id) !== "1475152926" ||
      String(claims.repository_owner_id) !== "247031064" ||
      claims.ref !== "refs/heads/main" || claims.workflow_ref !== WORKFLOW ||
      !["push", "workflow_dispatch"].includes(claims.event_name) ||
      !/^[0-9a-f]{40}$/.test(claims.sha || "") ||
      !Number.isSafeInteger(claims.iat) || !Number.isSafeInteger(claims.exp) ||
      claims.iat > now + 30 || claims.exp <= now || claims.exp - claims.iat > 600 ||
      claims.iat < now - 600 || (claims.nbf && claims.nbf > now + 30)) throw Error("unauthorized workflow");
  const response = await fetcher(ISSUER + "/.well-known/jwks", { headers: { accept: "application/json" } });
  if (!response.ok) throw Error("identity verification unavailable");
  const body = await response.json();
  const jwk = Array.isArray(body.keys) ? body.keys.find(key =>
    key.kid === header.kid && key.kty === "RSA" &&
    (key.use === "sig" || key.use === undefined) &&
    (key.alg === "RS256" || key.alg === undefined)) : null;
  if (!jwk) throw Error("unknown signing key");
  const key = await crypto.subtle.importKey("jwk", jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key,
    decode(parts[2]), new TextEncoder().encode(parts[0] + "." + parts[1]));
  if (!ok) throw Error("invalid signature");
  return claims;
}
