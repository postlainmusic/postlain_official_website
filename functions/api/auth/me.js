import {json,isHost,sessionUser} from "../../../lib/postlain-id.mjs";
export async function onRequestGet({request,env}){
 if(!isHost(request))return json({error:"wrong_host"},403);
 if(!env.POSTLAIN_ID_DB)return json({error:"identity_unavailable"},503);
 try{const u=await sessionUser(request,env.POSTLAIN_ID_DB);return u?json({id:u.id,email:u.email,username:u.username}):json({error:"not_signed_in"},401);}
 catch(_){return json({error:"identity_unavailable"},503);}
}
