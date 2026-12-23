import {android,objectKey,fileId,filename,verifiedBytes,currentRelease,previous,previousKey,legacy152,legacy152Key,legacy151,legacy151Key,baseline,baselineKey,legacy150,legacy150Key} from "../../../lib/qualified-android.mjs";
async function serveSigned(env,head,selected=android,key=objectKey){
  try {
    const name=selected!==android?"POSTLAIN-Launcher-"+selected.version+".apk":filename;
    const bucket=env.POSTLAIN_RELEASES;
    const object=head?await bucket.head(key):await bucket.get(key);
    if(!object||object.size!==selected.size_bytes)return failure(503,"Download unavailable");
    const bytes=head?null:await verifiedBytes(object,selected);
    if(!head&&!bytes)return failure(503,"Download verification failed");
    return new Response(bytes,{headers:{
      "content-type":"application/vnd.android.package-archive",
      "content-disposition":'attachment; filename="'+name+'"',
      "content-length":String(selected.size_bytes),
      "cache-control":"public, max-age=31536000, immutable",
      "x-content-type-options":"nosniff",
      "x-postlain-sha256":selected.sha256
    }});
  } catch (_) {return failure(503,"Download unavailable");}
}
import { RELEASE_FILENAME } from "../../../lib/release-catalog.mjs";
const RELEASE_ID = /^[a-f0-9]{12}\.apk$/, SIGNED_ID = /^[a-f0-9]{64}\.apk$/, COMMIT = /^[a-f0-9]{40}$/, SHA = /^[a-f0-9]{64}$/;
const failure = (status, message) => new Response(message, {
  status, headers: {"cache-control":"no-store","x-content-type-options":"nosniff"}
});
function verify(id, object) {
  if (!object || !Number.isSafeInteger(object.size) || object.size < 1024 ||
      object.size > 33554432 || !COMMIT.test(object.customMetadata?.source_commit || "") ||
      object.customMetadata.source_commit.slice(0,12) + ".apk" !== id ||
      !SHA.test(object.customMetadata?.sha256 || "")) return false;
  return true;
}
function key(id) {
  const short = id.slice(0,12);
  return "android/preview/postlain-dev-" + short + "/" + RELEASE_FILENAME;
}
function headers(object) {
  return {
    "content-type":"application/vnd.android.package-archive",
    "content-disposition":'attachment; filename="' + RELEASE_FILENAME + '"',
    "content-length":String(object.size),
    "cache-control":"public, max-age=31536000, immutable",
    "x-content-type-options":"nosniff",
    "x-postlain-sha256":object.customMetadata.sha256
  };
}
async function serveDynamicIfMatches(id, env, head) {
  if (!SIGNED_ID.test(id) || !env.POSTLAIN_RELEASES) return null;
  const live = await currentRelease(env.POSTLAIN_RELEASES);
  if (live && live.sha256 + ".apk" === id) return serveSigned(env, head, live, live.object_key);
  return null;
}
export async function onRequestGet({params,env}) {
  if(params.id===fileId)return serveSigned(env,false);
  if(params.id===previous.sha256+".apk")return serveSigned(env,false,previous,previousKey);
  if(params.id===legacy152.sha256+".apk")return serveSigned(env,false,legacy152,legacy152Key);
  if(params.id===legacy151.sha256+".apk")return serveSigned(env,false,legacy151,legacy151Key);
  if(params.id===legacy150.sha256+".apk")return serveSigned(env,false,legacy150,legacy150Key);
  if(params.id===baseline.sha256+".apk")return serveSigned(env,false,baseline,baselineKey);
  const id=params.id || "";
  const dynamic=await serveDynamicIfMatches(id,env,false);
  if(dynamic)return dynamic;
  if (!RELEASE_ID.test(id)) return failure(404,"Not found");
  if (!env.POSTLAIN_RELEASES) return failure(503,"Unavailable");
  try {
    const object=await env.POSTLAIN_RELEASES.get(key(id));
    if (!verify(id,object) || !object.body) return failure(404,"Not found");
    return new Response(object.body,{status:200,headers:headers(object)});
  } catch (_) {return failure(503,"Unavailable");}
}
export async function onRequestHead({params,env}) {
  if(params.id===fileId)return serveSigned(env,true);
  if(params.id===previous.sha256+".apk")return serveSigned(env,true,previous,previousKey);
  if(params.id===legacy152.sha256+".apk")return serveSigned(env,true,legacy152,legacy152Key);
  if(params.id===legacy151.sha256+".apk")return serveSigned(env,true,legacy151,legacy151Key);
  if(params.id===legacy150.sha256+".apk")return serveSigned(env,true,legacy150,legacy150Key);
  if(params.id===baseline.sha256+".apk")return serveSigned(env,true,baseline,baselineKey);
  const id=params.id || "";
  const dynamic=await serveDynamicIfMatches(id,env,true);
  if(dynamic)return dynamic;
  if (!RELEASE_ID.test(id)) return failure(404,"Not found");
  if (!env.POSTLAIN_RELEASES) return failure(503,"Unavailable");
  try {
    const object=await env.POSTLAIN_RELEASES.head(key(id));
    if (!verify(id,object)) return failure(404,"Not found");
    return new Response(null,{status:200,headers:headers(object)});
  } catch (_) {return failure(503,"Unavailable");}
}
