import html from './index.html'
const key='latest.apk'
const headers={
 'Cache-Control':'no-store, max-age=0',
 'Strict-Transport-Security':'max-age=31536000; includeSubDomains; preload',
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'no-referrer',
 'X-Frame-Options':'DENY',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
}
const csp="default-src 'none'; img-src https://postlain.com; style-src '{{STYLE_CSP}}'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests"
const robots="User-agent: *\nAllow: /\nSitemap: https://finance.postlain.com/sitemap.xml\n"
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://finance.postlain.com/</loc></url></urlset>\n'
export default {async fetch(req,env){
 const path=new URL(req.url).pathname
 if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405,headers})
 if(path==='/robots.txt')return new Response(req.method==='HEAD'?null:robots,{headers:{...headers,'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=3600'}})
 if(path==='/sitemap.xml')return new Response(req.method==='HEAD'?null:sitemap,{headers:{...headers,'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=3600'}})
 const apk=['/download','/download/','/latest.apk'].includes(path)||/^\/POSTLAIN-(?:Finance|Life)-[0-9.]+\.apk$/.test(path)
 if(!apk && path!=='/' && path!=='/latest.json')return new Response(null,{status:404,headers})
 const file=apk&&req.method==='GET'?await env.FILES.get(key):await env.FILES.head(key)
 if(!file)return new Response('Đang cập nhật',{status:503,headers})
 const {version,versionCode,sha256}=file.customMetadata
 const data={version,versionCode:Number(versionCode??file.customMetadata.versioncode),package:'com.postlain.finance.family',size:file.size,sha256,url:'https://finance.postlain.com/download'}
 if(apk)return new Response(req.method==='HEAD'?null:file.body,{headers:{...headers,'Content-Type':'application/vnd.android.package-archive','Content-Disposition':'attachment; filename="POSTLAIN-Life-'+version+'.apk"','Content-Length':String(file.size),'X-Postlain-Sha256':sha256}})
 if(path==='/latest.json')return Response.json(data,{headers})
 const page=html.replaceAll('{{VERSION}}',version).replaceAll('{{SIZE}}',(file.size/1e6).toFixed(1).replace('.',','))
 return new Response(req.method==='HEAD'?null:page,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':csp}})
}}
