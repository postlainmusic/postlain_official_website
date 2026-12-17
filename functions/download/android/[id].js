import {android,objectKey,fileId,filename,verifiedBytes,currentRelease} from "../../../lib/qualified-android.mjs";
async function serveSigned(env,head){
  try {
    const release=await currentRelease(env.POSTLAIN_RELEASES);
    if(!release)return failure(503,"Download unavailable");
    const bytes=head?null:await verifiedBytes(await env.POSTLAIN_RELEASES.get(objectKey),android);
    if(!head&&!bytes)return failure(503,"Download verification failed");
    return new Response(bytes,{headers:{
      "content-type":"application/vnd.android.package-archive",
      "content-disposition":'attachment; filename="'+filename+'"',
      "content-length":String(android.size_bytes),
      "cache-control":"public, max-age=31536000, immutable",
      "x-content-type-options":"nosniff",
      "x-postlain-sha256":android.sha256
    }});
  } catch (_) {return failure(503,"Download unavailable");}
}
import { RELEASE_FILENAME } from "../../../lib/release-catalog.mjs";
const RELEASE_ID = /^[a-f0-9]{12}\.apk$/, COMMIT = /^[a-f0-9]{40}$/, SHA = /^[a-f0-9]{64}$/;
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
export async function onRequestGet({params,env}) {
  if(params.id===fileId)return serveSigned(env,false);
  const id=params.id || "";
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
  const id=params.id || "";
  if (!RELEASE_ID.test(id)) return failure(404,"Not found");
  if (!env.POSTLAIN_RELEASES) return failure(503,"Unavailable");
  try {
    const object=await env.POSTLAIN_RELEASES.head(key(id));
    if (!verify(id,object)) return failure(404,"Not found");
    return new Response(null,{status:200,headers:headers(object)});
  } catch (_) {return failure(503,"Unavailable");}
}
