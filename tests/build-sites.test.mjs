import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
test("independent marketing and main website builds retain shared brand and security",()=>{
  execFileSync(process.execPath,["scripts/build.mjs","all"],{stdio:"pipe"});
  for(const site of ["main","launcher"]){
    const base="dist/"+site+"/";
    for(const file of ["index.html","assets/brand-p.png","_headers","robots.txt","sitemap.xml"])assert.ok(existsSync(base+file),file);
    const sha=file=>createHash("sha256").update(readFileSync(file)).digest("hex");
    assert.equal(sha(base+"assets/brand-p.png"),sha("assets/brand-p.png"));
  }
  const launcher=readFileSync("dist/launcher/index.html","utf8");
  assert.match(launcher,/class="console"/);
  assert.match(launcher,/class="personal"/);
  assert.match(launcher,/class="features"/);
  assert.match(launcher,/href="\/download"/);
  assert.match(launcher,/src="\/assets\/launcher\.js"/);
  assert.doesNotMatch(launcher,/<script(?![^>]*(?:type="application\/ld\+json"|src="\/assets\/launcher\.js"))[^>]*>|SHA-256|console\.js/i);
  assert.ok(existsSync("dist/launcher/assets/launcher.js"));
  assert.ok(existsSync("dist/launcher/assets/design-system.css"));
});
test("marketing HTML inlines exact hashed CSS without external CSS request",()=>{
  execFileSync(process.execPath,["scripts/build.mjs","launcher"],{stdio:"pipe"});
  const ds=readFileSync("dist/launcher/assets/design-system.css","utf8");
  const css=readFileSync("dist/launcher/assets/launcher.css","utf8");
  const inlined=ds+"\n"+css;
  const hash=createHash("sha256").update(inlined).digest("base64");
  const headers=readFileSync("dist/launcher/_headers","utf8");
  assert.ok(headers.includes("style-src 'self' 'sha256-"+hash+"';"));
  assert.ok(!headers.includes("'unsafe-inline'"));
  const html=readFileSync("dist/launcher/index.html","utf8");
  assert.ok(html.includes("<style>"+inlined+"</style>"));
  assert.ok(!html.includes('rel="stylesheet"'));
  const download=readFileSync("dist/launcher/download/index.html","utf8");
  assert.ok(download.includes("<style>"+inlined+"</style>"));
  assert.ok(download.includes('id="apk-link"'));
  assert.ok(existsSync("dist/launcher/assets/site.js"));
});
test("mobile website layout uses normal-flow sections and bounded grids",()=>{
  const css=readFileSync("sites/launcher/assets/launcher.css","utf8");
  assert.match(css,/body\{[^}]*(?:overflow-x:clip|overflow-x:hidden)/);
  assert.match(css,/@media\(max-width:760px\)/);
  assert.match(css,/\.hero\{[^}]*display:flex/);
});
test("Android startup links resolve to distinct pages in the main build",()=>{
  execFileSync(process.execPath,["scripts/build.mjs","main"],{stdio:"pipe"});
  for(const page of ["terms","privacy"]){
    const html=readFileSync("dist/main/"+page+"/index.html","utf8");
    assert.ok(html.includes(page==="terms"?"Điều khoản sử dụng</h1>":"Quyền riêng tư</h1>"));
    assert.ok(html.includes("mailto:contact@postlain.com"));
    assert.ok(existsSync("dist/main/assets/launcher-info.css"));
  }
});
test("public transparency pages do not expose payment or sandbox controls",()=>{
  execFileSync(process.execPath,["scripts/build.mjs","all"]);
  const html=readFileSync("dist/lostpain/index.html","utf8");
  assert.match(html,/CHƯA TIẾP NHẬN TIỀN/i);
  assert.doesNotMatch(html,/<form|<script|checkout|sandbox/i);
  assert.ok(!existsSync("dist/main/lostpain/index.html"));
  assert.ok(!existsSync("dist/main/id/index.html"));
  for(const d of ['main','launcher','lostpain'])assert.ok(!existsSync('dist/'+d+'/sandbox'));
});

test("public ecosystem surfaces consume the shared POSTLAIN design language",()=> {
  execFileSync(process.execPath,["scripts/build.mjs","all"],{stdio:"pipe"});
  for(const file of ["dist/main/index.html","dist/main/terms/index.html","dist/main/privacy/index.html","dist/lostpain/index.html"]){
    const html=readFileSync(file,"utf8");
    assert.ok(html.includes('/assets/design-system.css'),file+" must load shared design system");
  }
  const launcher=readFileSync("dist/launcher/index.html","utf8");
  const download=readFileSync("dist/launcher/download/index.html","utf8");
  assert.ok(!launcher.includes('rel="stylesheet"'));
  assert.ok(!download.includes('rel="stylesheet"'));
  const ds=readFileSync("assets/design-system.css","utf8");
  assert.ok(launcher.includes(ds));
  assert.ok(download.includes(ds));
  const artist=readFileSync("dist/artist/index.html","utf8");
  assert.ok(artist.includes('/assets/design-system.css'));
  assert.ok(existsSync("dist/artist/assets/design-system.css"));
});

