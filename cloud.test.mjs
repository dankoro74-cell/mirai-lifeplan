import test from 'node:test';
import assert from 'node:assert/strict';
import {createCloud,PROJECT_URL,PUBLISHABLE_KEY} from './cloud.mjs';
import {sample} from './model.mjs';
const state=sample();
const doc=(revision)=>({payload:state,revision,updated_at:'2026-12-28T00:00:00Z'});
const response=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{'Content-Type':'application/json'}});
test('login, load, create, optimistic update, conflict, logout',async()=>{
 const calls=[];
 const c=createCloud({fetcher:async(url,opt)=>{
  calls.push([url,opt]); const i=calls.length;
  if(i===1)return response({access_token:'mock-session',expires_in:3600});
  if(i===2)return response([]);
  if(i===3)return response([doc(1)],201);
  if(i===4)return response([doc(2)]);
  if(i===5)return response([]);
  if(i===6)return new Response(null,{status:204});
  throw new Error('unexpected request')
 }});
 await assert.rejects(c.load(),/ログイン/);
 await c.signIn('fake@example.invalid','mock-password');
 assert.equal(calls[0][0],PROJECT_URL+'/auth/v1/token?grant_type=password');
 assert.equal(JSON.parse(calls[0][1].body).password,'mock-password');
 assert.equal(calls[0][1].headers.apikey,PUBLISHABLE_KEY);
 assert.equal(await c.load(),null);
 assert.equal(calls[1][1].headers.Authorization,'Bearer mock-session');
 assert.equal((await c.save(state,null)).revision,1);
 assert.equal(calls[2][1].method,'POST');
 assert.deepEqual(Object.keys(JSON.parse(calls[2][1].body)),['payload']);
 assert.equal((await c.save(state,1)).revision,2);
 assert.equal(calls[3][1].method,'PATCH');
 assert.ok(calls[3][0].endsWith('&revision=eq.1'));
 await assert.rejects(c.save(state,1),/競合/);
 await c.logout();
 await assert.rejects(c.load(),/ログイン/);
 assert.equal(calls.length,6);
});
test('invalid payload and revision rejected before sending',async()=>{
 let n=0;const c=createCloud({fetcher:async()=>{n++;return response({access_token:'mock-session',expires_in:3600})}});
 await c.signIn('fake@example.invalid','fake');
 await assert.rejects(c.save({},null),/バックアップ/);
 await assert.rejects(c.save(state,0),/更新番号/);
 assert.equal(n,1);
});
test('authentication error prevents access',async()=>{
 const c=createCloud({fetcher:async()=>response({},401)});
 await assert.rejects(c.signIn('fake@example.invalid','invalid'),/認証/);
 await assert.rejects(c.load(),/ログイン/);
});
