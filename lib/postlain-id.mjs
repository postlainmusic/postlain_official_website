// Central POSTLAIN ID: verified Google OIDC and host-only session utilities.
export const CLIENT_ID="269738854318-k494cvb9is13k0a6rnn0lg3r63usrcc6.apps.googleusercontent.com";
export const ORIGIN="https://postlain.com", CALLBACK=ORIGIN+"/api/auth/google/callback";
export const STATE_COOKIE="__Host-postlain_oauth", SESSION_COOKIE="__Host-postlain_session";
const te=new TextEncoder(),td=new TextDecoder();
export const now=()=>Math.floor(Date.now()/1000);
export const ready=env=>!!(env?.POSTLAIN_ID_DB&&env?.GOOGLE_CLIENT_SECRET&&env?.GOOGLE_CLIENT_ID===CLIENT_ID);
export const isHost=req=>{const u=new URL(req.url);return u.protocol==="https:"&&u.hostname==="postlain.com";};
export const isWriteOrigin=req=>isHost(req)&&req.headers.get("origin")===ORIGIN;
export const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"no-referrer"}});
export const cookie=(name,val,age)=>name+"="+val+"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+age;
export const clearCookie=name=>cookie(name,"",0);
export const b64=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
export function unb64(str){if(typeof str!=="string"||!/^[\w-]+$/.test(str)||str.length>65536)throw Error("bad base64url");const s=str.replace(/-/g,"+").replace(/_/g,"/");return Uint8Array.from(atob(s+"=".repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));}
export const random=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
export const hash=async str=>b64(new Uint8Array(await crypto.subtle.digest("SHA-256",te.encode(str))));
export function readCookie(req,name){const pairs=(req.headers.get("cookie")||"").split(";").map(x=>x.trim()).filter(x=>x.startsWith(name+"="));if(pairs.length!==1)return null;const val=pairs[0].slice(name.length+1);return /^[\w-]{20,100}$/.test(val)?val:null;}
export async function readJsonBody(req,maxBytes=1024){
 const ct=(req.headers.get("content-type")||"").split(";")[0].trim().toLowerCase();
 if(ct!=="application/json")return {error:"invalid_type",status:415};
 const declared=req.headers.get("content-length");
 if(declared!==null&&(Number.isNaN(Number(declared))||Number(declared)<0||Number(declared)>maxBytes))return {error:"too_large",status:413};
 const raw=await req.text();
 const bytes=te.encode(raw).byteLength;
 if(bytes===0||bytes>maxBytes)return {error:"too_large",status:413};
 try{return {data:JSON.parse(raw)};}catch(_){return {error:"invalid_json",status:400};}
}
export async function verifyGoogleIdToken(jwt,nonce,fetcher=fetch){
 if(typeof jwt!=="string"||jwt.length>16000)throw Error("bad jwt");
 const pieces=jwt.split(".");if(pieces.length!==3)throw Error("jwt sections");
 const head=JSON.parse(td.decode(unb64(pieces[0]))),claims=JSON.parse(td.decode(unb64(pieces[1])));
 if(head.alg!=="RS256"||typeof head.kid!=="string"||head.crit||head.jku||head.jwk||head.x5u)throw Error("jwt alg");
 const res=await fetcher("https://www.googleapis.com/oauth2/v3/certs",{headers:{accept:"application/json"}});
 if(!res.ok)throw Error("jwks failed");
 const keys=(await res.json()).keys;
 const jwk=Array.isArray(keys)&&keys.find(k=>k.kid===head.kid&&k.kty==="RSA"&&k.use==="sig"&&(!k.alg||k.alg==="RS256"));
 if(!jwk)throw Error("jwt kid");
 const publicKey=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
 if(!await crypto.subtle.verify("RSASSA-PKCS1-v1_5",publicKey,unb64(pieces[2]),te.encode(pieces[0]+"."+pieces[1])))throw Error("signature");
 if(!["https://accounts.google.com","accounts.google.com"].includes(claims.iss)||claims.aud!==CLIENT_ID||
    claims.nonce!==nonce||!Number.isSafeInteger(claims.exp)||claims.exp<=now()||
    !Number.isSafeInteger(claims.iat)||claims.iat>now()+60||claims.iat<now()-86400||
    typeof claims.sub!=="string"||!/^\d{4,32}$/.test(claims.sub)||
    claims.email_verified!==true||typeof claims.email!=="string"||claims.email.length>320||!claims.email.includes("@"))throw Error("claims");
 return {sub:claims.sub,email:claims.email};
}
export async function sessionUser(req,db){const token=readCookie(req,SESSION_COOKIE);if(!token)return null;return await db.prepare("SELECT users.id,users.email,users.username FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? AND sessions.expires_at>?").bind(await hash(token),now()).first();}