test("canonical design architecture has no historical override strata",()=> {
 const files=["assets/ecosystem.css","sites/launcher/assets/launcher.css","assets/lostpain.css","assets/launcher-info.css"];
 for(const file of files){const css=readFileSync(file,"utf8");assert.doesNotMatch(css,/Chapter 2|Final shared|big-update pass|Live visual correction|Live desktop correction|Live optical correction/i,file);}
 const ds=readFileSync("assets/design-system.css","utf8");
 for(const token of ["--page-x","--nav-h","--hit","--display-weight","--display-track"])assert.ok(ds.includes(token));
});
test("context shifts separate semantic states and launcher owns landscape composition",()=> {
 const main=readFileSync("assets/ecosystem.css","utf8");
 const launcher=readFileSync("sites/launcher/assets/launcher.css","utf8");
 assert.ok(main.includes(".launcher-flow")&&main.includes(".artist-stage")&&main.includes(".lostpain-flow"));
 assert.ok(launcher.includes("@keyframes leave")&&launcher.includes("@keyframes enter"));
 assert.ok(launcher.includes("@media(max-height:520px) and (orientation:landscape)"));
});

test("Phase 2 Main, About, and Artist satisfy structural, governance, SEO, and performance gates",()=>{
 execFileSync(process.execPath,["scripts/build.mjs","main"],{stdio:"pipe"});
 execFileSync(process.execPath,["scripts/build.mjs","artist"],{stdio:"pipe"});
 const main=readFileSync("dist/main/index.html","utf8");
 const about=readFileSync("dist/main/about/index.html","utf8");
 const artist=readFileSync("dist/artist/index.html","utf8");
 const css=readFileSync("dist/main/assets/ecosystem.css","utf8");
 const js=readFileSync("dist/main/assets/ecosystem.js","utf8");

 // Public ecosystem boundaries: Life/Finance and POSTLAIN ID stay off Main
 assert.doesNotMatch(main,/finance\.postlain\.com|POSTLAIN\s+Life|href="\/id\/|href="\/lostpain\//i);
 for(const href of ["https://launcher.postlain.com/","https://artist.postlain.com/","https://lostpain.postlain.com/","/about/"])assert.ok(main.includes('href="'+href+'"'),"Main missing route "+href);
 assert.doesNotMatch(main,/console-plane|personal-plane|artist-plane|product-plane/);
 assert.match(main,/<figure class="release-material has-artwork">/);
 assert.match(main,/src="https:\/\/cdn-images\.dzcdn\.net\/images\/cover\//);

 // Static About deep links
 for(const id of ["official","launcher","artist","lostpain","principles","legal"]){assert.ok(about.includes('href="#'+id+'"'));assert.ok(about.includes('id="'+id+'"'))}

 // SEO metadata & structured data
 for(const [name,html] of [["main",main],["about",about],["artist",artist]]){
  assert.match(html,/property="og:title"/,name+" missing og:title");
  assert.match(html,/property="og:description"/,name+" missing og:description");
  assert.match(html,/property="og:image"/,name+" missing og:image");
  assert.match(html,/name="twitter:card"/,name+" missing twitter:card");
 }
 assert.match(main,/application\/ld\+json/);

 // SEO files must never contain escaped literal newlines
 for(const rel of ["dist/main/robots.txt","dist/main/sitemap.xml","dist/artist/robots.txt","dist/artist/sitemap.xml"]){
  const content=readFileSync(rel,"utf8");
  assert.ok(!content.includes("\\n"),rel+" contains escaped literal \\n");
 }
 assert.match(readFileSync("dist/artist/robots.txt","utf8"),/\nAllow: \/\nSitemap: https:\/\/artist\.postlain\.com\/sitemap\.xml/);
 assert.match(readFileSync("dist/artist/sitemap.xml","utf8"),/<urlset[\s\S]*<loc>https:\/\/artist\.postlain\.com\/<\/loc>[\s\S]*<\/urlset>/);

 // Derived WebP emblems present, dead platform files excluded from dist/main
 assert.ok(existsSync("dist/main/assets/brand-p-64.webp"));
 assert.ok(existsSync("dist/main/assets/brand-p-512.webp"));
 assert.ok(!existsSync("dist/main/assets/platform.css"));
 assert.ok(!existsSync("dist/main/assets/platform.js"));

 // Explicit dimensions on all images in Main, About, Privacy, Terms (CLS prevention)
 for(const file of ["dist/main/index.html","dist/main/about/index.html","dist/main/privacy/index.html","dist/main/terms/index.html"]){
  const html=readFileSync(file,"utf8");
  for(const m of html.matchAll(/<img\b[^>]*>/gi)){
   assert.match(m[0],/\bwidth="\d+"/i,file+" img missing width: "+m[0]);
   assert.match(m[0],/\bheight="\d+"/i,file+" img missing height: "+m[0]);
  }
 }

 // Motion, responsiveness, and cache invariants
 assert.match(css,/prefers-reduced-motion/);
 assert.match(css,/orientation:landscape/);
 for(const stylesheet of ["dist/main/assets/ecosystem.css","dist/main/assets/about.css","dist/artist/assets/artist.css"]){
  const text=readFileSync(stylesheet,"utf8");
  for(const kf of text.matchAll(/@keyframes\s+[^{]+\{([\s\S]*?\})\s*\}/gi)){
   assert.doesNotMatch(kf[1],/(?:^|[;{])\s*(?:width|height|aspect-ratio|margin|padding)\s*:/i,stylesheet+" animates layout property");
  }
 }
 assert.equal((js.match(/requestAnimationFrame\(/g)||[]).length,1);
 assert.ok(existsSync("dist/main/_worker.js"));
 const headers=readFileSync("dist/main/_headers","utf8");
 assert.ok(headers.includes("/\n  Cache-Control: no-cache"));
 assert.ok(headers.includes("/about/\n  Cache-Control: no-cache"));
 const artistHeaders=readFileSync("dist/artist/_headers","utf8");
 assert.ok(artistHeaders.includes("/\n  Cache-Control: no-cache"));
 execFileSync(process.execPath,["--check","dist/main/assets/ecosystem.js"]);
 execFileSync(process.execPath,["--check","dist/main/assets/about.js"]);
});
