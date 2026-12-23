const SENSITIVE_KEY = /token|secret|auth|cookie|password|passwd|code|email|phone|sub|session|credential|key|signature|bearer|nonce|verifier/i;

export function sanitizeDetails(details) {
  if (!details || typeof details !== "object") return {};
  const out = {};
  for (const [k, v] of Object.entries(details)) {
    if (SENSITIVE_KEY.test(k)) continue;
    if (v === null || typeof v === "number" || typeof v === "boolean") {
      out[k] = v;
    } else if (typeof v === "string") {
      out[k] = v.slice(0, 120);
    }
  }
  return out;
}

export function logError(scope, code, details) {
  const entry = {
    level: "error",
    ts: new Date().toISOString(),
    scope: String(scope || "unknown"),
    code: String(code || "internal_error"),
    ...sanitizeDetails(details)
  };
  console.error(JSON.stringify(entry));
  return entry;
}
