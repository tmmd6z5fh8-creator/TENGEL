// レースの きまり（まさちゃんの レースの アプリ TENGER_Race の skills.js）：脚質・スイッチ・メーターの 確率と、8つの 乱数から 決まる 枠番・発動・1着。
//   トレーニングセンター（tc_run.js）と レースの 画面（tc_race.html）が 同じ ものを 使う ＝ ポイントは トレーニングセンターが 自分で 計算して わたす（レースの 画面の 言う ことを うのみに しない）
//   かえた 所：馬の 毛の 色（coat）を プロフィールに 足した（まさちゃん 2026/12/29 08:33「6.は馬が切り替わるたびに、合わせて入れ替わっていく」）
const tengerSkills=(()=>{
 'use strict';
 const styles=Object.freeze(['逃げ','先行','差し','追込']);
 const coats=Object.freeze(['茶色','黒','白','月毛','ぶち柄']);
 const rates=Object.freeze({
   bond:[[30,2],[20,4],[10,6]], training:[[15,3],[10,4],[5,5]],
   meter:[null,10,8,6,4], victory:[null,3,3,2,2]
 });
 function check(b,field){if(!b)throw new TypeError('Invalid '+field)}
 function id(v){return typeof v==='string'&&/^[a-zA-Z0-9_.:-]{1,96}$/.test(v)}
 function profile(p){
   check(p&&id(p.horseId),'horseId');
   for(const k of ['bond','training'])check(Number.isSafeInteger(p[k])&&p[k]>=0,k);
   check(Array.isArray(p.meters)&&p.meters.length===4&&
     Array.from(p.meters).every(n=>Number.isInteger(n)&&n>=0&&n<=4),'meters');
   const name=p.name===undefined?'テンゲルスター':p.name;
   check(typeof name==='string'&&name.trim()&&Array.from(name.trim()).length<=16&&!/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069\ud800-\udfff]/u.test(name)&&/[^\s\u200b-\u200f\u2060]/u.test(name),'name');
   const coat=p.coat===undefined?coats[0]:p.coat;
   check(coats.includes(coat),'coat');
   return Object.freeze({horseId:p.horseId,name:name.trim(),coat,bond:p.bond,training:p.training,meters:Object.freeze([...p.meters])});
 }
 const tier=(table,n)=>table.find(([min])=>n>=min)?.[1]??null;
 function evaluate(p,frame,rng=Math.random){
   p=profile(p);
   check(Number.isInteger(frame)&&frame>0&&frame<=8,'frame');
   const matchedStyle=(frame-1)>>1,level=p.meters[matchedStyle];
   const best=Math.max(...p.meters);
   const ties=styles.map((s,i)=>i).filter(i=>p.meters[i]===best);
   // Fixed, independent slots. All three effects use the original pre-draw meters.
   const [bChoice,bRoll,tChoice,tRoll,mRoll,mWin]=Array.from({length:6},()=>rng());
   function effect(label,style,d,roll,win=true){
     const active=style!==null&&d!==null&&roll<1/d;
     const matched=active&&style===matchedStyle;
     return Object.freeze({label,style:active?style:null,denominator:d,active,matched,won:matched&&win});
   }
   const effects=Object.freeze([
     effect('本気スイッチ',Math.floor(bChoice*4),tier(rates.bond,p.bond),bRoll),
     effect('努力スイッチ',best?ties[Math.floor(tChoice*ties.length)]:null,tier(rates.training,p.training),tRoll),
     effect('脚質メーター',matchedStyle,rates.meter[level],mRoll,level>0&&mWin<1/rates.victory[level])
   ]);
   return Object.freeze({frame,matchedStyle,effects,guaranteed:effects.some(e=>e.won)});
 }
 // The host retains the original eight independent samples and can reconstruct
 // the frame, all effects and the payable first place without trusting a client.
 function decide(p,rolls){
   check(Array.isArray(rolls)&&rolls.length===8&&Array.from(rolls).every(r=>Number.isFinite(r)&&r>=0&&r<1),'rolls');
   const n=1+Math.floor(rolls[0]*16),frame=Math.ceil(n/2);
   let k=1;
   const skills=evaluate(p,frame,()=>rolls[k++]);
   const first=skills.guaranteed?n:1+Math.floor(rolls[7]*16);
   const tie=(n===4||n===11)&&(first===4||first===11);
   const winners=Object.freeze(tie?[4,11]:[first]);
   return Object.freeze({n,frame,skills,first,winners,playerWon:winners.includes(n)});
 }
 return Object.freeze({profile,id,evaluate,decide,styles,rates,coats});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=tengerSkills;
