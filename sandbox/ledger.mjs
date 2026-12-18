// Offline simulator only. No payment credentials, real balances, transfers or production databases.
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
export const plans=Object.freeze({
  Plus:[160,1800,126],Pro:[260,2900,90],Elite:[360,4000,66]
});
const unit=6930*25, day=86400000;
function check(ok,why){if(!ok)throw new Error(why)}
function valid(s){return typeof s==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(s)}
function months(ms,n){
  const d=new Date(ms),date=d.getUTCDate();
  d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);
  const max=new Date(d);max.setUTCMonth(max.getUTCMonth()+1,0);
  d.setUTCDate(Math.min(date,max.getUTCDate()));return d.getTime();
}
function digest(prev,time,body){return createHash('sha256').update(JSON.stringify([prev,time,body])).digest('hex')}
export function ledger(path=':memory:',clock=Date.now){
  const db=new DatabaseSync(path);
  db.exec(`PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE,
      ts INTEGER NOT NULL, body TEXT NOT NULL, hash TEXT NOT NULL);
    CREATE TRIGGER IF NOT EXISTS immutable_update BEFORE UPDATE ON events BEGIN SELECT RAISE(ABORT,'immutable'); END;
    CREATE TRIGGER IF NOT EXISTS immutable_delete BEFORE DELETE ON events BEGIN SELECT RAISE(ABORT,'immutable'); END;`);
  function read(){
    let previous='',last=0;
    const events=db.prepare('SELECT * FROM events ORDER BY seq').all().map(r=>{
      check(r.ts>=last&&digest(previous,r.ts,r.body)===r.hash,'journal integrity');
      previous=r.hash;last=r.ts;
      const e=JSON.parse(r.body);check(e.id===r.id,'invalid event id');
      return {...e,at:r.ts};
    });
    return {previous,last,events};
  }
  function project(events,now){
    const accounts=new Map(),orders=new Map(),awards=[],support=[];
    const account=id=>{
      if(!accounts.has(id))accounts.set(id,{id,terms:[],progress:0,lifetime:false,cancelled:false,trialUntil:0});
      return accounts.get(id);
    };
    function credit(a,amount){
      a.progress+=amount;
      if(a.progress>=unit){a.lifetime=true;a.cancelled=true;}
    }
    function accrue(t){
      for(const a of accounts.values())for(const term of a.terms){
        if(term.reversed||a.lifetime)continue;
        const [,,divisor]=plans[term.plan];
        while(!a.lifetime&&term.used<term.duration&&months(term.start,term.used+1)<=t){
          term.used++;
          credit(a,term.duration===12?unit*28/(divisor*25):unit/divisor);
        }
      }
    }
    function activate(o,id,t){
      const a=account(id);
      check(!a.lifetime,'already lifetime');
      const start=a.terms.reduce((end,m)=>m.reversed?end:Math.max(end,m.end),t);
      o.term={start,end:months(start,o.duration),plan:o.plan,duration:o.duration,used:0,reversed:false};
      o.owner=id;a.terms.push(o.term);a.cancelled=false;
    }
    for(const e of events){
      accrue(e.at);
      const a=account(e.actor);
      const order=orders.get(e.order);
      switch(e.type){
        case 'trial':
          check(!a.trialUntil&&!a.lifetime&&!a.terms.length,'trial unavailable');
          a.trialUntil=e.at+6*3600000;break;
        case 'purchase': case 'renew': case 'gift':{
          check(Object.hasOwn(plans,e.plan)&&[1,12].includes(e.duration),'invalid plan');
          const gift=e.type==='gift';
          if(gift)check(e.duration===12&&valid(e.recipient)&&e.recipient!==e.actor,'invalid gift');
          if(e.type==='renew')check(!a.cancelled&&a.terms.some(m=>!m.reversed),'renewal disabled');
          const o={id:e.id,type:e.type,actor:e.actor,at:e.at,recipient:e.recipient,plan:e.plan,duration:e.duration,price:plans[e.plan][e.duration===12?1:0]};
          orders.set(e.id,o);
          if(!gift)activate(o,e.actor,e.at);
          break;
        }
        case 'claim':
          check(order?.type==='gift'&&!order.term&&!order.refund&&order.recipient===a.id,'invalid claim');
          activate(order,e.actor,e.at);order.claimed=e.at;break;
        case 'redirect':
          check(order?.type==='gift'&&order.actor===a.id&&!order.term&&!order.refund&&valid(e.recipient)&&e.recipient!==a.id,'invalid recipient');
          order.recipient=e.recipient;break;
        case 'settleGift':
          check(order?.claimed!=null&&order.actor===a.id&&!order.refund&&!order.settled&&e.at>=order.claimed+6*day,'not eligible');
          order.settled=true;
          if(a.lifetime)awards.push({id:e.id,amount:600,actor:a.id,expiry:months(e.at,66),order:e.order});
          else {order.bonus=unit*6/100;credit(a,order.bonus);}
          break;
        case 'cancel':
          check(a.terms.length>0,'no subscription');a.cancelled=true;break;
        case 'buyout':
          check(!a.lifetime,'already lifetime');
          {
            const conversion={type:e.type,actor:e.actor,at:e.at,price:Math.ceil(10000*(unit-a.progress)/unit),owner:a.id};
            for(const o of orders.values()){
              if(o.owner!==a.id||!o.term||o.refund||o.term.end<=e.at||o.conversion)continue;
              // Sandbox policy: round once per original order, never credit more than its price.
              const unused=o.term.end-Math.max(e.at,o.term.start);
              o.unused=Number((BigInt(o.price)*BigInt(unused))/BigInt(o.term.end-o.term.start));
              o.conversion=e.id;
            }
            orders.set(e.id,conversion);
          }
          a.purchased=true;a.lifetime=true;a.cancelled=true;break;
        case 'refund':case 'chargeback':{
          check(order&&order.actor===a.id&&!order.refund,'invalid reversal');
          const full=e.type==='chargeback'||e.reason==='duplicate'||e.reason==='fault'||e.reason==='legal';
          check(full||e.at-order.at<=(order.duration===1?day/4:6*day),'refund window');
          order.refund=full?order.price:Math.round(order.price*94/100);
          if(order.term){
            const owner=account(order.owner),m=order.term;
            m.reversed=true;
            owner.progress-=m.used*(m.duration===12?unit*28/(plans[m.plan][2]*25):unit/plans[m.plan][2]);
            owner.progress=Math.round(owner.progress);
            owner.lifetime=!!owner.purchased||owner.progress>=unit;
          }
          if(order.type==='buyout'){
            a.purchased=false;
            for(const o of orders.values())if(o.conversion===e.order){delete o.unused;delete o.conversion;}
          }
          if(order.bonus)a.progress-=order.bonus;
          a.lifetime=!!a.purchased||a.progress>=unit;
          break;
        }
        case 'support':
          check(Number.isSafeInteger(e.amount)&&e.amount>0&&e.amount<=1000000,'support amount');
          support.push(e.amount);break;
        default:throw new Error('unknown event');
      }
    }
    accrue(now);
    const unusedCredit=[...orders.values()].reduce((s,o)=>s+(o.refund?0:o.unused||0),0);
    const revenue=[...orders.values()].reduce((s,o)=>s+o.price-(o.refund||0),0)-unusedCredit;
    const voluntary=support.reduce((s,n)=>s+n,0);
    const validAwards=awards.filter(a=>!orders.get(a.order).refund);
    const expired=validAwards.filter(a=>a.expiry<=now).reduce((s,a)=>s+a.amount,0);
    return {sandbox:true,asOf:now,count:events.length,revenue,unusedCredit,voluntary,
      // Amounts in 1/100 of a PC cent so both allocations remain exact.
      lostpain:{transaction:6*revenue,annual:6*revenue,support:96*voluntary,expired:100*expired,remitted:0},
      accounts:[...accounts.values()].map(a=>{
        const active=a.terms.find(m=>!m.reversed&&m.start<=now&&now<m.end);
        return {id:a.id,tier:a.lifetime?'Lifetime':active?.plan||(a.trialUntil>now?'Pro':'Free'),
          renewing:!!active&&!a.cancelled&&!a.lifetime,progress:Math.min(unit,a.progress),unit,
          buyout:a.lifetime?0:Math.ceil(10000*(unit-a.progress)/unit),
          rewards:validAwards.filter(x=>x.actor===a.id&&x.expiry>now).reduce((s,x)=>s+x.amount,0)};
      })};
  }
  function post(event){
    check(event&&valid(event.id)&&valid(event.actor)&&typeof event.type==='string','invalid event');
    const allowed=['type','id','actor','duration','plan','recipient','order','amount','reason'];
    check(Object.keys(event).every(k=>allowed.includes(k)&&['string','number'].includes(typeof event[k])),'unknown field');
    check(typeof event.plan==='undefined'||typeof event.plan==='string','invalid plan');
    const body=JSON.stringify(event,Object.keys(event).sort());
    check(body.length<=1024,'event too large');
    db.exec('BEGIN IMMEDIATE');
    try{
      const {events,last,previous}=read(),ts=clock();
      check(Number.isSafeInteger(ts)&&ts>=last,'clock rollback');
      const prior=db.prepare('SELECT body FROM events WHERE id=?').get(event.id);
      if(prior)check(prior.body===body,'id conflict');
      else {
        events.push({...JSON.parse(body),at:ts});
        project(events,ts);
        db.prepare('INSERT INTO events(id,ts,body,hash) VALUES(?,?,?,?)').run(event.id,ts,body,digest(previous,ts,body));
      }
      db.exec('COMMIT');
      return project(events,ts);
    }catch(error){db.exec('ROLLBACK');throw error}
  }
  return {post,report:()=>{const {events,last}=read(),t=clock();check(t>=last,'clock rollback');return project(events,t)},
    close:()=>db.close()};
}
