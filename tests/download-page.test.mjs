import assert from "node:assert/strict";
import test from "node:test";
import { onRequestGet } from "../functions/download/[[path]].js";
const commit="0123456789abcdef0123456789abcdef01234567";
const doc={schema:1,platform:"android",abi:"arm64-v8a",channel:"preview",signing:"debug",device_validated:false,app_id:"com.postlain.launcher.dev",source_commit:commit,tag:"postlain-dev-0123456789ab",filename:"postlain-android-dev-arm64.apk",sha256:"a".repeat(64),size_bytes:2658852,published_at:"2026-12-03T13:36:59.776Z"};
const markup='<div><a id="apk-link" aria-disabled="true" aria-describedby="release-note">DOWNLOAD UNAVAILABLE</a><p id="release-note" aria-live="polite">Checking release authenticity…</p><code id="release-version">Checking…</code><code id="release-sha">Checking…</code></div>';
const next=async()=>new Response(markup,{headers:{"content-type":"text/html","content-length":String(markup.length)}});
const env={POSTLAIN_RELEASES:{get:async()=>({json:async()=>doc})}};
test("SSR download link does not depend on javascript",async()=>{
 const r=await onRequestGet({request:new Request("https://launcher.postlain.com/download/"),env,next});
 assert.equal(r.status,200);
 const h=await r.text();
 assert.match(h,/href="https:\/\/launcher\.postlain\.com\/download\/android\/0123456789ab\.apk"/);
 assert.ok(h.includes(doc.sha256));
 assert.equal(r.headers.get("cache-control"),"no-store");
});
test("missing or corrupt release cannot make unsafe link",async()=>{
 for(const bad of [null,{...doc,sha256:"invalid"}]){
  const r=await onRequestGet({request:new Request("https://launcher.postlain.com/download/"),env:{POSTLAIN_RELEASES:{get:async()=>bad?{json:async()=>bad}:null}},next});
  assert.ok(!(await r.text()).includes('href="https://launcher'));
 }
});
test("other pages are passed through unchanged",async()=>{
 const r=await onRequestGet({request:new Request("https://launcher.postlain.com/"),env,next});
 assert.equal(await r.text(),markup);
});
