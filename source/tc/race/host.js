// レースの 画面（tc_race.html）と トレーニングセンター（tc_run.js の TCRun）の つなぎ目。
//   もとは まさちゃんの レースの アプリ TENGER_Race の host.js。トレーニングセンターは この 画面を iframe で 開いて、postMessage で やりとりする（説明書の 窓と 同じ 形）：
//   ・トレーニングセンター → ここ：{ tengelRace: 'entry', entry }（馬・乱数・これまでの 成績）・{ tengelRace: 'ack', raceId }
//   ・ここ → トレーニングセンター：{ tengelRace: 'ready' }・'drawn'（枠番）・'cheer'（応援した：stage・raceTime）・'result'（着順・cheerTaps）・'exit'（トレーニングセンターへ）
//   ・馬バトル（第4.330版・entry.duel＝｛E：出走の 中身〈duel.js〉, me：0か1, mine：自分の 馬の 名前, foe：相手の 馬の 名前｝）：
//     ここ → トレーニングセンター：'ready2'（「出走する」を 押して 読みこみも おわった）・'cheer'（stage）・'close'（20秒：応援を しめた・stages）・'result'（duel：着順 2つ と 勝ち）
//     トレーニングセンター → ここ：'foeready'・'go'（in：出走まで ミリ秒）・'foecheer'（stage）・'lock'（us・win：2人の 応援が 決まった）・'solo'（つながりが 切れた：ここまでの 応援で 決める）
//   ・出走の 中身（乱数・応援の くじ entry.cheer）と 成績の 保存・ポイントは トレーニングセンターの 仕事：ここには 何も 保存しない。音は race/sound.js（出口は トレーニングセンターと 同じ）
function raceTell(type,data){
 const m=JSON.parse(JSON.stringify({...data,tengelRace:type}));
 try{window.dispatchEvent(new CustomEvent('tenger:race',{detail:m}))}catch{}
 try{if(window.parent!==window)window.parent.postMessage(m,'*')}catch{}
}
function raceLink(accept) {
 let entry=null,waiting=false,phase='boot',pending=null,duelOn=()=>{};
 const protocol=1;
 function copy(o){return JSON.parse(JSON.stringify(o))}
 const send=(type,data={})=>raceTell(type,data);
 window.addEventListener('message',e=>{
   const m=e.data;
   if(window.parent===window||e.source!==window.parent||!m||typeof m!=='object')return;
   if(m.tengelRace==='entry'){const r=setEntry(m.entry);if(!r.ok)send('bad',{error:r.error})}
   else if(m.tengelRace==='ack')acknowledge(m.raceId);
   else if(entry?.duel&&m.raceId===entry.raceId)duelOn(m);
 });
 function validate(raw){
   if(!raw||raw.protocol!==protocol||!tengerSkills.id(raw.raceId))throw Error('Invalid protocol or raceId');
   if(raw.duel)return duelEntry(raw);
   const profile=tengerSkills.profile(raw.profile);
   const draw=tengerSkills.decide(profile,raw.rolls);
   const {completed,points,places}=raw.series||{};
   if(!Number.isSafeInteger(completed)||completed<0||completed>=Number.MAX_SAFE_INTEGER||
      !Number.isSafeInteger(points)||points<0||points>Number.MAX_SAFE_INTEGER-20000||
      !Array.isArray(places)||places.length!==completed%6||
      !Array.from(places).every(s=>Number.isInteger(s)&&s>=1&&s<=16))throw Error('Invalid series');
   const cheer=raw.cheer===undefined?null:TengerCheer.snapshot(raw.cheer);
   const taps=cheer?cheer.used.slice():[];
   return {profile,raceId:raw.raceId,draw,cheer,taps,series:{completed,points,places:places.slice()}};
 }
 // 馬バトル：2人の 馬・枠番・もとの 勝ちは E から 計算（だれの アプリでも 同じ）
 function duelEntry(raw){
   const {E,me,mine,foe}=raw.duel;
   if(!TengerDuel.good(E)||(me!==0&&me!==1)||raw.raceId!==E.id)throw Error('Invalid duel');
   const horse=(p,name)=>tengerSkills.profile({...p,horseId:'h',name:typeof name==='string'?name:p.name}),d=TengerDuel.decide(E),win=d.n[d.base];
   return {profile:horse(E.ps[me],mine),foe:horse(E.ps[1-me],foe),raceId:raw.raceId,duel:{E,me,d,seed:E.seed,win,lose:d.n[1-d.base],sure:d.sure,foeNo:d.n[1-me],used:[[],[]],locked:false},
     draw:{n:d.n[me],frame:d.frame[me],skills:d.skills[me],first:win,winners:[win],playerWon:d.base===me},
     cheer:TengerCheer.snapshot({rolls:[...E.cheer[me],[.9,.9]]}),taps:[],series:{completed:0,points:0,places:[]}};
 }
 function setEntry(raw){
   if(!waiting)return {ok:false,error:'busy'};
   if(entry&&raw?.raceId===entry.raceId)return {ok:false,error:'duplicate'};
   let parsed;
   try{parsed=validate(raw)}catch(e){return {ok:false,error:e.message}}
   waiting=false;phase='ready';entry=parsed;
   accept(entry);
   return {ok:true,raceId:entry.raceId};
 }
 function acknowledge(raceId){
   if(!pending||pending.raceId!==raceId)return false;
   pending=null;
   return true;
 }
 function wait(){
   document.getElementById('screen').hidden=true;
   document.getElementById('boot').hidden=false;
   waiting=true;phase='waiting';
   send('ready');
 }
 function drawn(race){
   phase='drawn';
   send('drawn',{raceId:entry.raceId,horseId:entry.profile.horseId,horseName:entry.profile.name,round:race.round.number,
     frame:race.frame,number:race.n,activations:race.skills.effects.filter(e=>e.active)
       .map(({label,style,matched})=>({label,style,matched}))});
 }
 function decision(){
   phase='drawing';
   const owner=entry;
   function noteCheer({stage,t}){
     if(entry!==owner||phase!=='drawn'||!owner.cheer||owner.taps.some(v=>v.stage===stage))return;
     const event={stage,raceTime:t};
     owner.taps.push(event);owner.taps.sort((a,b)=>a.stage-b.stage);
     send('cheer',{raceId:owner.raceId,horseId:owner.profile.horseId,...event});
   }
   return {...owner.draw,hostCheer:owner.cheer,noteCheer,...(owner.duel?{duel:owner.duel,foe:owner.foe,noteClose:()=>send('close',{raceId:owner.raceId,stages:owner.duel.used[owner.duel.me]})}:{})};
 }
 function finish(race,plan,receipt){
   if(phase==='finished'||receipt.stale)return;
   phase='finished';
   if(entry.duel){send('result',{raceId:entry.raceId,duel:true,rank:plan.player.rank+1,foeRank:plan.entries[race.duel.foeNo-1].rank+1,won:plan.player.rank===0});return}
   pending={raceId:entry.raceId,horseId:entry.profile.horseId,horseName:entry.profile.name,
     round:race.round.number,roundName:race.round.name,frame:race.frame,number:race.n,
     rank:plan.player.rank+1,winners:plan.winners.map(w=>w.no),
     proposedPoints:receipt.amount,effects:race.skills.effects};
   if(entry.cheer)pending.cheerTaps=copy(entry.taps);
   send('result',pending);
 }
 window.TengerRace=Object.freeze({setEntry,acknowledge,
    getState:()=>copy({protocol,phase,cheerTaps:entry?.cheer?entry.taps:pending?.cheerTaps,raceId:entry?.raceId||pending?.raceId||null,horseName:entry?.profile.name??pending?.horseName??null,pending})});
 return {wait,drawn,finish,leave:()=>send('exit',{raceId:entry?.raceId||null}),decision,
   duel:()=>entry?.duel||null,foe:()=>entry?.foe||null,onDuel:fn=>{duelOn=fn},tell:(type,data)=>send(type,{...data,raceId:entry?.raceId||null})};
}
