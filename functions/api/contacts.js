import {contactAction} from '../../lib/contacts.mjs';
import {sessionUser,isHost,isWriteOrigin,json} from '../../lib/postlain-id.mjs';
const unavailable=()=>json({error:'contacts_unavailable'},503);
async function contacts({request,env},write){
 if(!isHost(request)||(write&&!isWriteOrigin(request)))return json({error:'invalid_origin'},403);
 const db=env.POSTLAIN_ID_DB;
 if(!db)return unavailable();
 try{
   const user=await sessionUser(request,db);
   if(!user)return json({error:'sign_in_required'},401);
   if(!user.username)return json({error:'choose_username'},409);
   if(!write)return await contactAction(db,user.id,false);
   if(request.headers.get('content-type')!=='application/json')return json({error:'json_required'},415);
   const size=Number(request.headers.get('content-length'));
   if(!size||size>1024)return json({error:'invalid_size'},413);
   let data;
   try{data=await request.json()}catch{return json({error:'invalid_json'},400)}
   return await contactAction(db,user.id,true,data);
 }catch{return unavailable()}
}
export const onRequestGet=ctx=>contacts(ctx,false);
export const onRequestPost=ctx=>contacts(ctx,true);
