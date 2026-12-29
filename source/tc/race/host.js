// レースの 画面（tc_race.html）と トレーニングセンター（tc_run.js の TCRun）の つなぎ目。
//   もとは まさちゃんの レースの アプリ TENGER_Race の host.js。トレーニングセンターは この 画面を iframe で 開いて、postMessage で やりとりする（説明書の 窓と 同じ 形）：
//   ・トレーニングセンター → ここ：{ tengelRace: 'entry', entry }（馬・乱数・これまでの 成績）・{ tengelRace: 'ack', raceId }
//   ・ここ → トレーニングセンター：{ tengelRace: 'ready' }・'drawn'（枠番）・'result'（着順）・'exit'（トレーニングセンターへ）・'snd'（音の きっかけ：k）
//   ・出走の 中身（乱数）と 成績の 保存・ポイントは トレーニングセンターの 仕事：ここには 何も 保存しない。音も トレーニングセンターが 鳴らす（音の スイッチ・ほかの 音と 同じ 出口）
function raceTell(type,data){
 const m=JSON.parse(JSON.stringify({...data,tengelRace:type}));
 try{window.dispatchEvent(new CustomEvent('tenger:race',{detail:m}))}catch{}
 try{if(window.parent!==window)window.parent.postMessage(m,'*')}catch{}
}
function raceSound(k,data){raceTell('snd',{...data,k})}
function raceLink(accept) {
 let entry=null,waiting=false,phase='boot',pending=null;
 const protocol=1;
 function copy(o){return JSON.parse(JSON.stringify(o))}
 const send=(type,data={})=>raceTell(type,data);
 window.addEventListener('message',e=>{
   const m=e.data;
   if(window.parent===window||e.source!==window.parent||!m||typeof m!=='object')return;
   if(m.tengelRace==='entry'){const r=setEntry(m.entry);if(!r.ok)send('bad',{error:r.error})}
   else if(m.tengelRace==='ack')acknowledge(m.raceId);
 });
 function validate(raw){
   if(!raw||raw.protocol!==protocol||!tengerSkills.id(raw.raceId))throw Error('Invalid protocol or raceId');
   const profile=tengerSkills.profile(raw.profile);
   const draw=tengerSkills.decide(profile,raw.rolls);
   const {completed,points,places}=raw.series||{};
   if(!Number.isSafeInteger(completed)||completed<0||completed>=Number.MAX_SAFE_INTEGER||
      !Number.isSafeInteger(points)||points<0||points>Number.MAX_SAFE_INTEGER-20000||
      !Array.isArray(places)||places.length!==completed%6||
      !Array.from(places).every(s=>Number.isInteger(s)&&s>=1&&s<=16))throw Error('Invalid series');
   return {profile,raceId:raw.raceId,draw,series:{completed,points,places:places.slice()}};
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
 function finish(race,plan,receipt){
   if(phase==='finished'||receipt.stale)return;
   phase='finished';
   pending={raceId:entry.raceId,horseId:entry.profile.horseId,horseName:entry.profile.name,
     round:race.round.number,roundName:race.round.name,frame:race.frame,number:race.n,
     rank:plan.player.rank+1,winners:plan.winners.map(w=>w.no),
     proposedPoints:receipt.amount,effects:race.skills.effects};
   send('result',pending);
 }
 window.TengerRace=Object.freeze({setEntry,acknowledge,
    getState:()=>copy({protocol,phase,raceId:entry?.raceId||pending?.raceId||null,horseName:entry?.profile.name??pending?.horseName??null,pending})});
 return {wait,drawn,finish,leave:()=>send('exit',{raceId:entry?.raceId||null}),decision:()=>{phase='drawing';return entry.draw}};
}
