import {createServer} from 'node:http';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {ledger} from './ledger.mjs';
import {android} from '../lib/qualified-android.mjs';

export function management(file,secret){
 if(!/^[a-f0-9]{64}$/.test(secret))throw Error('32-byte sandbox credential required');
 const journal=ledger(file);
 const pages=new Map([['/','admin.html'],['/admin.js','admin.js'],['/admin.css','admin.css']]);
 const server=createServer(async(req,res)=>{
   res.setHeader('Cache-Control','no-store');
   res.setHeader('X-Content-Type-Options','nosniff');
   res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
   res.setHeader('Referrer-Policy','no-referrer');
   function reply(status,obj){res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))}
   const host='127.0.0.1:'+server.address().port;
   if(req.headers.host!==host||(req.headers.origin&&req.headers.origin!=='http://'+host))return reply(403,{error:'Local only'});
   if(pages.has(req.url)&&req.method==='GET'){
     const page=pages.get(req.url);
     res.writeHead(200,{'Content-Type':(page.endsWith('js')?'text/javascript':page.endsWith('css')?'text/css':'text/html')+'; charset=utf-8'});
     return res.end(readFileSync(new URL(page,import.meta.url)));
   }
   const token=Buffer.from(req.headers.authorization||'');
   const wanted=Buffer.from('Bearer '+secret);
   if(token.length!==wanted.length||!timingSafeEqual(token,wanted))return reply(401,{error:'Access denied'});
   try{
     if(req.method==='POST'&&req.url==='/v1/events'){
       if(req.headers['content-type']!=='application/json')return reply(415,{error:'JSON only'});
       let raw='';
       req.setEncoding('utf8');
       for await(const chunk of req){raw+=chunk;if(raw.length>2048)return reply(413,{error:'Event too large'})}
       journal.post(JSON.parse(raw));
     }else if(req.method!=='GET'||req.url!=='/v1/report')return reply(404,{error:'Unknown route'});
     const mem=process.memoryUsage();
     reply(200,{...journal.report(),release:android.version,resources:{rss:mem.rss,heap:mem.heapUsed,
       database:statSync(file).size,uptime:Math.floor(process.uptime()),cpu:process.cpuUsage()}});
   }catch(error){reply(400,{error:error instanceof SyntaxError?'Invalid JSON':'Rejected event or journal unavailable'})}
 });
 server.on('close',journal.close);
 return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 process.umask(0o077);
 const key=randomBytes(32).toString('hex');
 const server=management('postlain-sandbox.sqlite',key);
 server.listen(0,'127.0.0.1',()=>console.log('POSTLAIN sandbox http://127.0.0.1:'+server.address().port+'\nLocal session key '+key));
}
