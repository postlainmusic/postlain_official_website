import assert from 'node:assert/strict';
import test from 'node:test';
import {ledger} from '../sandbox/ledger.mjs';
import {mkdtempSync,rmSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const start=Date.UTC(2024,0,31),hour=3600000;
function setup(t,path){
 let ts=start;
 const l=ledger(path,()=>ts);
 t.after(()=>l.close());
 return {at:time=>ts=time,report:l.report,post:(id,type,opts={})=>l.post({id,type,actor:'a',...opts})};
}
test('month-end accrual, annual rate, retries, cancellation and reversals',t=>{
 const {at,post,report}=setup(t);
 const order={plan:'Pro',duration:12};
 post('a','purchase',order);
 assert.equal(post('a','purchase',order).count,1);
 assert.throws(()=>post('a','purchase',{...order,plan:'Plus'}),/conflict/);
 at(Date.UTC(2024,1,29));
 const a=post('b','cancel').accounts[0];
 assert.equal(a.progress*90*25,a.unit*28);
 assert.equal(a.tier,'Pro');assert.equal(a.renewing,false);
 assert.throws(()=>post('c','renew',order));
 assert.throws(()=>post('c','refund',{order:'a'}));
 assert.equal(post('d','chargeback',{order:'a'}).revenue,0);
 assert.equal(report().accounts[0].progress,0);
 assert.equal(report().accounts[0].tier,'Free');
 at(start);assert.throws(report,/rollback/);
});
test('gift one-time claim, no self gift, delayed award and fraud reversal',t=>{
 const {at,post}=setup(t);
 const gift={plan:'Elite',duration:12,recipient:'b'};
 assert.throws(()=>post('g','gift',{...gift,recipient:'a'}));
 post('g','gift',gift);
 const claim={actor:'b',order:'g'};
 post('c','claim',claim);
 assert.throws(()=>post('d','claim',claim));
 assert.throws(()=>post('s','settleGift',{order:'g'}));
 at(start+144*hour);
 const a=post('s','settleGift',{order:'g'}).accounts[0];
 assert.equal(a.progress*100,a.unit*6);
 assert.equal(post('r','chargeback',{order:'g'}).accounts[0].progress,0);
});
test('support and refund allocations remain distinct, no remittance',t=>{
 const {post}=setup(t);
 post('p','purchase',{plan:'Plus',duration:1});
 post('s','support',{amount:10000});
 const r=post('r','refund',{order:'p'});
 assert.equal(r.revenue,10);
 assert.deepEqual(r.lostpain,{annual:60,transaction:60,support:960000,expired:0,remitted:0});
 assert.throws(()=>post('d','refund',{order:'p'}));
});
test('expiry after 66 months, one trial and lifetime gift rewards',t=>{
 const {at,post,report}=setup(t);
 post('t','trial');assert.throws(()=>post('t2','trial'));
 at(start+6*hour);assert.equal(report().accounts[0].tier,'Free');
 post('l','buyout');post('g','gift',{recipient:'b',duration:12,plan:'Plus'});
 post('c','claim',{actor:'b',order:'g'});
 at(start+7*24*hour);
 assert.equal(post('s','settleGift',{order:'g'}).accounts[0].rewards,600);
 at(Date.UTC(2030,0,1));assert.equal(report().lostpain.expired,60000);
 assert.equal(report().accounts[0].rewards,0);
});
test('restore an isolated snapshot, replay and reject duplicate writes from second handle',t=>{
 const dir=mkdtempSync(join(tmpdir(),'postlain-'));
 try{
 const p=join(dir,'journal.db'),copy=p+'.backup';
 const a=ledger(p,()=>start),b=ledger(p,()=>start);
 const e={id:'one',actor:'a',type:'purchase',duration:1,plan:'Elite'};
 a.post(e);assert.equal(b.post(e).count,1);a.close();b.close();
 copyFileSync(p,copy);
 const r=ledger(copy,()=>start);assert.equal(r.report().revenue,360);r.close();
 }finally{rmSync(dir,{recursive:true,force:true})}
});
import {management} from '../sandbox/server.mjs';
test('management rejects anonymous and cross-origin writes, reports resource usage',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'postlain-')),key='1'.repeat(64);
 const server=management(join(dir,'trial.db'),key);
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
 const root='http://127.0.0.1:'+server.address().port;
 assert.equal((await fetch(root+'/v1/report')).status,401);
 const headers={authorization:'Bearer '+key,'content-type':'application/json'};
 const opts={method:'POST',headers,body:JSON.stringify({id:'sale',actor:'local',type:'trial'})};
 assert.equal((await fetch(root+'/v1/events',{...opts,headers:{...headers,origin:'https://other.example'}})).status,403);
 const report=await (await fetch(root+'/v1/events',opts)).json();
 assert.equal(report.count,1);assert.ok(report.resources.rss>0);
 assert.equal((await (await fetch(root+'/v1/report',{headers})).json()).accounts[0].tier,'Pro');
 }finally{await new Promise(r=>server.close(r));rmSync(dir,{recursive:true,force:true})}
});
test('buyout credits unused prepaid time once, reversals remain attributable',t=>{
 const {at,post}=setup(t);
 assert.throws(()=>post('p','purchase',{plan:'Plus',duration:1,refund:500}));
 post('p','purchase',{plan:'Plus',duration:1});
 at(start+29*24*hour/2);
 const report=post('l','buyout');
 assert.equal(report.unusedCredit,80);
 assert.equal(report.revenue,10080);
 assert.equal(report.accounts[0].tier,'Lifetime');
 assert.equal(post('r','chargeback',{order:'p'}).revenue,10000);
 assert.equal(post('rl','chargeback',{order:'l'}).revenue,0);
});
test('automatic Lifetime after 66 consumed Elite months blocks renewal',t=>{
 const {at,post,report}=setup(t);
 for(let n=0;n<66;n++)post('p'+n,'purchase',{plan:'Elite',duration:1});
 at(Date.UTC(2029,7,1));
 assert.equal(report().accounts[0].tier,'Lifetime');
 assert.equal(report().accounts[0].renewing,false);
 assert.throws(()=>post('p67','renew',{plan:'Elite',duration:1}));
});
