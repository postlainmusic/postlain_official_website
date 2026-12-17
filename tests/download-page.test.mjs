import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {android,objectKey,fileId,verifiedBytes} from "../lib/qualified-android.mjs";
import {onRequestGet} from "../functions/download/[[path]].js";
import {onRequestGet as api} from "../functions/api/releases.js";
import {onRequestGet as get,onRequestHead as head} from "../functions/download/android/[id].js";
const page=readFileSync("sites/launcher/download/index.html","utf8");
const next=async()=>new Response(page,{headers:{"content-type":"text/html","content-length":String(page.length)}});
const env={POSTLAIN_RELEASES:{head:async key=>key===objectKey?{size:android.size_bytes}:null}};
const request=new Request("https://launcher.postlain.com/download/");
test("the signed release page, metadata and APK headers agree without JavaScript", async()=>{
 const result=await onRequestGet({request,env,next});
 assert.equal(result.status,200);
 const html=await result.text();
 const meta=await (await api({env})).json();
 assert.match(android.sha256,/^[a-f0-9]{64}$/);
 assert.ok(android.size_bytes>1024&&android.size_bytes<=33554432);
 assert.equal(meta.channel,"stable");
 assert.equal(meta.device_validated,false);
 assert.equal(objectKey,"artifacts/apk/stable/"+android.version.split(".").pop()+"/postlain-"+android.sha256+".apk");
 assert.equal(meta.signing,"release");
 assert.equal(meta.download_url,"https://launcher.postlain.com/download/android/"+fileId);
 assert.ok(html.includes('href="'+meta.download_url+'"'));
 assert.ok(html.includes(meta.sha256));
 assert.ok(!html.includes('DOWNLOAD UNAVAILABLE'));
 assert.equal(result.headers.get("cache-control"),"no-store");
 const headers=(await head({params:{id:fileId},env})).headers;
 assert.equal(headers.get("x-postlain-sha256"),meta.sha256);
 assert.equal(headers.get("content-length"),String(meta.size_bytes));
 assert.ok(headers.get("content-disposition").includes(meta.filename));
});
test("missing or wrong-sized APK never produces a download link",async()=>{
 for(const bad of [null,{size:android.size_bytes-1}]){
  const env={POSTLAIN_RELEASES:{head:async()=>bad}};
  assert.ok(!(await (await onRequestGet({request,env,next})).text()).includes('href="https://launcher.postlain.com/download/android/'));
  assert.equal((await api({env})).status,503);
  assert.equal((await get({params:{id:fileId},env})).status,503);
 }
});
test("wrong digest fails even when size matches",async()=>{
 const bytes=new Uint8Array(4096);
 const approval={sha256:createHash("sha256").update(bytes).digest("hex"),size_bytes:bytes.length};
 const object={size:bytes.length,arrayBuffer:async()=>bytes.buffer};
 assert.equal(await verifiedBytes(object,approval),bytes.buffer);
 bytes[12]=5;
 assert.equal(await verifiedBytes(object,approval),null);
});
test("other pages are passed through unchanged",async()=>{
 const r=await onRequestGet({request:new Request("https://launcher.postlain.com/"),env,next});
 assert.equal(await r.text(),page);
});
