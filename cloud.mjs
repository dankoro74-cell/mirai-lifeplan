import {validateBackup} from './model.mjs';
export const PROJECT_URL='https://rhadjxkirvrqrnhlrhvf.supabase.co';
export const PUBLISHABLE_KEY='sb_publishable_cnRRyn5qbJ0NOgKPdD6Bkw_ck8YdfLq';
export class CloudError extends Error { constructor(message,status=0){super(message);this.status=status;} }
export function createCloud({fetcher=globalThis.fetch}={}){
 let token=null, expiration=0;
 const ensure=()=>{if(!token||Date.now()>=expiration)throw new CloudError('ログインの有効期限が切れました。バックアップを取得してから再ログインしてください。',401)};
 async function req(path,{method='GET',body,auth=true,prefer}={}){
  if(auth)ensure();
  const headers={apikey:PUBLISHABLE_KEY,Accept:'application/json'};
  if(auth)headers.Authorization='Bearer '+token;
  else headers.Authorization='Bearer '+PUBLISHABLE_KEY;
  if(body!==undefined)headers['Content-Type']='application/json';
  if(prefer)headers.Prefer=prefer;
  let response;
  try{response=await fetcher(PROJECT_URL+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)})}
  catch{throw new CloudError('通信できませんでした。接続を確認して再試行してください。')}
  if(!response.ok){
   const msg=response.status===401?'認証に失敗したか、ログイン期限が切れました。':response.status===403?'アクセス権限がありません。':response.status===409?'他の端末で保存された可能性があります。再読み込みして確認してください。':response.status===429?'しばらく待ってから再試行してください。':'処理に失敗しました。時間を置いて再試行してください。';
   throw new CloudError(msg,response.status);
  }
  if(response.status===204)return null;
  const raw=await response.text();return raw?JSON.parse(raw):null;
 }
 const table='/rest/v1/lifeplan_documents';
 const select='select=payload,revision,updated_at';
 function document(raw){
  if(!raw||!Number.isSafeInteger(raw.revision)||raw.revision<1||typeof raw.updated_at!=='string')throw new CloudError('保存データの形式を確認できませんでした。');
  return {payload:validateBackup(raw.payload),revision:raw.revision,updated_at:raw.updated_at};
 }
 function bodyFor(state){
  const payload=validateBackup(state);
  if(new TextEncoder().encode(JSON.stringify(payload)).length>4_500_000)throw new CloudError('保存可能な容量を超えています。バックアップを取得してください。');
  return {payload};
 }
 return {
  async signIn(email,password){
   token=null;expiration=0;
   const data=await req('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password},auth:false});
   if(!data||typeof data.access_token!=='string'||!Number.isFinite(data.expires_in)||data.expires_in<=0)throw new CloudError('認証結果を確認できませんでした。');
   token=data.access_token;expiration=Date.now()+data.expires_in*1000-5000;
  },
  async logout(){
   try{if(token&&Date.now()<expiration)await req('/auth/v1/logout?scope=local',{method:'POST'});}finally{token=null;expiration=0;}
  },
  clear(){token=null;expiration=0},
  async load(){
   const rows=await req(table+'?'+select);
   if(!Array.isArray(rows)||rows.length>1)throw new CloudError('予期しない保存結果です。');
   return rows.length?document(rows[0]):null;
  },
  async save(state,revision){
   const body=bodyFor(state);
   if(revision!==null&&(!Number.isSafeInteger(revision)||revision<1))throw new CloudError('更新番号が不正です。再読み込みしてください。');
   const rows=await req(table+'?'+select+(revision===null?'':'&revision=eq.'+revision),{method:revision===null?'POST':'PATCH',body,prefer:'return=representation'});
   if(!Array.isArray(rows)||rows.length!==1)throw new CloudError('他の端末の変更と競合しました。変更をバックアップして再読み込みしてください。',409);
   return document(rows[0]);
  }
 }
}
