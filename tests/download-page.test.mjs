import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {android,objectKey,fileId,verifiedBytes,currentRelease} from "../lib/qualified-android.mjs";
import {onRequestGet as indexGet} from "../functions/index.js";
import {onRequestGet as latestJson} from "../functions/latest.json.js";
import {onRequestGet as downloadGet,onRequestHead as downloadHead} from "../functions/download/[[path]].js";
import {onRequestGet as api} from "../functions/api/releases.js";
import {onRequestGet as get,onRequestHead as head} from "../functions/download/android/[id].js";

const landing=readFileSync("sites/launcher/index.html","utf8");
const nextLanding=async()=>new Response(landing,{headers:{"content-type":"text/html; charset=utf-8","content-length":String(landing.length)}});
const nextOther=async()=>new Response("<html><body>main site</body></html>",{headers:{"content-type":"text/html; charset=utf-8"}});

const fakeApk=new Uint8Array(4096);
fakeApk[0]=80;fakeApk[1]=75;
const fakeSha=createHash("sha256").update(fakeApk).digest("hex");
const catalogKey="apk/stable/155/postlain-"+fakeSha+".apk";
const catalogJson=JSON.stringify([{id:"postlain.apk",kind:2,version:155,byte_size:fakeApk.length,sha256:fakeSha,object_key:catalogKey}]);

const dynamicEnv={POSTLAIN_RELEASES:{
  async get(key){
    if(key==="catalog/v1/catalog.json")return {text:async()=>catalogJson};
    if(key==="artifacts/"+catalogKey)return {size:fakeApk.length,arrayBuffer:async()=>fakeApk.buffer};
    return null;
  },
  async head(key){
    if(key==="artifacts/"+catalogKey)return {size:fakeApk.length};
    return null;
  }
}};

const pinnedEnv={POSTLAIN_RELEASES:{head:async key=>key===objectKey?{size:android.size_bytes}:null}};

test("landing SSR, /latest.json, /download and /api/releases read R2 catalog dynamically", async()=>{
  const rel=await currentRelease(dynamicEnv.POSTLAIN_RELEASES);
  assert.equal(rel.version,"1.0.155");
  assert.equal(rel.versionCode,155);

  const pageRes=await indexGet({env:dynamicEnv,next:nextLanding});
  const html=await pageRes.text();
  assert.ok(html.includes("Phiên bản 1.0.155 · 0,0 MB"));
  assert.ok(!html.includes("{{VERSION}}"));
  assert.equal(pageRes.headers.get("cache-control"),"no-store");

  const mainRes=await indexGet({env:dynamicEnv,next:nextOther});
  assert.equal(await mainRes.text(),"<html><body>main site</body></html>");

  const latest=await (await latestJson({env:dynamicEnv})).json();
  assert.equal(latest.version,"1.0.155");
  assert.equal(latest.versionCode,155);
  assert.equal(latest.package,"com.postlain.launcher");
  assert.equal(latest.sha256,fakeSha);
  assert.equal(latest.url,"https://launcher.postlain.com/download");

  const dl=await downloadGet({request:new Request("https://launcher.postlain.com/download"),env:dynamicEnv,next:nextLanding});
  assert.equal(dl.status,200);
  assert.equal(dl.headers.get("content-type"),"application/vnd.android.package-archive");
  assert.equal(dl.headers.get("x-postlain-sha256"),fakeSha);
  assert.ok(dl.headers.get("content-disposition").includes("POSTLAIN-Launcher-1.0.155.apk"));
  assert.equal((await dl.arrayBuffer()).byteLength,fakeApk.length);

  const dlHead=await downloadHead({request:new Request("https://launcher.postlain.com/download/"),env:dynamicEnv,next:nextLanding});
  assert.equal(dlHead.status,200);
  assert.equal(dlHead.headers.get("content-length"),String(fakeApk.length));
});

test("pinned fallback works when catalog.json is absent", async()=>{
  const meta=await (await api({env:pinnedEnv})).json();
  assert.equal(meta.channel,"stable");
  assert.equal(meta.signing,"release");
  assert.equal(meta.download_url,"https://launcher.postlain.com/download/android/"+fileId);
  const headers=(await head({params:{id:fileId},env:pinnedEnv})).headers;
  assert.equal(headers.get("x-postlain-sha256"),meta.sha256);
  assert.equal(headers.get("content-length"),String(meta.size_bytes));
});

test("missing or wrong-sized APK fails closed on /download, /latest.json and /api/releases",async()=>{
  for(const bad of [null,{size:android.size_bytes-1}]){
    const env={POSTLAIN_RELEASES:{head:async()=>bad,get:async()=>null}};
    assert.equal((await downloadGet({request:new Request("https://launcher.postlain.com/download"),env,next:nextLanding})).status,503);
    assert.equal((await latestJson({env})).status,503);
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
