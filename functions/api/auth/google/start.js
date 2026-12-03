import {CLIENT_ID,CALLBACK,STATE_COOKIE,ready,isHost,json,cookie,random,hash,now} from "../../../../lib/postlain-id.mjs";
export async function onRequestGet({request,env}){
 if(!isHost(request))return json({error:"wrong_host"},403);
 if(!ready(env))return json({error:"identity_unavailable"},503);
 try{
  const state=random(),nonce=random(),verifier=random(),challenge=await hash(verifier),ts=now();
  await env.POSTLAIN_ID_DB.prepare("DELETE FROM oauth_states WHERE expires_at<?").bind(ts).run();
  await env.POSTLAIN_ID_DB.prepare("INSERT INTO oauth_states(state_hash,code_verifier,nonce,created_at,expires_at) VALUES(?,?,?,?,?)").bind(await hash(state),verifier,nonce,ts,ts+600).run();
  const u=new URL("https://accounts.google.com/o/oauth2/v2/auth");
  for(const [k,v] of Object.entries({client_id:CLIENT_ID,redirect_uri:CALLBACK,response_type:"code",scope:"openid email profile",state,nonce,code_challenge:challenge,code_challenge_method:"S256"}))u.searchParams.set(k,v);
  return new Response(null,{status:302,headers:{location:u.toString(),"set-cookie":cookie(STATE_COOKIE,state,600),"cache-control":"no-store","referrer-policy":"no-referrer"}});
 }catch(_){return json({error:"identity_unavailable"},503);}
}
