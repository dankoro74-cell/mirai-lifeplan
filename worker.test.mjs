import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
const origin='https://staging.example.invalid', password='mock-test-only-not-a-real-secret-xyz-721';
let hits=0;const env={PREVIEW_PASSWORD:password,ASSETS:{fetch:async()=>{hits++;return new Response('APP')}}};
const req=(path,options)=>new Request(origin+path,options);
const login=(p,from=origin)=>worker.fetch(req('/__preview_login',{method:'POST',headers:{Origin:from,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({password:p})}),env);
test('fail closed, all assets protected, bad origin and password rejected',async()=>{
 assert.equal((await worker.fetch(req('/'),{})).status,503);
 for(const path of ['/','/index.html','/cloud.mjs','/app.mjs','/styles.css','/model.mjs'])assert.equal((await worker.fetch(req(path),env)).status,401)
 assert.equal((await login('wrong')).status,401);
 assert.equal((await login(password,'https://other.invalid')).status,403);
 assert.equal(hits,0);
});
test('valid session, non-cacheable responses, forged and rotated session rejected',async()=>{
 const r=await login(password);assert.equal(r.status,303);
 const sc=r.headers.get('Set-Cookie');assert.match(sc,/Secure; HttpOnly; SameSite=Strict/);
 const c=sc.split(';')[0];const ok=await worker.fetch(req('/app.mjs',{headers:{Cookie:c}}),env);
 assert.equal(await ok.text(),'APP');assert.match(ok.headers.get('Cache-Control'),/no-store/);assert.equal(ok.headers.get('X-Robots-Tag'),'noindex, nofollow, noarchive');
 const forged=c.slice(0,-1)+(c.endsWith('A')?'Q':'A');
 assert.equal((await worker.fetch(req('/app.mjs',{headers:{Cookie:forged}}),env)).status,401);
 assert.equal((await worker.fetch(req('/app.mjs',{headers:{Cookie:c}}),{...env,PREVIEW_PASSWORD:password+'-rotated'})).status,401);
 assert.equal((await worker.fetch(req('/202612280001_lifeplan_documents.sql',{headers:{Cookie:c}}),env)).status,404);
});

test('login form sends a same-origin referrer policy without weakening origin validation',async()=>{
 const start=await worker.fetch(req('/'),env);
 assert.equal(start.status,401);
 assert.equal(start.headers.get('Referrer-Policy'),'same-origin');
 assert.match(start.headers.get('Content-Security-Policy'),/form-action 'self'/);
 const bad=await login('wrong');assert.equal(bad.status,401);assert.equal(bad.headers.get('Referrer-Policy'),'same-origin');
 assert.equal((await login(password,'null')).status,403);
 const noOrigin=await worker.fetch(req('/__preview_login',{method:'POST',body:new URLSearchParams({password})}),env);
 assert.equal(noOrigin.status,403);
 const ok=await login(password);assert.equal(ok.status,303);
 const session=ok.headers.get('Set-Cookie').split(';')[0];
 const asset=await worker.fetch(req('/index.html',{headers:{Cookie:session}}),env);
 assert.equal(asset.status,200);assert.equal(asset.headers.get('Referrer-Policy'),'no-referrer');
});
