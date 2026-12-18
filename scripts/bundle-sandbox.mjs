// Build a single local Node runner from the very same tested modules.
// Never include a database, session key or live binding.
import {readFileSync,writeFileSync} from 'node:fs';
import {android} from '../lib/qualified-android.mjs';
const read=path=>readFileSync(new URL('../sandbox/'+path,import.meta.url),'utf8');
const assets=Object.fromEntries(['admin.html','admin.js','admin.css'].map(name=>[name,read(name)]));
const server=read('server.mjs').replace("import {ledger} from './ledger.mjs';",'')
 .replace("import {android} from '../lib/qualified-android.mjs';",'const android='+JSON.stringify({version:android.version})+';')
 .replace("readFileSync(new URL(page,import.meta.url))",'assets[page]');
writeFileSync(new URL('../../POSTLAIN-Sandbox.mjs',import.meta.url),
 'const assets='+JSON.stringify(assets)+';\n'+read('ledger.mjs')+'\n'+server);
