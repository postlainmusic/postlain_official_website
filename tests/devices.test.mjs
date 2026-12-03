import assert from "node:assert/strict";
import test from "node:test";
import {onRequestGet,onRequestPost} from "../functions/api/devices.js";
import {SESSION_COOKIE,cookie,random} from "../lib/postlain-id.mjs";
function mock(){
 const records=new Map();
 return {records,prepare(sql){return{bind(...args){
  if(sql.includes("FROM sessions JOIN users"))return{first:async()=>({id:"u1",email:"test@example.org",username:null})};
  if(sql.startsWith("SELECT platform"))return{all:async()=>({results:[...records.values()].map(({platform,label,created_at,updated_at})=>({platform,label,created_at,updated_at}))})};
  if(sql.startsWith("INSERT INTO devices"))return{run:async()=>{const [user,platform,device_hash,label,created_at,updated_at]=args;if(records.has(platform))return{meta:{changes:0}};records.set(platform,{platform,device_hash,label,created_at,updated_at});return{meta:{changes:1}}}};
  if(sql.startsWith("SELECT device_hash"))return{first:async()=>records.get(args[1])??null};
  if(sql.startsWith("UPDATE devices"))return{run:async()=>({meta:{changes:1}})};
  throw new Error("Unexpected query");
 }};}};
}
function request(method,body,origin="https://postlain.com",host="postlain.com"){
 return new Request("https://"+host+"/api/devices",{
 method,headers:{cookie:cookie(SESSION_COOKIE,random(),3600),origin,"content-type":"application/json"},
 ...(method==="POST"?{body:JSON.stringify(body)}:{})
 });
}
test("registry rejects untrusted host, origin and malformed device",async()=>{
 const db=mock();
 assert.equal((await onRequestGet({request:request("GET",null,"https://postlain.com","launcher.postlain.com"),env:{POSTLAIN_ID_DB:db}})).status,403);
 assert.equal((await onRequestPost({request:request("POST",{}, "https://other.example"),env:{POSTLAIN_ID_DB:db}})).status,403);
 assert.equal((await onRequestPost({request:request("POST",{platform:"android",device_hash:"short"}),env:{POSTLAIN_ID_DB:db}})).status,400);
});
test("one pseudonymous device per platform, idempotent recheck and no forced transfer",async()=>{
 const db=mock(),env={POSTLAIN_ID_DB:db};
 const a={platform:"android",device_hash:"a".repeat(64),label:"Phone"};
 assert.equal((await onRequestPost({request:request("POST",a),env})).status,201);
 assert.equal((await onRequestPost({request:request("POST",a),env})).status,200);
 assert.equal((await onRequestPost({request:request("POST",{...a,device_hash:"b".repeat(64)}),env})).status,409);
 assert.equal((await onRequestPost({request:request("POST",{platform:"windows",device_hash:"c".repeat(64)}),env})).status,201);
 const r=await onRequestGet({request:request("GET"),env});
 const body=await r.json();
 assert.equal(r.status,200);assert.equal(body.devices.length,2);
 assert.ok(!JSON.stringify(body).includes("a".repeat(64)));
});
