import html from './index.html'
const key='latest.apk'
const headers={'Cache-Control':'no-store, max-age=0','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'}
export default {async fetch(req,env){
 const path=new URL(req.url).pathname
 if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405})
 const apk=['/download','/download/','/latest.apk'].includes(path)||/^\/POSTLAIN-(?:Finance|Life)-[0-9.]+\.apk$/.test(path)
 if(!apk && path!=='/' && path!=='/latest.json')return new Response(null,{status:404})
 const file=apk&&req.method==='GET'?await env.FILES.get(key):await env.FILES.head(key)
 if(!file)return new Response('Đang cập nhật',{status:503,headers})
 const {version,versionCode,sha256}=file.customMetadata
 const data={version,versionCode:Number(versionCode??file.customMetadata.versioncode),package:'com.postlain.finance.family',size:file.size,sha256,url:'https://finance.postlain.com/download'}
 if(apk)return new Response(req.method==='HEAD'?null:file.body,{headers:{...headers,'Content-Type':'application/vnd.android.package-archive','Content-Disposition':'attachment; filename="POSTLAIN-Life-'+version+'.apk"','Content-Length':String(file.size)}})
 if(path==='/latest.json')return Response.json(data,{headers})
 return new Response(html.replaceAll('{{VERSION}}',version).replaceAll('{{SIZE}}',(file.size/1e6).toFixed(1).replace('.',',')).replaceAll('{{SHA}}',sha256).replaceAll('{{STATUS}}',Number(versionCode??file.customMetadata.versioncode)>=26?'Life 3 đã phát hành':'Life 3 đang kiểm thử · APK hiện tại là Finance 2'),{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; img-src https://postlain.com; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}})
}}
