import { build } from 'esbuild';
import { readFile, rm, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { basename } from 'node:path';
import { gzipSync } from 'node:zlib';
const cwd=fileURLToPath(new URL('./',import.meta.url));
const out=new URL('./dist/',import.meta.url);
await rm(out,{force:true,recursive:true});
await mkdir(out,{recursive:true});
const compiled=await build({
  absWorkingDir:cwd,entryPoints:{orbit:'orbit.mjs'},bundle:true,format:'esm',
  minify:true,target:'es2020',outdir:'dist',entryNames:'[name]-[hash]',
  legalComments:'inline',write:false,
});
if(compiled.outputFiles.length!==1) throw Error('Expected one lazy 3D bundle');
const result=compiled.outputFiles[0];
const compressed=gzipSync(result.contents,{level:9}).length;
if(compressed>144*1024) throw Error('3D bundle exceeds the 144 KiB compressed budget');
const bundle=basename(result.path);
const source=await readFile(new URL('./index.html',import.meta.url),'utf8');
if(source.split('import("./orbit.mjs")').length!==2) throw Error('Missing fixed module import');
const html=source.replace('import("./orbit.mjs")','import("./'+bundle+'")');
await writeFile(new URL(bundle,out),result.contents);
await writeFile(new URL('index.html',out),html);
console.log(JSON.stringify({bundle,bytes:result.contents.length,gzip:compressed}));
