const byId=id=>document.getElementById(id);
let token='';
function node(tag,text){const n=document.createElement(tag);n.textContent=text;return n}
function cards(id,values){
 byId(id).replaceChildren(...Object.entries(values).map(([key,value])=>{
   const item=document.createElement('article');item.append(node('span',key),node('strong',value));return item;
 }));
}
const pc=n=>(n/100).toFixed(2)+' PC';
async function refresh(event){
 const notice=byId('notice');
 try{
 const response=await fetch(event?'/v1/events':'/v1/report',{method:event?'POST':'GET',
   headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:event?JSON.stringify(event):undefined});
 const data=await response.json();
 if(!response.ok)throw Error(data.error);
 byId('signin').hidden=true;byId('panel').hidden=false;
 cards('stats',{'Android':data.release,'Events':data.count,'Net sales':pc(data.revenue),'Support':pc(data.voluntary),'Unused credit':pc(data.unusedCredit)});
 cards('reserve',Object.fromEntries(Object.entries(data.lostpain).map(([k,v])=>[k,(v/10000).toFixed(4)+' PC'])));
 byId('accounts').replaceChildren(...data.accounts.map(a=>{
  const row=document.createElement('tr');
  for(const v of [a.id,a.tier,a.renewing?'On':'Off',(a.progress*100/a.unit).toFixed(2)+'%',pc(a.buyout),pc(a.rewards)])row.append(node('td',v));
  return row;
 }));
 const r=data.resources,mb=n=>(n/1048576).toFixed(2)+' MiB';
 cards('resources',{'Memory':mb(r.rss),'JS heap':mb(r.heap),'SQLite':mb(r.database),'Uptime':r.uptime+' s','CPU time':((r.cpu.user+r.cpu.system)/1e6).toFixed(2)+' s'});
 notice.textContent=event?'Recorded test event '+event.id:'Connected · simulated data only';
 if(event)byId('event').elements.id.value=crypto.randomUUID();
 }catch(error){notice.textContent=error.message}
}
byId('event').elements.id.value=crypto.randomUUID();
byId('signin').onsubmit=e=>{e.preventDefault();token=byId('key').value;byId('key').value='';refresh()};
byId('event').onsubmit=e=>{
 e.preventDefault();
 const data=Object.fromEntries(new FormData(e.target));data.duration=Number(data.duration);data.amount=Number(data.amount);
 refresh(data);
};
byId('logout').onclick=()=>location.reload();
byId('refresh').onclick=()=>refresh();
