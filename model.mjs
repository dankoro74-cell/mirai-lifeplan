export const horizons=[1,3,10,20];
export const categories=['個人','家庭','会社'];
export const statuses=['未レビュー','達成','一部達成','未達成','見直し'];
export const categoryExamples={個人:['健康・心','友人・社会','住居・財産','趣味・教養','資格・学習'],家庭:['パートナー','親・家族','子ども','暮らし'],会社:['仕事・使命','収入','専門性','事業','役割']};
const boundedText=(v,n=1000)=>typeof v==='string'&&v.length<=n;
const validNum=(v,lo,hi,int=false)=>typeof v==='number'&&Number.isFinite(v)&&v>=lo&&v<=hi&&(!int||Number.isInteger(v));
export function id(){return globalThis.crypto?.randomUUID?.()??Math.random().toString(36).slice(2)+Date.now()}
export function blankRow(category='個人',name='新しい項目'){
 return {id:id(),category,name,goals:Object.fromEntries(horizons.map(h=>[h,{rank:'',vision:'',action:''}])),review:{status:'未レビュー',actual:'',learning:'',next:''}};
}
export function defaultSim(){return {targetAge:85,awakeHours:16,assets:300,income:35,expense:27,retireAge:65,pension:18,retireExpense:22,scenarios:[
 {name:'副業を始める',startAge:34,endAge:64,incomeDelta:5,expenseDelta:1,oneoff:20},
 {name:'暮らしを変える',startAge:36,endAge:60,incomeDelta:0,expenseDelta:5,oneoff:120}
]}}
export function blankYear(year,baseAge){const sim=defaultSim();sim.targetAge=Math.max(sim.targetAge,baseAge+1);return {year,baseAge,theme:'',rows:categories.map(c=>blankRow(c,categoryExamples[c][0])),summary:'',nextTheme:'',sim,demo:false}}
export function sample(){
 const p=blankYear(2027,32);p.demo=true;p.theme='自分で選べる暮らしと働き方をつくる（架空の記入例）';
 const examples=[
 ['個人','健康・生活',['生活リズムを整える','無理なく運動を続ける','体力と健康を保つ','自分らしく元気に暮らす'],['週に2回、体を動かす','習慣を記録し見直す','年1回、生活習慣を棚卸し','自分に合う習慣を選ぶ']],
 ['個人','学び・趣味',['興味のある分野を学ぶ','新しい趣味を楽しむ','学んだことを人に伝える','好奇心を持ち続ける'],['毎月、学びの時間を確保','作品や学習記録を残す','得意分野をまとめる','新しい体験を年に一つ']],
 ['家庭','パートナー・家族',['大切な人との時間を増やす','今後の暮らしを話し合う','お互いの選択を支え合う','家族との関係を大切にする'],['月に1回、予定を話し合う','暮らしの希望を整理する','定期的に目標を共有する','年に一度振り返る']],
 ['家庭','住まい・将来',['暮らしたい場所を整理する','住居の選択肢を検討する','暮らしやすい住環境をつくる','変化に合わせ住まいを見直す'],['希望条件をリスト化','情報を集め比較する','家計と暮らしのバランスを見直す','生活の変化を確認する']],
 ['会社','仕事・役割',['得意な仕事を増やす','自分の専門性を明確にする','働き方の選択肢を増やす','自分らしい仕事を続ける'],['月に1回仕事を振り返る','実績を整理する','新しい挑戦を試す','働く時間を再検討する']],
 ['会社','事業・収入',['小さな事業を検証する','継続的な収益源を育てる','収入源を複数持つ','無理のない働き方を選ぶ'],['顧客の悩みを確認する','検証と改善を続ける','収支と時間を定期的に確認','価値提供の方法を見直す']]
 ];
 p.rows=examples.map(([category,name,visions,actions],i)=>{const r=blankRow(category,name);horizons.forEach((h,j)=>r.goals[h]={rank:j===0?String((i%2)+1):'',vision:visions[j],action:actions[j]});return r});
 return {schema:1,selected:2027,years:{2027:p}};
}
// Existing documents omit targetYears; their original dates remain valid.
export function goalYear(p,h){return p.targetYears?.[h]??p.year+h-1}
export function goalLabel(p,h){return (goalYear(p,h)-p.year+1)+'年後'}
export function topActions(p){
 return p.rows.filter(r=>r.goals[1].action.trim()).map((r,i)=>({r,i,rank:/^[1-9]\d*$/.test(r.goals[1].rank)?Number(r.goals[1].rank):Infinity})).sort((a,b)=>a.rank-b.rank||a.i-b.i).slice(0,3).map(({r})=>r);
}
export const draftTopics=[
 ['health','個人','健康・生活','自分に合う生活リズムを整える','睡眠・運動・休息について、無理なく続けられる習慣を1つ決める','健康を支える習慣を続ける','暮らしの変化に合わせた健康習慣を持つ','自分らしく元気に生活する'],
 ['learning','個人','学び・趣味','興味のある分野を学び始める','学びたいことを1つ選び、週に使える時間を確認する','学んだことを形にする','楽しみや得意分野を広げる','好奇心を持ち続ける'],
 ['money','個人','家計・資産','自分の家計を把握する','収入・固定費・貯蓄を整理し、毎月確認する','生活に必要な備えを具体化する','家計と生活の選択肢を定期的に見直す','無理のない生活を選べる状態を目指す'],
 ['partner','家庭','パートナー・結婚','大切な人と希望を言葉にする','結婚や将来の暮らしについて、相手の希望を聞く機会をつくる','お互いが納得できる生活を考える','お互いの変化を支え合う','大切な人との関係を育てる'],
 ['home','家庭','住まい','暮らしたい場所・条件を明確にする','住まいの希望条件と予算の前提を整理する','住まいの選択肢を比較し判断する','生活に合った住環境を整える','状況に合わせて住まいを見直す'],
 ['family','家庭','家族との時間','家族との時間を大切にする','家族と今後の予定や希望を話し合う','無理なく支え合う関係をつくる','家族の変化に対応できる状態を目指す','大切な関係を保つ'],
 ['career','会社','仕事・キャリア','今後の働き方を整理する','得意な仕事・希望する役割・学びたいことを棚卸しする','納得できる専門性や役割を育てる','働き方を選べる状態を目指す','自分に合った働き方を続ける'],
 ['business','会社','副業・独立','小さく事業の仮説を試す','解決したい悩みを1つ選び、利用者候補の声を確認する','検証結果から継続できる事業を考える','時間と収支を見直しながら仕事を選ぶ','持続できる価値提供の形を考える']
];
export function makeDraft(topicIds,theme=''){
 if(!Array.isArray(topicIds)||topicIds.length<1||topicIds.length>3||new Set(topicIds).size!==topicIds.length||!boundedText(theme,5000))throw Error('大切にしたいことを1〜3件選んでください。');
 const chosen=topicIds.map(k=>draftTopics.find(t=>t[0]===k));if(chosen.some(t=>!t))throw Error('選択内容を確認してください。');
 return {theme:theme.trim()||chosen.map(t=>t[2]).join('・')+'を大切にする',rows:chosen.map((t,i)=>{const r=blankRow(t[1],t[2]);[t[3],t[5],t[6],t[7]].forEach((vision,j)=>r.goals[horizons[j]]={rank:j===0?String(i+1):'',vision,action:j===0?t[4]:''});return r})};
}
// AI replies are only text data. Never accept IDs, reviews, account data or arbitrary fields.
export function parseDraft(raw){
 if(typeof raw!=='string'||raw.length>40000)throw Error('回答は40,000文字以内で貼り付けてください。');
 let d;try{d=JSON.parse(raw.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i,'$1'))}catch{throw Error('JSON形式の回答を貼り付けてください。')}
 if(!d||!boundedText(d.theme,5000)||!Array.isArray(d.rows)||d.rows.length<1||d.rows.length>3)throw Error('テーマと1〜3件の目標が必要です。');
 return {theme:d.theme,rows:d.rows.map((x,i)=>{if(!x||!categories.includes(x.category)||!boundedText(x.name,100)||!x.name.trim()||!x.goals)throw Error('目標の領域・項目名を確認してください。');const r=blankRow(x.category,x.name);for(const h of horizons){const g=x.goals[h];if(!g||!boundedText(g.vision,5000)||!boundedText(g.action,5000))throw Error('各期間のありたい姿と行動計画が必要です。');r.goals[h]={rank:h===1?String(i+1):'',vision:g.vision,action:g.action}}return r})};
}
export function applyDraft(p,d,replace=false){
 if(!d||!boundedText(d.theme,5000)||!Array.isArray(d.rows)||d.rows.length<1||d.rows.length>3)throw Error('下書きを確認してください。');
 if(replace&&!p.demo&&p.rows.some(r=>r.review.status!=='未レビュー'||['actual','learning','next'].some(k=>r.review[k].trim())||horizons.some(h=>Object.values(r.goals[h]).some(v=>v.trim()))))throw Error('記入済みの記録は置き換えられません。目標を追加してください。');
 const rows=replace?d.rows:[...p.rows,...d.rows];if(rows.length>80)throw Error('1年度に80項目まで登録できます。');
 return {...p,theme:replace||!p.theme.trim()?d.theme:p.theme,rows,demo:p.demo&&!replace};
}
export function newYear(state,year,copy){
 if(!validNum(year,1901,2200,true)||state.years[year])throw Error('未登録の年を1901〜2200年で指定してください。');
 const prior=state.years[state.selected],age=prior.baseAge+(year-prior.year);if(!validNum(age,0,99,true))throw Error('年齢が範囲外です。基準年齢を確認してください。');
 let p=blankYear(year,age);
 if(copy){p={...structuredClone(prior),year,baseAge:age,demo:false,theme:prior.nextTheme||prior.theme,summary:'',nextTheme:'',rows:prior.rows.map(r=>({...structuredClone(r),id:id(),review:{status:'未レビュー',actual:'',learning:'',next:''}}))};const future=horizons.slice(1).map(h=>goalYear(prior,h)).filter(y=>y>year);
 // Keep all existing future milestones; fill available slots with new dates.
 for(const h of horizons.slice(1)){const y=year+h-1;if(future.length<3&&!future.includes(y))future.push(y)}
 while(future.length<3)future.push(Math.max(year,...future)+1);
 future.sort((a,b)=>a-b);p.targetYears={1:year,3:future[0],10:future[1],20:future[2]};
 delete p.checkIns;
 p.rows.forEach((r,i)=>{for(const h of horizons.slice(1)){const oldH=horizons.slice(1).find(k=>goalYear(prior,k)===p.targetYears[h]);r.goals[h]=oldH?structuredClone(prior.rows[i].goals[oldH]):{rank:'',vision:'',action:''}};const due=horizons.slice(1).find(h=>goalYear(prior,h)===year);if(due){const g=prior.rows[i].goals[due];if(g.vision.trim())r.goals[1].vision=g.vision;if(g.action.trim())r.goals[1].action=g.action}if(prior.rows[i].review.next)r.goals[1].action=prior.rows[i].review.next});}
 p.sim.targetAge=Math.max(p.sim.targetAge,age+1);return {...state,selected:year,years:{...state.years,[year]:p}};
}
export function timeResources(age,target,awake){
 if(!validNum(age,0,100,true)||!validNum(target,age,100,true)||!validNum(awake,0,24))throw Error('年齢または1日あたりの活動時間を確認してください。');
 const years=target-age,days=years*365;return {years,months:years*12,days,hours:days*24,awakeHours:days*awake};
}
export const eventTypes=['結婚','住宅購入','転職','副業・独立','子育て','その他'];
export function scenarioEvents(s){return s.events??[{name:s.name,startAge:s.startAge,endAge:s.endAge,incomeDelta:s.incomeDelta,expenseDelta:s.expenseDelta,oneoff:s.oneoff}]}
export function newEvent(type,age){if(!eventTypes.includes(type)||!validNum(age,0,99,true))throw Error('イベントを選択してください。');return {name:type,startAge:age+1,endAge:age+1,incomeDelta:0,expenseDelta:0,oneoff:0}}
function validateSim(age,s,strict=true){
 if(!validNum(age,0,99,true)||!s||!validNum(s.targetAge,strict?age+1:1,100,true)||!validNum(s.awakeHours,0,24)||!validNum(s.retireAge,0,100,true))throw Error('試算終了年齢は基準年齢より後、退職年齢は0〜100歳にしてください。');
 for(const key of ['assets','income','expense','pension','retireExpense'])if(!validNum(s[key],0,100000))throw Error('金額は0〜100,000万円の範囲で入力してください。');
 if(!Array.isArray(s.scenarios)||s.scenarios.length!==2)throw Error('比較シナリオが不正です。');
 for(const sc of s.scenarios){if(!boundedText(sc.name,80)||!sc.name.trim()||(sc.events!==undefined&&(!Array.isArray(sc.events)||sc.events.length>8)))throw Error('比較プランとイベントの数を確認してください。');for(const x of scenarioEvents(sc)){if(!boundedText(x.name,80)||!x.name.trim()||!validNum(x.startAge,0,100,true)||!validNum(x.endAge,strict?x.startAge:0,100,true)||!validNum(x.incomeDelta,-100000,100000)||!validNum(x.expenseDelta,-100000,100000)||!validNum(x.oneoff,-100000,100000))throw Error('比較プランの名称・年齢・金額を確認してください。');}}
}
export function simulate(age,sim){
 validateSim(age,sim);
 return [{name:'現状の見通し',s:null},...sim.scenarios.map(s=>({name:s.name,s}))].map(({name,s})=>{
  let balance=sim.assets;const rows=[{age,income:null,expense:null,net:null,balance,initial:true}];
  for(let a=age+1;a<=sim.targetAge;a++){
   const retired=a>=sim.retireAge,events=s?scenarioEvents(s):[],active=events.filter(e=>a>=e.startAge&&a<=e.endAge);
   const income=12*((retired?sim.pension:sim.income)+active.reduce((v,e)=>v+e.incomeDelta,0)),expense=12*((retired?sim.retireExpense:sim.expense)+active.reduce((v,e)=>v+e.expenseDelta,0))+events.filter(e=>a===e.startAge).reduce((v,e)=>v+e.oneoff,0);
   if(income<0||expense<0)throw Error(name+'：'+a+'歳の年間収入または支出がマイナスです。差額を見直してください。');
   const net=income-expense;balance+=net;rows.push({age:a,income,expense,net,balance});
  }
  return {name,rows,end:rows.at(-1).balance,firstDeficit:rows.find(r=>r.balance<0)?.age??null};
 });
}
export function reviewCounts(p){const counts=Object.fromEntries(statuses.map(s=>[s,0]));for(const r of p.rows)counts[r.review.status]++;return {counts,reviewed:p.rows.length-counts['未レビュー'],total:p.rows.length}}
export function validateBackup(v){
 if(!v||v.schema!==1||!v.years||typeof v.years!=='object'||Array.isArray(v.years)||!validNum(v.selected,1901,2200,true)||!v.years[v.selected]||Object.keys(v.years).length>100)throw Error('ライフプランのバックアップ形式ではありません。');
 for(const [k,p] of Object.entries(v.years)){
  if(String(p?.year)!==k||!validNum(p.year,1901,2200,true)||!validNum(p.baseAge,0,99,true)||!boundedText(p.theme,5000)||!boundedText(p.summary,5000)||!boundedText(p.nextTheme,5000)||typeof p.demo!=='boolean'||!Array.isArray(p.rows)||p.rows.length>80)throw Error('年度データが不正です。');
  if(p.targetYears!==undefined&&(!p.targetYears||horizons.some((h,i)=>!validNum(p.targetYears[h],p.year,2300,true)||(i>0&&p.targetYears[h]<=p.targetYears[horizons[i-1]]))||p.targetYears[1]!==p.year))throw Error('目標年の形式が不正です。');
  if(p.checkIns!==undefined&&(!p.checkIns||typeof p.checkIns!=='object'||Array.isArray(p.checkIns)||Object.entries(p.checkIns).some(([k,v])=>!['1','2','3','4'].includes(k)||!v||!['progress','learning','next'].every(f=>boundedText(v[f],5000)))))throw Error('四半期レビューの形式が不正です。');
  const ids=new Set();
  for(const r of p.rows){if(!boundedText(r.id,150)||ids.has(r.id)||!categories.includes(r.category)||!boundedText(r.name,100)||!r.goals||!r.review||!statuses.includes(r.review.status)||!['actual','learning','next'].every(k=>boundedText(r.review[k],5000)))throw Error('目標・レビューの形式が不正です。');ids.add(r.id);for(const h of horizons){const g=r.goals[h];if(!g||!boundedText(g.rank,10)||!boundedText(g.vision,5000)||!boundedText(g.action,5000))throw Error('目標の形式が不正です。');}}
  validateSim(p.baseAge,p.sim,false);
 }
 return v;
}
