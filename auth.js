import {backups} from './backups.js'
const html=(body,status=200)=>new Response(body,{status,headers:{'Content-Type':'text/html; charset=utf-8'}})
function login(message=''){
 return html(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/webp-health-48.png"><link rel="apple-touch-icon" href="/webp-health-180.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="apple-mobile-web-app-title" content="WebP Health"><title>WebP Health | Private</title>
 <style>body{background:linear-gradient(125deg,#201461,#4733df 55%,#ff997c);color:white;display:grid;place-items:center;margin:0;min-height:100svh;font:16px system-ui}form{box-sizing:border-box;width:min(400px,92vw);padding:34px;background:white;color:#171934;border:1px solid #dfdbff;border-radius:26px}small{color:#4934cf;letter-spacing:3px}input,button{box-sizing:border-box;width:100%;padding:14px;border-radius:12px;font:inherit;border:1px solid #456278;background:#f4f5fb;color:#191935;margin-top:12px}button{background:#4434df;color:white;font-weight:700;cursor:pointer}</style>
 <form method=post action="/login"><img alt="" width="90" height="90" style="display:block;margin:auto" src="/webp-health-180.png"><h1 style="text-align:center;margin:6px 0 22px">WebP Health</h1><label>Site password<input name=password required type=password autocomplete=current-password></label><button>Sign in →</button>${message}</form>`,message?401:200)
}
async function mac(secret,value){
 const bytes=new TextEncoder()
 const key=await crypto.subtle.importKey('raw',bytes.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
 return new Uint8Array(await crypto.subtle.sign('HMAC',key,bytes.encode(value)))
}
function equal(a,b){let diff=a.length^b.length;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0}
async function route(req,env){
 const u=new URL(req.url),path=u.pathname,secret=env.SITE_PASSWORD
 if(['/sw.js','/manifest.webmanifest','/webp-health-48.png','/webp-health-180.png','/webp-health-192.png','/webp-health-512.png'].includes(path))return env.ASSETS.fetch(req)
 if(!secret||secret.length<20)return html('Private site locked. Configure SITE_PASSWORD.',503)
 const local=['127.0.0.1','localhost'].includes(u.hostname)&&u.protocol==='http:'
 const name=local?'bwlocal':'__Host-bw'
 function redirect(token,ttl){
  return new Response(null,{status:303,headers:{Location:'/','Set-Cookie':name+'='+token+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+ttl+(local?'':'; Secure')}})
 }
 if(req.method==='POST'){
  if(req.headers.get('Origin')!==u.origin)return new Response(null,{status:403})
  if(path==='/logout')return redirect('',0)
  if(path==='/login'){
   const input=(await req.formData().catch(()=>null))?.get('password')
   if(typeof input!=='string'||!equal(await mac(secret,'pw:'+input),await mac(secret,'pw:'+secret)))return login('<p>Incorrect password.</p>')
   const expires=Date.now()+86400000
   return redirect(expires+'.'+btoa(String.fromCharCode(...await mac(secret,'session:'+expires))),86400)
  }
 }
 const token=(req.headers.get('cookie')||'').split(/;\s*/).find(s=>s.startsWith(name+'='))?.slice(name.length+1)||''
 const [expires,sig]=token.split('.')
 let ok=false
 if(+expires>Date.now()&&sig?.length===44){
  try{ok=equal(await mac(secret,'session:'+expires),Uint8Array.from(atob(sig),c=>c.charCodeAt(0)))}catch{}
 }
 if(!ok)return path==='/'?login():Response.json({error:'Sign in again by reloading the page.'},{status:401})
 if(path==='/api/backups')return backups(req,env.BACKUPS)
 return env.ASSETS.fetch(req)
}
export async function secure(req,env){
 const response=await route(req,env)
 const out=new Response(response.body,response)
 out.headers.set('Cache-Control','private, no-store')
 out.headers.set('Referrer-Policy','same-origin')
 out.headers.set('X-Content-Type-Options','nosniff')
 out.headers.set('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 return out
}

