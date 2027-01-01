// 馬バトル（第4.330版）の 決まり：2人の 馬の 枠番と 抽選（skills.js）・応援（cheer.js）から、どちらの 馬が 先に ゴールするかを 決める。
//   まさちゃん 2027/1/1 01:25「トレーニングセンターの馬バトルで友達とバトルと通信対戦入れられない？」→ 01:35「①そう！ ②A ③A25個のトークンチケット×1枚」・01:38「5段階目の馬だけ 育てた馬の脚質ステータスもバトルに引き継いでね！」
//   テンゲルの サーバー（server/battle/horse.js）・トレーニングセンター（tc_duel.js）・レースの 画面（tc_race.html）が 同じ ものを 使う ＝ だれが 計算しても 同じ 結果
//   ・2人の 馬は 同じ 16頭の レースに 出る。枠番と 抽選は 今の レースと 同じ（skills.js：脚質メーター・本気スイッチ・努力スイッチ。枠と 脚質が 合うと 1着確定の チャンス）
//   ・勝つ 馬（base）：片方だけ 1着確定 → その 馬／両方 → くじ（tie）／どちらも なし → くじ。勝つ 馬は いつも 1着・負ける 馬は 2〜4着（最後の 先頭争いに 2頭とも いる：course.js の duelStory）
//   ・応援：最初の直線（4〜8秒）と コーナー（8〜20秒）で 1回ずつ。1回ごとに 1/15 で 発動・発動したら 1/3 で 逆転（cheer.js と 同じ くじ）。負けて いる 方だけが 逆転 → その 馬の 勝ち（1着確定の 馬は 逆転されない）。
//     最後の直線は なし（ゴールの 画面までに 相手の 応援を 受けとる 時間が いる）
//   ・くじ（枠番・抽選・応援・tie・レースの 種 seed）は、部屋を 作った 人の アプリか テンゲルの サーバーが はじめに ぜんぶ 引いて、2人に 同じ ものを わたす
const TengerDuel=(()=>{
 'use strict';
 const S=typeof tengerSkills!=='undefined'?tengerSkills:require('./skills.js'),C=typeof TengerCheer!=='undefined'?TengerCheer:require('./cheer.js');
 const V=1,WINDOWS=2,CLOSE=20;                         // V：やりとりと 決まりの 版（ちがう 版とは 対戦しない）・WINDOWS：応援できる 区間の 数・CLOSE：応援を しめる 時刻（レースの 時計）
 const unit=r=>typeof r==='number'&&r>=0&&r<1;
 // 馬：相手から 届いた ものは 形を たしかめて 写す（名前は つけない とき「相手の馬」）
 function horse(p,name){
   if(!p||typeof p!=='object')return null;
   const o={horseId:'h',name:typeof name==='string'?name:p.name,coat:p.coat,bond:p.bond,training:p.training,meters:Array.isArray(p.meters)?p.meters.slice(0,4):null};
   if(o.bond>99999||o.training>99999)return null;
   if(!o.meters||o.meters.reduce((a,b)=>a+(+b||0),0)>8)return null;      // ぜんぶで 6つ まで（tc_run.js の RULE.marks）。第4.330版までに 育てた 馬は 8つまで ある
   try{return S.profile(o)}catch{return null}
 }
 function make(ps,rng,id){
   const roll=n=>Array.from({length:n},()=>rng());
   return {v:V,id,seed:Math.floor(rng()*4294967296),ps:ps.map(p=>({name:p.name,coat:p.coat,bond:p.bond,training:p.training,meters:p.meters.slice()})),
     rolls:[roll(8),roll(8)],cheer:[0,1].map(()=>Array.from({length:WINDOWS},()=>roll(2))),tie:rng()};
 }
 function good(E){
   try{
     return !!E&&E.v===V&&S.id(E.id)&&Number.isInteger(E.seed)&&E.seed>=0&&E.seed<4294967296&&unit(E.tie)&&
       E.ps.length===2&&E.ps.every(p=>horse(p))&&E.rolls.length===2&&E.rolls.every(r=>r.length===8&&r.every(unit))&&
       E.cheer.length===2&&E.cheer.every(c=>c.length===WINDOWS&&c.every(q=>q.length===2&&q.every(unit)));
   }catch{return false}
 }
 // 枠番・抽選・もとの 勝ち
 function decide(E){
   const n=E.rolls.map(r=>1+Math.floor(r[0]*16));
   if(n[1]===n[0])n[1]=n[1]%16+1;                      // 同じ 馬番に なったら となり
   const skills=E.ps.map((p,i)=>{let k=1;return S.evaluate({...p,horseId:'h'},Math.ceil(n[i]/2),()=>E.rolls[i][k++])});
   const g=skills.map(s=>s.guaranteed),base=g[0]!==g[1]?(g[0]?0:1):(E.tie<.5?0:1);
   return {n,frame:n.map(v=>Math.ceil(v/2)),skills,base,sure:g[base]};
 }
 const cheerRoll=(E,i,s)=>C.roll(...E.cheer[i][s]);
 // 応援：used＝［0の 人が 押した 区間, 1の 人が 押した 区間］
 const stages=list=>Array.from(new Set((Array.isArray(list)?list:[]).filter(s=>Number.isInteger(s)&&s>=0&&s<WINDOWS))).sort();
 function final(E,used,d=decide(E)){
   const hit=[0,1].map(i=>stages(used&&used[i]).some(s=>cheerRoll(E,i,s).hit)),lose=1-d.base;
   const flip=!d.sure&&hit[lose]&&!hit[d.base];
   return {win:flip?lose:d.base,flip};
 }
 return Object.freeze({V,WINDOWS,CLOSE,horse,make,good,decide,final,cheerRoll,stages});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TengerDuel;
