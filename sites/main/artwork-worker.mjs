const providers=[
["apple", "https://itunes.apple.com/lookup?id=6798546035&country=us", d=>d.results?.find(x=>match(x.collectionName||x.trackName,x.artistName))?.artworkUrl100?.replace("100x100","600x600")],
["deezer","https://api.deezer.com/search?q="+encodeURIComponent("PostLain Cũng Không Biết"),d=>d.data?.find(x=>match(x.title,x.artist?.name))?.album?.cover_big]
];
function match(t,a){const n=s=>String(s||"").normalize("NFC").toLowerCase();return n(t).includes("cũng không biết")&&n(a).includes("postlain")}
function allowed(s){try{const u=new URL(s);return u.protocol==="https:"&&/(^|\.)mzstatic\.com$|(^|\.)dzcdn\.net$|^i\.scdn\.co$/.test(u.hostname)}catch{return false}}
export default {async fetch(request,env,ctx){
const u=new URL(request.url);
if(u.pathname==="/lostpain"||u.pathname.startsWith("/lostpain/")){
 return new Response(null,{status:301,headers:{"Location":"https://lostpain.postlain.com/","Cache-Control":"no-cache"}});
}
if(u.pathname==="/id"||u.pathname.startsWith("/id/")){
 try{
  const notFoundRes=await env.ASSETS.fetch(new Request(new URL("/404.html",u.origin),{method:"GET",headers:request.headers}));
  if(notFoundRes.ok){
   return new Response(notFoundRes.body,{status:404,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-cache","X-Content-Type-Options":"nosniff"}});
  }
 }catch{}
 return new Response("Not Found",{status:404,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-cache","X-Content-Type-Options":"nosniff"}});
}
if(u.pathname!=="/api/artwork/current"){
 const response=await env.ASSETS.fetch(request);
 if(request.method!=="GET"||!response.ok||!["/","/index.html","/about","/about/","/about/index.html"].includes(u.pathname))return response;
 const headers=new Headers(response.headers);headers.set("Cache-Control","no-cache");
 return new Response(response.body,{status:response.status,headers});
}
if(request.method!=="GET")return new Response(null,{status:405});
const key=new Request(u.origin+u.pathname);const cache=caches.default;const hit=await cache.match(key);if(hit)return hit;
for(const [source,url,extract] of providers){try{const res=await fetch(url,{signal:AbortSignal.timeout(4500)});if(!res.ok)continue;const artwork=extract(await res.json());if(!allowed(artwork))continue;const response=Response.json({artwork,source},{headers:{"Cache-Control":"public, max-age=21600","X-Content-Type-Options":"nosniff"}});ctx.waitUntil(cache.put(key,response.clone()));return response}catch{}}
return Response.json({artwork:null},{status:503,headers:{"Cache-Control":"no-store"}});
}};
