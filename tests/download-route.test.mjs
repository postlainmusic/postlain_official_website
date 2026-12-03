import assert from "node:assert/strict";
import test from "node:test";
import {onRequestGet,onRequestHead} from "../functions/download/android/[id].js";
const current="9a0915347108023945a97c1721a9b1c420d8ad21";
const prior="6dc757b5f1cfc2f7f8626e241ce95e54a99c36b3";
const sha256="a93054f6ca702d4627d6f70aa647d0a352bbfa68d30bb36f14534cc59208e81a";
const object=commit=>({size:2658852,customMetadata:{sha256,source_commit:commit},body:new Uint8Array([1,2,3])});
const env={POSTLAIN_RELEASES:{async get(key){if(key.includes(current.slice(0,12)))return object(current);if(key.includes(prior.slice(0,12)))return object(prior);return null;},async head(key){return this.get(key);}}};
test("rejects traversal and unsupported artifact IDs",async()=>{
 for(const id of ["../../latest.json","123456789012.zip","AAAAAAAAAAAA.apk","123.apk"]){const r=await onRequestGet({params:{id},env});assert.equal(r.status,404);}
});
test("serves verified immutable current and retained old artifacts",async()=>{
 for(const commit of [current,prior]){const id=commit.slice(0,12)+".apk";
  const r=await onRequestGet({params:{id},env});assert.equal(r.status,200);
  assert.equal(r.headers.get("x-postlain-sha256"),sha256);
  assert.match(r.headers.get("cache-control"),/immutable/);
  const h=await onRequestHead({params:{id},env});assert.equal(h.status,200);
  assert.equal(h.headers.get("content-length"),"2658852");
 }
});
test("fails closed on metadata mismatch or missing bytes",async()=>{
 const wrong={POSTLAIN_RELEASES:{get:async()=>object(prior),head:async()=>object(prior)}};
 const r=await onRequestGet({params:{id:current.slice(0,12)+".apk"},env:wrong});assert.equal(r.status,404);
 const missing={POSTLAIN_RELEASES:{get:async()=>null,head:async()=>null}};
 assert.equal((await onRequestGet({params:{id:current.slice(0,12)+".apk"},env:missing})).status,404);
});
