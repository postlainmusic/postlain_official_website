import {body,ensureHost,nativeEnv,session,fail} from '../../../lib/postlain-native-security.mjs';
import {contactAction} from '../../../lib/contacts.mjs';

async function nativeContacts({request,env},write){
  if(!ensureHost(request)||!nativeEnv(env))return fail('unavailable',503);
  try{
    const account=await session(request,env);
    if(!account)return fail('not_authenticated',401);
    if(!account.username)return fail('choose_username',409);
    let data;
    if(write){
      try{data=await body(request,1024)}catch{return fail('invalid_request')}
    }
    return await contactAction(env.POSTLAIN_ID_DB,account.user_id,write,data);
  }catch{return fail('contacts_unavailable',503)}
}
export const onRequestGet=ctx=>nativeContacts(ctx,false);
export const onRequestPost=ctx=>nativeContacts(ctx,true);
