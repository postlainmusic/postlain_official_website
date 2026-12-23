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
  const life=readFileSync("sites/finance/index.html","utf8");
  assert.ok(life.includes("--ds-font-ui"));
  assert.ok(life.includes("var(--ds-font-ui)"));
});

test("shared composition grammar is present across product dialects",()=> {
 const ds=readFileSync("assets/design-system.css","utf8");
 assert.ok(ds.includes("--ds-page-x"));
 assert.ok(ds.includes("--ds-display-weight"));
 assert.ok(readFileSync("assets/ecosystem.css","utf8").includes("spatial editorial dialect"));
 assert.ok(readFileSync("sites/launcher/assets/launcher.css","utf8").includes("tactile/device dialect"));
 assert.ok(readFileSync("sites/finance/index.html","utf8").includes("temporal/human dialect"));
 assert.ok(readFileSync("assets/lostpain.css","utf8").includes("documentary/trust dialect"));
 assert.ok(readFileSync("assets/launcher-info.css","utf8").includes("legal/utility document dialect"));
});

test("context-shift semantic states do not share a readable opacity window",()=> {
 const main=readFileSync("assets/ecosystem.css","utf8");
 const launcher=readFileSync("sites/launcher/assets/launcher.css","utf8");
 assert.ok(main.includes("0%,34%{opacity:1")&&main.includes("0%,52%{opacity:0"));
 assert.ok(launcher.includes("0%,32%{opacity:1")&&launcher.includes("0%,54%{opacity:0"));
});
test("launcher has a dedicated short landscape composition",()=> {
 const css=readFileSync("sites/launcher/assets/launcher.css","utf8");
 assert.ok(css.includes("@media(max-height:520px) and (orientation:landscape)"));
 assert.ok(css.includes("min-height:calc(100svh - 58px)"));
});
