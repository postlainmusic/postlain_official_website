import {CLIENT_ID,CALLBACK,ORIGIN,STATE_COOKIE,SESSION_COOKIE,ready,isHost,json,cookie,clearCookie,readCookie,hash,random,now,verifyGoogleIdToken} from "../../../../lib/postlain-id.mjs";
function failed(status,error){const r=json({error},status);r.headers.append("set-cookie",clearCookie(STATE_COOKIE));return r;}
export async function onRequestGet({request,env}){
 if(!isHost(request))return failed(403,"wrong_host");
 if(!ready(env))return failed(503,"identity_unavailable");
 const url=new URL(request.url),state=url.searchParams.get("state"),code=url.searchParams.get("code");
 if(!state||state!==readCookie(request,STATE_COOKIE)||!/^[\w-]{30,100}$/.test(state)||
    !code||code.length>4096||url.searchParams.has("error"))return failed(400,"invalid_oauth_callback");
 let record;
 try{record=await env.POSTLAIN_ID_DB.prepare("DELETE FROM oauth_states WHERE state_hash=? AND expires_at>? RETURNING code_verifier,nonce").bind(await hash(state),now()).first();}
 catch(_){return failed(503,"identity_unavailable");}
 if(!record)return failed(400,"expired_or_replayed_state");
 try{
  const res=await fetch("https://oauth2.googleapis.com/token",{method:"POST",
    headers:{"content-type":"application/x-www-form-urlencoded","accept":"application/json"},
    body:new URLSearchParams({code,client_id:CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,
      redirect_uri:CALLBACK,grant_type:"authorization_code",code_verifier:record.code_verifier})});
  if(!res.ok)return failed(502,"google_token_exchange_failed");
  const payload=await res.json(),identity=await verifyGoogleIdToken(payload.id_token,record.nonce);
  const db=env.POSTLAIN_ID_DB,ts=now();
  await db.prepare("INSERT INTO users(id,google_sub,email,email_verified,created_at,updated_at) VALUES(?,?,?,1,?,?) ON CONFLICT(google_sub) DO UPDATE SET email=excluded.email,updated_at=excluded.updated_at").bind(crypto.randomUUID(),identity.sub,identity.email,ts,ts).run();
  const u=await db.prepare("SELECT id FROM users WHERE google_sub=?").bind(identity.sub).first();
  if(!u)throw Error("user not saved");
  const token=random();
  await db.prepare("DELETE FROM sessions WHERE expires_at<?").bind(ts).run();
  await db.prepare("INSERT INTO sessions(token_hash,user_id,created_at,expires_at) VALUES(?,?,?,?)").bind(await hash(token),u.id,ts,ts+604800).run();
  const h=new Headers({location:ORIGIN+"/id/","cache-control":"no-store","referrer-policy":"no-referrer"});
  h.append("set-cookie",clearCookie(STATE_COOKIE));h.append("set-cookie",cookie(SESSION_COOKIE,token,604800));
  return new Response(null,{status:302,headers:h});
 }catch(_){console.error(JSON.stringify({level:"error",scope:"auth.google.callback",code:"sign_in_unavailable"}));return failed(503,"sign_in_unavailable");}
}
