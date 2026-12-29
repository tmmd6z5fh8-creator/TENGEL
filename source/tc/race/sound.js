// TENGER · stereo music and effects. Sound never drives a draw, award or frame.
//   まさちゃんの レースの アプリ（TENGER_Race の sound.js・2026/12/30 05:15 の zip）。映像の 時計に 音を 合わせる しくみは その まま。テンゲルに 入れる ために かえた 所：
//   ・音の 出口は トレーニングセンターの もの（window.parent.TCRaceAudio：tc_app.js の SND）：上の 帯の 🔊 で いっしょに 消える・アプリを 下げた／電話が 来た／もどった ときの きまりも 同じ。
//     出口が 作り直されたら（SND.rebuild）つなぎ直して、いまの 時刻から 鳴らす（adopt）。だから この 画面の スピーカーの ボタンと、消音の 保存は ない
//   ・音の ファイルは アプリの 中の rc_snd_*（字に した 控え bank.js は 使わない）
//   ・とじる とき（トレーニングセンターが 画面を 消す 前）は dispose で 鳴って いる 音を 止める（画面が 消えても、出口に つないだ 音は ひとりでに 止まらない）
(() => {
 'use strict';
 const host=(()=>{try{return window.parent!==window&&window.parent.TCRaceAudio||null}catch{return null}})();
 if(!host)return;
 const duration={draw:16,press:.24,page:.39,spin:2.32,reveal:3.14,crest:1.73,cheer:1.2,stand:8,field:51.65,fanfare:11.8,hooves:.512,stride:8};
 const raceNames=['stand','cheer','field','fanfare','hooves'];
 let standPos=0,standTimer=0;
 const tracks=['field','stride','fanfare'];
 const starts={field:-1.65,stride:30,fanfare:37.79};
 let steps=null;
 const intro=['press','spin','reveal','draw','page','crest'];
 const playlist=intro;
 const bytes=new Map(),jobs=new Map(),clips=new Map(),voices=new Map();
 let ctx=null,out=null,music,fx,gone=false,scene='boot',away=document.hidden;
 let time=-1.65,running=false,held=false,special=false,crestAt=null;
 let bedGain=.85,fadeTimer=0,musicLevel=1,effectsLevel=1;
 // 音の 出口：トレーニングセンターの もの。作り直されて いたら つなぎ直す
 function adopt(){
   const c=gone?null:host.ctx,o=host.out;
   if(!c||!o||c.state==='closed')return false;
   if(c===ctx&&o===out)return true;
   if(ctx)ctx.removeEventListener('statechange',resumeAudio);
   voices.clear();clearTimeout(standTimer);standTimer=0;
   ctx=c;out=o;
   music=ctx.createGain();fx=ctx.createGain();
   music.gain.value=musicLevel*.86;fx.gain.value=effectsLevel*.86;
   music.connect(out);fx.connect(out);
   ctx.addEventListener('statechange',resumeAudio);
   return true;
 }
 const ready=()=>adopt()&&!away&&ctx.state==='running';
 const menu=()=>['ready','drawing','done','list'].includes(scene);
 const tick=()=>performance.now()/1000;
 async function read(n){
   const response=await fetch('rc_snd_'+n+(n==='hooves'?'.wav':'.mp3'));
   if(!response.ok)throw Error('audio');
   return response.arrayBuffer();
 }
 function request(n){
   if(!bytes.has(n))bytes.set(n,read(n).catch(()=>{bytes.delete(n);return null}));
   return bytes.get(n);
 }
 function decode(n){
   if(!ctx||clips.has(n)||jobs.has(n))return;
   const job=request(n).then(data=>{
     if(!data)return;
     bytes.delete(n);
     return new Promise((yes,no)=>ctx.decodeAudioData(data,yes,no)).then(buf=>{
       // Some native decoders preserve leading encoder delay and tail padding.
       const start=buf.duration-duration[n]>.024?1105/44100:0;
       clips.set(n,{buf,start});
       if(n==='hooves')prepareStride();
       if(ready()){
         if(n==='draw')lobby();
         if(raceNames.includes(n))syncRace();
       }
     });
   }).catch(()=>{}).finally(()=>jobs.delete(n));
   jobs.set(n,job);
 }
 function load(names){
   if(away||!adopt())return;
   for(const n of names){
     if(clips.has(n)||jobs.has(n))continue;
     if(ctx)decode(n);else request(n);
   }
 }
 function ramp(p,to,seconds){
   const now=ctx.currentTime;
   if(typeof p.cancelAndHoldAtTime==='function')p.cancelAndHoldAtTime(now);
   else{const v=p.value;p.cancelScheduledValues(now);p.setValueAtTime(v,now)}
   p.linearRampToValueAtTime(to,now+seconds);
 }
 function stop(n,fade=.024){
   const v=voices.get(n);if(!v)return;
   if(n==='stand'){
     clearTimeout(standTimer);standTimer=0;
     standPos=Math.max(0,ctx.currentTime-v.origin)%duration.stand;
   }
   voices.delete(n);
   try{
     if(fade>0)ramp(v.gain.gain,0,fade);
     v.src.stop(ctx.currentTime+fade+.002);
   }catch{}
 }
 function clear(fade=.021){
   clearTimeout(fadeTimer);
   for(const n of voices.keys())stop(n,fade);
 }
 function sound(n,volume=1,offset=0,fade=.003,loop=false){
   const record=clips.get(n);
   if(!record||!ready()||offset>=duration[n])return;
   try{
     stop(n,.015);
     const {buf,start}=record,now=ctx.currentTime;
     const src=ctx.createBufferSource(),gain=ctx.createGain();
     src.buffer=buf;
     src.loop=loop;
     if(loop){src.loopStart=start;src.loopEnd=Math.min(start+duration[n],buf.duration)}
     gain.gain.setValueAtTime(0,now);
     gain.gain.linearRampToValueAtTime(volume,now+fade);
     src.connect(gain);gain.connect(n==='draw'||n==='fanfare'?music:fx);
     src.onended=()=>{
       if(voices.get(n)?.src===src)voices.delete(n);
       src.disconnect();gain.disconnect();
     };
     src.start(now+Math.max(0,-offset),Math.max(0,offset)+start);
     voices.set(n,{src,gain,origin:now-offset});
     if(n==='cheer'){
       // Make room for the metallic attack without interrupting the race audio.
       const field=voices.get('field')?.gain.gain;
       if(field){
         ramp(field,.72,.03);
         field.setValueAtTime(.72,now+.26);
         field.linearRampToValueAtTime(1,now+.71);
       }
     }
   }catch{}
 }
 // One short effect can be pending per name. Never replay it after navigation.
 const pending=new Map();
 function drop(n,fade){pending.delete(n);stop(n,fade)}
 function cue(n,level=1,limit=.21){
   if(away||!adopt())return;
   if(ready()&&clips.has(n)){sound(n,level);return}
   const ticket={sent:tick(),level,limit};pending.set(n,ticket);
   decode(n);
   const flush=()=>{
     if(pending.get(n)!==ticket||!ready()||!clips.has(n))return;
     const late=tick()-ticket.sent;
     pending.delete(n);
     if(late<limit)sound(n,level,n==='spin'?late:0);
   };
   ticket.flush=flush;
   if(jobs.has(n))jobs.get(n).then(flush);
 }
 function lobby(){
   if(!ready()||!menu())return;
   const v=voices.get('draw');
   if(!v)sound('draw',bedGain,0,.17,true);
   else ramp(v.gain.gain,bedGain,.16);
 }
 // Stitch the actual winner's individual impacts into one sample-accurate
 // buffer. This avoids dozens of timers or overlapping nodes on mobile.
 function prepareStride(){
   const sample=clips.get('hooves')?.buf;
   if(!steps?.length||!ctx||!sample||clips.has('stride'))return;
   try{
     const hz=sample.sampleRate,src=sample.getChannelData(0);
     const buf=ctx.createBuffer(2,Math.round(duration.stride*hz),hz);
     const left=buf.getChannelData(0),right=buf.getChannelData(1);
     const pair=steps.some(h=>h.j===1),counts=[0,0];
     const levels=[.98,.84,1,.91];
     for(const {t,j,leg,no} of steps){
       const u=t-starts.stride;
       if(u<0||u>=duration.stride)continue;
       const k=counts[j]++,slot=(no+3*k+2*Math.floor(k/4)+j)%8;
       const first=Math.round(slot*.064*hz),end=Math.min(src.length,Math.round((slot+1)*.064*hz));
       // The attacks begin 1 ms into the eight lossless samples.
       const at=Math.round((u-.001)*hz);
       const pan=(pair?(j?.29:-.29):0)+(leg%2?.055:-.055);
       const gain=(pair?.62:.93)*levels[leg]*(1-.15*u/8);
       const l=gain*Math.sqrt(1-pan),r=gain*Math.sqrt(1+pan);
       for(let i=0;i<end-first&&at+i<buf.length;i++){
         const p=at+i;if(p<0)continue;
         const y=src[first+i]*Math.min(1,(buf.length-1-p)/(.009*hz));
         left[p]+=l*y;right[p]+=r*y;
       }
     }
     // A dead heat can put two strikes on the same sample. Leave headroom.
     if(pair){
       for(const out of [left,right]){
         for(let i=0;i<out.length;i++){
           const a=Math.abs(out[i]);
           if(a>.64)out[i]=Math.sign(out[i])*(.64+.20*Math.tanh((a-.64)/.20));
         }
       }
     }
     clips.set('stride',{buf,start:0});
   }catch{/* Audio is optional. Never block animation or settlement. */}
 }
 // The spectators have no frame-accurate cues. Keep their own audio clock
 // through the switch from the close-up to the movie, drift correction and
 // short buffering gaps. Only the latch, bell and hooves follow the movie.
 function syncStand(){
   if(standTimer){clearTimeout(standTimer);standTimer=0}
   const v=voices.get('stand');
   if(time>=3.15){if(v)stop('stand',.015);return}
   if(time>=2.1){
     if(v&&!v.leaving){
       v.leaving=true;
       ramp(v.gain.gain,0,Math.min(.90,3.15-time));
     }
     return;
   }
   if(!v)sound('stand',1,standPos,.16,true);
   else if(v.dimmed){v.dimmed=false;ramp(v.gain.gain,1,.22)}
 }
 function holdStand(){
   const v=voices.get('stand');
   if(!v||v.leaving||v.dimmed||standTimer)return;
   // A real loading interruption should go quiet without hard cuts.
   standTimer=setTimeout(()=>{
     standTimer=0;
     if(!held||voices.get('stand')!==v)return;
     v.dimmed=true;ramp(v.gain.gain,0,.34);
   },1100);
 }
 function syncRace(){
   if(scene!=='race'||!running||held||!ready())return;
   if(time<3.15||voices.has('stand'))syncStand();
   for(const n of tracks){
     const chase=n==='stride';
     if(chase&&(time<29.55||time>=38)){
       if(voices.has(n))stop(n,.004);
       continue;
     }
     // Compensate reported device delay, leaving a display frame for drawing.
     const ahead=chase?Math.min(.22,Math.max(0,(ctx.outputLatency||0)+(ctx.baseLatency||0)-.016)):0;
     const offset=time-starts[n]+ahead;
     if(offset<(chase?-.18:0)||offset>=duration[n])continue;
     const v=voices.get(n);
     const drift=v?ctx.currentTime-v.origin-offset:0;
     if(!v||Math.abs(drift)>(chase?.044:.135))sound(n,1,offset,chase?.002:.021);
   }
 }
 function resumeAudio(){
   if(!ready())return;
   lobby();syncRace();
   for(const p of pending.values())p.flush();
 }
 function volume(bgm,effects){
   const norm=(v,def)=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):def;
   musicLevel=norm(bgm,musicLevel);effectsLevel=norm(effects,effectsLevel);
   if(music){ramp(music.gain,musicLevel*.86,.04);ramp(fx.gain,effectsLevel*.86,.04)}
 }
 // 音の 用意（出口が 止まって いたら トレーニングセンターに 起こして もらう：指の 操作の 中で よばれる）
 function unlock(){
   if(away||gone)return;
   try{
     if(!ready())host.wake();
     load(playlist);
     if(scene==='race'||scene==='drawing'||scene==='done'||scene==='list')load(raceNames);
     resumeAudio();
   }catch{/* Audio is optional. */}
 }
 function setScene(next){
   scene=next;
   clearTimeout(fadeTimer);
   if(menu()){
     bedGain=scene==='drawing'?.42:scene==='list'?.67:.85;
     load(intro);lobby();
   }else stop('draw',scene==='race'?.38:.13);
   if(scene==='drawing'||scene==='list')load(raceNames);
   if(scene==='list')cue('page',.89);
   if(scene==='boot'){clear();pending.clear()}
 }
 function haltDraw(){
   clearTimeout(fadeTimer);
   for(const n of ['spin','reveal','crest'])drop(n,.033);
 }
 function spin(duration){
   cue('press',.94);if(duration>300)cue('spin',.94,.72);
 }
 function win(match){
   bedGain=.32;lobby();
   cue('reveal',.96,.65);
   clearTimeout(fadeTimer);
   fadeTimer=setTimeout(()=>{
     if(scene!=='done')return;
     bedGain=.79;lobby();
     if(match)cue('crest',.72);
   },match?2190:1350);
 }
 function cheerCutIn(){
   if(scene!=='race'||!running||held)return;
   // If decoding runs late, discard the cue before the glint has passed.
   cue('cheer',1,.12);
 }
 function changeHoofbeats(contacts){
   // Only the isolated, not-yet-playing chase track changes. The crowd,
   // elapsed time, fanfare and mute switch are untouched.
   if(scene!=='race'||time>=30)return;
   steps=contacts;clips.delete('stride');prepareStride();
 }
 function raceStart(contacts){
   setScene('race');running=false;held=false;time=-1.65;special=false;crestAt=null;
   haltDraw();drop('page',.006);stopRace();standPos=0;
   steps=contacts;clips.delete('stride');
   unlock();load(raceNames);prepareStride();
 }
 function racePlay(t,featured){
   time=t;running=true;held=false;special=featured;
   if(!ready())unlock();
   syncRace();
 }
 function raceFrame(t){
   const prev=time;time=t;
   if(!running)return;
   held=false;
   if(!ready())return;
   syncRace();
   if(special&&crestAt===null&&prev<4.22&&time>=4.22&&t<4.9){
     crestAt=t;cue('crest',.58);
   }
 }
 function stopRace(buffering=false){
   if(buffering)holdStand();
   else stop('stand',.018);
   for(const n of tracks)drop(n,n==='stride'?.004:.017);
   drop('cheer',.017);
   drop('crest',.017);
 }
 function stall(){
   if(held||!running)return;
   held=true;stopRace(true);
 }
 function pause(){
   running=false;stopRace();
 }
 function exit(){
   pause();scene='boot';special=false;steps=null;clips.delete('stride');
   pending.clear();clear();
 }
 function background(){
   away=true;clear(0);pending.clear();
   if(menu())bedGain=scene==='drawing'?.42:.8;
 }
 function foreground(){
   if(document.hidden)return;
   away=false;
   if(menu())unlock();
 }
 function user(){if(!away&&!ready())unlock()}
 // 画面を 消す 前：鳴って いる 音を すっと 止めて、出口から はなれる（この あとは もう 鳴らない）
 function dispose(){
   if(gone)return;
   exit();
   if(ctx){
     ctx.removeEventListener('statechange',resumeAudio);
     try{ramp(music.gain,0,.05);ramp(fx.gain,0,.05)}catch{}
   }
   gone=true;clips.clear();bytes.clear();
 }
 document.addEventListener('pointerup',user,true);
 document.addEventListener('click',user,true);
 document.addEventListener('visibilitychange',()=>document.hidden?background():foreground());
 window.addEventListener('pagehide',background);
 window.addEventListener('pageshow',foreground);
 window.tengerSound=Object.freeze({setVolume:volume,scene:setScene,haltDraw,spin,win,cheerCutIn,changeHoofbeats,raceStart,racePlay,raceFrame,stall,pause,exit,dispose,refresh:resumeAudio,
   get playing(){return [...voices.keys()]},get loaded(){return [...clips.keys()]}});      // refresh：出口が 作り直された・playing／loaded：いま 鳴って いる 音・用意できた 音（テストで 見る）
 load(playlist);
})();
