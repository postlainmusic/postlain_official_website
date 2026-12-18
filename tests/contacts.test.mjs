import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {hash,SESSION_COOKIE,now} from '../lib/postlain-id.mjs';
import {onRequestGet,onRequestPost} from '../functions/api/contacts.js';
test('contacts require consent, protect identifiers and consume a code once',async t=>{
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 for(const sql of ['0001_postlain_identity','0003_contacts'])db.exec(readFileSync('migrations/'+sql+'.sql','utf8'));
 for(const name of ['alpha','beta','gamma']){
   db.prepare('INSERT INTO users VALUES(?,?,?,1,?,0,0)').run(name,name,name+'@example.invalid',name);
   db.prepare('INSERT INTO sessions VALUES(?,?,0,?)').run(await hash(name.repeat(6)),name,now()+3600);
 }
 const env={POSTLAIN_ID_DB:{prepare(sql){
   const stmt=db.prepare(sql);
   return {bind(...v){return {first:()=>stmt.get(...v),all:()=>({results:stmt.all(...v)}),run:()=>({meta:stmt.run(...v)})}}};
 }}};
 async function call(name,event,origin='https://postlain.com'){
   const body=event&&JSON.stringify(event);
   const request=new Request('https://postlain.com/api/contacts',{method:event?'POST':'GET',body,
     headers:{origin,'content-type':'application/json','content-length':String(body?.length||0),cookie:SESSION_COOKIE+'='+name.repeat(6)}});
   return (event?onRequestPost:onRequestGet)({request,env});
 }
 assert.equal((await call('unknown')).status,401);
 assert.equal((await call('alpha',{action:'invite'},'https://wrong.example')).status,403);
 const {code}=await (await call('alpha',{action:'invite'})).json();
 const event={action:'accept',code};
 assert.equal((await call('alpha',event)).status,409);
 assert.equal((await call('beta',event)).status,200);
 assert.equal((await call('gamma',event)).status,409);
 assert.deepEqual(await (await call('alpha')).json(),{contacts:['beta']});
 assert.deepEqual(await (await call('beta')).json(),{contacts:['alpha']});
 await call('beta',{action:'remove',username:'alpha'});
 assert.deepEqual(await (await call('alpha')).json(),{contacts:[]});
 const invite=await (await call('gamma',{action:'invite'})).json();
 db.exec('UPDATE friend_codes SET expires=1');
 assert.equal((await call('alpha',{action:'accept',code:invite.code})).status,409);
});

test('Android bearer contacts and website contacts share a single-use invitation',async t=>{
 const native=await import('../functions/api/native/contacts.js');
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 for(const sql of ['0001_postlain_identity','0002_postlain_native_identity','0003_contacts'])
   db.exec(readFileSync('migrations/'+sql+'.sql','utf8'));
 for(const name of ['alpha','beta']){
   db.prepare('INSERT INTO users(id,google_sub,email,email_verified,username,created_at,updated_at) VALUES(?,?,?,1,?,0,0)')
     .run(name,name,name+'@example.invalid',name);
 }
 const token='android-demo'.repeat(4);
 db.prepare("INSERT INTO native_sessions VALUES(?,?,'android',?,0,?,NULL)").run(await hash(token),'alpha','a'.repeat(64),now()+3600);
 const cookie='web-demo'.repeat(5);
 db.prepare('INSERT INTO sessions VALUES(?,?,0,?)').run(await hash(cookie),'beta',now()+3600);
 const env={POSTLAIN_ID_DB:{prepare(sql){
   const stmt=db.prepare(sql);
   return {bind(...v){return {first:()=>stmt.get(...v),all:()=>({results:stmt.all(...v)}),run:()=>({meta:stmt.run(...v)})}}};
 }}};
 const root='https://postlain.com';
 const mobile=(action,auth=token)=>{
   const request=new Request(root+'/api/native/contacts',{method:action?'POST':'GET',
      headers:{authorization:'Bearer '+auth,'content-type':'application/json; charset=utf-8'},
      body:action?JSON.stringify({action}):undefined});
   return (action?native.onRequestPost:native.onRequestGet)({request,env});
 };
 assert.equal((await mobile(null,'')).status,401);
 const {code}=await (await mobile('invite')).json();
 assert.match(code,/^[a-zA-Z0-9_-]{43}$/);
 const body=JSON.stringify({action:'accept',code});
 const accept=()=>onRequestPost({request:new Request(root+'/api/contacts',{method:'POST',body,
    headers:{origin:root,cookie:SESSION_COOKIE+'='+cookie,'content-type':'application/json','content-length':String(body.length)}}),env});
 assert.equal((await accept()).status,200);
 assert.equal((await accept()).status,409);
 assert.deepEqual(await (await mobile()).json(),{contacts:['beta']});
 db.exec("UPDATE native_sessions SET revoked_at=1");
 assert.equal((await mobile()).status,401);
});
