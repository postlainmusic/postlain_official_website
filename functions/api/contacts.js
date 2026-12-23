import { contactAction } from "../../lib/contacts.mjs";
import { sessionUser, isHost, isWriteOrigin, json, readJsonBody } from "../../lib/postlain-id.mjs";
import { logError } from "../../lib/observability.mjs";

const unavailable = () => json({ error: "contacts_unavailable" }, 503);

async function contacts({ request, env }, write) {
  if (!isHost(request) || (write && !isWriteOrigin(request))) {
    return json({ error: "invalid_origin" }, 403);
  }
  const db = env.POSTLAIN_ID_DB;
  if (!db) return unavailable();
  try {
    const user = await sessionUser(request, db);
    if (!user) return json({ error: "sign_in_required" }, 401);
    if (!user.username) return json({ error: "choose_username" }, 409);
    if (!write) return await contactAction(db, user.id, false);
    const parsed = await readJsonBody(request, 1024);
    if (parsed.error) {
      const code = parsed.error === "invalid_type" ? "json_required" : parsed.error === "too_large" ? "invalid_size" : parsed.error;
      return json({ error: code }, parsed.status);
    }
    return await contactAction(db, user.id, true, parsed.data);
  } catch (err) {
    logError("api.contacts", "contacts_failed", { write, reason: err?.message });
    return unavailable();
  }
}

export const onRequestGet = ctx => contacts(ctx, false);
export const onRequestPost = ctx => contacts(ctx, true);
