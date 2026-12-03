import assert from "node:assert/strict";
import test from "node:test";
import {generateKeyPairSync,sign} from "node:crypto";
import {CLIENT_ID,ready,verifyGoogleIdToken,b64,random,hash,readCookie,cookie} from "../lib/postlain-id.mjs";
import {onRequestGet as start} from "../functions/api/auth/google/start.js";
const env={GOOGLE_CLIENT_ID:CLIENT_ID,GOOGLE_CLIENT_SECRET:"synthetic-test",POSTLAIN_ID_DB:{prepare(sql){return{bind(...args){return{run:async()=>({success:true}),first:async()=>null};}}}}};
test("configuration and host are fail closed",async()=>{
 const bad=await start({request:new Request("https://postlain.com/api/auth/google/start"),env:{}});assert.equal(bad.status,503);
 const other=await start({request:new Request("https://launcher.postlain.com/api/auth/google/start"),env});assert.equal(other.status,403);assert.equal(ready(env),true);
});
test("OIDC start uses state, nonce, PKCE and exact callback",async()=>{
 const r=await start({request:new Request("https://postlain.com/api/auth/google/start"),env});assert.equal(r.status,302);
 const u=new URL(r.headers.get("location"));assert.equal(u.hostname,"accounts.google.com");assert.equal(u.searchParams.get("code_challenge_method"),"S256");
 assert.equal(u.searchParams.get("redirect_uri"),"https://postlain.com/api/auth/google/callback");
 assert.equal(u.searchParams.get("scope"),"openid email profile");assert.ok(u.searchParams.get("state"));assert.ok(u.searchParams.get("nonce"));
 assert.match(r.headers.get("set-cookie"),/HttpOnly/);
});
test("Google RS256 signature, nonce and audience are verified",async()=>{
 const {privateKey,publicKey}=generateKeyPairSync("rsa",{modulusLength:2048}),jwk=publicKey.export({format:"jwk"});
 jwk.kid="test-key";jwk.use="sig";
 const claims={iss:"https://accounts.google.com",aud:CLIENT_ID,nonce:"one-time-nonce",sub:"12345678901234567890",email:"test@example.com",email_verified:true,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+300};
 const head=b64(new TextEncoder().encode(JSON.stringify({alg:"RS256",kid:"test-key"})));
 const data=b64(new TextEncoder().encode(JSON.stringify(claims))),signed=head+"."+data;
 const jwt=signed+"."+b64(sign("RSA-SHA256",Buffer.from(signed),privateKey));
 const mock=async()=>({ok:true,json:async()=>({keys:[jwk]})});
 assert.equal((await verifyGoogleIdToken(jwt,"one-time-nonce",mock)).sub,claims.sub);
 await assert.rejects(()=>verifyGoogleIdToken(jwt,"wrong",mock));
 await assert.rejects(()=>verifyGoogleIdToken(signed+"."+b64(new Uint8Array(256)),"one-time-nonce",mock));
});
test("secure cookies and random hashed bearer storage",async()=>{
 const a=random(),b=random();assert.notEqual(a,b);assert.notEqual(a,await hash(a));
 const req=new Request("https://postlain.com",{headers:{cookie:cookie("__Host-postlain_session",a,3600)}});
 assert.equal(readCookie(req,"__Host-postlain_session"),a);
});
