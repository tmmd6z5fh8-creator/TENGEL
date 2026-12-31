// 馬バトル（第4.330版）の「部屋の 親」：2人から 届いた 知らせで、馬を そろえる → 抽選 → 2人とも 出走 → 応援を しめる → 結果 の 順に 進める。
//   ・近くの 友達（部屋番号）：部屋を 作った 人の アプリの 中で 動く（tc_duel.js）／通信対戦：テンゲルの サーバーで 動く（server/battle/horse.js）＝ 決まりは 同じ
//   ・状態 M は 字（JSON）に できる 形だけ。知らせは send(人 0/1, もの) で 出す
//   届く 知らせ（人 → 親）：in｛v, g:'hb', p：馬｝・rd｛g｝（出走する）・ch｛g, s：区間｝（応援した）・cl｛g, s:[区間]｝（応援を しめた：20秒）・ag（もう 1回）・bye（やめる）
//   出す 知らせ（親 → 人）：up｛g, E：出走の 中身, me｝・opr（相手は 準備OK）・go｛g, in：出走まで ミリ秒｝・opc｛g, s｝（相手が 応援した）・lk｛g, us, win｝（応援を しめた：結果が 決まった）・ag（相手が もう 1回）・bye（相手が やめた）・ver（版が ちがう）
//   ・途中で やめても・切れても、結果は くじと そこまでの 応援の とおり（やめた ほうが 負けに なる わけでは ない。まだ 出走 前なら その 対戦は なし）
const TengerDuelRoom=(()=>{
 'use strict';
 const D=typeof TengerDuel!=='undefined'?TengerDuel:require('./duel.js');
 const LEAD=2500;                                       // 2人とも「出走する」→ 出走まで
 const LOCK=1650+(D.CLOSE+6)*1000;                      // 出走 → 応援を しめる いちばん おそい 時（パドック 1.65秒・20秒・おくれの 6秒）
 function fresh(id,named){return {v:1,id,g:0,st:'in',named:!!named,h:[null,null],E:null,at:0,rd:[0,0],goAt:0,us:[[],[]],cl:[0,0],ag:[0,0],left:[0,0],win:-1,rs:[],done:''}}
 function deal(M,t,rng,send){
   M.g+=1;M.E=D.make(M.h,rng,M.id+'-'+M.g);M.st='draw';M.at=t;M.rd=[0,0];M.goAt=0;M.us=[[],[]];M.cl=[0,0];M.ag=[0,0];M.win=-1;
   for(let j=0;j<2;j++)send(j,{t:'up',g:M.g,E:M.E,me:j});
 }
 function lock(M,send){
   if(M.st!=='run')return;
   M.st='end';M.us=M.us.map(D.stages);M.win=D.final(M.E,M.us).win;M.rs[M.g-1]=M.win;
   for(let j=0;j<2;j++)send(j,{t:'lk',g:M.g,us:M.us,win:M.win});
   if(M.left[0]||M.left[1]){M.done='bye';for(let j=0;j<2;j++)if(!M.left[j])send(j,{t:'bye'})}
 }
 function leave(M,i,t,send){
   if(M.done||M.left[i])return;
   M.left[i]=1;
   if(M.st==='run'){M.cl[i]=1;if(M.cl[1-i])lock(M,send);return}      // レースの 途中：残った 人は 最後まで 見られる
   M.done='bye';send(1-i,{t:'bye'});
 }
 function on(M,i,o,t,rng,send){
   if(M.done||!o||typeof o!=='object'||M.left[i])return;
   const same=o.g===M.g,j=1-i;
   if(o.t==='in'){
     if(M.st!=='in'||M.h[i])return;
     if(o.v!==D.V||o.g!=='hb'){M.done='ver';send(0,{t:'ver'});send(1,{t:'ver'});return}
     const p=D.horse(o.p,M.named?undefined:'相手の馬');
     if(!p){M.done='bad';send(0,{t:'bye'});send(1,{t:'bye'});return}
     M.h[i]={name:p.name,coat:p.coat,bond:p.bond,training:p.training,meters:p.meters.slice()};
     if(M.h[j])deal(M,t,rng,send);
   }else if(o.t==='rd'){
     if(M.st!=='draw'||!same||M.rd[i])return;
     M.rd[i]=1;
     if(M.rd[j]){M.st='run';M.goAt=t+LEAD;for(let q=0;q<2;q++)send(q,{t:'go',g:M.g,in:LEAD})}
     else send(j,{t:'opr',g:M.g});
   }else if(o.t==='ch'){
     if(M.st!=='run'||!same||M.cl[i]||!Number.isInteger(o.s)||o.s<0||o.s>=D.WINDOWS||M.us[i].includes(o.s))return;
     M.us[i].push(o.s);send(j,{t:'opc',g:M.g,s:o.s});
   }else if(o.t==='cl'){
     if(M.st!=='run'||!same||M.cl[i])return;
     for(const s of D.stages(o.s))if(!M.us[i].includes(s))M.us[i].push(s);
     M.cl[i]=1;if(M.cl[j])lock(M,send);
   }else if(o.t==='ag'){
     if(M.st!=='end'||M.ag[i])return;
     M.ag[i]=1;if(M.ag[j])deal(M,t,rng,send);else send(j,{t:'ag'});
   }else if(o.t==='bye')leave(M,i,t,send);
 }
 function tick(M,t,send){if(M.st==='run'&&t>=M.goAt+LOCK)lock(M,send)}
 const due=(M,t)=>M.st==='run'&&t>=M.goAt+LOCK;
 return Object.freeze({LEAD,LOCK,fresh,on,tick,due,leave});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TengerDuelRoom;
