// Staging only. All assets require an owner session. No public signup.
// PREVIEW_PASSWORD must be a randomly generated secret of at least 32 characters,
// configured as a Cloudflare runtime secret, never in source or build variables.
const encoder=new TextEncoder();
const COOKIE='__Host-mirai-preview';
const maxAge=3600;
const security={
 'Cache-Control':'private, no-store, max-age=0',
 'X-Robots-Tag':'noindex, nofollow, noarchive',
 'X-Content-Type-Options':'nosniff',
 'X-Frame-Options':'DENY',
 'Referrer-Policy':'no-referrer',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
 'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src https://rhadjxkirvrqrnhlrhvf.supabase.co; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
};
function respond(body,status=200,extra={}){return new Response(body,{status,headers:{...security,...extra}})}
// HTML form POSTs under no-referrer serialize Origin as null; keep the exact same-origin POST check.
// Only the login form uses same-origin referrers; authenticated assets retain no-referrer.
function page(message='',status=401){return respond(`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ミライの分岐点 — 限定検証</title><style>body{margin:0;background:#f3f7f7;font-family:system-ui,sans-serif;color:#233c3c;display:grid;place-items:center;min-height:100vh}main{max-width:400px;width:calc(100% - 64px);background:white;border:1px solid #d7e2df;border-radius:12px;padding:28px}h1{font-size:1.4rem}p{font-size:.95rem;line-height:1.6}input,button{box-sizing:border-box;width:100%;padding:12px;margin-top:10px;border:1px solid #9caeac;border-radius:6px;font:inherit}button{background:#166b62;color:white;border:0}label{display:block;font-size:.9rem}</style><main><h1>ミライの分岐点</h1><p>オーナー限定の検証環境です。実際の個人情報・資産情報は入力しないでください。</p><form method="POST" action="/__preview_login"><label>検証用パスワード<input name="password" type="password" autocomplete="current-password" required maxlength="256"></label><button type="submit">検証環境を開く</button></form><p role="status">${message}</p></main></html>`,status,{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'same-origin'})}
function b64(bytes){return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')}
function unb64(s){const raw=atob(s.replaceAll('-','+').replaceAll('_','/').padEnd(Math.ceil(s.length/4)*4,'='));return Uint8Array.from(raw,c=>c.charCodeAt(0))}
async function key(secret){return crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])}
async function equal(a,b){const [da,db]=await Promise.all([crypto.subtle.digest('SHA-256',encoder.encode(a)),crypto.subtle.digest('SHA-256',encoder.encode(b))]);let mismatch=0;const x=new Uint8Array(da),y=new Uint8Array(db);for(let i=0;i<x.length;i++)mismatch|=x[i]^y[i];return mismatch===0}
async function token(secret){const exp=Math.floor(Date.now()/1000)+maxAge,nonce=b64(crypto.getRandomValues(new Uint8Array(16))),data=exp+'.'+nonce;return data+'.'+b64(await crypto.subtle.sign('HMAC',await key(secret),encoder.encode(data)))}
async function valid(request,secret){
 const c=request.headers.get('Cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
 if(!c||!/^\d{10}\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}$/.test(c))return false;
 const [exp,nonce,sig]=c.split('.'),now=Math.floor(Date.now()/1000);
 if(Number(exp)<=now||Number(exp)>now+maxAge)return false;
 try{return await crypto.subtle.verify('HMAC',await key(secret),unb64(sig),encoder.encode(exp+'.'+nonce))}catch{return false}
}
async function readLimited(request){
 if(!request.body)return '';
 const reader=request.body.getReader();let bytes=0,chunks=[];
 while(true){const {value,done}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>2048){await reader.cancel();throw Error('body too large')}chunks.push(value)}
 const combined=new Uint8Array(bytes);let i=0;for(const chunk of chunks){combined.set(chunk,i);i+=chunk.byteLength}return new TextDecoder().decode(combined)
}
function cookie(value,age){return COOKIE+'='+value+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Strict'}
export default {
 async fetch(request,env){
  try{
   const secret=env.PREVIEW_PASSWORD;
   if(typeof secret!=='string'||secret.length<32||secret.length>256)return respond('検証環境は準備中です。',503,{'Content-Type':'text/plain; charset=utf-8'});
   const url=new URL(request.url);
   if(url.protocol!=='https:')return respond('HTTPS required',403);
   if(url.pathname==='/__preview_login'&&request.method==='POST'){
    if(request.headers.get('Origin')!==url.origin||!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded'))return respond('Forbidden',403);
    let p;try{p=new URLSearchParams(await readLimited(request)).get('password')}catch{return respond('Bad request',400)}
    if(!p||p.length>256||!(await equal(p,secret)))return page('パスワードを確認してください。');
    return respond(null,303,{'Location':'/','Set-Cookie':cookie(await token(secret),maxAge)});
   }
   if(url.pathname==='/__preview_logout'&&request.method==='POST'&&request.headers.get('Origin')===url.origin)return respond(null,303,{'Location':'/','Set-Cookie':cookie('',0)});
   if(!(await valid(request,secret)))return request.method==='GET'&&url.pathname==='/'?page():respond('Owner authentication required',401);
   if(!['GET','HEAD'].includes(request.method))return respond('Method not allowed',405);
   if(!['/','/index.html','/styles.css','/app.mjs','/cloud.mjs','/model.mjs'].includes(url.pathname))return respond('Not found',404);
   const r=await env.ASSETS.fetch(request),headers=new Headers(r.headers);
   for(const [k,v] of Object.entries(security))headers.set(k,v);
   return new Response(r.body,{status:r.status,statusText:r.statusText,headers});
  }catch{return respond('検証環境のエラーです。',500)}
 }
}

