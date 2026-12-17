import {currentRelease} from "../../lib/qualified-android.mjs";
export async function onRequestGet({env}) {
  try {
    const release=await currentRelease(env.POSTLAIN_RELEASES);
    if(release) return Response.json(release,{headers:{"cache-control":"no-store","x-content-type-options":"nosniff"}});
  } catch (_) {}
  return Response.json({available:false,reason:"release_unavailable"},{status:503,headers:{"cache-control":"no-store"}});
}
