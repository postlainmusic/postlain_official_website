import {json,isWriteOrigin,readCookie,SESSION_COOKIE,hash,clearCookie} from "../../../lib/postlain-id.mjs";
export async function onRequestPost({request,env}){
 if(!isWriteOrigin(request))return json({error:"invalid_origin"},403);
 if(!env.POSTLAIN_ID_DB)return json({error:"identity_unavailable"},503);
 const token=readCookie(request,SESSION_COOKIE);
 try{if(token)await env.POSTLAIN_ID_DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await hash(token)).run();}
 catch(_){return json({error:"identity_unavailable"},503);}
 const r=json({signed_out:true});r.headers.append("set-cookie",clearCookie(SESSION_COOKIE));return r;
}
