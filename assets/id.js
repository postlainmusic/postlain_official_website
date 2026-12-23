(async function(){"use strict";const $=id=>document.getElementById(id);const status=$("state");
async function api(path,config={}){const res=await fetch(path,Object.assign({headers:{accept:"application/json"}},config));const body=await res.json();if(!res.ok)throw Error(body.error||"Request failed");return body;}
try{const u=await api("/api/auth/me");status.textContent="";$("account").hidden=false;$("account-email").textContent=u.email;$("account-id").textContent="ID / "+u.id;
if(u.username){$("username-wrap").hidden=true;$("username-saved").hidden=false;$("username-saved").textContent="@"+u.username;}}
catch(_){$("anonymous").hidden=false;try{const r=await api("/api/auth/status");$("signin").hidden=!r.ready;$("closed").hidden=r.ready;status.textContent=r.ready?"Continue with Google to access POSTLAIN ID.":"Identity service is not ready yet.";}catch(_){status.textContent="Identity service temporarily unavailable.";$("closed").hidden=false;}}
$("username-form").addEventListener("submit",async e=>{e.preventDefault();status.textContent="Saving…";try{const u=await api("/api/auth/username",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({username:$("username").value})});$("username-wrap").hidden=true;$("username-saved").hidden=false;$("username-saved").textContent="@"+u.username;status.textContent="Username saved permanently.";}catch(err){status.textContent="Cannot save username: "+err.message;}});
$("logout").addEventListener("click",async()=>{try{await api("/api/auth/logout",{method:"POST"});location.reload();}catch(_){status.textContent="Sign-out unavailable.";}});})();
(async function(){
 const get=id=>document.getElementById(id);
 const status=get("friends-status"),list=get("friends-list"),code=get("invite");
 async function contacts(data){
   const response=await fetch("/api/contacts",data?{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(data)}:{});
   if(!response.ok)throw Error("Unavailable");
   return response.json();
 }
 async function refresh(){
   const result=await contacts();
   get("friends").hidden=false;
   list.replaceChildren();
   for(const username of result.contacts){
     const item=document.createElement("li"),button=document.createElement("button");
     item.textContent="@"+username+" ";
     button.type="button";
     button.textContent="Remove";
     button.setAttribute("aria-label","Remove @"+username);
     button.onclick=()=>{if(confirm("Remove @"+username+"?"))action({action:"remove",username})};
     item.append(button);list.append(item);
   }
 }
 async function action(data){
   status.textContent="Updating…";
   try{
     const result=await contacts(data);
     status.textContent=result.code?"Share privately. The first account to accept can see your username. Expires in 10 minutes.":"Updated";
     if(result.code){code.value=result.code;code.hidden=false;code.select()}
     else if(data.action==="cancel"){code.hidden=true;code.value=""}
     if(data.action==="accept")get("friend-code").value="";
     await refresh();
   }catch{status.textContent="Could not complete this request. Check your session and invite code."}
 }
 get("invite-create").onclick=()=>action({action:"invite"});
 get("invite-cancel").onclick=()=>action({action:"cancel"});
 get("accept").onsubmit=e=>{e.preventDefault();action({action:"accept",code:get("friend-code").value.trim()})};
 const devices=get("devices");
 try{
   const r=await fetch("/api/devices");
   if(r.ok){
     const {devices:rows}=await r.json();
     if(rows.length){
       devices.hidden=false;
       for(const row of rows){
         const li=document.createElement("li");
         li.textContent=row.platform+(row.label?" · "+row.label:"");
         get("devices-list").append(li);
       }
     }
   }
 }catch{}
 try{await refresh()}catch{}
})();
