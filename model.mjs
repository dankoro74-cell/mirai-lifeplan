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
export function newYear(state,year,copy){
 if(!validNum(year,1901,2200,true)||state.years[year])throw Error('未登録の年を1901〜2200年で指定してください。');
 const prior=state.years[state.selected],age=prior.baseAge+(year-prior.year);if(!validNum(age,0,99,true))throw Error('年齢が範囲外です。基準年齢を確認してください。');
 let p=blankYear(year,age);
 if(copy){p={...structuredClone(prior),year,baseAge:age,demo:false,theme:prior.nextTheme||prior.theme,summary:'',nextTheme:'',rows:prior.rows.map(r=>({...structuredClone(r),id:id(),review:{status:'未レビュー',actual:'',learning:'',next:''}}))};p.rows.forEach((r,i)=>{if(prior.rows[i].review.next)r.goals[1].action=prior.rows[i].review.next});}
 p.sim.targetAge=Math.max(p.sim.targetAge,age+1);return {...state,selected:year,years:{...state.years,[year]:p}};
}
export function timeResources(age,target,awake){
 if(!validNum(age,0,100,true)||!validNum(target,age,100,true)||!validNum(awake,0,24))throw Error('年齢または1日あたりの活動時間を確認してください。');
 const years=target-age,days=years*365;return {years,months:years*12,days,hours:days*24,awakeHours:days*awake};
}
function validateSim(age,s,strict=true){
 if(!validNum(age,0,99,true)||!s||!validNum(s.targetAge,strict?age+1:1,100,true)||!validNum(s.awakeHours,0,24)||!validNum(s.retireAge,0,100,true))throw Error('試算終了年齢は基準年齢より後、退職年齢は0〜100歳にしてください。');
 for(const key of ['assets','income','expense','pension','retireExpense'])if(!validNum(s[key],0,100000))throw Error('金額は0〜100,000万円の範囲で入力してください。');
 if(!Array.isArray(s.scenarios)||s.scenarios.length!==2)throw Error('比較シナリオが不正です。');
 for(const x of s.scenarios){if(!boundedText(x.name,80)||!x.name.trim()||!validNum(x.startAge,0,100,true)||!validNum(x.endAge,strict?x.startAge:0,100,true)||!validNum(x.incomeDelta,-100000,100000)||!validNum(x.expenseDelta,-100000,100000)||!validNum(x.oneoff,-100000,100000))throw Error('比較プランの名称・年齢・金額を確認してください。');}
}
export function simulate(age,sim){
 validateSim(age,sim);
 return [{name:'現状の見通し',s:null},...sim.scenarios.map(s=>({name:s.name,s}))].map(({name,s})=>{
  let balance=sim.assets;const rows=[{age,income:null,expense:null,net:null,balance,initial:true}];
  for(let a=age+1;a<=sim.targetAge;a++){
   const retired=a>=sim.retireAge,on=s&&a>=s.startAge&&a<=s.endAge;
   const income=12*((retired?sim.pension:sim.income)+(on?s.incomeDelta:0)), expense=12*((retired?sim.retireExpense:sim.expense)+(on?s.expenseDelta:0))+(s&&a===s.startAge?s.oneoff:0);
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
  const ids=new Set();
  for(const r of p.rows){if(!boundedText(r.id,150)||ids.has(r.id)||!categories.includes(r.category)||!boundedText(r.name,100)||!r.goals||!r.review||!statuses.includes(r.review.status)||!['actual','learning','next'].every(k=>boundedText(r.review[k],5000)))throw Error('目標・レビューの形式が不正です。');ids.add(r.id);for(const h of horizons){const g=r.goals[h];if(!g||!boundedText(g.rank,10)||!boundedText(g.vision,5000)||!boundedText(g.action,5000))throw Error('目標の形式が不正です。');}}
  validateSim(p.baseAge,p.sim,false);
 }
 return v;
}
