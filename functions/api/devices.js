import {json,isHost,isWriteOrigin,sessionUser,now} from "../../lib/postlain-id.mjs";
const PLATFORMS=new Set(["android","windows","macos","ios","linux"]);
const SHA=/^[a-f0-9]{64}$/;
const fail=(error,status)=>json({error},status);
export async function onRequestGet({request,env}){
 if(!isHost(request))return fail("wrong_host",403);
 if(!env.POSTLAIN_ID_DB)return fail("identity_unavailable",503);
 try{
  const u=await sessionUser(request,env.POSTLAIN_ID_DB);
  if(!u)return fail("not_signed_in",401);
  const r=await env.POSTLAIN_ID_DB.prepare("SELECT platform,label,created_at,updated_at FROM devices WHERE user_id=? ORDER BY platform").bind(u.id).all();
  return json({devices:r.results||[]});
 }catch(_){return fail("device_registry_unavailable",503);}
}
export async function onRequestPost({request,env}){
 if(!isWriteOrigin(request))return fail("invalid_origin",403);
 if(!env.POSTLAIN_ID_DB)return fail("identity_unavailable",503);
 if(!(request.headers.get("content-type")||"").startsWith("application/json"))return fail("invalid_type",415);
 let body;
 try{
  const raw=await request.text();
  if(raw.length>1024)return fail("too_large",413);
  body=JSON.parse(raw);
 }catch(_){return fail("invalid_json",400);}
 const platform=body?.platform,hash=body?.device_hash,label=body?.label??null;
 if(!PLATFORMS.has(platform)||typeof hash!=="string"||!SHA.test(hash)||
    (label!==null&&(typeof label!=="string"||label.length>48||/[\x00-\x1f]/.test(label))))
  return fail("invalid_device",400);
 try{
  const db=env.POSTLAIN_ID_DB,u=await sessionUser(request,db);
  if(!u)return fail("not_signed_in",401);
  const ts=now();
  // Never silently replace the one registered device per platform.
  const inserted=await db.prepare("INSERT INTO devices(user_id,platform,device_hash,label,created_at,updated_at) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id,platform) DO NOTHING").bind(u.id,platform,hash,label,ts,ts).run();
  const row=await db.prepare("SELECT device_hash,label,created_at FROM devices WHERE user_id=? AND platform=?").bind(u.id,platform).first();
  if(!row)return fail("device_registry_unavailable",503);
  if(row.device_hash!==hash)return fail("transfer_required",409);
  if(!inserted.meta?.changes)
   await db.prepare("UPDATE devices SET updated_at=? WHERE user_id=? AND platform=? AND device_hash=?").bind(ts,u.id,platform,hash).run();
  return json({registered:true,platform,label:row.label,created_at:row.created_at},inserted.meta?.changes?201:200);
 }catch(_){return fail("device_registry_unavailable",503);}
}
