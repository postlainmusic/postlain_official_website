import { json, isWriteOrigin, sessionUser, now, readJsonBody } from "../../../lib/postlain-id.mjs";
import { logError } from "../../../lib/observability.mjs";

export async function onRequestPost({ request, env }) {
  if (!isWriteOrigin(request)) return json({ error: "invalid_origin" }, 403);
  if (!env.POSTLAIN_ID_DB) return json({ error: "identity_unavailable" }, 503);
  const parsed = await readJsonBody(request, 1024);
  if (parsed.error) return json({ error: parsed.error }, parsed.status);
  const name = parsed.data?.username;
  if (typeof name !== "string" || !/^[a-z][a-z0-9_]{2,19}$/.test(name)) {
    return json({ error: "invalid_username" }, 400);
  }
  try {
    const u = await sessionUser(request, env.POSTLAIN_ID_DB);
    if (!u) return json({ error: "not_signed_in" }, 401);
    if (u.username !== null) return json({ error: "username_immutable" }, 409);
    const r = await env.POSTLAIN_ID_DB.prepare(
      "UPDATE users SET username=?,updated_at=? WHERE id=? AND username IS NULL"
    )
      .bind(name, now(), u.id)
      .run();
    if (r.meta?.changes !== 1) return json({ error: "username_immutable" }, 409);
    return json({ id: u.id, username: name });
  } catch (err) {
    logError("auth.username", "username_update_failed", { reason: err?.message });
    return json({ error: "username_unavailable_or_taken" }, 409);
  }
}
