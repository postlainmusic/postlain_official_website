import {sessionUser,isHost,isWriteOrigin,json,now,random,hash} from '../../lib/postlain-id.mjs';
const unavailable=()=>json({error:'contacts_unavailable'},503);
async function contacts({request,env},write){
 if(!isHost(request)||(write&&!isWriteOrigin(request)))return json({error:'invalid_origin'},403);
 const db=env.POSTLAIN_ID_DB;
 if(!db)return unavailable();
 try{
   const user=await sessionUser(request,db);
   if(!user)return json({error:'sign_in_required'},401);
   if(!user.username)return json({error:'choose_username'},409);
   const id=user.id,ts=now();
   if(!write){
     const rows=await db.prepare(`SELECT u.username FROM contacts c JOIN users u
       ON u.id=CASE WHEN c.sender=? THEN c.recipient ELSE c.sender END
       WHERE (c.sender=? OR c.recipient=?) AND u.username IS NOT NULL ORDER BY u.username LIMIT 100`).bind(id,id,id).all();
     return json({contacts:rows.results.map(r=>r.username)});
   }
   if(request.headers.get('content-type')!=='application/json')return json({error:'json_required'},415);
   const size=Number(request.headers.get('content-length'));
   if(!size||size>1024)return json({error:'invalid_size'},413);
   let data;
   try{data=await request.json()}catch{return json({error:'invalid_json'},400)}
   if(data?.action==='invite'){
     const code=random();
     await db.prepare(`INSERT INTO friend_codes(owner,digest,expires) VALUES(?,?,?)
       ON CONFLICT(owner) DO UPDATE SET digest=excluded.digest,expires=excluded.expires`).bind(id,await hash(code),ts+600).run();
     return json({code,expires:ts+600});
   }
   if(data?.action==='cancel'){
     await db.prepare('DELETE FROM friend_codes WHERE owner=?').bind(id).run();return json({cancelled:true});
   }
   if(data?.action==='accept'&&typeof data.code==='string'&&/^[a-zA-Z0-9_-]{43}$/.test(data.code)){
     const result=await db.prepare(`INSERT OR IGNORE INTO contacts(sender,recipient,created)
       SELECT owner,?,? FROM friend_codes WHERE digest=? AND expires>? AND owner<>?
       AND NOT EXISTS(SELECT 1 FROM contacts WHERE sender=? AND recipient=owner)
       AND (SELECT count(*) FROM contacts WHERE sender=? OR recipient=?)<100
       AND (SELECT count(*) FROM contacts WHERE sender=owner OR recipient=owner)<100`)
       .bind(id,ts,await hash(data.code),ts,id,id,id,id).run();
     return result.meta.changes?json({connected:true}):json({error:'code_unavailable'},409);
   }
   if(data?.action==='remove'&&typeof data.username==='string'&&data.username.length<=64){
     await db.prepare(`DELETE FROM contacts WHERE (sender=? AND recipient=(SELECT id FROM users WHERE username=?))
       OR (recipient=? AND sender=(SELECT id FROM users WHERE username=?))`).bind(id,data.username,id,data.username).run();
     return json({removed:true});
   }
   return json({error:'invalid_action'},400);
 }catch{return unavailable()}
}
export const onRequestGet=ctx=>contacts(ctx,false);
export const onRequestPost=ctx=>contacts(ctx,true);
