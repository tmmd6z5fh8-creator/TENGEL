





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
       
       const field=voices.get('field')?.gain.gain;
       if(field){
         ramp(field,.72,.03);
         field.setValueAtTime(.72,now+.26);
         field.linearRampToValueAtTime(1,now+.71);
       }
     }
   }catch{}
 }
 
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
     
     if(pair){
       for(const out of [left,right]){
         for(let i=0;i<out.length;i++){
           const a=Math.abs(out[i]);
           if(a>.64)out[i]=Math.sign(out[i])*(.64+.20*Math.tanh((a-.64)/.20));
         }
       }
     }
     clips.set('stride',{buf,start:0});
   }catch{ }
 }
 
 
 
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
 
 function unlock(){
   if(away||gone)return;
   try{
     if(!ready())host.wake();
     load(playlist);
     if(scene==='race'||scene==='drawing'||scene==='done'||scene==='list')load(raceNames);
     resumeAudio();
   }catch{ }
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
   
   cue('cheer',1,.12);
 }
 function changeHoofbeats(contacts){
   
   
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
   get playing(){return [...voices.keys()]},get loaded(){return [...clips.keys()]}});      
 load(playlist);
})();

;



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

;

function trainingPanel(screen) {
  const styles=['逃げ','先行','差し','追込'];
  const activation=[null,10,8,6,4], win=[null,3,3,2,2];
  const switches=[
    {key:'bond',name:'仲良し',label:'本気スイッチ',counts:[0,10,20,30],rates:[null,6,4,2]},
    {key:'training',name:'トレーニング',label:'努力スイッチ',counts:[0,5,10,15],rates:[null,5,4,3]}
  ];
  const dialog=document.createElement('dialog');
  dialog.id='trainingPanel';
  dialog.setAttribute('aria-labelledby','trainingTitle');
  const shoe='<svg aria-hidden="true" viewBox="0 0 48 48"><path fill="#ba7117" d="M3 23L11 6 20 11 13 23 15 32 24 37 33 32 35 23 28 11 37 6 45 23 43 35 33 45H15L5 35Z"/><path fill="#ffde7b" d="M3 21L11 4 20 9 13 21 15 30 24 35 33 30 35 21 28 9 37 4 45 21 43 33 33 43H15L5 33Z"/><path fill="#fff6c4" d="M3 21L11 4 14 10 9 21 11 32 5 33Z M15 43L24 35 33 43Z M28 9L37 4 35 11Z"/><path fill="#df941e" d="M11 4L20 9 14 10Z M15 43L5 33 15 30 24 35Z M45 21L33 30 35 21 37 4Z"/></svg>';
  const fractions=values=>values.map(x=>'<td>1/'+x+'</td>').join('');
  const guide=s=>'<section><h4>'+s.label+'</h4><p>'+
    (s.key==='bond'?'発動したら、4つの脚質のどれかが強くなるよ。':'発動したら、メーターが一番高い脚質が強くなるよ（同じ高さなら抽選・全部0なら発動しないよ）。')+
    '</p><dl>'+s.counts.slice(1).map((v,i)=>'<div><dt>'+s.name+' '+v+'回達成</dt><dd>1/'+s.rates[i+1]+'</dd></div>').join('')+'</dl></section>';
  dialog.innerHTML=`<header>${shoe}<h2 id="trainingTitle">脚質適性</h2>${shoe}</header>
    <div class="tr-page">
      <div class="tr-values"></div>
      <details>
        <summary>発動のしくみと確率</summary>
        <div class="tr-guide">
          <section><h4>メーターの伸ばし方</h4>
            <p>お世話50回ごとに、50回目に選んだお世話で1つ伸びるよ（300回まで・全部で6回。1つの脚質は4つまで）。<br>エサ＝逃げ　リンゴ＝先行　ニンジン＝差し　お掃除＝追込</p></section>
          <p>レースの枠番を引く時に、一緒に抽選するよ。発動した脚質と、引いた枠が合ったら1着確定！（同着も1着だよ）</p>
          ${switches.map(guide).join('')}
          <section><h4>脚質メーター</h4>
            <p>引いた枠の脚質のメーターで抽選するよ。発動したら、下の確率で1着確定！外れても、普通に勝つチャンスはあるよ。</p>
            <table aria-label="脚質メーターの発動率と発動後の優勝確率">
              <thead><tr><th>目盛り</th><th>1</th><th>2</th><th>3</th><th>4</th></tr></thead>
              <tbody><tr><th>発動</th>${fractions(activation.slice(1))}</tr>
              <tr><th>発動後の優勝</th>${fractions(win.slice(1))}</tr></tbody>
            </table>
          </section>
        </div>
      </details>
    </div>
    <footer><button type="button" class="tr-close" autofocus>閉じる</button></footer>`;
  screen.append(dialog);
  const values=dialog.querySelector('.tr-values');
  const page=dialog.querySelector('.tr-page');
  const details=dialog.querySelector('details');
  let profile,report;
  function result() {
    if(!report)return '';
    const rows=report.effects.map(e=>{
      const style=styles[e.style]||'';
      const state=!e.active?'未発動':'発動'+(style?'・'+style+(e.matched?' 一致':' 不一致'):'');
      return `<li><span>${e.label}</span><b class="${e.active?'tr-active':''}">${state}</b></li>`;
    }).join('');
    return `<section class="tr-draw"><h3>今回の抽選 <strong>${report.frame}枠 ・ ${styles[report.matchedStyle]}</strong></h3>
      <ul>${rows}</ul></section>`;
  }
  function meter(name,i) {
    const level=profile.meters[i];
    const bars=[1,2,3,4].map(v=>`<i class="${v<=level?'tr-fill':''}"></i>`).join('');
    const current=report?.matchedStyle===i;
    return `<div class="tr-meter${current?' tr-match':''}" role="group" aria-label="${name}、4段階の${level}">
      <span class="tr-style">${name}</span><span class="tr-frames">${i*2+1}・${i*2+2}枠</span>
      <div class="tr-scale">${bars}</div>
      <span class="tr-rate" aria-label="発動率 ${level?'1/'+activation[level]:'なし'}">${level?'1/'+activation[level]:'―'}</span>
    </div>`;
  }
  function counter(s) {
    const value=profile[s.key],tier=s.counts.filter(threshold=>value>=threshold).length-1;
    const waiting=s.key==='training'&&!profile.meters.some(Boolean)&&tier>0;
    const rate=waiting?'待機中':s.rates[tier]?'発動 1/'+s.rates[tier]:'未達';
    const next=s.counts[tier+1];                       
    return `<section class="tr-counter">
      <h4>${s.name}<b>${value}回</b></h4>
      <div class="tr-switch">${s.label}<span>${rate}</span></div>
      <p class="tr-next">${next?`あと${next-value}回で 1/${s.rates[tier+1]}`:'スイッチMAX'}</p>
    </section>`;
  }
  function render() {
    values.innerHTML=result()+
      `<section class="tr-meters">
        <h3><span>脚質</span><span>対応枠</span><span>メーター</span><span>発動率</span></h3>
        ${styles.map(meter).join('')}
      </section>
      <div class="tr-counters">${switches.map(counter).join('')}</div>`;
  }
  
  let openedAt=-1e9;
  const fresh=()=>performance.now()-openedAt<450;
  dialog.querySelector('.tr-close').addEventListener('click',()=>{if(!fresh())dialog.close()});
  dialog.addEventListener('click',evt=>{
    if(evt.target!==dialog||fresh())return;
    const box=dialog.getBoundingClientRect();
    if(evt.clientX<box.left||evt.clientX>box.right||evt.clientY<box.top||evt.clientY>box.bottom)dialog.close();
  });
  details.addEventListener('toggle',()=>{
    if(details.open)page.scrollTop+=details.getBoundingClientRect().top-page.getBoundingClientRect().top;
  });
  function update(next,nextReport=null){
    profile=next;
    report=nextReport;
    if(dialog.open)render();
  }
  function open(){
    if(!profile||dialog.open)return;
    details.open=false;
    render();
    dialog.showModal();openedAt=performance.now();
    page.scrollTop=0;
  }
  return {update,open};
}

;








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

;

const tengerRounds = [
  ['暁の蹄賞', 5000],
  ['疾風カップ', 5000],
  ['雲海ステークス', 5000],
  ['銀翼記念', 10000],
  ['天空王冠', 15000],
  ['TENGERグランプリ', 20000]
].map(([name,prize],i)=>Object.freeze({number:i+1,name,prize}));
const racePoints = n=>n.toLocaleString('ja-JP')+'P';
function gameSeries(version,initial=null){
  const key='tenger.series.v1.'+version;
  const count=tengerRounds.length;
  let memory=initial||{completed:0,points:0,places:[]};
  function history(){
    if(initial)return memory;
    try{
      const state=JSON.parse(localStorage.getItem(key));
      if(state && Number.isSafeInteger(state.completed) && state.completed>=memory.completed &&
          Number.isSafeInteger(state.points) && state.points>=0 &&
          Array.isArray(state.places) && state.places.length===state.completed%count &&
          state.places.every(n=>Number.isInteger(n)&&n>=1&&n<=16))memory=state;
    }catch{} 
    return memory;
  }
  function current(){
    const serial=history().completed;
    return {...tengerRounds[serial%count],serial};
  }
  function settle(round,rank){
    const prev=history();
    if(prev.completed!==round.serial)return {amount:0,total:prev.points,stale:true};
    const amount=rank===0?round.prize:0;
    const completed=prev.completed+1,points=prev.points+amount;
    const places=completed%count?[...prev.places,rank+1]:[];
    memory={completed,points,places};
    try{if(!initial)localStorage.setItem(key,JSON.stringify(memory))}catch{}
    return {amount,total:points,stale:false};
  }
  return {current,history,settle,key};
}
function roundStrip(round){
  const progress=tengerRounds.map(r=>'<i class="'+(r.number<=round.number?'lit':'')+'"></i>').join('');
  return '<span class="raceNo">第'+round.number+'戦<span class="pips">'+progress+'</span></span>'+
    '<span class="raceTitle">'+round.name+'</span>'+
    '<span class="racePurse">優勝 <strong>'+racePoints(round.prize)+'</strong></span>'+
    '<svg aria-hidden="true" viewBox="0 0 48 48"><path stroke="currentColor" stroke-width="4" stroke-linecap="round" d="M8 11h1m9 0h23M8 24h1m9 0h23M8 37h1m9 0h23"/></svg>';
}
function seriesTable(state){
  const rows=tengerRounds.map(({name,number,prize},i)=>{
    const place=state.places[i],next=state.places.length===i;
    return '<li'+(next?' aria-current="step"':'')+'><span>第'+number+'戦</span><strong>'+name+'</strong>'+
      '<span class="payout">'+racePoints(prize)+'</span>'+
      (next?'<b>今回</b>':place?'<b class="'+(place===1?'winner':'')+'">'+place+'着</b>':'<b>―</b>')+'</li>';
  }).join('');
  return '<ol>'+rows+'</ol><div class="balance"><span>累計獲得ポイント</span><strong>'+racePoints(state.points)+'</strong></div>';
}

;
function gameUI(horseName=()=>'テンゲルスター') {
const palette=[
 ['白','#fffffe','#d7d7d1','#a7a49a','#252829'],
 ['黒','#595d6e','#272938','#100d17','#fff9ed'],
 ['赤','#ff6966','#cc141f','#800212','#fff9ed'],
 ['青','#599bff','#1452bd','#072778','#fff9ed'],
 ['黄','#fff881','#ffd33a','#da8706','#382202'],
 ['緑','#48ce89','#069452','#024b36','#fff9ed'],
 ['橙','#ffc259','#ff801b','#ba3300','#381600'],
 ['桃','#ffa4ce','#f972a4','#be325e','#3e0b23']
];
const frameOf=n=>Math.ceil(n/2);
const serif="'Noto Serif CJK JP','Hiragino Mincho ProN','Yu Mincho',serif", roman="'Liberation Serif',Georgia,'Times New Roman',serif",sans="'Noto Sans CJK JP','Hiragino Kaku Gothic ProN',sans-serif";
const sg=(id,colors,dir="v")=>'<linearGradient id="'+id+'" x1="0%" y1="0%" x2="'+(dir=="v"?0:100)+'%" y2="'+(dir=="h"?0:100)+'%">'+colors.map((c,i)=>'<stop offset="'+100*i/(colors.length-1)+'%" stop-color="'+c+'"/>').join("")+'</linearGradient>';
const rad=(id,x,y,arr)=>'<radialGradient id="'+id+'" cx="'+x+'%" cy="'+y+'%" r="73%">'+arr.map((a,i)=>'<stop offset="'+100*i/(arr.length-1)+'%" stop-color="'+a[0]+'" stop-opacity="'+a[1]+'"/>').join("")+'</radialGradient>';
const gold='url(#gold)', goldv='url(#g2)',light='#fff2c5', ivory='#fff8e8', forest='#003f33',ink='#092620',dark='#271507';

const escapeText=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const nameLength=t=>Array.from(t).length;
function txt(x,y,t,size,fill=ivory,font=serif,anchor="middle",stroke="none",sw=0,letter=0,width=0){
 const fit=width?' textLength="'+width+'" lengthAdjust="spacingAndGlyphs"':'';
 return '<text x="'+x+'" y="'+y+'" font-family="'+font+'" font-size="'+size+'" font-weight="bold" text-anchor="'+anchor+'" stroke="'+stroke+'" stroke-width="'+sw+'" paint-order="stroke fill" fill="'+fill+'" letter-spacing="'+letter+'"'+fit+'>'+escapeText(t)+'</text>';
}


let measure;
function fitName(x,y,name,size,limit,fill,font=sans,anchor='start'){
 if(!measure&&typeof document!=='undefined')measure=document.createElement('canvas').getContext?.('2d');
 let width=nameLength(name)*size;
 if(measure?.measureText){
   measure.font='bold '+size+'px '+font;
   width=measure.measureText(name).width||width;
 }
 const height=Math.max(35,Math.min(size,Math.floor(size*limit/width)));
 return txt(x,y-(size-height)*.36,name,height,fill,font,anchor,'none',0,0,width>limit?limit:0);
}
function rich(x,y,t,size,c=light,font=serif,edge='#381800',sp=0,s=3){
 return txt(x,y+s,t,size,edge,font,'middle',edge,s*1.3,sp)+txt(x,y,t,size,c,font,'middle','none',0,sp)
}
const group=(t,s)=>'<g transform="'+t+'">'+s+'</g>';
const pos=(x,y,s)=>group('translate('+x+' '+y+')',s);
const rect=(x,y,w,h,r,c,str="none",n=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+str+'" stroke-width="'+n+'"/>';
const cir=(x,y,r,c,str="none",n=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+str+'" stroke-width="'+n+'"/>';
const path=(d,c,str="none",n=0)=>'<path d="'+d+'" fill="'+c+'" stroke="'+str+'" stroke-width="'+n+'"/>';
const cut=(x,y,w,h,k,c,str="none",sw=1)=>path('M'+(x+k)+' '+y+' h'+(w-2*k)+' q0 '+k+' '+k+' '+k+' v'+(h-2*k)+' q-'+k+' 0 -'+k+' '+k+' h-'+(w-2*k)+' q0 -'+k+' -'+k+' -'+k+' v-'+(h-2*k)+' q'+k+' 0 '+k+' -'+k+' Z',c,str,sw);
const line=(x1,x2,y,c=gold,h=2)=>rect(x1,y,x2-x1,h,0,c);
const diamond=(x,y,r,c=goldv)=>pos(x,y,path('M0 -'+r+' L'+r+' 0 0 '+r+' -'+r+' 0Z',c,'#743608',1.5));
const star=(x,y,r)=>group('translate('+x+' '+y+') scale('+r/10+')',path('M0-10 Q.65-1.1 8 0 Q.6.9 0 10 Q-.6.9-8 0 Q-.65-1.1 0-10Z','#fffbdc'));
function leaves(x,y,scale,flip){
 let a=path('M-4 65 Q-100 16 -35 -74','none','#804007',6)+path('M-4 65 Q-100 16 -35 -74','none',goldv,3.7);
 for(let i=0;i<7;i++){
 let t=i/7,u=1-t,px=-4*u*u-200*u*t-35*t*t,py=65*u*u+32*u*t-74*t*t;
 let ang=Math.atan2(2*(-49*u-90*t),2*(-96*u+65*t))*180/Math.PI;
 for(let k of [-1,1]){
 let L=(1-i*.039);
 let f=path('M0 0 Q12-14 37-4 Q13 9 0 0Z',goldv,'#784104',.9)+path('M1 0 L33-4 Q13 6 1 0Z','#ffed9c');
 a+=group('translate('+px+' '+py+') rotate('+(ang+36*k)+') scale('+L+' '+k*L+')',f);
 }
 }
 return group('translate('+x+' '+y+') scale('+(flip?-scale:scale)+' '+scale+')',a)
}
const pair=(cx,pad,y,s)=>leaves(cx-pad,y,s,false)+leaves(cx+pad,y,s,true);


function bevel(x,y,w,h,k,fill,edge='none',weight=0) {
 return path(`M${x+k} ${y}h${w-k*2}l${k} ${k}v${h-k*2}l-${k} ${k}h-${w-k*2}l-${k} -${k}v-${h-k*2}Z`,fill,edge,weight);
}
function mirror(width,shape) {
 return shape+group('translate('+width+' 0) scale(-1 1)',shape);
}
const veil=(opacity,s)=>'<g opacity="'+opacity+'">'+s+'</g>';
function foilLeaf() {
 return path('M0 0 L12 -9 38 -5 20 4Z','#ffea9e','#815219',1)+
   path('M0 0 L38 -5 20 4Z','#d78b21')+path('M12 -9 L38 -5 0 0Z','url(#paperFoil)')+
   path('M1 0 L38 -5 12 0Z','#fff2c8');
}
function paperLaurels(cx,pad,y,scale) {
 let branch=path('M-8 64L-43 35 -60 -3 -57 -45 -41 -69 -54 -42 -56 -4 -39 32Z','#ffcc59','#673309',1);
 
 const leaf=foilLeaf();
 for(const [u,v,a] of [[-17,57,-146],[-37,37,-130],[-51,13,-111],[-57,-12,-95],[-54,-37,-70]]) {
  for(const sign of [-1,1])branch+=group(`translate(${u} ${v}) rotate(${a+sign*36}) scale(.94 ${sign*.94})`,leaf);
 }
 branch+=group('translate(-45 -59) rotate(-45)',leaf);
 return pos(cx,y,mirror(0,group(`translate(-${pad} 0) scale(${scale})`,branch)));
}
function horsehead(){
 return path("M-8 56 L-39 35 -20 -11 2 -29 12 -56 19 -32 40 -10 48 20 34 26 13 8 1 23 10 43Z",goldv,'#4e2b10',2)+path("M-39 35 L-44 6 -20 -11 -24 -18 2 -29 -20 -7Z M-12 -31 L2 -48 6 -30Z","#f2b64e")+path("M-8 56 L-22 31 12 -22 1 23 10 43Z","#9e5110")+path("M16 -21 L32 11 47 19 37 -6Z","#d88a22")+path("M24 -12L31 -8 28 -4 23 -7Z","#342210");
}
function defs(){
 return '<defs>'+
 sg('paperFoil',['#fff6c1','#ffda7c','#e39932'],'d')+
 sg('foilEdge',['#c37b24','#ffe294','#9e5010'],'d')+
 sg('paperRed',['#ee362e','#c30d21','#a20b1d'],'d')+
 sg('paperGreen',['#169369','#00624a','#004831'],'d')+
 sg('inkGreen',['#003029','#004737','#00382f'],'d')+
 sg('panelGreen',['#087755','#04583f','#00332d'],'d')+
 
 '<pattern id="hemp" width="120" height="69.282" patternUnits="userSpaceOnUse">'+
 path('M0 0H120V69.282H0ZM0 0L120 69.282M120 0L0 69.282M60 0V69.282M0 34.641H120M0 0L20 34.641 0 69.282M20 34.641L40 0 60 34.641 80 0 100 34.641 120 0M20 34.641L40 69.282 60 34.641 80 69.282 100 34.641 120 69.282','none','#fff6c7',1.3)+'</pattern>'+
 sg('gold',['#793206','#d58218','#ffdc7a','#ffefad','#fad05d','#fff2bb','#c5811e','#8c4005'],'h')+
 sg('g2',['#fff6bf','#ffcd57','#ac5a07','#ffe273','#fbdf78','#b96b12','#6b2807'])+
 sg('enamel',['#ffffff','#fffdf3','#fff3cb'])+
 sg('type',['#ffffdf','#fff5bc','#fdce62','#ffa923'])+
 sg('card',['#129262','#0b674d','#003d32','#01513e'])+
 sg('well',['#001b19','#03342c','#05513c','#043e32'])+
 sg('button',['#fff9b6','#e9a637','#a34700','#ffcc5c','#ffec88','#f29f23','#7a3100'])+
 sg('red',['#fc9b4b','#ee301b','#c00a14','#a60011','#d91717','#ff5233'])+
 sg('blackred',['#84080b','#480204','#6a0704'])+
 sg('green',['#269d70','#0c7350','#00503b','#003b2c','#09684e','#43b27a'])+
 sg('page',['#075640','#043e31','#002d26','#024733'])+
 rad('velvet',52,17,[['#188663',.92],['#04684a',.5],['#00503b',.25],['#00372a',0]])+
 rad('aura',50,50,[['#fff6a3',1],['#ffd446',.88],['#fff48d',.08],['#f8bb2e',0]])+
 rad('pearl',33,21,[['#ffffff',1],['#fde580',1],['#e48b08',1],['#6f2d03',1]])+
 palette.map(([n,a,b,c],i)=>sg('tile'+i,[a,b,b,c])+
 rad('ball'+i,32,23,[['#ffffff',1],[a,1],[b,1],[c,1]])).join("")+
 '<pattern id="fabric" width="7" height="7" patternUnits="userSpaceOnUse">'+path('M0 0L7 7 M0 7L7 0','none','#c3f99f',.6)+'</pattern>'+
 '<pattern id="engrave" width="58" height="42" patternUnits="userSpaceOnUse">'+path('M0 21 Q15 21 29 0Q42 21 58 21Q42 21 29 42Q15 21 0 21Z','none','#d6d082',1.4)+'</pattern>'+
 '<clipPath id="tank"><circle cx="812" cy="550" r="177"/></clipPath></defs>';
}
function board(){
 let body=rect(0,1052,1080,868,0,'url(#panelGreen)')+
   veil(.073,rect(0,1052,1080,868,0,'url(#hemp)'));
 
 let pleats=path('M0 0H250L0 191Z','#167655')+
   path('M0 0L148 0 0 92Z','#005541')+path('M0 0H93L0 123Z','#37946a')+
   path('M0 851V611L231 851Z','#045642')+
   path('M0 851V679L77 851Z','#087051')+path('M0 851L77 771 192 851Z','#004437');
 let trim=rect(0,0,13,849,0,'url(#paperFoil)')+rect(13,0,5,849,0,'#74350b')+
   path('M27 0V765L105 835H401','none','#edbc61',2.5)+
   path('M19 0V73L96 0Z','#df972d')+path('M19 0V73L43 21Z','#fff1aa')+
   path('M19 0H96L43 21Z','#bd6718')+
   path('M19 777V846H140L68 818Z','#e5a235')+
   path('M19 777L68 818 19 846Z','#ffed9b')+
   path('M19 777L44 839 19 846Z','#9b5d1b')+
   path('M44 839L68 818 140 846Z','#ffc964')+
   path('M19 846L44 839 140 846Z','#673409')+
   path('M44 839L68 818 33 792Z','#d98421');
 body+=pos(0,1052,mirror(1080,pleats+trim));
 body+=line(0,1080,1048,'#49230b',17)+line(0,1080,1048,'url(#paperFoil)',12)+line(20,1060,1068,'#f8d07c',2);
 body+=line(96,984,1887,'#f5c267',2)+line(0,1080,1898,'url(#paperFoil)',10)+line(0,1080,1911,'#9b540e',4);
 body+=diamond(540,1888,14,'url(#paperFoil)')+diamond(513,1888,6)+diamond(567,1888,6);
 return body;
}


const figures = [
 'M34 0C56 0 68 19 68 50S56 100 34 100 0 81 0 50 12 0 34 0ZM34 9C24 9 22 25 22 50S24 91 34 91 46 75 46 50 44 9 34 9Z',
 'M0 100V92L10 91Q17 90 17 84V19L1 24V15L31 0H39V84Q39 90 46 91L54 92V100Z',
 'M0 100V90L25 63C39 48 45 40 45 27Q45 11 31 11Q18 11 13 28H3L5 10Q18 0 36 0C55 0 67 10 67 27C67 45 52 55 36 68L20 82H48Q57 82 60 70H68L65 100Z',
 'M4 11Q16 0 36 0C54 0 64 8 64 22C64 34 54 42 41 46C58 47 68 55 68 69C68 89 50 100 28 100C12 100 0 94 0 83C0 77 4 73 10 73C17 73 19 78 21 84Q23 91 31 91Q46 91 46 70C46 57 38 52 20 52V43C36 43 43 36 43 24Q43 10 31 10Q19 10 13 26H4Z',
 'M0 73V62L40 0H57V60H68V73H57V85Q57 91 67 92V100H24V92Q37 91 37 85V73ZM12 60H37V21Z',
 'M11 0H65L62 17H21L19 36Q27 33 34 33C55 33 68 44 68 64C68 86 51 100 28 100C11 100 0 93 0 83C0 77 4 73 10 73C16 73 19 78 21 84Q24 91 31 91C42 91 46 80 46 66Q46 45 27 45Q18 45 10 50L6 47Z',
 'M60 0V9Q27 13 23 45Q31 36 43 36C59 36 68 47 68 65C68 86 54 100 34 100C11 100 0 82 0 56C0 22 22 0 60 0ZM22 55C21 77 25 91 35 91C43 91 47 82 47 67Q47 46 36 46Q28 46 22 55Z',
 'M3 0H68V10C50 41 40 67 36 100H12Q15 72 54 18H24Q13 18 9 32H0Z',
 'M34 0C53 0 64 9 64 23Q64 36 47 45C62 52 68 60 68 72C68 89 54 100 33 100C14 100 0 91 0 76Q0 60 20 52Q3 42 3 28C3 11 16 0 34 0ZM39 40Q48 32 48 23Q48 9 34 9Q21 9 21 21Q21 31 39 40ZM28 57Q17 65 17 76Q17 91 34 91Q49 91 49 78Q49 68 28 57Z',
 'M8 100V91Q41 87 45 55Q37 64 25 64C9 64 0 53 0 35C0 14 14 0 34 0C57 0 68 18 68 44C68 78 46 100 8 100ZM46 45C47 23 43 9 33 9C25 9 21 18 21 33Q21 54 32 54Q40 54 46 45Z'
];
function digits(x,y,n,height,fill,edge='none',weight=0){
  const chars=String(n).split('');
  const gap=11, widths=chars.map(c=>c==='1'?54:68);
  let left=-(widths.reduce((a,b)=>a+b,0)+gap*(chars.length-1))/2;
  let glyphs='';
  chars.forEach((c,k)=>{
    glyphs+='<path transform="translate('+left+' -50)" d="'+figures[c]+'"/>';
    left+=widths[k]+gap;
  });
  return '<g data-value="'+n+'" transform="translate('+x+' '+y+') scale('+(height/100)+')" fill="'+fill+'" fill-rule="evenodd" stroke="'+edge+'" stroke-width="'+weight+'" stroke-linejoin="round" paint-order="stroke fill">'+glyphs+'</g>';
}
function topSummary(n,stage){
 const frame=frameOf(n);
 const name=horseName(),length=nameLength(name);
 let a=pos(120,1151,
   bevel(-57,-53,114,114,32,'#00221a')+
   bevel(-57,-57,114,114,32,'url(#paperFoil)','#65360b',2)+
   path('M-57 -25L-25 -57 -48 -19Z M25 -57L57 -25 46 -16Z M-25 57L25 57 15 46Z','#ce7e20')+
   bevel(-49,-49,98,98,28,'url(#inkGreen)','#65390a',2)+
   bevel(-44,-44,88,88,26,'none','#fcda81',1.6)+group('scale(.705)',horsehead()));
 
 if(length>9)a=group('translate(149 1110) scale(.54) translate(-120 -1151)',a);
 a+=bevel(203,1084,256,52,12,'#003e30','#f6ce69',2.3);
 a+=txt(226,1124,'脚質適性',35,'#ffe7a3',sans,'start','none',0,4);
 a+=path('M408 1095L427 1110 408 1125 415 1110Z','#ffe49a');
 a+=length>9?fitName(69,1198,name,44,508,ivory,serif):txt(202,1198,name,Math.min(49,367/length),ivory,serif,'start','none',0,.5);
 a+=rect(598,1102,2.8,96,0,'url(#paperFoil)')+diamond(599.4,1151,7,'url(#paperFoil)');
 for(let j=0;j<2;j++){
 const x=649+j*196;
 a+=bevel(x,1093,111,116,15,'url(#inkGreen)','#ffdb82',3);
 a+=bevel(x+6,1099,99,104,11,'none','#ad8a4c',1.4);
 a+=pos(x,1093,path('M0 15L15 0H31L0 31Z M111 101L96 116H80L111 85Z','url(#paperFoil)'));
 a+=n?digits(x+55.5,1151,j?n:frame,60,'url(#type)','#001d17',5):rich(x+55,1178,'?',81,ivory,roman,'#021811');
 a+=rich(x+157,1174,j?'番':'枠',53,ivory,serif,'#092420',0,2);
 }
 return a;
}
function cursor(no){
 const i=frameOf(no)-1;
 return 'translate('+(53+248*(i%4))+' '+(1298+177*Math.floor(i/4))+')';
}
function cell(i,chosen){
 const [,hi,mid,lo,label]=palette[i];
 let s=bevel(0,7,230,158,18,'#00251b')+
   bevel(0,0,230,158,18,chosen?'#fff681':'url(#paperFoil)',chosen?'#fffad3':'#5b360e',chosen?6:2)+
   bevel(5,5,220,148,15,'url(#inkGreen)','#764311',2)+
   mirror(230,path('M5 118L37 153H20L5 138Z','#0a5443')+
     path('M5 138L20 153H37Z','#002720'));
 
 s+=path('M5 67V20L20 5H210L225 20V67Z',mid);
 s+=mirror(230,
   path('M5 20L20 5H76L35 42 5 65Z',hi)+
   path('M5 20L35 42 5 66Z',lo)+
   path('M5 20L20 5H76Z',lo)+
   path('M35 42L76 5 57 66H5Z',mid)+
   veil(.34,path('M35 42L76 5 57 66Z',lo))+
   path('M5 66L35 42 57 66Z',lo)+
   diamond(34,38,9,'url(#paperFoil)'));
 s+=veil(.22,path('M76 5H154L139 15H91Z','#fff'))+
   line(6,224,66,'url(#paperFoil)',3);
 s+=txt(115,54,(i+1)+'枠',43,label,sans,'middle','none',0,2);
 s+=rect(114,79,2,58,0,'#b79b64')+diamond(115,109,5);
 for(let j=0;j<2;j++){
 let num=i*2+j+1,select=chosen===num,center=62+106*j;
 if(select) s+=bevel(center-48,74,96,70,11,'url(#paperFoil)','#fffac2',3);
 s+=digits(center,109,num,46,select?'#401902':ivory,select?'#fff6b4':'#001511',3);
 }
 if(chosen)s+=star(6,12,21)+star(226,141,25);
 return group(cursor(2*i+1),s);
}
function press(label,done,part){
 const cx=done?700:540;
 const width=done?552:748;
 function btn(x,w,text,small){
  const k=small?31:46;
  let a=bevel(0,12,w,160,k,'#001912')+bevel(0,7,w,160,k,'#6f320a')+
    bevel(0,0,w,160,k,'url(#paperFoil)','#693208',3)+
    mirror(w,path(`M0 ${k} L${k} 0 68 0 9 78Z`,'#ffe9a2')+
      path(`M0 80L${k} 160 0 ${160-k}Z`,'#b7631b'))+
    bevel(8,8,w-16,144,k-5,'url(#foilEdge)','#fff0af',2.7)+
    bevel(15,15,w-30,130,k-9,small?'url(#paperGreen)':'url(#paperRed)',small?'#024537':'#760714',4.5);
  
  const wing=path('M15 52L52 15 103 15 80 80 15 108Z',small?'#149e71':'#f24b36')+
    path('M15 52L80 80 15 108Z',small?'#005036':'#91051b')+
    path('M15 108L80 80 62 145 52 145Z',small?'#0c855e':'#cf192a')+
    path('M15 108L80 80 52 145Z',small?'#056447':'#b00c1e')+
    path('M52 15H103L80 80Z',small?'#108664':'#d92424')+
    path('M62 145L80 80 114 145Z',small?'#004f37':'#9e0019');
  a+=mirror(w,small?group('translate(8 0) scale(.51 1)',wing):wing)+
    bevel(24,24,w-48,112,k-14,'none','#ffdf8c',2)+
    veil(.16,path(`M${k+12} 25H${w-k-12}L${w-k-31} 36H${k+28}Z`,'#fff8c5'));
  if(!small&&!done&&text)a+=paperLaurels(w/2,212,85,.675);
  if(text)a+=rich(w/2,small?98:104,text,small?46:(done?58:text.length>5?60:71),ivory,serif,small?'#022d21':'#630706',small?0:5,3);
  return pos(x-w/2,0,a);
 }
 if(part==='back')return btn(252,302,label,true);
 if(part==='main')return btn(cx,width,label,false);
 if(done)return '';
 let tail=path('M48 49L221 35 221 143 47 152 87 99Z','#00261b')+
   path('M48 41L221 27 221 135 47 144 87 91Z','#a3061b','#eeb857',4)+
   path('M51 43L167 34 110 90Z','#e83729')+
   path('M51 43L110 90 87 91Z','#fc6250')+
   path('M87 91L110 90 51 141Z','#790614')+
   path('M110 90L171 79 211 133 51 141Z','#d21c28')+
   path('M169 33L211 31 165 81 214 135 167 135 110 90Z','#760314')+
   diamond(133,87,16,'url(#paperFoil)')+
   path('M133 72V102L148 87Z','#c6741c');
 return pos(0,1680,mirror(1080,tail));
}
function reveal(n){
 const i=frameOf(n)-1;
 let s=cir(0,0,274,'url(#aura)');
 for(let j=0;j<24;j++){
   s+=group('rotate('+(j*15)+')',veil(.46-.17*(j%2),
     path('M-15 -92 L0 -'+(165+22*(j%3))+' 14 -102Z','#fff6b4')));
 }
 s+=paperLaurels(0,60,5,1.51)+cir(0,5,114,'#652704');
 
 let rim='';
 for(let j=0;j<20;j++)rim+=group('rotate('+(18*j)+')',
   path('M-18 -110 L0 -125 18 -110 13 -91H-13Z','url(#paperFoil)')+
   path('M0 -125L18 -110 13 -91 0 -101Z','#bd7321'));
 s+=cir(0,0,113,'#e39d3a')+rim+
   cir(0,0,104,'url(#tile'+i+')','#603207',4)+cir(0,0,95,'none','#ffe59d',2);
 s+=digits(0,0,n,100,(i===0||i===4)?'#39210d':'url(#enamel)',(i===0||i===4)?'#fffbed':'#43200d',5);
 s+=star(-82,-76,37)+star(103,-33,25)+star(55,-116,16)+star(176,34,19)+star(-160,-50,18);
 s+=pos(0,131,mirror(0,path('M-142 -23L-209 -14 -185 14 -198 49 -120 37 -101 20Z','#a00919','#ffcd58',4)+
   path('M-156 -12L-205 -13 -185 14Z','#e54331')+
   path('M-158 20L-120 37 -118 14Z','#5a0f08'))+
   bevel(-155,-34,310,70,15,'url(#inkGreen)','#ffe568',5)+
   mirror(0,path('M-152 -17L-139 -31H-119L-152 6Z','#0c7653')+
     path('M-152 18L-138 33H-118L-152 6Z','#004537'))+
   rich(0,17,'枠番決定',45,'#ffedbc',serif,'#1f1000',3,2));
 return '<g id="celebration"></g><g id="medal" transform="translate(813 557)">'+s+'</g>';
}
function dynamic(state='ready',n=0,lit=0){
 let ready=state==='ready',roll=state==='drawing',done=state==='done';
 let v=group('translate(0 -22)',topSummary(done?n:0,state));
 for(let i=0;i<8;i++){
  let isSelected=done&&(frameOf(n)-1===i);
  v+='<g opacity="'+(done && !isSelected ? 0.66 : 1)+'">'+cell(i,isSelected?n:0)+'</g>'
 }
 if(roll)v+='<g id="drawCursor" transform="'+cursor(lit)+'">'+
   bevel(0,0,230,158,18,'none','#fffad3',6)+bevel(4,4,222,150,16,'none','#fff681',2)+
   star(4,14,21)+star(227,138,25)+'</g>';
 if(ready||roll)v+=press('',false,'edges');
 if(done)v+=reveal(n);
 return v;
}

function list(n,order,results,round,receipt,vs) {
 let s=rect(0,0,1080,1920,0,'#00251f')+rect(0,0,1080,1920,0,'url(#velvet)')+'<g opacity=".12">'+rect(0,0,1080,1920,0,'url(#engrave)')+'</g>';
 s+=cut(22,24,1036,1872,35,'none',gold,6)+cut(35,37,1010,1846,33,'none','#fada83',1.7);
 const title=vs?round.name:'第'+round.number+'戦　'+round.name;
 s+=pair(540,Math.min(384,title.length*24+32),99,.49)+rich(540,115,title,46,'url(#type)',serif,'#14281e',1,2);
 s+=rich(540,205,results?'レース結果':'出走表',72,ivory,serif,'#0e241f',6,3);
 const same=results&&results.results.filter(p=>p.rank===results.player.rank).length>1;
 const mine=frameOf(n)+'枠 '+n+'番';
 
 const both=(a,b)=>rect(96,234,34,34,6,'url(#type)','#7a3e00',2)+fitName(144,265,'あなた '+a,40,370,ivory,sans)+rect(560,234,34,34,6,'url(#paperRed)','#ffcd58',2)+fitName(608,265,'相手 '+b,40,370,ivory,sans);
 if(results){
    const label=results.story.photo;
    s+=rect(773,146,219,68,15,'#054332','#e3b657',2)+txt(882,192,label,Math.min(36,194/label.length),'#ffe89d',sans);
    if(vs){
      s+=both(n+'番　'+(results.player.rank+1)+'着',vs.no+'番　'+(vs.foeRank+1)+'着');
      s+=vs.won?rich(540,333,'あなたの勝ち！',58,'url(#type)',serif,'#5a2100',3,3):rich(540,333,'相手の勝ち',54,'#dfe9ff',serif,'#13204a',3,3);
    }else{
    if(round.number===tengerRounds.length)s+=rect(88,146,219,68,15,'url(#type)')+txt(198,192,'全6戦終了',36,ink,sans);
    const player=results.player.name??horseName();
    const summary=player+'　'+mine+'　'+(results.player.rank+1)+'着'+(same?'同着':'');
    s+=nameLength(player)>9?fitName(540,265,summary,40,918,ivory,sans,'middle'):txt(540,265,summary,40,ivory,sans);
    const won=receipt.stale?'別画面で確定済み':'獲得  +'+racePoints(receipt.amount);
    s+=txt(520,325,won,43,receipt.amount?'#ffdd72':light,sans,'end')+diamond(553,309,9)+txt(586,325,'累計 '+racePoints(receipt.total),41,light,sans,'start');
    }
 }else{
    s+=vs?both(mine,frameOf(vs.no)+'枠 '+vs.no+'番'):txt(540,265,'全16頭　・　あなたの馬は '+mine,40,ivory,sans);
    if(vs)s+=rich(540,330,'先にゴールした方の勝ち！',46,'#ffde81',serif,'#203119',2,2);
    else s+=line(115,302,306,gold)+line(778,965,306,gold)+diamond(302,306,8)+diamond(778,306,8)+
      rich(540,325,'優勝  '+racePoints(round.prize),49,'#ffde81',serif,'#203119',2,2);
 }
 const coatX=!results&&order.some(([name])=>nameLength(name)>9)?910:876;
 if(!results)s+=rect(76,359,928,79,12,'url(#type)')+txt(159,415,'枠',41,ink,sans)+txt(330,415,'馬番',41,ink,sans)+txt(448,415,'馬名',41,ink,sans,'start')+txt(coatX,415,'毛色',41,ink,sans);
 if(results) {
   s+=rect(76,359,928,79,12,'url(#type)')+txt(165,415,'着順',41,ink,sans)+txt(339,415,'馬番',41,ink,sans)+txt(557,415,'馬名',41,ink,sans);
   for(let i=0;i<16;i++){
     const p=results.results[i],y=449+76*i,me=p.no===n,foe=!!vs&&p.no===vs.no;
     s+=rect(76,y,928,70,6,me?'url(#type)':foe?'url(#paperRed)':(i%2?'#003b30':'#0d5140'),foe?'#ffcd58':'none',foe?2.5:0);
     const joint=results.results.filter(h=>h.rank===p.rank).length===2;
     const letter=me?'#402400':p.rank===0?'#ffd665':ivory;
     s+=digits(joint?119:165,y+35,p.rank+1,38,letter);
     if(joint)s+=txt(193,y+48,'同着',34,letter,sans);
     s+=rect(272,y+3,134,64,7,'url(#tile'+(p.no-1>>1)+')','#ffcc68',2)+digits(339,y+35,p.no,38,palette[p.no-1>>1][4]);
     const inkName=me?'#402400':ivory;
     s+=nameLength(p.name)>9?fitName(456,y+51,p.name,44,530,inkName):txt(456,y+51,p.name,44,inkName,sans,'start');
   }
   return s;
 }
 for(let i=0;i<16;i++){
   const k=Math.floor(i/2),y=449+76*i,me=(i+1===n),foe=!!vs&&i+1===vs.no,name=order[i][0],coat=order[i][1];
   if(i%2===0)s+=rect(76,y,166,145,7,'url(#tile'+k+')','#e9bc60',2)+digits(159,y+72.5,k+1,46,palette[k][4]);
   s+=rect(251,y,753,70,4,me?'url(#type)':foe?'url(#paperRed)':(i%2?'#003b30':'#0d5140'),foe?'#ffcd58':'none',foe?2.5:0);
   const hue=me?'#432606':ivory;
   s+=digits(330,y+35,i+1,36,hue);
   s+=nameLength(name)>9?fitName(377,y+50,name,43,462,hue):txt(405,y+50,name,43,hue,sans,'start');
   s+=txt(coatX,y+49,coat,36,hue,sans);
 }
 return s;
}
function backButton(){return rect(175,7,730,145,68,'#412707')+rect(175,0,730,145,68,'url(#button)')+rect(187,12,706,121,59,'url(#green)','#fff0a1',3)+rich(540,94,'抽選結果に戻る',57,ivory,serif,'#081d14',3);}
return {base:()=>defs()+board(),dynamic,list,press,backButton,cursor};
}

;


function lotteryFX(foreground){
 const art=document.getElementById('art'),screen=document.getElementById('screen');
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 let canvas=screen.querySelector('.paperDrum');
 if(!canvas){
   canvas=make(440,360);canvas.className='paperDrum';
   canvas.setAttribute('aria-hidden','true');
   art.after(canvas);
 }
 const ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,440,360);
 const swatches=[[856,684,31],[1075,768,29.6],[913,552,31.5],[1029,579,31.3],
   [1093,666,31.7],[996,690,30.6],[934,641,31.5],[794,625,31.4]];
 const sprites=[];
 
 
 const initial=[[2,913,552,4],[3,1029,579,10],[7,794,625,0],[6,934,641,26],
   [4,1093,666,0],[5,996,690,4],[0,856,684,8],[2,797,722,-20],
   [1,920,736,-13],[6,857,755,-45],[7,1030,736,-37],[1,1075,768,23],
   [3,819,770,-2],[4,873,778,34],[0,1017,789,24],[5,945,795,-58]];
 const balls=initial.map(([color,x,y,z],i)=>({
   color,x:x-944,y:y-650,z,angle:0,spin:(i%2?-1:1)*(1.1+(i*37%19)*.1),
   vx:160*Math.cos(i*2.39)-.76*(y-650),vy:-205-i*31%210+.82*(x-944),
   vz:175*Math.sin(i*3.71)
 }));
 const order=balls.slice();
 const aperture=new Path2D('M850 464H1038 Q1155 524 1156 650 Q1157 737 1083 801 L808 801 Q731 736 732 650 Q733 528 850 464Z');
 const spout=new Path2D('M896 804L898 761 888 756 944 733 998 756 989 761 990 804Z M850 463H1038L985 469 975 469 974 477H911L909 469Z');
 const panel=make(440,360),p=panel.getContext('2d');
 
 
 p.translate(-724,-452);
 const gradient=(x,y,x1,y1,stops)=>{
   const g=p.createLinearGradient(x,y,x1,y1);
   stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g;
 };
 p.fillStyle=gradient(0,472,0,798,['#455960','#637775','#668b58','#567e42','#444b2c']);
 p.fillRect(724,452,440,360);
 for(const y of [525,599,639,661,704,741]){
   p.fillStyle=y===525?'#dce7d22b':'#e8f4bf59';p.fillRect(730,y,438,8);
   p.fillStyle='#14282938';p.fillRect(730,y+8,438,3);
 }
 p.fillStyle=gradient(926,0,961,0,['#754511','#f4b02d','#ffe780','#e5990d','#995700','#462c0f']);
 p.fillRect(927,465,34,303);
 p.fillStyle='#ffde8288';p.fillRect(941,468,3,289);
 const glass=ctx.createRadialGradient(944,650,133,944,650,216);
 glass.addColorStop(0,'#fffffb00');glass.addColorStop(.83,'#fcf6cf14');
 glass.addColorStop(.94,'#fffeea55');glass.addColorStop(1,'#fffced0d');
 const sparkle=new Path2D('M784 564Q799 523 836 490L866 494 831 548Z M1104 753Q1124 709 1135 675Q1138 708 1125 731Z');
 const edge=new Path2D('M767 605Q786 503 874 471 M1053 485Q1127 544 1136 635');
 function prepare(){
   for(const [x,y,r] of swatches){
     const tile=make(68,68),c=tile.getContext('2d');
     c.beginPath();c.arc(34,34,33,0,Math.PI*2);c.clip();
     c.drawImage(art,x-r,y-r,r*2,r*2,1,1,66,66);
     sprites.push(tile);
   }
 }
 
 
 
 function advance(dt,t){
   const pressure=Math.max(0,Math.min(1,(2.25-t)*2.7));
   for(const b of balls){
     const jet=pressure*Math.max(0,(b.y+20)/135);
     b.vx+=(-jet*(960+b.y*5)+2.8*pressure*b.z-1.6*b.y-.33*b.vx)*dt;
     b.vy+=(915+2.9*b.x-jet*2650-.26*b.vy)*dt;
     b.vz+=(380*Math.sin(t*8+b.color)-2.1*b.z-.22*b.vz)*dt;
     b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
     b.angle+=dt*b.spin;
   }
   for(let i=0;i<16;i++)for(let j=0;j<i;j++){
     const a=balls[i],b=balls[j],x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
     const sq=x*x+y*y+z*z;
     if(sq>=64*64||sq<.00001)continue;
     const len=Math.sqrt(sq),q=(64-len)*.5/len;
     a.x-=x*q;a.y-=y*q;a.z-=z*q;b.x+=x*q;b.y+=y*q;b.z+=z*q;
     const v=((b.vx-a.vx)*x+(b.vy-a.vy)*y+(b.vz-a.vz)*z)/sq;
     if(v<0){
       const k=.96*v;
       a.vx+=x*k;a.vy+=y*k;a.vz+=z*k;b.vx-=x*k;b.vy-=y*k;b.vz-=z*k;
     }
   }
   for(const b of balls){
     if(b.y>126){b.y=126;b.vy=-Math.abs(b.vy)*.87}
     const length=Math.sqrt(b.x*b.x+b.y*b.y+b.z*b.z);
     if(length<=177)continue;
     const k=177/length;
     b.x*=k;b.y*=k;b.z*=k;
     const bounce=1.935*Math.max(0,b.x*b.vx+b.y*b.vy+b.z*b.vz)/(177*177);
     b.vx-=bounce*b.x;b.vy-=bounce*b.y;b.vz-=bounce*b.z;
   }
 }
 let elapsed=0;
 return function frame(t){
   if(!art.complete||!art.naturalWidth)return;
   if(!sprites.length)prepare();
   while(elapsed+1/120<=t){elapsed+=1/120;advance(1/120,elapsed)}
   const fade=Math.min(1,t/.068);
   ctx.clearRect(0,0,440,360);
   ctx.save();ctx.translate(-724,-452);ctx.clip(aperture);
   ctx.globalAlpha=fade;
   ctx.drawImage(panel,724,452);
   order.sort((a,b)=>a.z-b.z);
   for(const b of order){
     const scale=850/(850-b.z);
     ctx.save();ctx.translate(944+b.x*scale,650+b.y*scale);
     ctx.rotate(.34*Math.sin(b.angle));ctx.scale(scale,scale);
     ctx.drawImage(sprites[b.color],-34,-34);ctx.restore();
   }
   ctx.save();ctx.clip(spout);ctx.drawImage(art,724,452,440,360,724,452,440,360);ctx.restore();
   ctx.fillStyle=glass;ctx.fillRect(724,452,440,360);
   ctx.fillStyle='#ffffffab';ctx.fill(sparkle);
   ctx.lineWidth=5;ctx.strokeStyle='#ffffff73';ctx.stroke(edge);
   ctx.restore();
 };
}


function winnerFX(field, foreground, race, reduced){
  const medal=field.querySelector('#medal');
  const layer=field.querySelector('#celebration');
  const clamp=x=>Math.min(1,Math.max(x,0));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const out=x=>1-Math.pow(1-clamp(x),3);
  const tr=(e,x,y,s=1,angle=0)=>e.setAttribute('transform','translate('+x+' '+y+') scale('+s+') rotate('+angle+')');
  const alpha=(e,v)=>e.setAttribute('opacity',clamp(v));
  const star='M0 -1Q.045 -.09 .86 0Q.045 .09 0 1Q-.045 .09 -.86 0Q-.045 -.09 0 -1';
  let rays='', chips='', glints='';
  const gold=['#ffcc48','#fff6c9','#fffdfa','#ffab25','#ffd365','#fff3a5'];
  for(let i=0;i<32;i++){
    const length=410+((i*73)%235);
    rays+='<path transform="rotate('+(i*11.25)+')" d="M-8 -115 L-26 -'+length+' L'+(i%2?20:55)+' -'+length+' L6 -115Z" fill="url(#ray)" opacity="'+(i%2 ? .45 : .83)+'"/>';
  }
  for(let i=0;i<(reduced?0:76);i++){
    const c=i%7===0?'#d12826':i%11===0?'#14ae80':gold[i%6];
    chips+='<path fill="'+c+'" d="'+(i%5===0?star:'M-.52 -1L.48 -.9L.53 1L-.46 .87Z')+'"/>';
  }
  for(let i=0;i<15;i++){
    glints+='<g><circle r="1.32" fill="url(#glint)"/><path d="'+star+'" fill="#fffde6"/></g>';
  }
  layer.innerHTML='<defs>'+
    '<linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffda5d" stop-opacity="0"/><stop offset=".74" stop-color="#ffcf40" stop-opacity=".68"/><stop offset="1" stop-color="#fffbc0"/></linearGradient>'+
    '<radialGradient id="glint"><stop stop-color="#ffffff"/><stop offset=".26" stop-color="#ffec8c" stop-opacity=".87"/><stop offset="1" stop-color="#ffb311" stop-opacity="0"/></radialGradient>'+
    '<radialGradient id="spot"><stop stop-color="#66450b" stop-opacity=".34"/><stop offset=".62" stop-color="#002b26" stop-opacity=".76"/><stop offset="1" stop-color="#001412" stop-opacity=".91"/></radialGradient>'+
    '<clipPath id="stage-clip"><rect width="1080" height="1048"/></clipPath></defs>'+
    '<g clip-path="url(#stage-clip)"><rect id="shade" width="1080" height="1048" fill="url(#spot)"/>'+
    '<g id="shine"><circle r="480" fill="url(#glint)"/><g id="rays">'+rays+'</g></g>'+
    '<g id="echo"><circle r="300" stroke-width="6" fill="none" stroke="#fff7b4"/><circle r="312" stroke-width="2" fill="none" stroke="#ffc530"/></g></g>'+
    '<g id="shower">'+chips+'</g>';
  const index=race.frame-1;
  const gx=53+248*(index%4),gy=1298+177*Math.floor(index/4);
  foreground.innerHTML='<g id="glints">'+glints+'</g>'+
    '<g id="beam"><circle r="155" fill="url(#glint)"/><path d="M-395 0Q-12 -9 0 -21Q12 -9 395 0Q12 9 0 21Q-12 9 -395 0Z" fill="#fff9d0"/></g>'+
    '<g transform="translate('+gx+' '+gy+')"><g id="hit"><path d="M18 0H212L230 18V140L212 158H18L0 140V18Z" fill="#ffd649" fill-opacity=".18" stroke="#fffaaf" stroke-width="9"/>'+
    '<g transform="translate('+(race.n%2?62:168)+' 109)"><g id="mark"><circle r="98" fill="url(#glint)"/><path d="'+star+'" fill="white" transform="scale(46)"/></g></g></g></g>';
  const find=id=>document.getElementById(id);
  const shade=find('shade'),shine=find('shine'),raysNode=find('rays'),echo=find('echo'),shower=find('shower'),lights=find('glints'),beam=find('beam'),hit=find('hit'),mark=find('mark');
  
  const confetti=Array.from(shower.children,(e,i)=>{
    e.setAttribute('transform','scale(0)');
    const a=i*2.39996323;
    return {e,start:.21+((i*11)%19)*.017,power:310+(i*83)%435,
      vx:Math.cos(a),vy:Math.sin(a),size:(i%5===0?18:10)+(i%7),landed:false};
  }),stars=Array.from(lights.children);
  const reset=()=>{
    medal.setAttribute('transform','translate(813 557)');
    medal.removeAttribute('opacity');
    layer.textContent='';
    foreground.textContent='';
  };
  function frame(t){
    const fly=reduced?1:out(t/.5);
    const home=reduced?(t>=1.94?1:0):ease((t-1.94)/.52);
    const center=fly*(1-home);
    const x=813-273*center;
    const y=557+16*center-(reduced?0:67*Math.sin(Math.PI*center));
    const bounce=reduced?0:Math.sin((t-.18)*13)*.16*Math.exp(-Math.max(0,t-.37)*5)*ease(t/.25)*(1-home);
    const scale=1+1.08*center-.68*(1-fly)+bounce;
    const opacity=ease(t/.24)*(1-ease((t-1.95)/.54));
    tr(medal,x,y,scale);
    if(reduced)alpha(medal,home?ease((t-1.94)/.26):ease(t/.25)*(1-ease((t-1.7)/.24)));
    alpha(shade,opacity*.9);
    tr(shine,x,y,.5+.65*center,reduced?0:14*t);
    alpha(shine,opacity);
    alpha(raysNode,reduced ? .73:.79+.17*Math.sin(6*t));
    const wave=out((t-.27)/.86);
    tr(echo,540,573,.52+wave*1.45);
    alpha(echo,reduced?0:Math.sin(Math.PI*wave)*.86);
    
    const confettiFade=1-ease((t-1.98)/.84);
    alpha(shower,confettiFade);
    if(confettiFade>0)confetti.forEach((piece,i)=>{
      if(piece.landed||t<=piece.start)return;
      const u=t-piece.start,travel=158+piece.power*(1-Math.exp(-1.15*u));
      const py=573+piece.vy*travel-345*u+385*u*u;
      if(py>=1045){
        piece.e.setAttribute('transform','scale(0)');
        piece.landed=true;
        return;
      }
      const px=540+piece.vx*travel+40*u*Math.cos(i+u*5);
      const s=piece.size*ease(u/.13)*(1-ease((py-927)/118));
      piece.e.setAttribute('transform','translate('+px.toFixed(2)+' '+py.toFixed(2)+') rotate('+(i*71+(i%2?1:-1)*u*273).toFixed(2)+') scale('+(s*(.60+.4*Math.sin(i+u*12))).toFixed(3)+' '+s.toFixed(3)+')');
    });
    stars.forEach((e,i)=>{
      const a=2.6+(i*7%15)*.30, radius=(117+i*23%77)*scale;
      const sparkle=reduced ? .65:Math.pow(.5+.5*Math.cos(6.7*t+5*i),3);
      tr(e,x+Math.cos(a)*radius,y+Math.sin(a)*radius,(6+sparkle*22)*scale,reduced?0:12*t);
      alpha(e,(reduced?opacity:1-ease((t-2.52)/.64))*(.12+.88*sparkle));
    });
    const sweep=clamp((t-.7)/.72);
    tr(beam,x+(sweep-.5)*610,y-237+92*sweep,.47, -15);
    alpha(beam,reduced?0:Math.pow(Math.sin(Math.PI*sweep),2)*.86);
    const punch=ease((t-2.22)/.19)*(1-ease((t-2.6)/.46));
    alpha(hit,punch);
    tr(mark,0,0,reduced?0:1-punch*.6);
    if(!reduced)alpha(mark,(1-ease((t-2.37)/.22))*.8);
  }
  return {frame,reset,duration:3.16};
}

;

const horseNames=[
  "ウタタネリュート",
  "キツネビリベルタ",
  "コハルノシャリオ",
  "サクラメルフィア",
  "ユズリハトレモロ",
  "ノバラトワルツ",
  "キバオウレガルド",
  "ホタルノファロ",
  "カナリアミヤビ",
  "カヌレドコハク",
  "ヒナゲシコルダ",
  "ツバキアレグロ",
  "ベニツルリゼット",
  "ミコトノレイピア",
  "キンモクセイベル",
  "ルリイロマーチ",
  "アヤメノフォリア",
  "ウサギノリラ",
  "ヤマブキノラテ",
  "ヤシャノバルディア",
  "シュガーノシッポ",
  "ハチミツガヴォット",
  "クロガネオルディス",
  "カエデノクレール",
  "リンドウミラージュ",
  "シラユリジパング",
  "オニビヴァローグ",
  "クレナイヴェスタ",
  "ミカヅキノセロ",
  "オトギノボレロ",
  "オリヅルノエール",
  "ミズヒキルーチェ",
  "ハクオリノツバサ",
  "キリコノシリウス",
  "カザリガミノユメ",
  "アヤオリカノン",
  "チヨガミワルツ",
  "オウギノリュミエル",
  "ホシツヅリベル",
  "クロガネオパール",
  "ランタンビロード",
  "キンランチェイサー",
  "アワセガイノウタ",
  "カサネイロミスト",
  "ギンハクアトラス",
  "アカネオリシフォン",
  "キラズリソナタ",
  "シッポウノアリア",
  "イロドリラピス",
  "ツムギセレナード",
  "キンツギブレイズ",
  "ホタルガラスノア",
  "ヒスイノカザグルマ",
  "マキエノリゲル",
  "ルリバネギンガ",
  "ステンドコハク",
  "ハリコノペガサス",
  "オウカノシルク",
  "ベニサシサファイア",
  "ヨセギノポルカ",
  "ユウゼンヴェール",
  "ビイドロティアラ",
  "アサギリカメオ",
  "オリガミロンド",
  "コガネオリタクト",
  "アマツカゼリオン",
  "ホシヨミステップ",
  "シノノメファルク",
  "ユキグモセレネ",
  "アカネノヴァルス",
  "ツキヨミブリッツ",
  "オボロノシリウス",
  "ソラナギロンド",
  "ルナノシラベ",
  "カザハナリベル",
  "ハクギンゼフィル",
  "ホシアカリノワ",
  "ミカヅキレヴァン",
  "カミナリフィズ",
  "ヨイマチアステル",
  "カゲロウノエル",
  "キリサメノクティス",
  "ミネユキベルク",
  "ホクラニノツバサ",
  "アラシノカデンツ",
  "イザヨイヴェント",
  "カスミノアルコ",
  "ヤマセノフーガ",
  "カナタノルチア",
  "トキワノシエロ",
  "ホシフルワルツ",
  "セキレイネビュラ",
  "カザミノオリオン",
  "ヨアケノレグルス",
  "ソヨギノリゲル",
  "スバルノカンタータ",
  "ユウナギシグナス",
  "シュンライミスト",
  "ズイウンアトラス",
  "ツユナミクロード"
];

;


var horsePose = (function(){
  const TAU=2*Math.PI, sin=Math.sin, cos=Math.cos;
  
  const rest=[
    [-.34012,1.24273],[.39857,1.34128],[.98059,1.84638],[-1.06856,1.55135],
    [.3600,1.00421],[.36654,.61759],[.38618,.20084],
    [.2549,1.00421],[.23857,.61759],[.14469,.20084],
    [-.7670,1.00421],[-.90928,.65268],[-.83233,.20084],
    [-.9090,1.00421],[-1.0306,.65268],[-1.12525,.20084],
    [-1.3162,1.13585]
  ];
  const contact=[[.4936,.006154],[.2493,.02182],[-.71059,.01593],[-1.02616,0]];
  const stride=6.47,stance=.172;
  
  
  const fore=[
    [0,.635,0,0,.158],[.087,.635-.087*stride,0,0,.015],
    [stance,.635-stance*stride,0,0,-.194],
    [.253,-.653,.24,-.765,-.211],[.335,-.474,.50,-1.33,-.167],
    [.463,-.20,.571,-1.52,-.05],[.595,.155,.473,-1.33,.068],
    [.715,.604,.351,-.560,.15],[.81,.997,.369,.186,.206],
    [.88,1.062,.302,.393,.235],[.952,.924,.094,.173,.214],
    [1,.635,0,0,.158]
  ];
  const hind=[
    [0,.665,0,0,.185],[.086,.665-.086*stride,0,0,.025],
    [stance,.665-stance*stride,0,0,-.126],
    [.265,-.92,.175,-.73,-.158],[.36,-1.063,.399,-1.105,-.15],
    [.459,-.927,.427,-1.22,-.123],[.553,-.675,.315,-.99,-.105],
    [.676,-.249,.222,-.405,-.022],[.765,.163,.231,.06,.068],
    [.856,.611,.208,.305,.157],[.935,.833,.129,.287,.21],
    [1,.665,0,0,.185]
  ];
  
  
  function build(keys){
    const n=keys.length-1;
    const slopes=keys.map((k,i)=>{
      const prev=keys[(i+n-1)%n],next=keys[(i+1)%n],s=[];
      for(let j=1;j<=4;j++){
        const d=(next[j]-prev[j])/(next[0]-prev[0]+(i===0||i===n?1:0));
        s[j]=(k[0]<=stance||i===n)&&j<=3 ? (j===1?-stride:0):d;
      }
      return s;
    });
    return function(p,out){
      let i=0;while(i<n-1&&p>keys[i+1][0])i++;
      const a=keys[i],b=keys[i+1],h=b[0]-a[0],u=(p-a[0])/h;
      for(let j=1;j<=4;j++){
        const m=slopes[i][j]*h,n=slopes[i+1][j]*h,d=b[j]-a[j];
        out[j]=a[j]+u*(m+u*(3*d-2*m-n+u*(m+n-2*d)));
      }
    }
  }
  const sampleFore=build(fore),sampleHind=build(hind);
  const key=new Float64Array(5);
  function matrix(out,i,z,y,q,yaw=0,s=1,dx=0){
    const j=i*16,c=cos(q),a=sin(q),v=cos(yaw),u=sin(yaw);
    const Z=rest[i][0],Y=rest[i][1],tz=-s*(c*Z-a*Y);
    out[j]=v;out[j+1]=0;out[j+2]=-u;out[j+3]=0;
    out[j+4]=-s*a*u;out[j+5]=s*c;out[j+6]=-s*a*v;out[j+7]=0;
    out[j+8]=s*c*u;out[j+9]=s*a;out[j+10]=s*c*v;out[j+11]=0;
    out[j+12]=dx+tz*u;out[j+13]=y-s*(c*Y+a*Z);out[j+14]=z+tz*v;out[j+15]=1;
  }
  function segment(out,i,z,y,Z,Y,dx){
    const u=rest[i+1][0]-rest[i][0], v=rest[i+1][1]-rest[i][1];
    const a=Z-z,b=Y-y;
    matrix(out,i,z,y,Math.atan2(u*b-v*a,u*a+v*b),0,Math.sqrt((a*a+b*b)/(u*u+v*v)),dx);
  }
  
  function touchdown(leg,id){
    return (leg%2===id%2?0:.14)+(leg>=2?0:.4);
  }
  function pose(phase,run,time,id,out){
    const w=TAU*phase,r=Math.max(0,Math.min(1,run)),idle=1-r;
    const breeze=time*2.13+id*2.44;
    const pitch=r*.073*cos(w-.19)+idle*.004*sin(breeze);
    const dy=r*(-.035+.052*cos(w+.699)+.036*cos(2*w+1.61))+idle*.006*sin(breeze+.39);
    const c=cos(pitch),s=sin(pitch);
    const z0=-.25,y0=1.27;
    const bz=(z,y)=>z0+(z-z0)*c-(y-y0)*s;
    const by=(z,y)=>y0+dy+(z-z0)*s+(y-y0)*c;
    matrix(out,0,bz(...rest[0]),by(...rest[0]),pitch);
    
    const nz=bz(...rest[1]),ny=by(...rest[1]);
    const neck=pitch+r*(-.325+.087*cos(w-.87))+idle*.035*sin(breeze);
    matrix(out,1,nz,ny,neck);
    
    matrix(out,2,nz+.58202*cos(neck)-.5051*sin(neck),ny+.58202*sin(neck)+.5051*cos(neck),
      r*(.005+.087*cos(w-1.25))+idle*.046*sin(breeze-.5),
      r*.518+idle*(.115+.105*sin(time*.97+id)),1,.017*r);
    const tz=bz(...rest[3]),ty=by(...rest[3]);
    const tq=pitch+r*(-.63+.092*cos(w-1.04))+idle*.044*cos(breeze);
    const twist=idle*.096*sin(time*2.84+id)+r*.054*sin(w-.91);
    matrix(out,3,tz,ty,tq,twist);
    const trailing=-.24764*cos(tq)+.4155*sin(tq);
    matrix(out,16,tz+trailing*cos(twist),ty-.24764*sin(tq)-.4155*cos(tq),
      pitch+r*(-1.17+.141*cos(w-1.84))+idle*.069*cos(breeze-.6),
      twist+r*.068*sin(w-1.9)+idle*.135*sin(time*2.84+id-1),1,trailing*sin(twist));
    
    
    for(let l=0;l<4;l++){
      const back=l>=2,i=4+3*l;
      const lag=touchdown(l,id);
      const p=phase-lag-Math.floor(phase-lag);
      (back?sampleHind:sampleFore)(p,key);
      const base=rest[i],sole=contact[l],foot=rest[i+2];
      const a=key[3]*r,ct=cos(a),st=sin(a);
      const origin=back?-.837:.31;
      const goal=origin+key[1]+(l%2?-.026:.026);
      const dz=foot[0]-sole[0],dh=foot[1]-sole[1];
      const az=sole[0]*idle+goal*r+dz*ct-dh*st;
      const ay=r*(Math.max(0,key[2])+.068*Math.abs(st))+dz*st+dh*ct;
      const flare=back?(l===2?1:-1)*.029*r*Math.pow(.5+.5*cos(TAU*(p-.876)),4):0;
      matrix(out,i+2,az,ay,a,0,1,flare);
      let uz=bz(base[0],base[1])+r*key[4];
      let uy=by(base[0],base[1]);
      let x=az-uz;
      const support=back?.778:.805;
      const hold=Math.sqrt(Math.max(.31,support*support-x*x))+ay;
      const blend=(p<stance?1:Math.max(0,1-Math.min(p-stance,1-p)/.112));
      uy+=r*blend*blend*(3-2*blend)*Math.max(-.114,Math.min(.072,hold-uy));
      let y=ay-uy,d=Math.sqrt(x*x+y*y);
      const a0=back?.373:.387,b0=back?.46:.422;
      const sum=a0+b0;
      
      const beyond=d-sum-.024;
      const travel=.5*(beyond+Math.sqrt(beyond*beyond+.000225));
      uz+=x*travel/d;uy+=y*travel/d;x=az-uz;y=ay-uy;d-=travel;
      const excess=d-sum;
      const stretch=1+.5*(excess+Math.sqrt(excess*excess+.0012))/sum;
      const along=.5*(d+(a0*a0-b0*b0)*stretch*stretch/d);
      const bend=(back?-1:1)*Math.sqrt(Math.max(0,a0*a0*stretch*stretch-along*along));
      let kz=uz+(x*along-y*bend)/d,ky=uy+(y*along+x*bend)/d;
      const resting=Math.max(0,1-12*r);
      kz+=resting*(rest[i+1][0]-kz);
      ky+=resting*(rest[i+1][1]+dy*.52-ky);
      segment(out,i,uz,uy,kz,ky,flare*.3);
      segment(out,i+1,kz,ky,az,ay,flare*.85);
    }
    return out;
  }
  pose.touchdown=touchdown;
  return pose;
})();
if(typeof module!=='undefined')module.exports=horsePose;

;



const noseReach=(()=>{
  const east=[1.816153,1.813492,1.81746,1.820121,1.829365,1.84127,1.851867,1.863772,1.873016,1.880952,1.884921,1.888889,1.886228,1.884921,1.880952,1.876984,1.873016,1.865079,1.85845,1.853175,1.843931,1.834641,1.826704,1.820121];
  const mesh=[1.817157,1.81661,1.816171,1.815846,1.815636,1.815546,1.815577,1.815731,1.816009,1.816412,1.81694,1.817593,1.818368,1.819265,1.820281,1.821412,1.822656,1.824008,1.825464,1.827018,1.828664,1.830396,1.832208,1.834092,1.836041,1.838048,1.840105,1.842202,1.844333,1.846488,1.848658,1.850836,1.853013,1.855181,1.85733,1.859454,1.861543,1.863592,1.865591,1.867536,1.869418,1.871233,1.872974,1.874636,1.876216,1.877709,1.879111,1.88042,1.881634,1.88275,1.883768,1.884686,1.885506,1.886227,1.886849,1.887376,1.887807,1.888146,1.888394,1.888555,1.888632,1.888628,1.888547,1.888392,1.888167,1.887876,1.887523,1.887112,1.886645,1.886128,1.885563,1.884955,1.884305,1.883617,1.882894,1.882139,1.881352,1.880537,1.879695,1.878827,1.877935,1.877019,1.876079,1.875117,1.874131,1.873123,1.872091,1.871035,1.869955,1.86885,1.867719,1.866561,1.865377,1.864165,1.862924,1.861654,1.860356,1.859029,1.857672,1.856287,1.854875,1.853436,1.851971,1.850483,1.848973,1.847443,1.845897,1.844338,1.842769,1.841194,1.839618,1.838044,1.836478,1.834925,1.833389,1.831878,1.830397,1.828951,1.827547,1.826191,1.824889,1.823648,1.822474,1.821372,1.820349,1.819411,1.818563,1.81781];
  return function noseReach(e,t,lightweight){
    const u=e.phase-Math.floor(e.phase);
    if(lightweight)return east[Math.round(u*24)%24];
    const f=u*128,i=Math.floor(f);
    return mesh[i]+(mesh[(i+1)%128]-mesh[i])*(f-i);
  };
})();

;
const raceColors=['#fffefb','#25212e','#c71927','#145ec5','#ffd12a','#098955','#ff8018','#ff82b9'];
const raceInk=n=>[0,4,6,7].includes((n-1)>>1)?'#222120':'#fff';
const between=(a,b,f)=>a+(b-a)*f, bound=x=>Math.max(0,Math.min(x,1));
const smooth=x=>{const v=bound(x);return v*v*(3-2*v)};
const coatLookup={'茶色':0,'黒':1,'白':2,'月毛':3,'ぶち柄':4};


const matchups=[
 {id:'lead',label:'逃げ切り',nos:[3]},
 {id:'late',label:'ギリギリ差し切り',nos:[3,10]},
 {id:'nose',label:'ハナ差',nos:[5,9]},
 {id:'tie',label:'完全同着',nos:[4,11]},
 {id:'wide',label:'大外からの大逆転',nos:[3,16]},
 {id:'three',label:'3頭横並び',nos:[3,8,13]}
];
const pickOne=list=>list[Math.floor(Math.random()*list.length)];
function shuffled(list){
 const out=list.slice();
 for(let i=out.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];
 }
 return out;
}



const paceCards=[
 ['単騎の逃げ', [2.1,3.7,4.1,4.25,4.1,3.86,3.88,3.8],[-.6,-.1,.4,.7,1.35,2.17,2.97,3.36]],
 ['好位で待機', [1.8,2.75,2.93,2.82,3.21,3.43,3.67,3.65],[.86,1.5,1.66,1.7,1.94,2.8,3.73,3.86]],
 ['中盤からの進出', [.9,1.65,1.91,2.6,3.6,3.43,3.08,3.59],[-1.5,-2.25,-.4,1.84,2.95,3.54,3.86,3.7]],
 ['ロングスパート', [.3,.7,1.22,2.63,3.15,3.8,3.85,3.68],[-1.6,-2.5,-1.9,-1,1.26,2.46,3.3,3.85]],
 ['後方一気', [1.78,2.8,3.45,3.4,3.34,3.42,3.62,3.75],[-1.94,-3.04,-3.58,-3.5,-2.53,-.48,1.95,3.25]],
 ['二段加速', [-.6,.5,2.16,2.61,2.13,2.1,3.51,3.84],[1.7,3.01,3.65,2.77,3.02,3.48,3.76,3.45]],
 ['競り返し', [2,3.57,3.46,2.18,1.8,2.32,3.14,3.87],[.05,.68,2.7,3.45,3.79,3.71,3.83,3.6]],
 ['先行争い', [1.8,3.26,3.51,3.7,3.38,3.79,3.65,3.85],[1.64,3.38,3.18,3.74,3.64,3.46,3.78,3.58]],
 ['馬群凝縮', [.32,.81,.87,.76,.65,1.55,2.97,3.61],[-.58,-.9,-.5,.28,.74,1.2,2.81,3.78]],
 ['コーナーでまくる', [1.3,2.36,2.78,2.43,2.55,3.25,3.7,3.66],[-1.86,-2.47,-1.97,.96,3.9,3.97,3.78,3.86]],
 ['追い比べ', [-1.1,-2.22,-2.4,-1.54,.82,2.3,3.3,3.64],[-.9,-1.87,-1.4,-1.84,-.2,2.09,3.45,3.75]],
 ['先頭交代', [1.85,2.92,2.55,3.76,2.34,3.7,3.45,3.84],[.48,1.33,3.64,2.38,3.63,3.31,3.76,3.57]]
];


const rotatePace=(()=>{
 let memory={};
 try{memory=JSON.parse(localStorage.getItem('tengel.tcpace')||'{}')||{}}catch{}
 return (key,n)=>{
   let deck=memory[key];
   if(!Array.isArray(deck)||deck.length>n||deck.some(i=>!Number.isInteger(i)||i<0||i>=n))deck=[];
   if(!deck.length){
     deck=shuffled(Array.from({length:n},(_,i)=>i));
     if(deck[n-1]===memory[key+'Last'])[deck[0],deck[n-1]]=[deck[n-1],deck[0]];
   }
   memory[key]=deck;
   const index=memory[key+'Last']=deck.pop();
   try{localStorage.setItem('tengel.tcpace',JSON.stringify(memory))}catch{}
   return index;
 };
})();



const styleNames=['逃げ','先行','差し','追込'];
const styleCatalog=(()=>{
 function card(title,summary,runner,rival,turn,straight,finish,route=0){
   return {title,summary,runner,rival,turn,straight,finish,route};
 }
 
 return [
 [
  card('圧倒的な逃げ','スタートから後続を突き放す大逃げ',
    [2.11,4.1,5.7,6.15,6.05,5.4,4.8,4.25,3.87,3.7],
    [1.05,.33,-1.0,-2.1,-3,-3.8,-4.7,-5.55,-6.03,-6.3],
    '後続を大きく引き離した！','先頭は独走態勢！','影も踏ませない大逃げ！',-.5),
  card('二段加速','差を詰められてから、もうひと伸び',
    [2.04,4.3,5.35,4.7,3.95,3.1,3.56,4,3.88,3.7],
    [1.27,1.35,1.2,1.28,2.53,2.92,1.2,-.68,-1.53,-1.84],
    '後続が差を詰めてきた','迫られたところで再加速！','もうひと伸びで突き放す！'),
  card('リズム逃げ','一定のリードを刻み、脚を温存する',
    [1.96,3.13,3.35,3.65,3.76,3.91,3.8,3.77,3.71,3.7],
    [.74,1.36,1.6,1.83,1.97,2.06,1.99,1.43,1.07,.96],
    'マイペースで運ぶ','余力を残して直線へ','最後まで脚色は衰えない！',-.44),
  card('競り逃げ','序盤の先頭争いを制し、カーブで離す',
    [1.89,3.32,4.12,5.15,5.6,5.2,4.58,4.1,3.82,3.7],
    [1.82,3.21,3.97,3.15,1.24,.82,1.11,1.61,2.19,2.43],
    '競り合いから一歩前へ！','コーナーで作った差を守る','追撃を振り切れるか！',.32),
  card('粘りの逃げ','猛追を受けながらハナ差で粘り込む',
    [2.09,3.81,4.43,5.01,5.28,5.16,4.83,4.46,3.98,3.7],
    [.56,.42,.02,.3,.87,1.64,2.36,3.21,3.65,3.64],
    '先頭でコーナーを駆ける','後ろから猛烈に追ってくる！','粘れ、ゴールは目前！')
 ],
 [
  card('番手抜け出し','2番手で追走し、直線の入り口で先頭へ',
    [1.09,2.4,2.64,2.87,3.5,4.54,4.33,4,3.8,3.7],
    [2.02,3.7,4.31,4.42,4.08,3.1,1.82,1.27,1,.83],
    '逃げ馬をぴたりとマーク','好位から先頭に躍り出た！','後続を引き離していく！'),
  card('早め先頭','3番手からコーナー半ばで動く',
    [.67,1.73,2.66,4.91,5.51,5.15,4.65,4.04,3.8,3.7],
    [2,3.85,4.48,4.17,3.2,2.28,2.39,2.72,2.85,2.9],
    '早くも先頭に立った！','先頭のまま直線を迎える','迫るライバルを振り切れ！',.47),
  card('好位強襲','先頭集団の直後で待ち、最後に抜ける',
    [.59,1.44,2.08,2.37,2.1,2.23,2.49,3.32,3.63,3.7],
    [2.04,3.66,4.18,4.38,4.61,4.7,4.38,3.21,2.15,1.72],
    '好位で脚をためる','前を射程に入れた','ここで一気に抜け出す！',-.55),
  card('先行押し切り','先頭に並び、長い追い比べを制する',
    [1.26,2.68,3.4,3.89,4.4,4.36,4.17,3.9,3.75,3.7],
    [1.92,3.71,4.44,4.51,4.49,4.21,4.06,3.78,3.43,3.24],
    '先頭との差が詰まる！','二頭が並んで直線へ','一歩も譲らぬ追い比べ！',.25),
  card('差し返し','一度かわされてもゴール前で奪い返す',
    [1.25,2.19,2.78,3.73,4.61,4.86,4.07,3.23,3.55,3.7],
    [2.07,3.91,4.53,4.21,3.48,3.66,4.34,4.09,3.52,3.49],
    '先頭を奪いにいく','追ってきた相手が並ぶ！','ここで差し返す！',.32)
 ],
 [
  card('直線一閃','中団で待機し、直線で一気に加速',
    [-.33,-1.19,-1.56,-1.54,-1.46,.1,2.7,3.98,3.82,3.7],
    [2.01,3.9,4.58,4.79,4.8,4.45,3.52,2.2,1.24,.91],
    '中団でチャンスをうかがう','直線で一気に加速！','鮮やかに前を捉える！'),
  card('ロングスパート','コーナーの入りから長く脚を使う',
    [-.6,-1.97,-2.44,-.85,1.36,3.06,4.33,4.22,3.87,3.7],
    [2,3.78,4.55,4.72,4.35,3.52,2.41,1.74,1.51,1.42],
    '中団からじわじわ進出！','長くいい脚を使っている！','後続を引き離していく！',.32),
  card('外からの差し','カーブで外に持ち出し、先団をかわす',
    [-.31,-1.65,-2.06,-2.72,-1.2,1.34,3.62,4.13,3.85,3.7],
    [1.95,3.55,4.25,4.36,4.86,4.75,3.47,2.95,2.25,1.96],
    '外に持ち出して進出！','外からぐんぐん伸びる！','先頭集団をかわしていく！',1.85),
  card('再加速の差し','一度勢いを緩めて、ゴール前で再加速',
    [-.21,-1.24,-1.64,-1.41,.98,2.21,1.94,2.72,3.54,3.7],
    [2.02,3.45,4.67,4.94,4.76,4.28,4.36,3.99,3.2,2.85],
    '中団から前に取り付く','ここはまだ仕掛けを待つ','もう一度、鋭く伸びる！',-.36),
  card('ハナ差の逆転','じっくり追走し、最後の一歩で届く',
    [-.54,-1.1,-1.82,-2,-1.83,-.85,.78,2.23,3.25,3.7],
    [1.9,3.56,4.36,4.41,4.66,4.95,4.8,4.21,3.87,3.65],
    'じっくりと脚をためる','前との差を詰めてきた！','ゴール寸前、届くか！')
 ],
 [
  card('最後方一気','最後方から直線で15頭を抜き去る',
    [-2.95,-7.03,-9.85,-10.55,-10.45,-5.34,.48,3.04,3.58,3.7],
    [2,3.71,4.39,4.75,4.63,4.26,3.8,2.82,1.87,1.34],
    '最後方でじっと我慢','後ろから猛烈な勢い！','まとめてかわしにかかる！',.9),
  card('大外一気','馬群の外を回って豪快に追い込む',
    [-1.95,-5.24,-7.61,-8.74,-6.22,-2.89,1.02,3.58,3.73,3.7],
    [1.9,3.42,4.69,4.95,4.83,4.74,3.61,2.18,.52,-.28],
    '後方から大外へ！','大外から一頭、勢いが違う！','大外を一気に駆け抜ける！',3.2),
  card('豪快なまくり','後方からカーブで一気に先団へ進出',
    [-2.23,-6.05,-8.71,-7.08,.51,3.59,4.41,4.1,3.88,3.7],
    [1.91,3.45,4.07,4.62,4.81,4.23,3.22,2.44,2.21,2.08],
    '後方からまくってきた！','早くも先頭を射程に！','そのまま脚を伸ばす！',2.25),
  card('二段追い込み','後方から中団へ、もう一度脚を伸ばす',
    [-1.82,-5.86,-7.93,-8.12,-3.27,-2.85,-.63,2.56,3.52,3.7],
    [2,3.87,4.5,4.38,4.63,4.51,4.09,3.65,3.32,3.2],
    '後方から中団へ進出','もう一度、脚をためる','二度目の加速で猛追！',.38),
  card('電光石火','仕掛けを遅らせ、ゴール寸前で逆転',
    [-1.8,-4.8,-7.55,-8.72,-8.54,-7.32,-3.31,.68,3.02,3.7],
    [2.1,3.97,4.33,4.59,4.38,4.6,4.18,4.06,3.91,3.61],
    '後方で末脚を温存','ここから追い込み開始！','すごい脚で迫ってくる！',1.05)
 ]
 ].map((cards,style)=>cards.map((c,index)=>Object.freeze({...c,style,index})));
})();


function withSeed(seed,fn){
 const real=Math.random;let s=seed>>>0;
 Math.random=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
 try{return fn()}finally{Math.random=real}
}



function duelStory(race){
 const {win,lose,sure}=race.duel;
 if(sure){const cards=styleCatalog[(win-1)>>2];return styleStory({n:win,rival:lose},cards[Math.floor(Math.random()*cards.length)])}
 const draw=shuffled(Array.from({length:16},(_,i)=>i+1)),normal=Math.floor(Math.random()*6),count=[2,2,3,2,3,4][normal];
 const extra=draw.filter(n=>n!==win&&n!==lose).slice(0,count-2),featured=[...shuffled([win,lose]),...extra];
 const leaders=[win,...shuffled([lose,...extra])],order=leaders.concat(draw.filter(n=>!leaders.includes(n)));
 const pace=Math.floor(Math.random()*paceCards.length),margin=[.052,.28,.092,.17,.064,.06][normal]*(.86+.33*Math.random()),tail=4.92+.53*Math.random();
 const gaps=order.map((n,i)=>!i?0:i>=leaders.length?tail+(i-leaders.length)*.72+Math.random()*.43:margin*(i===1?1:1+(i-1)*.78));
 return {id:'open',label:'馬バトル',featured,order,leaders,winnerCount:1,gaps,margin,outside:false,pace,normal,tempo:paceCards[pace][0],
   photo:['僅差で決着','抜け出した！','三つどもえ','競り勝った！','接戦を制す','4頭の大接戦'][normal]};
}

function duelPlans(race){
 return withSeed(race.duel.seed,()=>{
   const base=planRace(race,duelStory(race));
   if(race.duel.sure)return {base,alt:null};
   const lose=race.duel.lose,s=base.story,order=[lose,...s.order.filter(n=>n!==lose)],leaders=order.slice(0,Math.min(4,new Set([lose,...s.leaders]).size));
   const gaps=order.map((n,i)=>{if(!i)return 0;const gap=base.entries[n-1].deficit+.135;return i>=leaders.length&&gap<4.85?4.92:gap});
   const alt=planRace(race,{...s,cheered:true,order,featured:leaders.slice(),leaders,gaps,winnerCount:1,outside:false,margin:gaps[1],photo:'応援が届いた！'},base);
   alt.story.callers=s.featured;
   return {base,alt};
 });
}


function styleStory(race,card){
 const n=race.n,pair=!race.rival&&(n===4||n===11);      
 const options={3:[10,16,8,13,10],4:[11],5:[9],8:[3,13],9:[5],10:[3],11:[4],13:[3,8],16:[3]};
 const others=shuffled(Array.from({length:16},(_,i)=>i+1).filter(i=>i!==n));
 const choices=options[n];
 const opponent=race.rival||(choices?choices[card.index%choices.length]:others[0]);
 const order=[...(pair?[4,11]:[n,opponent]),...others.filter(i=>i!==opponent)];
 const rawMargin=3.7-card.rival[9];
 const spread=Math.max(5.55,rawMargin+1.18);
 const gaps=order.map((_,i)=>!i?0:i===1?(pair?0:rawMargin):spread+(i-2)*.71+Math.random()*.35);
 const featured=[n,opponent];
 return {special:card,id:pair?'tie':'style',label:card.title,featured,order,
   leaders:order.slice(0,2),winnerCount:pair?2:1,gaps,photo:pair?'1着同着':card.title,
   margin:gaps[1],outside:false,pace:0,normal:-1,tempo:styleNames[card.style]};
}
function styleLine(e,story,k,end){
 const card=story.special,own=card.runner,rival=card.rival;
 if(e.role===0)return own.slice();
 if(e.role===1){
   
   
   if(story.winnerCount===1)return rival.slice();
   const pull=card.style===0&&card.index===4?
     [0,0,0,0,.02,.08,.13,.26,.36,1]:[0,0,0,0,.05,.26,.56,.79,.95,1];
   return rival.map((x,i)=>between(x,own[i],pull[i]));
 }
 const rhythm=Math.random()*Math.PI*2;
 const seat=(k+.5+.44*Math.sin(rhythm*2.3)+.47*Math.sin(k*1.89+.9))/14;
 const steps=[3.88,9.7,12.6,13,12.9,12.35,11,10.7,10.3,10.3];
 const settle=[0,0,0,.02,.09,.27,.57,.84,.975,1];
 return own.map((x,i)=>{
   const front=card.style===0?rival[i]:Math.max(x,rival[i]);
   const sway=(.29+Math.min(1,i*.42)*.49)*Math.sin(rhythm+.97*i);
   const width=Math.min(steps[i],Math.max(4,front+9.47));
   const trailing=front-(i?.58:.21)-width*seat+sway;
   let pack=Math.min(front-(i?.43:.12),Math.max(i?-10.05:-2.62,trailing));
   
   if(card.style===1&&card.index===0&&i<=4)pack=Math.min(pack,x-.35-.12*k);
   if(card.style===1&&card.index===1&&i<=2)pack=k===0?(front+x)*.5:Math.min(pack,x-.28-.12*k);
   return between(pack,end,settle[i]);
 });
}

function raceStory(race){
 const skill=race.skills,kind=(race.n-1)>>2;
 if(skill?.guaranteed && skill.matchedStyle===kind &&
   skill.effects?.some(e=>e.won&&e.matched&&e.style===kind)){
    const cards=styleCatalog[kind];
    return styleStory(race,cards[rotatePace('fit1_'+kind,cards.length)]);
 }
 const draw=shuffled(Array.from({length:16},(_,i)=>i+1));
 const target=race.skills?.guaranteed?race.n:race.first;
 if(target){
   const at=draw.indexOf(target);
   if(at<0)throw Error('Invalid race winner');
   [draw[0],draw[at]]=[draw[at],draw[0]];
 }
 const first=draw[0];
 
 
 const choices=matchups.filter(v=>v.nos.includes(race.n));
 const chosen=choices.length?choices[choices.length===1?0:rotatePace('three',choices.length)]:
   {id:'open',label:'直線の攻防',nos:[]};
 const {id,label}=chosen;
 const pace=rotatePace('pack',paceCards.length);
 const featured=chosen.nos.slice();
 const normal=id==='open'?rotatePace('wire',6):-1;
 if(id==='open'){
   
   const count=[2,2,3,2,3,4][normal];
   const reserved=matchups.filter(v=>v.nos.length>1);
   for(const n of draw){
     if(reserved.some(v=>v.nos.includes(n)&&v.nos.every(k=>k===n||featured.includes(k))))continue;
     featured.push(n);
     if(featured.length===count)break;
   }
   
   featured.splice(0,count,...shuffled(featured));
 }
 if(id==='lead')featured.push(first===3?draw[1]:first);
 const outside=!featured.includes(first);
 const tied=id==='tie';
 const leaders=draw.filter(n=>featured.includes(n));
 if(tied)leaders.splice(0,2,4,11);
 
 if(outside){
   if(id==='wide'||id==='late')leaders.splice(0,2,featured[1],3);
   featured.push(first);leaders.unshift(first);
 }
 const order=leaders.concat(draw.filter(n=>!leaders.includes(n)));
 const winnerCount=tied&&!outside?2:1;
 const margin=id==='nose'?.046+Math.random()*.037:
   id==='late'?.093+Math.random()*.075:id==='lead'&&first===3?.22+Math.random()*.2:
   id==='three'?.053+Math.random()*.047:id==='open'?[.052,.28,.092,.17,.064,.06][normal]*(.86+.33*Math.random()):.068+Math.random()*.085;
 const tail=4.92+.53*Math.random();
 const gaps=order.map((n,i)=>{
   if(!i)return 0;
   if(i>=leaders.length)return tail+(i-leaders.length)*.72+Math.random()*.43;
   if(tied)return outside?margin:0;
   return margin*(i===1?1:1+(i-1)*(id==='nose'?1:.78));
 });
 const photo=tied?(outside?'2着同着':'1着同着'):outside?'ゴール前で逆転':
  id==='three'?'3頭横並び':id==='nose'?'ハナ差':
  id==='wide'?(first===16?'大外一気':'追撃を振り切る'):
  id==='lead'?(first===3?'逃げ切り':'ゴール前で逆転'):
  id==='late'?(first===10?'差し切り':'粘り勝ち'):
  ['僅差で決着','抜け出した！','三つどもえ','競り勝った！','接戦を制す','4頭の大接戦'][normal];
 return {id,label,featured,order,leaders,winnerCount,gaps,photo,margin,outside,pace,normal,tempo:paceCards[pace][0]};
}
function planRace(race,story=raceStory(race),origin=null){
 const {PI,cos,sin,atan,abs,min,max}=Math;
 const {id,featured,order,leaders,winnerCount,gaps}=story;
 const R=160/PI,own=race.duel?race.duel.lose:race.n;      
 const radius=(s,b)=>s<0?[s,-R-b]:s>160?[160-s,R+b]:[(R+b)*sin(s/R),-(R+b)*cos(s/R)];
 const entries=race.horses.map(([name,color],i)=>{
  const no=i+1,position=order.indexOf(no),role=featured.indexOf(no);
  const rank=id==='tie'&&no===11?position-1:position;
  if(origin)return {...origin.entries[i],rank,role,position,deficit:gaps[position]};
  return {no,name,color,coat:coatLookup[color],lane:i-7.5,rank,role,position,phase0:Math.random(),freq:2.31+Math.random()*.17,
    deficit:gaps[position]};
 });
 const results=order.map(k=>entries[k-1]),winner=results[0],winners=results.slice(0,winnerCount);
 const outsideLane=id==='wide'?15:story.special?.route>1.4?(race.duel?race.duel.win:race.n)-1:-1;
 const hz=8,steps=(28-4)*hz,dolly=2.82;
 const atRow=q=>max(0,min(steps,q));
 const offsets=t=>entries.map(e=>lead(e,min(28,max(4,t))));
 let placeTurn,turnWeights;
 if(!origin){
 
 
 const times=[4,7.7,10.9,14.8,18.8,21.85,24.28,26.15,27.41,28];
 const [,driver,hunter]=paceCards[story.pace];
 const pace=story.pace;
 
 
 
 const extras=shuffled(entries.filter(e=>e.role<0)).map((e,k,arr)=>({e,slot:e.position+(k-(arr.length-1)/2)*.50})).sort((a,b)=>a.slot-b.slot).map(o=>o.e);
 const pressure=pickOne([.74,.86,.98,1.1]),speedShift=.35*(Math.random()-.5);
 const raceSwing=Math.random()*1.25-.625;
 const distance=()=>Math.random()*2-1;
 const escape=id==='lead'||id==='late'||id==='wide';
 
 
 const spread=pace===8?.81:pace===0||pace===4?1.09:.93+.13*Math.random();
 const lineWidth=pace===8?.51:.35+Math.random()*.12;
 const bias=-.35-Math.random()*.65;
 const fieldRoles=shuffled([0,1,2,3,4,5,0,2,1,5,4,3,2,1,3,5]);
 const fieldLines=[
   [1.25,2.23,2.46,1.81,1.2,1.19,.35],
   [-.8,-1.34,-.54,1.13,1.71,1.9,1.52],
   [.1,.46,1.92,2.35,1.82,.17,-.89],
   [-1.54,-2.47,-2.09,-1.31,-.4,.5,.53],
   [.86,1.67,.21,-.98,-1.46,.2,1.47],
   [-.35,.68,-.36,.55,1.64,2.44,1.94]
 ];
 for(const e of entries){
   const k=extras.indexOf(e),drive=e.role===0;
   const end=3.7-e.deficit;
   let line;
   if(story.special){
     line=styleLine(e,story,k,end).slice(0,-1);
   }else{
     const flash=k===0&&[2,3,5,8,10].includes(pace)&&id!=='lead';
     if(k>=0){
       line=fieldLines[fieldRoles[k]].map(v=>(v*pressure+.55*distance())*(pace===8?.43:1));
        if(id==='lead')line=line.map(v=>Math.min(v,2.75));
     }else{
       const other=story.outside&&e.no===winner.no;
       if(other){
         const outsider=pickOne([[-1.69,-2.38,-1.94,-1.23,-.65,.96,2.32,3.19],
           [1.03,2.27,2.9,1.8,.8,1.42,2.1,3.04],
           [.22,.49,.08,-.46,1.12,1.88,2.53,3.24]]);
         line=outsider.slice();
       }else if(drive){
         line=driver.slice();
         if(escape){
           const floor=id==='lead'?[2.08,3.24,3.3,3.32,3.25,3.69,3.81,3.78]:[1,1.83,2.21,2.32,3.18,3.51,3.74,3.82];
           line=line.map((v,j)=>Math.max(v,floor[j]));
         }
       }else if(e.role===1){
         line=hunter.slice();
         if(id==='wide'||id==='late'){
           const late=id==='wide'?[-1.98,-3.3,-3.7,-3.19,-2.91,-1.72,.53,2.53]:[-.97,-1.91,-1.97,-1.61,-.83,.44,1.8,2.95];
           line=line.map((v,j)=>between(late[j],v,j<6?.2:.13));
         }else if(id==='lead')line=line.map((v,j)=>Math.min(v,driver[j]*.22+2.03+j*.036));
       }else{
         line=pickOne([[-1.9,-2.03,-1.22,.31,1.3,2.58,3.15,3.64],
                      [1.52,2.8,3.03,2.6,1.56,1.99,3.31,3.61],
                      [.15,.61,2.46,3.4,3.02,3.44,3.56,3.65]]).slice();
       }
       line=line.map((v,j)=>v+(j<6?.175:j===6?.09:.043)*distance());
     }
     if(k>=0){
       
       
       const seat=(k+.1+.8*Math.random()+.25*sin(k*2.21+raceSwing*2))/extras.length;
       const target=(3.9-seat*15.4)*spread;
       const recover=between(target,end,.40);
       const slots=[.31,.80,.98,1,1,.95,.9];
       const changes=[.44,.70,.81,.92,.74,.57,.42];
       line=line.map((v,j)=>slots[j]*target+v*changes[j]+.31*distance());
       if(flash)line=[1.91,4.28,5.18,4.9,pace===10?4.36:2.94,1.65,.51];
       if(id==='lead')line=line.map((v,j)=>Math.min(v,[1.6,3.0,3.52,3.46,3.25,3.14,2.52][j]));
       line[4]=between(line[4],recover,.3);
       line[5]=between(line[5],end,.37);
       line[6]=between(line[6],end,.7);
       line.push(between(line[6],end,.7));
       line.push(between(line[7],end,.8));
     }else{
       
       
       line=line.map((v,j)=>v*[1,1.35,1.52,1.50,1.39,1.20,1.03,1][j]);
       const incoming=story.outside&&e.no===winner.no;
       const late=escape&&e.role===1;
       const close=incoming?3.38:late?3.49:escape?3.79:between(line[7],3.7,.39);
       line.push(close+distance()*.03);
     }
   }
   e.first=id==='lead'&&drive?2.13:Math.max(-3.32,Math.min(id==='lead'?1.78:2.13,line[0]));
   line[0]=e.first;
   e.release=1.502+.044*Math.random()+.008*(2.13-e.first);
   e.route=distance()*.53;
   e.charging=(id==='wide'&&e.no===16)||(e.role>=0&&line[3]<-.8);
   if(story.special){e.charging=false;if(drive)e.route=0}
   line.push(end);
   const knots=story.special?times:times.map((t,j)=>t+(j===0||j===9?0:j===8?.086*distance():raceSwing*.44+speedShift+.195*distance()));
   const v=knots.map((t,i)=>i?(line[i]-line[i-1])/(t-knots[i-1]):0);
   const m=v.map((a,i)=>i>0&&i<9&&a*v[i+1]>0?2*a*v[i+1]/(a+v[i+1]):0);
   e.path={line,knots,m};
 }
 
 
 
 

 
 
 
 const basePitch=1.04;
 const envelope=new Float64Array(256);
 for(let q=4*hz-9;q<=16*hz+9;q++){
   const p=offsets(4+q/hz);
   for(let i=0;i<16;i++)for(let j=0;j<16;j++)if(i!==j){
     const d=p[j]-p[i];
     if(abs(d)<5.25)envelope[16*i+j]=max(envelope[16*i+j],
       q>=4*hz&&q<=16*hz&&d>-.18&&d<2.96?2.75:1.12);
   }
 }
 turnWeights=envelope;
 placeTurn=atLane=>{
   
   
   const relative=new Float64Array(16);
   function reserve(ratio){
     relative.fill(0);
     for(let j=1;j<16;j++){
       let limit=relative[j-1]+.32;
       for(let i=0;i<j;i++){
         const span=envelope[16*atLane[i]+atLane[j]];
         if(span)limit=max(limit,relative[i]+min(basePitch*(j-i),1.12)+(span-min(basePitch*(j-i),1.12))*ratio);
       }
       relative[j]=limit;
     }
     return Math.max(...relative);
   }
   if(reserve(1)>15.24){
     let l=0,h=1;
     for(let i=0;i<10;i++){
       const p=(l+h)*.5;
       if(reserve(p)<=15.24)l=p;else h=p;
     }
     reserve(l);
   }
   const limit=max(...relative);
   const slack=max(0,15.30-limit);
   const widthUsed=limit+min(1.45,.48*slack);
   const edge=-widthUsed*.5-min(.7,(15.45-widthUsed)*.46);
   for(let j=0;j<16;j++){
     const e=entries[atLane[j]],tracks=e.tracks=new Float64Array(steps+1),extra=e.extra=new Float64Array(steps+1);
     const rail=edge+relative[j]+(widthUsed-limit)*j/15;
     e.corridor=rail;
     let prev=0;
     for(let q=0;q<=steps;q++){
       const t=4+q/hz;
       
       
       const toward=outsideLane>=0?.39:.12;
       const drift=(smooth((t-11.3)/6.5)-.5)*toward*(.15+.85*j/15);
       tracks[q]=between((j-7.5)*1.04,rail+drift,smooth((t-7.18)/.68))+
        ((j-7.5)*1.04-rail-drift)*smooth((t-20.13)/.7);
       const u=bound(((t-9)*16+lead(e,t)+dolly)/160);
       if(q>0)extra[q]=extra[q-1]+PI*(u-prev)*(tracks[q-1]+tracks[q])*.5;
       prev=u;
     }
   }
 };
 } 
 function lead(e,t){
   const {line,knots,m}=e.path;
   if(t>=28)return origin?3.7-e.deficit:line[9];
   let j=0;
   while(t>knots[j+1])j++;
   const span=knots[j+1]-knots[j],u=(t-knots[j])/span;
   const a=span*m[j],b=span*m[j+1],d=line[j+1]-line[j];
   const original=line[j]+u*(a+u*(3*d-2*a-b+u*(a+b-2*d)));
   if(!origin||t<=24)return original;
   
   const delta=3.7-e.deficit-line[9];
   return original+delta*smooth((t-24)/4);
 }
 function sample(list,t){
   const u=(t-4)*hz,i=Math.floor(u);
   if(i>=steps)return list[steps];
   const f=u-i,v=list[i],d=list[i+1]-v,a=.5*(list[i+1]-list[atRow(i-1)]),b=.5*(list[atRow(i+2)]-v);
   return v+f*(a+f*(3*d-2*a-b+f*(a+b-2*d)));
 }
 
 
 const view=[],lens=[],centre=[],front=[];
 for(let q=0;q<=steps;q++){
   const gaps=offsets(4+q/hz),low=min(...gaps),high=max(...gaps);
   view.push({high,px:min(97,826/max(1,high-low)),x:(low+high)*.5,gaps});
 }
 for(let q=0;q<=steps;q++){
   let x=0,z=0,h=0;
   for(let a=-8;a<=8;a++){
     const v=view[atRow(q+a)],w=(1+cos(a*PI/9))/18;
     x+=v.x*w;z+=v.px*w;h+=v.high*w;
   }
   centre.push(x);lens.push(z);front.push(between(h,3.7,smooth((4+q/hz-27.42)/.58)));
 }
 
 
 
 const sideScale=48.65,sidePitch=.33;
 const horizon=1920*.21,heightMetres=20.15;
 
 
 
 const scaleAt=y=>{
   const projectedY=y>=1400?y:1400+(y-1400)*.18;
   return (projectedY-horizon)/heightMetres;
 };
 const ids=entries.map((_,i)=>i),band=538,top=1161;
 const framing=ids.map(()=>new Float64Array(steps+1));
 for(let q=0;q<=steps;q++){
   const t=4+q/hz,{gaps}=view[q],x=centre[q],z=lens[q];
   for(let i=0;i<16;i++){
     let space=0;
     for(let j=0;j<16;j++)space+=Math.tanh((gaps[i]-gaps[j])/1.55);
     framing[i][q]=between((gaps[i]-x)*z,space*27.5,t<10?.21:.38);
   }
 }
 const startGroup=featured.filter(n=>entries[n-1].deficit<4.7);
 const live=entries[own-1];
 const extraChance=!origin&&live.rank>0&&!(race.duel?race.duel.sure:race.playerWon);
 const finishers=startGroup.slice();
 if(extraChance&&!finishers.includes(own))finishers.push(own);
 
 
 const drops=finishers.length>4 ? leaders[3]-1 : -1;
 function projected(i,t,gap,s){
   
   
   const ref=540+sample(framing[i],t);
   const compact=ref<270?270-100*Math.tanh((270-ref)/100):ref;
   const trackX=compact+(sideScale-s)*1.854;
   if(t<=24)return trackX;
   
   
   
   const pan=smooth((t-24)/4);
   const aim=540-s*1.854+172*(1-smooth((t-24.65)/3.35));
   return between(trackX,aim+(gap-sample(front,t))*72,pan);
 }
 function clear(x,s){
   return x>3.1*s||x< -3.1*s?4:x>.13*s?1.78*s:.66*s;
 }
 function layout(start,end,home){
   const w=new Float64Array(256),mid=new Float64Array(16),dx=new Float64Array(16);
   const shotScale=53.5;
   for(let q=start;q<=end;q++){
     const t=4+q/hz,s=shotScale;
     for(let i=0;i<16;i++){
       dx[i]=projected(i,t,view[q].gaps[i],s);
       mid[i]+=dx[i]/(end-start+1);
     }
     for(let i=0;i<16;i++)for(let j=0;j<16;j++)if(i!==j){
       if(min(dx[i],dx[j])< -1.2*s)continue;
       const x=dx[j]-dx[i];
       const both=home&&finishers.includes(i+1)&&finishers.includes(j+1);
       const crosses=home&&extraChance&&(i===own-1||j===own-1||i===drops||j===drops)&&t>=24&&t<27.25;
       
       
       let need=abs(x)<.32*s?max(61,clear(x,s)):clear(x,s);
       if(crosses)need=max(need,107);
       if(i===own-1||j===own-1){
         if(abs(x)<s*1.45)need=max(need,85);
       }

       w[i*16+j]=max(w[i*16+j],need,both?117:abs(x)<1.45*s?51:abs(x)<2.51*s?32:abs(x)<3.05*s?13:3);
     }
   }
   return {w,mid};
 }
 
 
 const lo=new Float64Array(16),hi=new Float64Array(16);
 function needed(o,w,spacing=0){
   lo[0]=0;
   for(let j=1;j<16;j++){
     let v=lo[j-1]+spacing;
     for(let i=0;i<j;i++)v=max(v,lo[i]+w[o[i]*16+o[j]]);
     lo[j]=v;
   }
   return lo[15];
 }
 function depthOrder(a,b){
   let best,score=Infinity;
   const mids=[a.mid,b.mid];
   function test(o){
     const early=needed(o,a.w),late=needed(o,b.w),width=needed(o,turnWeights,.32);
     let penalty=0;
     for(let j=0;j<16;j++){
       const k=o[j];
       const drift=abs(k-j);
       penalty+=drift*(k===own-1?14:1.12)+max(0,drift-7)**2*.51;
       if(k===own-1&&k!==outsideLane)penalty+=max(0,drift-2)**2*40;
       if(outsideLane===k)penalty+=14*(15-j);
       if(j>1){
         for(const m of mids){
           const u=m[o[j-2]]-m[o[j-1]],v=m[o[j-1]]-m[k];
           if(u*v>0&&abs(u+v)<435)penalty+=max(0,1-abs(u-v)/155)*12;
         }
       }
     }
     const f=o.indexOf(leaders[0]-1);
     penalty+=5*max(0,abs(f-o.indexOf(leaders[1]-1))-3);
     if(extraChance)penalty+=3*max(0,abs(f-o.indexOf(own-1))-4);
     const h=max(early,late);
     const value=penalty+.1*(early+late)+2*width+max(0,h-505)*2+
        12*(max(0,h-530)+max(0,early-530)+max(0,late-530))+max(0,width-15.24)*12;
     if(value<score){score=value;best=o.slice()}
   }
   test(ids);
   
   
   for(const key of [a.mid,b.mid,view[10*hz].gaps]){
     const rank=ids.slice().sort((a,b)=>key[b]-key[a]);
     for(let n=2;n<=9;n++)for(let dir=0;dir<2;dir++){
       const o=[];
       for(let j=0;j<n;j++)for(let i=dir?n-j-1:j;i<16;i+=n)o.push(rank[i]);
       test(o);
     }
   }
   const o=ids.slice();
   function improve(){
     for(let pass=0;pass<3;pass++){
       const before=score;
       for(const k of ids){
         const r=best.filter(i=>i!==k);
         for(let i=0;i<16;i++){
           for(let j=0;j<16;j++)o[j]=i===j?k:r[j-(j>i)];
           test(o);
         }
       }
       for(let i=0;i<15;i++)for(let j=i+1;j<16;j++){
         for(let k=0;k<16;k++)o[k]=best[k];
         o[i]=best[j];o[j]=best[i];test(o);
       }
       if(before===score||pass>=1&&score<420)break;
     }
   }
   improve();
   const saved=best,prev=score;
   if(capacity(best)>508||abs(best.indexOf(own-1)-own+1)>2){
     score=Infinity;test(ids);improve();
     if(score>prev)best=saved;
   }
   function capacity(o){return max(needed(o,a.w),needed(o,b.w))}
   return best;
 }
 function placeSide(order,w,home){
   const height=needed(order,w),path=new Float64Array(16);
   for(let j=15;j>=0;j--){
     let v=height;
     for(let i=j+1;i<16;i++)v=min(v,hi[i]-w[order[j]*16+order[i]]);
     hi[j]=v;
   }
   for(let j=0;j<16;j++){
     const a=order[j];
     let v=between(lo[j],hi[j],.4);
     v=max(lo[j],min(hi[j],between(v,height*(j+.40*sin(2*PI*entries[a].phase0))/15,.78)));
     for(let i=0;i<j;i++)v=max(v,path[order[i]]+w[order[i]*16+a]);
     path[a]=v;
   }
   const range=min(band,max(515,height));
   const far=top+(band-range)*.5;
   const span=Math.log1p(range/(far-horizon));
   for(let j=0;j<16;j++){
     const i=order[j],e=entries[i];
     const pos=path[i]/height;
     
     const y=between(far+range*pos,horizon+(far-horizon)*Math.exp(span*pos),.45);
     e[home?'baseHome':'baseEarly']=y;
     e[home?'sideHome':'sideEarly']=scaleAt(y);
   }
 }
 let early=origin?.early,home=origin?.home;
 if(!origin){
   const a=layout(0,4*hz,false),b=layout(16*hz,steps,true);
   early=home=depthOrder(a,b);
   placeTurn(home);
   placeSide(early,a.w,false);placeSide(home,b.w,true);
 }
 function shot(e,t){
   const i=e.no-1,early=t<12;
   const s=early?e.sideEarly:e.sideHome;
   const y=early?e.baseEarly:e.baseHome;
   const x=projected(i,t,lead(e,t),s);
   return {x,y,s};
 }

 function gate(e,t){
  
  
  const push=smooth((t+.42)/2.36),d=Math.max(0,t-1.53),r=smooth(d/2.65),travel=3.27*d*d;
  const camX=39.15-2.83*push+travel-r*1.6+1.69*(1-smooth((d-1.2)/1.27));
  const camY=3.86-.53*push+4.76*r,f=1080*1.748*(1+.06*r);
  const h=1920*(.614+.012*push+.031*r)-camY*f/(camX-travel+1.82*r);
  const dt=Math.max(0,t-e.release),dur=4-e.release;
  const drive=v=>16.45*(v-.965*(1-Math.exp(-v/.965)));
  const dist=drive(dt)+(26.02+e.first-drive(dur))*smooth(dt/dur);
  const depth=camX+1.82-dist,scale=f/depth;
  
  
  const baseline=f/(camX+1.82-travel);
  const s=between(scale,sideScale,smooth((t-.32)/1.1))*(1+.075*Math.tanh((scale/baseline-1)*9));
  const offset=e.lane*between(1.225,.93,smooth((d-.48)/1.99));
  const run=smooth(dt/.205);
  
  const beats=v=>v-.11*(1-Math.exp(-v/.44));
  const phase=e.phase0+e.freq*(beats(dt)-beats(dur));
  
  
  
  const held=1-smooth((dist-.04)/1.98);
  const opening=540-offset*f/(camX+.91), gateNoX=540-offset*f/(camX-.12);
  
  
  const mid=f/(camX+1.82-travel),cap=.09*mid;
  const openX=540-offset*mid+cap*Math.tanh(offset*(mid-scale)/cap);
  const x=between(openX,opening+s*.035,held);
  const y=h+camY*scale, angle=-PI/2-atan(offset/depth)*(1-.93*held);
  const gateClear=smooth((t-1.655)/.19);
  return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,x,y,s,phase,run,depth,angle,elev:atan(camY/depth),lead:dist-travel,
    gateClear,gateNoX,gateNoY:h+(camY-3.047)*f/(camX-.12),gateW:f*1.225/(camX-.12)};
 }
 function bendCamera(t){
  const s=(t-9)*16,aim=radius(s,0);
  const arc=smooth((t-8.25)/4.65)*(1-smooth((t-14)/5.67));
  const high=smooth((t-9.1)/4.64)*(1-smooth((t-14.42)/5.2));
  const wide=smooth((t-8)/3.5)*(1-smooth((t-16)/3.85));
  const fair=d=>d<=-1?0:d>=1?d:(d+1)**2/4;
  const yaw=(fair(t-9)-fair(t-19))*PI*.1+arc*.11+high*.065;
  const height=12.25+5.6*high,dist=38.9+2.1*arc;
  let lens=1920*.956*(1-.035*wide);
  const pitch=atan(height/dist)-atan(.154*1920/lens);
  lens*=dist/(cos(pitch)*dist+sin(pitch)*height);
  return {s,aim,yaw,height,dist,lens,mx:1080*(.5+.026*high),my:1920*.633-lens*height/dist};
 }
 function actor(e,t,c){
  if(t<4)return gate(e,t);
  const gap=lead(e,t),lane=sample(e.tracks,t);
  const phase=e.phase0+((t-4)*16+gap-e.first+sample(e.extra,t))*e.freq/16;
  if(c){
   
   
   const slip=c.s+gap+dolly;
   const [wx,wy]=radius(slip,lane);
   const dx=wx-c.aim[0],dy=wy-c.aim[1],cs=cos(c.yaw),sn=sin(c.yaw);
   const side=dx*sn-dy*cs,depth=c.dist+dx*cs+dy*sn,m=c.lens/depth;
   
   
   const eased=v=>v<=-7?0:v>=7?v:(v+7)**2/28;
   const turn=(eased(slip)-eased(slip-160))/160;
   const steer=atan((sample(e.tracks,min(20,t+.3))-sample(e.tracks,max(8,t-.3)))/9.6);
   
   
   const axial=smooth((t-18.95)/1.05)+smooth((9.05-t)/1.05);
   const tx=c.mx+between(side*m,lane*c.lens/(c.dist+5.6),axial),ty=c.my+c.height*m;
   const angle=PI/2-c.yaw+turn*PI+atan(side/depth)+steer;
   return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,x:tx<118?118-48*Math.tanh((118-tx)/48):tx>962?962+48*Math.tanh((tx-962)/48):tx,y:ty<=1520?ty:1520+144*Math.tanh((ty-1520)/144),s:44+.55*(m-44),angle,elev:atan(c.height/depth),
    depth,phase,run:1,lead:gap,lean:.14*smooth((slip+3)/19)*smooth((163-slip)/19)};
  }
  const p=shot(e,t);
  const {x,y,s}=p;
  return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,x,y,s,angle:0,elev:sidePitch,depth:1920-y,phase,run:1,lead:gap};
 }
 const last=winners.map(e=>actor(e,30,null));
 
 function chasePhase(u,e,j){
  const a=bound(u/7);
  const dist=14.5*u-8.2*(7*a*a*a*(1-.5*a)+Math.max(0,u-7));
  return last[j].phase+dist*e.freq/16;
 }
 
 const hoofbeats=[];
 
 if(typeof horsePose==='function'&&horsePose.touchdown)winners.forEach((e,j)=>{
  const begin=chasePhase(0,e,j),end=chasePhase(8,e,j);
  for(let leg=0;leg<4;leg++){
   const lag=horsePose.touchdown(leg,e.no);
   for(let cycle=Math.ceil(begin-lag);cycle+lag<end;cycle++){
    const target=cycle+lag;
    let lo=0,hi=8;
    for(let k=0;k<24;k++){
     const mid=(lo+hi)/2;
     if(chasePhase(mid,e,j)<target)lo=mid;else hi=mid;
    }
    hoofbeats.push({t:30+(lo+hi)/2,no:e.no,j,leg});
   }
  }
 });
 hoofbeats.sort((a,b)=>a.t-b.t);
 function solo(t,e,j){
  const pair=winners.length>1;
  if(t<38){
    const u=t-30,m=smooth(u/5.2);
    return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,x:1080*((pair?.257+.48*j:.45)+.022*m+.005*sin(2.1*u+j)),y:1920*(pair?.726+.087*m-.054*j:between(.754,.877,m)),
     s:1920*(pair?between(.119,.142,m):between(.189,.273,m)),angle:PI/2-between(pair?.255:.49,pair?.165:.35,m)+.029*sin(.85*u),
     elev:.292-.076*m,phase:chasePhase(u,e,j),run:1-.16*m,depth:j};
  }
  
  
  
  return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,
    x:pair?264+427*j:515,y:pair?1294+j*37:1313,s:141,angle:-.475,elev:.105,
    phase:(t-38)*.15+j*.24,run:0,depth:pair?2-j:1};
 }
 function at(t,lightweight=false){
  if(origin&&t<=24)return origin.at(t,lightweight);
  const camera=t>=8&&t<20?bendCamera(t):null;
  const pack=t>=30?winners.map((e,j)=>solo(t,e,j)):entries.map(e=>actor(e,t,camera));
  const mine=pack.find(e=>e.no===race.n);
  let rank=t>=28?entries[race.n-1].rank+1:1;
  for(const e of pack){
    if(t<28&&e.lead>mine.lead)rank++;
    e.phase-=Math.floor(e.phase);
    
    
    
    if((t>=4&&t<8)||(t>=20&&t<30)){
      e.x+=e.s*(1.854-noseReach(e,t,lightweight));
    }
  }
  if(origin&&t<25) {
    
    
    const old=origin.at(t,lightweight).pack,a=smooth(t-24);
    for(let i=0;i<pack.length;i++){
      const p=pack[i],q=old.find(h=>h.no===p.no);p.x=between(q.x,p.x,a);p.y=between(q.y,p.y,a);
    }
  }
  if(camera){
    
    
    const k=min(.92,max(0,2.4*cos(pack.reduce((v,e)=>v+e.angle,0)/16)));
    for(const e of pack)e.paint=e.depth-k*(e.x-540)/e.s;
    pack.sort((a,b)=>b.paint-a.paint);
  }else pack.sort((a,b)=>b.depth-a.depth);
  return {pack,mine,rank};
 }
 function leaderAt(t){return entries.reduce((a,b)=>lead(a,t)>lead(b,t)?a:b).no}
 const calls=[6.4,12,17.2].map(leaderAt);
 return {at,early,home,winner,winners,hoofbeats,entries,results,player:entries[race.n-1],story,calls};
}

;


const outfit=(()=>{
 const {sin,cos,sqrt,PI,max,min,abs}=Math,tau=2*PI;
 const swatches=[0xfff9e7,0x1b1c29,0xe51f3b,0x1169ed,0xffd12f,0x15b360,0xff7919,0xff7eb2];
 const silks=[
  [0x0f525b,0xffcb50],[0xc4284a,0xfff9ed],[0xffbf26,0x201c2a],[0x486be1,0xfff4dd],
  [0xd71730,0xfff5d3],[0x104082,0xffcc24],[0x0648d6,0xfff8ef],[0xe54224,0xd5f8ff],
  [0x5e1f9e,0xffcf31],[0xffd438,0x15274b],[0x008361,0xf7f3cc],[0xf7f8f8,0x00966a],
  [0x152a50,0xff8621],[0x9164e0,0xfdf5d1],[0xe13170,0xfafbfb],[0x172d39,0xff8ab7]
 ];
 const cloth=[0xffffff,0x1e202f,0xd51828,0x004ecf,0xffd21c,0x05844b,0xff7c1c,0xff80bc];
 const black=0x171721, brown=0x4c2419, edge=0x24151a, leather=0x723b20, tan=0xbe7b42;
 const gold=0xeab75d,steel=0xd7dfec,white=0xfffcf2,skin=0xe59b67,boot=0x20212c;
 const add=(v,d)=>[v[0]+d[0],v[1]+d[1],v[2]+d[2]], sub=(v,d)=>[v[0]-d[0],v[1]-d[1],v[2]-d[2]];
 const off=(p,d,f)=>[p[0]+f*d[0],p[1]+f*d[1],p[2]+f*d[2]];
 const mix=(p,q,f)=>[p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1]),p[2]+f*(q[2]-p[2])];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=a=>{const l=1/sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]+1e-20);return [a[0]*l,a[1]*l,a[2]*l]};
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],rev=[-1,1];
 const angles=Array.from({length:25},(_,n)=>Array.from({length:n},(_,j)=>[cos(tau*j/n),sin(tau*j/n)]));
 let out,k,m,full;

 function tri(a,b,d,c,f=1){
   f/=255;
   const r=min(1,(c>>16)*f),g=min(1,((c>>8)&255)*f),blue=min(1,(c&255)*f);
   out[k++]=a[0]; out[k++]=a[1]; out[k++]=a[2]; out[k++]=r; out[k++]=g; out[k++]=blue;
   out[k++]=b[0]; out[k++]=b[1]; out[k++]=b[2]; out[k++]=r; out[k++]=g; out[k++]=blue;
   out[k++]=d[0]; out[k++]=d[1]; out[k++]=d[2]; out[k++]=r; out[k++]=g; out[k++]=blue;
 }
 function quad(a,b,c,d,col,f=1){tri(a,b,c,col,f);tri(a,c,d,col,f)}
 function bone(i,z,y,x){
   return [m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12],m[i+1]*x+m[i+5]*y+m[i+9]*z+m[i+13],m[i+2]*x+m[i+6]*y+m[i+10]*z+m[i+14]];
 }
 const B=(z,y,x=0)=>bone(0,z,y,x);
 
 function H(z,y,x=0){
   const l=z-.98059,x0=x-.017;
   return bone(32,.98059+.8688*l+.4952*x0,y,.8688*x0-.4952*l);
 }
 function N(z,y,x=0){return bone(16,z,y,x)}
 

 
 
 const pools=[0,1].map(()=>Array.from({length:24},()=>[.1,.1,.1]));
 const light=d=>-.29*d[0]+.79*d[1]+.37*d[2];
 function loft(a,b,rows,n,side=X){
   const delta=sub(b,a),axis=unit(delta),up=unit(cross(axis,abs(axis[0])>.96?Z:side)),right=cross(up,axis);
   const circle=angles[n],length=Math.hypot(delta[0],delta[1],delta[2]);
   const lr0=light(right),lu0=light(up),la0=light(axis);
   for(let j=0;j<rows.length;j++){
     const row=rows[j],p=row[0],r=row[1],ry=row[2],c=row[3],ring=pools[j&1],last=pools[(j+1)&1];
     const x0=a[0]+p*delta[0],y0=a[1]+p*delta[1],z0=a[2]+p*delta[2];
     for(let i=0;i<n;i++){
       const ab=circle[i],x=r*ab[0],y=ry*ab[1],pt=ring[i];
       pt[0]=x0+right[0]*x+up[0]*y;
       pt[1]=y0+right[1]*x+up[1]*y;
       pt[2]=z0+right[2]*x+up[2]*y;
     }
     if(!j)continue;
     const prev=rows[j-1],slope=(prev[1]+prev[2]-r-ry)*.5;
     const dist=(p-prev[0])*length,rate=1/sqrt(dist*dist+slope*slope+1e-20);
     const lr=lr0*dist*rate,lu=lu0*dist*rate,la=la0*slope*rate;
     for(let i=0;i<n;i++){
       const l=i===n-1?0:i+1;
       const h=(circle[i][0]+circle[l][0])*.5*lr+(circle[i][1]+circle[l][1])*.5*lu+la;
       const col=typeof c==='number'?c:c(i,n);
       const f=.875+.29*h+.085*max(0,h*h*h);
       if(prev[1])tri(last[i],last[l],ring[l],col,f);
       if(r)tri(last[i],ring[l],ring[i],col,f);
     }
   }
 }
 function rod(a,b,r,q,c,n=full?7:4){
   loft(a,b,[[0,r,r],[1,q,q,c]],n);
 }
 function tube(points,r,c,n=full?5:3){
   for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,r,c,n);
 }
 function oval(o,rz,ry,rx,c,n=full?10:6,vec=Z){
   const a=off(o,vec,-rz),b=off(o,vec,rz);
   const ps=full?[[0,0],[.075,.53],[.25,.866],[.5,1],[.75,.866],[.925,.53],[1,0]]:[[0,0],[.22,.83],[.56,1],[.84,.73],[1,0]];
   loft(a,b,ps.map(([p,r])=>[p,r*rx,r*ry,c]),n);
 }
 function panel(path,dx,dy,dz,c,f=1){
   const d=[dx,dy,dz];
   for(let j=1;j<path.length;j++)quad(off(path[j-1],d,-.5),off(path[j],d,-.5),off(path[j],d,.5),off(path[j-1],d,.5),c,f);
 }
 function ring(o,r,c,side=1){
   let p=add(o,[0,r,0]);
   for(const [a,b] of angles[full?12:6].slice(1).concat([[1,0]])){
     const q=add(o,[0,r*a,r*b]);rod(p,q,.007,.007,c,4);p=q;
   }
 }
 function harness(num,run,phase){
   const blanket=cloth[(num-1)>>1];
   
   const cuts=[[-.695,.331,1.655],[-.58,.329,1.64],[-.34,.317,1.609],[-.12,.313,1.596],[.117,.269,1.679]];
   for(const s of rev){
     const rows=cuts.map(([z,x,y],j)=>[B(z,y,0),B(z,y-.036,x*.68*s),B(z,1.508,x*.976*s),B(z,1.39,x*1.033*s),B(z,1.105+(j===0?.033:0),x*s)]);
     for(let a=1;a<rows.length;a++){
       const l=rows[a-1],r=rows[a];
       for(let j=1;j<l.length;j++)quad(l[j-1],l[j],r[j],r[j-1],blanket,[1,1.06,.96,.9,.84][j]);
     }
     const hem=rows[0].concat(rows.slice(1).map(v=>v[4]),rows.at(-1).slice(0,-1).reverse());
     tube(hem,full?.014:.017,edge);
     if(full)tube(hem.map(p=>add(p,[s*.009,.004,0])),.006,gold,4);
     
     const girth=[[0,.952],[.14,.99],[.231,1.065],[.279,1.17],[.295,1.359],[.242,1.57]].map(([x,y])=>B(.105,y,x*s));
     panel(girth,0,0,.113,edge);
     if(full){
       panel(girth.map(p=>add(p,[.007*s,0,0])),0,0,.077,leather);
       tube([B(.064,1.174,.288*s),B(.145,1.174,.288*s),B(.145,1.241,.295*s),B(.064,1.241,.295*s),B(.064,1.174,.288*s)],.008,gold);
     }
     const flap=[B(-.48,1.645,.15*s),B(-.26,1.595,.246*s),B(-.198,1.438,.339*s),B(-.119,1.284,.349*s),B(.134,1.336,.328*s),B(.21,1.493,.286*s),B(.14,1.68,.109*s)];
     const hub=B(-.064,1.54,.305*s);
     for(let j=0;j<flap.length;j++)tri(flap[j],flap[(j+1)%flap.length],hub,brown,.81+.03*j);
     tube(flap,.014,edge);
     if(full){
       tube(flap.slice(2,6).map(p=>add(p,[.006*s,.011,0])),.006,tan);
       oval(B(.115,1.479,.323*s),.023,.021,.009,gold,6);
     }
     
     const plate=[B(.05,1.579,.22*s),B(.265,1.393,.348*s),B(.48,1.271,.287*s),B(.619,1.201,.154*s),B(.653,1.191,0)];
     panel(plate,0,.057,0,brown);
     tube(plate.map(p=>add(p,[.003*s,.024,.006])),.009,edge,4);
     if(full){
       tube(plate.map(p=>add(p,[.006*s,-.015,.005])),.006,tan,4);
       ring(plate[2],.038,gold);
     }
   }
   oval(B(.652,1.19,0),.025,.049,.048,gold,7);
   
   loft(B(-.55,1.65),B(.165,1.685),[[0,0,0],[.07,.192,.052,leather],[.21,.153,.039,brown],[.54,.097,.030,brown],[.78,.109,.039,brown],[.95,.121,.064,leather],[1,0,0,brown]],full?12:6);
 }
 function bridle(s,hand,run,q,accent){
   const bit=H(1.365,1.546,.110*s);
   const top=H(1.09,1.93,.147*s),brow=H(1.22,1.947,.11*s),near=H(1.285,1.68,.143*s);
   const cheek=[H(1.045,2.04,.035*s),top,H(1.142,1.788,.15*s),near,bit];
   tube(cheek,full?.016:.021,edge);
   const nose=[H(1.412,1.691,0),H(1.388,1.67,.087*s),H(1.323,1.63,.122*s),H(1.281,1.565,.074*s),H(1.261,1.542,0)];
   tube(nose,.025,brown);tube(nose.map(p=>add(p,[.005*s,.006,.008])),.013,full?tan:gold);
   const band=[top,brow,H(1.254,1.930,0)];
   tube(band,.024,edge);
   tube(band.map(p=>add(p,[.004*s,.007,.005])),.016,accent);
   if(full){
     const throat=[top,H(1.045,1.736,.135*s),H(1.095,1.664,.092*s),H(1.136,1.645,0)];
     tube(throat,.012,brown);
     tube(cheek.slice(1).map(p=>add(p,[.012*s,0,.002])),.006,leather);
     for(const j of [1,2,3])oval(add(cheek[j],[.013*s,0,0]),.019,.02,.009,gold,6);
     ring(bit,.04,gold);
     rod(bit,add(bit,[-.107*s,0,0]),.01,.01,steel);
   }else oval(bit,.036,.036,.015,gold,5);
   
   const path=[bit];
   for(let j=1;j<(full?7:3);j++){
     const f=j/(full?7:3);
     const p=mix(bit,hand,f),w=4*f*(1-f);
     p[0]+=s*(.107+.021*run)*w;p[1]-=(.026+.05*(1-run)+.008*sin(q))*w;
     path.push(p);
   }
   path.push(hand);tube(path,full?.011:.016,edge,full?5:4);
   if(full){
     tube(path.map(p=>add(p,[0,.009,0])),.0035,tan,3);
     rod(mix(bit,path[1],.15),mix(bit,path[1],.39),.014,.014,gold);
   }
 }
 
 function hat(head,cap,accent,dir,complexion){
   const up=[0,dir[2],-dir[1]],face=(z,y,x=0)=>off(off(add(head,[x,0,0]),dir,z),up,y);
   const n=full?16:8;
   
   loft(face(.027,-.122),face(.002,.075),[
     [0,.018,.036],[.058,.042,.049,complexion],[.23,.069,.075,complexion],
     [.43,.081,.089,complexion],[.61,.084,.09,complexion],[.84,.084,.089,0xb5734d],[1,0,0,complexion]
   ],n);
   oval(face(-.042,.008),.074,.101,.088,0x30201d,full?9:5,dir);
   if(full){
     oval(face(.098,-.038),.019,.02,.014,complexion,6,dir);
     rod(face(.09,-.071,-.019),face(.09,-.071,.019),.004,.004,0x7d3a27,4);
     oval(face(.068,-.096),.023,.018,.034,complexion,6,dir);
   }
   for(const s of rev){
     if(full)oval(face(-.018,-.029,.083*s),.017,.026,.012,complexion,6,dir);
     tube([face(.003,.021,.098*s),face(.014,-.068,.077*s),face(.032,-.121,.022*s),face(.047,-.121,0)],.008,edge,4);
     tube([face(-.076,.006,.085*s),face(.041,.003,.095*s),face(.074,.003,.09*s)],.013,black,4);
     
     const lens=(z,y,x)=>face(z,y,x*s);
     const rim=[lens(.111,.026,.004),lens(.1,.031,.068),lens(.07,.023,.099),
      lens(.064,-.004,.098),lens(.083,-.033,.076),lens(.108,-.033,.023),lens(.113,-.014,.006)];
     const hub=lens(.122,.0,.05);
     for(let i=0;i<rim.length;i++){
       const p=rim[i],q=rim[(i+1)%rim.length],a=mix(p,hub,.20),b=mix(q,hub,.20);
       quad(p,q,b,a,0x111522);
       tri(a,b,hub,[0x5eabdc,0x9fdefb,0x4c86a8,0x162841,0x0a192c,0x182f48,0x3e759e][i]);
     }
     if(full)tri(lens(.124,.019,.034),lens(.112,.018,.079),lens(.119,.005,.068),0xf4fbff);
   }
   rod(face(.107,.009,-.01),face(.107,.009,.01),.011,.011,black,4);
   const stripe=(i,n)=>i===0||i===n-1||i===n/2||i===n/2-1?accent:cap;
   loft(face(-.015,.021),face(-.025,.171),[
     [0,0,0],[.03,.111,.134,black],[.1,.12,.141,cap],[.18,.119,.14,cap],
     [.42,.115,.133,stripe],[.66,.101,.119,stripe],[.84,.079,.091,stripe],
     [.96,.042,.047,stripe],[1,0,0,cap]],n);
   
   for(const s of rev){
     const peak=(z,y,x)=>face(z,y,x*s);
     const h=peak(.103,.052,.036);
     const arc=[peak(.042,.041,.11),peak(.133,.037,.10),peak(.171,.034,.070),peak(.185,.036,0),peak(.075,.052,0)];
     for(let i=1;i<arc.length;i++){
       tri(arc[i-1],arc[i],h,cap,.95+.055*i);
       quad(arc[i-1],arc[i],off(arc[i],up,-.011),off(arc[i-1],up,-.011),black);
       tri(off(arc[i],up,-.011),off(arc[i-1],up,-.011),off(h,up,-.011),black);
     }
     if(full){
       if(s<0)oval(face(-.028,.171),.013,.009,.012,accent,5,dir);
       oval(face(-.002,.046,.118*s),.015,.011,.004,cap,5,dir);
       tube([face(-.079,.061,.098*s),face(-.08,.092,.085*s),face(-.056,.132,.062*s)],.003,accent,3);
     }
   }
 }
 function jockey(id,r,phase,time){
   const [silk,accent]=silks[id-1],cap=swatches[(id-1)>>1],q=phase*tau;
   const skinTone=[0xe39d6c,0xc27a4e,0xe9ae81,0x955736,0xecab74,0xc28759][(id*5)%6];
   const rest=1-r,cyc=cos(q-.19),rise=rest*.008*sin(time*2.1);
   const relax=rest*min(1,max(0,(time-38)/.64)),sway=.011*r*sin(q);
   
   
   const lift=r*(-.040*cos(q+.71)-.026*cos(2*q+1.67));
   const hip=B(-.249+.031*r*sin(q-.28)+.022*r*cyc,1.890+lift+rise*(1-.9*relax)-.059*relax,sway);
   const lean=.248+.345*rest+.637*relax-.079*r*cos(q+.12)+.012*rest*sin(time*1.87);
   const u=[0,sin(lean),cos(lean)],vup=[0,cos(lean),-sin(lean)];
   const shoulder=off(hip,u,.496),back=off(hip,u,.285);
   const head=add(shoulder,[0,.159+.023*rest+.057*relax-.007*r*cyc,.174-.016*rest-.075*relax]);
   const dir=unit([0,-.082+.12*relax+.024*r*cos(q-.38),1]);
   const ivory=0xeee9e5;
   const glaze=(col,amt)=>{
     const r=col>>16,g=(col>>8)&255,b=col&255;
     return ((r+(255-r)*amt)<<16)|((g+(255-g)*amt)<<8)|((b+(255-b)*amt)|0);
   };
   oval(hip,.137,.111,.16,ivory,full?10:7,u);
   for(const s of rev){
     const thigh=add(hip,[(.120+.018*relax)*s,-.011,-.02]);
     
     const ankle=B(-.06-.023*r*cyc,1.285-.123*relax,.378*s);
     const dy=ankle[1]-thigh[1],dz=ankle[2]-thigh[2],dist=sqrt(dy*dy+dz*dz);
     const along=(dist*dist+.419*.419-.375*.375)/(2*dist),bend=sqrt(max(.0009,.419*.419-along*along));
     const knee=[.326*s,thigh[1]+(dy*along+dz*bend)/dist,thigh[2]+(dz*along-dy*bend)/dist];
     const top=mix(knee,ankle,.156);
     
     
     loft(thigh,knee,[[-.192,0,0],[-.155,.051,.058,ivory],[-.086,.079,.082,ivory],
       [0,.095,.097,ivory],[.19,.102,.098,ivory],[.415,.103,.096,white],
       [.665,.087,.084,white],[.77,.083,.081,ivory],[.81,.083,.082,0xded8cd],[.85,.078,.078,white],[1,.07,.07,white]],full?10:6);
     oval(knee,.073,.073,.07,ivory,full?8:5);
     rod(knee,top,.071,.064,white);
     if(full){
       const t=mix(thigh,knee,.33);
       tube([add(t,[s*.097,.02,.01]),add(mix(thigh,knee,.72),[s*.081,.01,.005]),add(knee,[s*.069,0,0])],.004,0xbdb6b2,3);
     }
     const gloss=(i,n)=>i===n/2||i===n-1?0x434450:boot;
     loft(top,ankle,[[0,.074,.073],[.08,.074,.074,leather],[.097,.075,.075,gold],[.15,.067,.071,black],
       [.38,.065,.069,gloss],[.71,.048,.052,gloss],[.83,.045,.045,black],[.89,.046,.048,boot],[1,.047,.05,black]],full?10:6);
     const heel=add(ankle,[0,-.057,-.055]),toe=add(ankle,[s*.017,.001,.171]);
     const seat=mix(heel,toe,.685);
     loft(heel,toe,[[-.04,.033,.038],[.1,.049,.061,boot],[.31,.051,.069,boot],[.57,.051,.045,boot],[.87,.05,.034,0x2d303f],[1,0,0,black]],full?8:5);
     const sole=[0,-.036,0];
     loft(add(heel,sole),add(toe,sole),[[0,.038,.022],[.22,.047,.022,black],[.31,.046,.013,black],[.86,.05,.013,black],[1,0,0,black]],full?7:5);
     const bar=add(seat,[0,-.049,0]),buckle=add(seat,[0,.101,0]);
     const leatherTop=B(.123,1.537,.271*s);
     tube([leatherTop,mix(leatherTop,buckle,.6),buckle],.016,brown);
     const st=[add(bar,[-.068,0,0]),add(seat,[-.066,.041,0]),buckle,add(seat,[.066,.041,0]),add(bar,[.068,0,0])];
     tube(st,full?.009:.013,steel);rod(st[0],st[4],.014,.014,steel);
     if(full){
       ring(buckle,.018,gold);
       oval(add(ankle,[s*.045,.015,-.018]),.014,.009,.006,steel,5);
       tube([add(top,[.071*s,-.015,0]),add(mix(top,ankle,.5),[.061*s,.005,0]),add(ankle,[.046*s,.024,0])],.005,0x666675);
     }
   }
   
   
   const inset=(i,n)=>i===0||i===n/2-1||i===n/2||i===n-1?accent:silk;
   const style=(id-1)%4;
   const folds=[
     [-.02,.13,.10,.0,ivory],[.017,.143,.109,.002,ivory],[.044,.143,.115,.004,accent],
     [.072,.142,.127,.009,silk],[.094,.141,.116,.015,silk],[.151,.142,.136,.024,style===2?inset:silk],
     [.18,.143,.131,.028,style===1?accent:style===2?inset:silk],[.237,.154,.14,.035,style===2?inset:silk],
     [.326,.164,.146,.043,style===2?inset:silk],[.39,.176,.148,.04,style===2?inset:silk],
     [.441,.182,.141,.036,style===2?inset:silk],[.487,.17,.135,.026,style===3?accent:silk],
     [.523,.125,.113,.017,silk],[.563,.068,.072,.015,silk]];
   const n=full?16:8;
   let last;
   for(const [z,w,h,v,c] of folds){
     const row=angles[n].map(([x,y])=>off(add(off(hip,u,z),[x*w,0,0]),vup,v+y*h));
     if(last){
       for(let j=0;j<n;j++){
         const k=(j+1)%n,x=(angles[n][j][0]+angles[n][k][0])*.5,y=(angles[n][j][1]+angles[n][k][1])*.5;
         const light=.824+.28*y-.18*x+.12*max(0,y-x-.45);
         const f=light*(z===.094||z===.18?.78:1);const dye=typeof c==='number'?c:c(j,n);const sheen=max(0,(light-1)*.61);
         quad(last[j],last[k],row[k],row[j],glaze(dye,sheen),f);
       }
     }
     last=row;
   }
   function starPoint(i){
     const a=i*tau/10,t=i%2?.45:1;
     const z=cos(a)*.129*t,x=sin(a)*.121*t;
     return off(add(off(back,u,z),[x,0,0]),vup,.197-.031*abs(z-.048)/.174-.55*x*x/.173);
   }
   for(let i=0;i<10;i++)tri(starPoint(i),starPoint(i+1),off(back,vup,.199),accent,1.04);
   const nape=add(head,[0,-.059,-.055]);
   loft(shoulder,nape,[[0,.082,.079],[.51,.089,.084,silk],[.58,.086,.086,black],[.715,.085,.084,accent],[1,.068,.069,skinTone]],full?10:6);
   hat(head,cap,accent,dir,skinTone);
   const hands=[];
   for(const s of rev){
     const arm=add(shoulder,[s*.153,.005,-.02]);
     const hand=mix(B(.415-.091*relax,1.861+.037*relax,.125*s),N(.544,1.873,.148*s),.58*r);
     hand[1]+=.012*sin(q-.37)*r;hand[2]+=(.043+.031*cos(q-2.36))*r;
     hands.push(hand);
     const dy=hand[1]-arm[1],dz=hand[2]-arm[2],len=sqrt(dy*dy+dz*dz);
     const along=(len*len+.267*.267-.326*.326)/(2*len);
     const bend=sqrt(max(.0007,.267*.267-along*along));
     const elbow=add(arm,[s*(.067-.049*relax),(dy*along-dz*bend)/len,(dz*along+dy*bend)/len]);
     const wrist=mix(elbow,hand,.817);
     oval(arm,.092,.088,.078,style===3?accent:silk,full?8:5);
     loft(arm,elbow,[[0,.08,.083],[.25,.081,.079,silk],[.342,.077,.074,silk],[.43,.073,.074,accent],[.52,.073,.075,style===1?accent:silk],[.631,.068,.072,accent],
        [.79,.061,.065,silk],[.849,.068,.067,silk],[1,.059,.061,silk]],full?9:6);
     oval(elbow,.065,.061,.062,silk,full?7:4);
     loft(elbow,wrist,[[0,.063,.06],[.13,.066,.069,silk],[.217,.059,.058,silk],[.397,.061,.063,silk],
       [.541,.053,.058,silk],[.652,.053,.055,accent],[.84,.045,.046,silk],[.91,.048,.048,accent],[1,.045,.047,black]],full?8:5);
     rod(wrist,hand,.04,.041,black);
     oval(hand,.055,.045,.043,0x26232a,full?8:5);
     if(full){
       oval(add(hand,[-s*.028,.022,.016]),.036,.021,.018,0x493d3a,5);
       oval(add(hand,[.04*s,.007,-.014]),.014,.01,.004,accent,5);
       for(let i=0;i<3;i++)rod(add(hand,[s*.018,-.018,.048-i*.016]),add(hand,[s*.04,.017,.031-i*.016]),.004,.003,0x534844,3);
     }
     bridle(s,hand,r,q,cap);
   }
   tube([hands[0],B(.324,1.814,0),hands[1]],.011,brown);
 }
 function make(target,rig,phase,run,time,id,detail){
   out=target;m=rig;k=0;full=detail>0;
   harness(id,run,phase);jockey(id,run,phase,time);
   return k;
 }
 return make;
})();
if(typeof module!=='undefined')module.exports=outfit;

;


async function loadRacers(w,h,soloOnly=false) {
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,premultipliedAlpha:true,preserveDrawingBuffer:false});
 if(!gl)throw Error('WebGL2');
 let lost=false;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
 let p=gl.createProgram();
 function shader(type,code){
  const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(p,s);gl.deleteShader(s);
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 precision highp float;
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec2 uv;
 layout(location=3) in uvec4 joints;
 layout(location=4) in vec4 weights;
 layout(location=5) in vec4 faceInk;
 flat out vec4 printColour;
 uniform mat4 bone[17];
 uniform vec4 cam;
 uniform vec4 spot;
 uniform float tilt;
 out vec2 tex;
 out vec3 norm;
 void main(){
   // All but a few distant vertices use one or two joints. The rest
   // retain their original four-influence skin, including the hero mesh.
   mat4 skin=bone[joints.x]*weights.x+bone[joints.y]*weights.y;
   if(weights.z+weights.w>0.)
      skin+=bone[joints.z]*weights.z+bone[joints.w]*weights.w;
   vec3 a=(skin*vec4(position,1.)).xyz;
   a.z+=.24;
   a.x+=a.y*tilt;
   float dx=cam.x*a.z-cam.y*a.x;
   float dz=cam.y*a.z+cam.x*a.x;
   float dy=cam.z*a.y+cam.w*dz;
   float depth=dz*cam.z-a.y*cam.w;
   vec2 pt=spot.xy+vec2(dx,-dy)*spot.z;
   gl_Position=vec4(pt.x/540.-1.,1.-pt.y/960.,spot.w+.014*depth,1.);
   tex=uv;printColour=faceInk;
   vec3 n=normalize(mat3(skin)*normal);
   float x=cam.x*n.z-cam.y*n.x, z=cam.y*n.z+cam.x*n.x;
   norm=vec3(x,n.y*cam.z+z*cam.w,z*cam.z-n.y*cam.w);
 }`);
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 uniform sampler2D coat, occlusion;
 uniform int coatId;
 in vec2 tex;
 flat in vec4 printColour;
 uniform bool field;
 in vec3 norm;
 out vec4 frag;
 // Match the pre-rendered 3D poses. Give neutral paper cool shadows,
 // and boost the chroma of chestnut and gold without clipping sunlit folds.
 vec3 paperColour(vec3 c){
   float grey=dot(c,vec3(.2126,.7152,.0722));
   float g=min(1.,grey),mid=4.*g*(1.-g);
   if(coatId==1){
     c+=vec3(.025,.048,.102)*mid;
   }else{
     float warm=clamp((c.r-c.b)*5.,0.,1.);
     float chroma=coatId==3?.35:.153;
     vec3 tint=coatId==3?vec3(.060,.045,.003):vec3(.049,.027,.015);
     c+=(c-grey)*chroma+mix(vec3(-.015,.012,.047),tint,warm)*mid;
   }
   vec3 hi=max(c-.88,0.);
   return min(c,.88)+hi/(1.+6.4*hi);
 }
 void main(){
   vec3 n=normalize(vec3(norm.xy,-norm.z));
   if(n.z<0.)n=-n;
   vec3 albedo=field?printColour.rgb:texture(coat,tex).rgb;
   float ao=.73+.27*(field?printColour.a:texture(occlusion,tex).r);
   float key=max(0.,dot(n,normalize(vec3(-.47,.81,.44))));
   float fill=max(0.,dot(n,normalize(vec3(.25,.55,-.72))));
   float sky=.5+.5*n.y,rim=1.-n.z;
   float f=(.742+.165*sky+.276*key+.13*fill)*ao;
   float ref=(2.+4.*sky+rim*rim*rim*(6.+20.*sky))*ao;
   if(coatId==1){f*=1.12;ref=ref*1.42-3.;}
   if(coatId==2){f=.53*f+.42*f*f;ref*=.6;}
   if(coatId==3)f*=.971;
   vec3 rgb=albedo*f+vec3(1.,1.,coatId==1?1.28:1.05)*(ref/255.);
   frag=vec4(paperColour(rgb),1.);
 }`);
 gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.useProgram(p);
 const loc=n=>gl.getUniformLocation(p,n);
 const fieldLoc=loc('field'),bone=loc('bone[0]'),cam=loc('cam'),spot=loc('spot'),tilt=loc('tilt'),coatId=loc('coatId');
 const shade=await raceImg('rc_shade.webp');
 
 const [raw,bend]=await Promise.all(['rc_stage5.bin','rc_bend.bin'].map(async f=>{
   const r=await fetch(f);if(!r.ok)throw Error(f);return r.arrayBuffer();
 }));
 const n=27193,count=89865;
 if(raw.byteLength!==n*40+count*2)throw Error('mesh data');
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(raw,0,n*40),gl.STATIC_DRAW);
 for(let i=0;i<5;i++)gl.enableVertexAttribArray(i);
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
 gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,n*12);
 gl.vertexAttribPointer(2,2,gl.FLOAT,false,0,n*24);
 gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,0,n*32);
 gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,0,n*36);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(raw,n*40),gl.STATIC_DRAW);
 function texture(img){
   const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   gl.generateMipmap(gl.TEXTURE_2D);return t;
 }
 
 
 const mats=new Map();
 async function equip(winners){
   const wanted=new Set(soloOnly?winners.map(e=>e.coat):[0,1,2,3,4]);
   for(const [id,tex] of mats){
     if(!wanted.has(id)){gl.deleteTexture(tex);mats.delete(id)}
   }
   await Promise.all([...wanted].map(async id=>{
     if(mats.has(id))return;
     const image=await raceImg('rc_coat'+id+'.webp');
     if(lost)throw Error('context');
     gl.activeTexture(gl.TEXTURE0);
     mats.set(id,texture(image));
   }));
 }
 if(!soloOnly)await equip([]);
 gl.activeTexture(gl.TEXTURE1);texture(shade);
 gl.activeTexture(gl.TEXTURE2);texture(bibAtlas());
 gl.uniform1i(loc('coat'),0);gl.uniform1i(loc('occlusion'),1);
 gl.activeTexture(gl.TEXTURE0);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 const rig=new Float32Array(17*16);
 
 
 const baseProgram=p;
 p=gl.createProgram();
 shader(gl.VERTEX_SHADER,`#version 300 es
 precision highp float;
 layout(location=0) in vec3 xyz;
 layout(location=1) in vec3 pigment;
 layout(location=2) in vec3 nextPosition;
 uniform vec2 keyframe;
 uniform vec4 cam,spot;
 uniform float tilt;
 flat out vec3 colour;
 out vec2 glyph;
 void main(){
   vec3 a=mix(xyz,nextPosition,keyframe.x)*keyframe.y;
   a.z+=.24;
   a.x+=a.y*tilt;
   float dx=cam.x*a.z-cam.y*a.x;
   float dz=cam.y*a.z+cam.x*a.x;
   float dy=cam.z*a.y+cam.w*dz;
   float depth=dz*cam.z-a.y*cam.w;
   vec2 pt=spot.xy+vec2(dx,-dy)*spot.z;
   gl_Position=vec4(pt.x/540.-1.,1.-pt.y/960.,spot.w+.014*depth,1.);
   colour=pigment*keyframe.y;glyph=colour.gb;
 }`);
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 flat in vec3 colour;
 in vec2 glyph;
 uniform sampler2D saddle;
 uniform float stall;
 out vec4 frag;
 void main(){
   if(colour.r<-.5){
     vec2 index=vec2(mod(stall,4.),floor(stall/4.));
     vec4 label=texture(saddle,(index+glyph)*.25);
     if(label.a<.38) discard;
     frag=vec4(label.rgb,1.);
   }else frag=vec4(colour,1.);
 }`);
 gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.useProgram(p);
 const gear=p,keyframe=loc('keyframe'),kcam=loc('cam'),kspot=loc('spot'),ktilt=loc('tilt'),kstall=loc('stall');
 gl.uniform1i(loc('saddle'),2);
 const wearing=gl.createVertexArray(),wearBuffer=gl.createBuffer(),kit=new Float32Array(165000);
 gl.bindVertexArray(wearing);
 gl.bindBuffer(gl.ARRAY_BUFFER,wearBuffer);
 
 
 gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);
 gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
 gl.bindVertexArray(null);
 
 
 const bibUV=[0,0, 1,0, 0,1, 0,1, 1,0, 1,1];
 function bib(n,pose=rig){
   for(let side=-1;side<=1;side+=2){
     for(let k=0;k<bibUV.length;k+=2){
       const u=bibUV[k],v=bibUV[k+1];
       const x=side*.356, y=1.516-.388*v,z=-.439-side*(u-.5)*.466;
       for(let h=0;h<3;h++)kit[n++]=pose[h]*x+pose[4+h]*y+pose[8+h]*z+pose[12+h];
       kit[n++]=-1;kit[n++]=u;kit[n++]=v;
     }
   }
   return n;
 }
 
 
 
 
 
 
 
 
 function indexedCorners(ids){
   const last=new Int32Array(ids.length);last.fill(-1);
   const index=new Uint16Array(ids.length),source=new Uint16Array(ids.length);
   const inked=new Uint8Array(ids.length);
   let unique=0;
   for(let i=0;i<ids.length;i++){
     const id=ids[i],paint=i%3===2;
     let dst=last[id];
     if(dst<0||(paint&&inked[dst]))dst=last[id]=unique++;
     if(paint||!inked[dst])source[dst]=i;
     if(paint)inked[dst]=1;
     index[i]=dst;
   }
   return {index,source,unique};
 }
 function indices(data){
   const b=gl.createBuffer();
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data,gl.STATIC_DRAW);
   return b;
 }
 function resident(bytes){
   const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
   gl.bufferData(gl.ARRAY_BUFFER,bytes,gl.STATIC_DRAW);return b;
 }
 function attr(i,k,type,stride,offset,normalized=false){
   gl.enableVertexAttribArray(i);
   gl.vertexAttribPointer(i,k,type,normalized,stride,offset);
 }
 function bendHorse(data){
   const [v,f]=new Uint32Array(data,0,2);
   if(data.byteLength!==8+32*v+26*f||v<17||f<1)throw Error('bend');
   const size=f*3,ids=new Uint16Array(data,8+32*v,size);
   const geom=new Uint8Array(data,8,32*v),tints=new Uint8Array(data,8+32*v+6*f);
   const {index,source,unique}=indexedCorners(ids);
   const streams=new Uint8Array(32*unique),paint=new Uint8Array(20*unique);
   for(let i=0;i<unique;i++){
     const corner=source[i],j=ids[corner];
     for(let k=0;k<12;k++){
       streams[i*32+k]=geom[j*12+k];
       streams[i*32+12+k]=geom[12*v+j*12+k];
     }
     for(let k=0;k<4;k++){
       streams[i*32+24+k]=geom[24*v+j*4+k];
       streams[i*32+28+k]=geom[28*v+j*4+k];
       for(let c=0;c<5;c++)paint[(c*unique+i)*4+k]=tints[(c*f+Math.floor(corner/3))*4+k];
     }
   }
   const geometry=resident(streams),dye=resident(paint),vaos=[];
   let elements;
   for(let id=0;id<5;id++){
     const vao=gl.createVertexArray();
     vaos.push(vao);gl.bindVertexArray(vao);
     gl.bindBuffer(gl.ARRAY_BUFFER,geometry);
     attr(0,3,gl.FLOAT,32,0);attr(1,3,gl.FLOAT,32,12);
     gl.enableVertexAttribArray(3);
     gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,32,24);
     attr(4,4,gl.UNSIGNED_BYTE,32,28,true);
     gl.bindBuffer(gl.ARRAY_BUFFER,dye);
     attr(5,4,gl.UNSIGNED_BYTE,4,id*unique*4,true);
     if(!id)elements=indices(index);
     else gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);
   }
   gl.bindVertexArray(null);
   return {vaos,size};
 }
 const far=bendHorse(bend);
 
 
 
 const samples=24,fieldGear=gl.createVertexArray();
 function cacheJockey(){
   const bake=(j,id)=>{
     const phase=j/samples;
     horsePose(phase,1,8,id,rig);
     return bib(outfit(kit,rig,phase,1,8,id,0))/6;
   };
   const size=bake(0,1);
   const xyz=new Int16Array(size*3*(samples+1)),colors=new Int16Array(size*3*16);
   for(let j=0;j<samples;j++){
     const id=j<16?j+1:1;
     if(bake(j,id)!==size)throw Error('bend rig');
     for(let i=0;i<size;i++)for(let k=0;k<3;k++){
       xyz[3*(j*size+i)+k]=Math.round(kit[6*i+k]*8192);
       if(j<16)colors[3*(j*size+i)+k]=Math.round(kit[6*i+3+k]*8192);
     }
   }
   
   
   
   const ids=new Uint16Array(size),seen=new Map();
   for(let i=0;i<size;i++){
     const k=i*3,key=(xyz[k]*65536+xyz[k+1])*65536+xyz[k+2];
     let id=seen.get(key);
     if(id!==undefined&&i<size-12){
       for(let j=1;j<samples;j++){
         const a=j*size*3+k,b=j*size*3+3*id;
         if(xyz[a]!==xyz[b]||xyz[a+1]!==xyz[b+1]||xyz[a+2]!==xyz[b+2]){id=undefined;break}
       }
     }else id=undefined;
     if(id===undefined){id=i;seen.set(key,id)}
     ids[i]=id;
   }
   const {index,source,unique}=indexedCorners(ids);
   
   
   function compact(data,frames){
     for(let j=0;j<frames;j++){
       for(let i=0;i<unique;i++){
         const m=3*(size*j+source[i]);
         kit[i*3]=data[m];kit[i*3+1]=data[m+1];kit[i*3+2]=data[m+2];
       }
       data.set(kit.subarray(0,unique*3),j*unique*3);
     }
   }
   compact(xyz,samples);compact(colors,16);
   xyz.set(xyz.subarray(0,unique*3),unique*3*samples);
   gl.bindVertexArray(fieldGear);
   const positions=resident(xyz.subarray(0,unique*3*(samples+1)));
   const shades=resident(colors.subarray(0,unique*3*16));
   indices(index);
   for(let k=0;k<3;k++)gl.enableVertexAttribArray(k);
   gl.bindVertexArray(null);
   return {size,bytes:unique*6,positions,shades};
 }
 const cached=cacheJockey();
 function drawCachedJockey(e){
   const k=samples*(e.phase-Math.floor(e.phase)),i=Math.floor(k);
   const bytes=cached.bytes;
   gl.bindBuffer(gl.ARRAY_BUFFER,cached.positions);
   gl.vertexAttribPointer(0,3,gl.SHORT,false,0,i*bytes);
   gl.vertexAttribPointer(2,3,gl.SHORT,false,0,(i+1)*bytes);
   gl.bindBuffer(gl.ARRAY_BUFFER,cached.shades);
   gl.vertexAttribPointer(1,3,gl.SHORT,false,0,(e.no-1)*bytes);
   gl.uniform2f(keyframe,k-i,1/8192);
   gl.drawElements(gl.TRIANGLES,cached.size,gl.UNSIGNED_SHORT,0);
 }
 
 
 
 
 const podium=[],idleRig=new Float32Array(17*16);
 function podiumGear(e,j,t){
   let slot=podium[j];
   if(!slot){
     const pair=[gl.createBuffer(),gl.createBuffer()],vaos=[];
     for(let side=0;side<2;side++){
       const vao=gl.createVertexArray();vaos.push(vao);
       gl.bindVertexArray(vao);
       gl.bindBuffer(gl.ARRAY_BUFFER,pair[side]);
       attr(0,3,gl.FLOAT,24,0);attr(1,3,gl.FLOAT,24,12);
       gl.bindBuffer(gl.ARRAY_BUFFER,pair[1-side]);
       attr(2,3,gl.FLOAT,24,0);
     }
     slot=podium[j]={pair,vaos,stamp:[-1,-1],id:0,count:0};
   }
   if(e.no!==slot.id){
     slot.id=e.no;slot.stamp.fill(-1);
   }
   const rate=24,frame=(t-38)*rate,i=Math.floor(frame);
   for(let n=i;n<=i+1;n++){
     const side=n&1;
     if(slot.stamp[side]===n)continue;
     const at=38+n/rate,phase=e.phase+(at-t)*.15;
     horsePose(phase,0,at,e.no,idleRig);
     const length=bib(outfit(kit,idleRig,phase,0,at,e.no,1),idleRig);
     gl.bindBuffer(gl.ARRAY_BUFFER,slot.pair[side]);
     gl.bufferData(gl.ARRAY_BUFFER,kit,gl.STREAM_DRAW,0,length);
     slot.count=length/6;slot.stamp[side]=n;
   }
   gl.bindVertexArray(slot.vaos[i&1]);
   gl.uniform2f(keyframe,frame-i,1);
   gl.drawArrays(gl.TRIANGLES,0,slot.count);
 }
 
 
 const cameras=new Float64Array(16*4);
 const bones=Array.from({length:16},()=>new Float32Array(17*16));
 function render(ctx,pack,t){
   if(lost||gl.isContextLost())throw Error('context');
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   const field=t>=4&&t<30;
   gl.useProgram(baseProgram);gl.uniform1i(fieldLoc,field?1:0);
   if(!field)gl.bindVertexArray(null);
   let previous=-1;
   for(let j=0;j<pack.length;j++){
     const e=pack[j],k=j*4,pose=bones[j];
     horsePose(e.phase,e.run,t,e.no,pose);
     const cc=cameras[k]=Math.cos(e.angle),ss=cameras[k+1]=Math.sin(e.angle);
     const ce=cameras[k+2]=Math.cos(e.elev),se=cameras[k+3]=Math.sin(e.elev);
     if(previous!==e.coat){
       if(field)gl.bindVertexArray(far.vaos[e.coat]);
       else gl.bindTexture(gl.TEXTURE_2D,mats.get(e.coat));
       gl.uniform1i(coatId,e.coat);
       previous=e.coat;
     }
     gl.uniformMatrix4fv(bone,false,pose);
     gl.uniform1f(tilt,e.lean||0);
     gl.uniform4f(cam,cc,ss,ce,se);
     gl.uniform4f(spot,e.x,e.y,e.s,.88-j*.112);
     gl.drawElements(gl.TRIANGLES,field?far.size:count,gl.UNSIGNED_SHORT,0);
   }
   gl.useProgram(gear);
   if(field)gl.bindVertexArray(fieldGear);
   else if(t<38){
     gl.bindVertexArray(wearing);
     gl.uniform2f(keyframe,0,1);
     gl.bindBuffer(gl.ARRAY_BUFFER,wearBuffer);
   }
   for(let j=0;j<pack.length;j++){
     const e=pack[j],k=j*4;
     gl.uniform1f(kstall,e.no-1);
     gl.uniform1f(ktilt,e.lean||0);
     gl.uniform4f(kcam,cameras[k],cameras[k+1],cameras[k+2],cameras[k+3]);
     gl.uniform4f(kspot,e.x,e.y,e.s,.88-j*.112);
     if(field)drawCachedJockey(e);
     else if(t>=38)podiumGear(e,j,t);
     else{
       const pose=bones[j];
       const countFloats=bib(outfit(kit,pose,e.phase,e.run,t,e.no,t>=30?1:0),pose);
       gl.bufferData(gl.ARRAY_BUFFER,kit,gl.STREAM_DRAW,0,countFloats);
       gl.drawArrays(gl.TRIANGLES,0,countFloats/6);
     }
   }
   if(lost||gl.isContextLost())throw Error("context");
   return canvas;
 }
 render.equip=equip;
 render.canvas=canvas;
 render.resize=function(width,height){
   if(canvas.width===width&&canvas.height===height)return;
   canvas.width=width;canvas.height=height;
   gl.viewport(0,0,width,height);
 };
 return render;
}
function bibAtlas(){
 const cv=document.createElement('canvas');cv.width=cv.height=1024;
 const c=cv.getContext('2d');
 for(let i=0;i<16;i++){
   c.save();c.translate(i%4*256,Math.floor(i/4)*256);
   c.fillStyle=raceInk(i+1);c.font='900 228px Arial, system-ui, sans-serif';c.textAlign='center';
   c.textBaseline='alphabetic';
   const text=String(i+1),size=c.measureText(text);
   c.fillText(text,128,128+.5*(size.actualBoundingBoxAscent-size.actualBoundingBoxDescent),237);
   c.restore();
 }
 return cv;
}

;


async function loadRacingKit(){
  const tiles=[[98304,192,108,43,183],[106809,192,110,43,183],[115375,192,112,43,183],[124004,192,113,43,183],[132653,192,115,42,184],[141347,193,117,42,185],[150062,193,118,41,186],[158774,194,119,41,187],[167516,195,120,41,188],[176246,196,120,41,188],[185023,196,122,41,189],[193832,197,123,41,189],[202664,198,124,42,189],[211516,198,123,42,188],[220387,198,123,42,188],[229247,197,121,41,187],[238104,196,119,41,186],[246914,196,116,41,186],[255655,195,113,41,186],[264293,194,110,41,185],[272817,195,108,42,185],[281234,194,105,42,184],[289633,193,106,42,184],[298014,193,106,43,183],[306443,98,60,25,89],[308758,98,61,25,89],[311091,98,62,25,89],[313456,98,63,25,90],[315821,99,64,25,91],[318187,100,64,25,92],[320542,100,63,25,92],[322891,101,64,25,92],[325238,101,64,25,92],[327582,100,64,25,92],[329936,100,63,25,91],[332280,100,62,25,91],[334617,100,60,25,90],[336948,99,59,25,90],[339267,99,59,25,90],[341549,98,59,25,90],[343839,95,62,26,89],[346079,95,64,26,89],[348351,95,66,26,90],[350637,96,66,26,90],[352937,97,66,26,91],[355221,96,66,25,92],[357502,98,66,26,92],[359783,98,67,26,93],[362044,98,66,26,92],[364304,98,67,26,92],[366566,98,65,26,91],[368832,98,65,26,91],[371090,96,63,25,91],[373333,97,61,26,90],[375559,96,61,26,90],[377771,96,62,26,90],[379991,90,68,26,90],[382165,90,69,26,89],[384377,90,68,26,88],[386605,91,69,26,89],[388837,91,69,26,89],[391081,92,69,26,90],[393298,93,70,26,91],[395492,93,70,26,91],[397687,93,70,26,91],[399865,93,69,26,90],[402067,93,68,26,89],[404233,93,67,26,89],[406409,92,66,26,89],[408579,92,64,26,88],[410734,91,65,26,89],[412875,91,67,26,90],[415029,84,72,26,94],[417108,84,73,26,93],[419219,84,73,26,92],[421345,84,72,26,91],[423497,85,72,26,92],[425620,85,71,26,92],[427734,86,72,26,93],[429836,86,72,26,93],[431923,86,72,26,93],[433998,86,72,26,92],[436066,86,71,26,92],[438127,86,70,26,91],[440177,86,68,26,91],[442230,85,68,26,91],[444275,85,69,26,93],[446317,84,71,26,94],[448380,75,73,25,98],[450354,75,74,25,97],[452345,75,74,25,96],[454342,76,73,25,95],[456356,76,73,25,96],[458358,77,73,25,97],[460332,77,73,25,97],[462301,77,73,25,97],[464240,78,73,25,97],[466181,78,74,25,97],[468102,78,72,25,96],[470023,77,70,25,95],[471940,77,69,25,95],[473867,77,68,25,95],[475775,76,70,25,97],[477701,76,72,25,98],[479640,66,73,24,100],[481471,66,73,24,99],[483313,66,73,24,98],[485194,66,73,24,98],[487074,66,73,24,98],[488941,67,73,24,99],[490787,67,73,24,100],[492606,67,73,24,100],[494437,68,74,24,100],[496257,68,73,24,99],[498072,68,73,24,99],[499867,68,71,24,98],[501641,67,70,24,98],[503422,67,68,24,97],[505193,67,70,24,99],[506964,66,71,24,100],[508763,55,71,23,101],[510458,55,72,23,100],[512178,54,72,22,99],[513927,55,72,22,99],[515680,55,72,22,100],[517424,55,72,22,101],[519149,56,73,22,102],[520863,56,73,22,102],[522553,56,73,22,102],[524241,56,73,22,101],[525915,56,72,22,101],[527584,56,70,22,100],[529242,56,69,22,100],[530903,55,67,22,99],[532535,55,68,22,100],[534181,55,70,22,101],[535849,46,69,21,101],[537425,46,70,21,100],[539037,46,71,21,100],[540668,46,71,21,100],[542305,45,71,20,101],[543930,45,71,20,102],[545541,45,72,20,103],[547135,46,72,20,103],[548711,46,72,20,103],[550292,46,72,20,102],[551868,46,71,20,102],[553434,46,70,20,101],[554993,46,68,20,101],[556529,45,66,20,100],[558049,46,66,21,100],[559588,46,68,21,101],[561145,42,67,20,100],[562658,42,69,20,100],[564200,42,69,20,100],[565753,42,71,20,101],[567319,42,71,20,102],[568875,42,71,20,103],[570418,42,70,20,103],[571921,42,71,20,104],[573400,42,71,20,103],[574887,42,71,20,103],[576376,42,70,20,102],[577852,42,69,20,102],[579311,42,67,20,101],[580748,42,66,20,101],[582182,42,66,20,101],[583624,42,66,20,101],[585105,42,66,21,100],[586552,42,67,21,100],[588045,42,68,21,100],[589560,42,69,21,101],[591069,42,70,21,102],[592559,42,70,21,103],[594022,42,70,21,104],[595479,42,70,21,104],[596940,42,71,21,104],[598398,42,70,21,103],[599855,42,70,21,103],[601294,42,68,21,102],[602696,42,67,21,102],[604075,42,65,21,101],[605453,42,64,21,101],[606842,42,64,21,100],[608256,42,66,22,100],[609745,42,68,22,100],[611258,42,69,22,100],[612789,42,70,22,101],[614329,42,70,22,102],[615860,42,70,22,103],[617361,42,71,22,104],[618828,42,71,22,104],[620299,42,71,22,104],[621764,42,70,22,103],[623235,42,70,22,103],[624689,42,68,22,102],[626135,42,67,22,102],[627571,42,65,22,101],[628991,42,65,22,101],[630421,42,65,22,100],[631879,44,67,24,100],[633416,44,68,24,100],[634982,45,69,25,100],[636571,45,70,25,101],[638172,45,71,25,102],[639764,45,71,25,103],[641331,45,70,25,103],[642896,45,71,25,104],[644444,45,71,25,103],[645984,45,71,25,103],[647530,45,70,25,102],[649056,44,69,24,102],[650582,44,67,24,101],[652086,44,65,24,101],[653577,44,65,24,101],[655069,44,65,24,100],[656575,54,66,27,108],[658480,54,68,27,108],[660419,54,69,27,108],[662394,54,70,27,108],[664411,54,71,27,108],[666450,54,71,27,108],[668516,54,73,27,109],[670599,54,76,27,110],[672703,54,78,27,110],[674856,54,81,27,111],[677074,54,84,27,111],[679362,54,86,27,111],[681718,54,88,27,111],[684114,54,90,27,111],[686525,54,90,27,111],[688943,54,89,27,111],[691317,54,86,27,110],[693632,54,83,27,110],[695869,54,80,27,110],[698018,54,76,27,110],[700064,54,73,27,110],[702038,54,69,27,109],[703946,54,67,27,109],[705817,54,66,27,109],[707699,50,76,25,113],[709694,50,75,25,113],[711616,50,75,25,113],[713500,50,76,25,113],[715462,52,72,26,111],[717433,52,73,26,111],[719453,52,74,26,112],[721488,52,74,26,112],[723569,52,77,26,113],[725701,52,77,26,112],[727833,52,74,26,112],[729885,52,72,26,112],[731859,132,116,38,172],[736951,132,116,38,172],[742059,131,116,38,172],[747148,131,115,38,172],[752254,131,115,38,172],[757359,130,115,38,172],[762494,130,115,38,172],[767624,129,116,38,173],[772746,129,116,38,173],[777860,129,116,38,173],[782981,128,116,38,173],[788098,128,116,38,173],[793208,128,116,38,173],[798315,128,116,38,173],[803422,128,116,38,173],[808534,128,116,38,173],[813628,129,116,38,173],[818720,129,116,38,173],[823809,129,115,38,172],[828897,130,115,38,172],[833986,130,115,38,172],[839057,131,115,38,172],[844143,131,115,38,172],[849215,132,115,38,172],[854291,132,116,38,172],[859367,132,116,38,172],[864458,132,116,38,172],[869540,132,116,38,172],[874629,132,116,38,172],[879710,132,116,38,172],[884798,94,111,39,180],[889309,94,113,39,180],[893920,94,115,39,180],[898620,94,117,39,181],[903366,94,117,39,182],[908117,95,117,39,183],[912837,95,118,39,185],[917513,96,118,39,186],[922152,96,119,39,187],[926758,97,120,39,187],[931341,96,120,38,186],[935954,96,121,38,186],[940587,97,119,39,185],[945192,97,117,39,184],[949755,96,115,39,184],[954270,96,112,39,183],[958698,96,110,39,183],[963078,95,108,39,182],[967424,95,108,39,181],[971775,94,109,39,181],[976193,254,302,105,496],[1007760,254,304,105,495],[1039628,254,307,105,495],[1071793,253,309,105,495],[1104242,253,311,105,495],[1136901,254,314,105,496],[1169756,254,315,105,496],[1202738,254,317,105,497],[1235813,254,318,105,498],[1268950,255,319,105,500],[1302049,255,320,105,501],[1335097,256,321,105,503],[1368078,256,320,105,504],[1400962,256,321,104,506],[1433709,256,320,104,507],[1466275,257,321,104,509],[1498737,258,321,104,510],[1531043,258,321,104,511],[1563203,259,322,104,512],[1595267,259,323,104,513],[1627244,260,323,104,513],[1659181,260,324,104,513],[1691082,260,326,104,513],[1722997,261,327,104,513],[1754906,261,327,104,512],[1786833,261,328,104,512],[1818860,261,328,104,511],[1850904,261,327,104,510],[1882938,261,326,104,509],[1914932,261,325,104,509],[1946814,261,322,104,508],[1978537,261,319,104,507],[2010148,261,316,104,506],[2041607,260,313,104,505],[2072939,260,311,104,505],[2104137,260,307,104,504],[2135179,259,304,104,503],[2166073,259,302,104,503],[2196778,258,299,104,502],[2227330,259,296,105,501],[2257739,258,295,105,501],[2288042,258,293,105,500],[2318314,257,293,105,500],[2348585,257,293,105,499],[2378976,256,294,105,498],[2409509,255,295,105,497],[2440257,255,297,105,497],[2471246,254,299,105,496],[2502530,247,216,71,324],[2519328,247,216,71,324],[2536139,247,216,71,324],[2552963,247,216,71,324],[2569784,247,216,71,324],[2586602,246,216,71,324],[2603417,246,216,71,324],[2620237,246,216,71,324],[2637080,246,216,71,324],[2653914,246,216,71,324],[2670745,245,216,71,324],[2687581,245,216,71,324],[2704401,245,216,71,324],[2721240,245,215,71,324],[2738072,244,215,71,324],[2754900,244,216,71,325],[2771716,244,216,71,325],[2788549,243,216,71,325],[2805386,243,216,71,325],[2822221,243,216,71,325],[2839060,243,216,71,325],[2855887,242,216,71,325],[2872716,242,216,71,325],[2889549,242,216,71,325],[2906379,242,216,71,325],[2923181,241,216,71,325],[2940006,241,216,71,325],[2956828,241,216,71,325],[2973637,241,216,71,325],[2990456,241,216,71,325],[3007275,240,216,71,325],[3024095,240,216,71,325],[3040904,240,216,71,325],[3057700,240,216,71,325],[3074486,240,215,71,325],[3091283,240,215,71,325],[3108081,240,215,71,325],[3124865,240,215,71,325],[3141652,240,215,71,325],[3158443,240,215,71,325],[3175233,240,215,71,325],[3192015,240,215,71,325],[3208808,240,215,71,325],[3225588,240,216,71,325],[3242363,240,216,71,325],[3259137,240,216,71,325],[3275910,241,216,71,325],[3292693,241,216,71,325],[3309477,241,216,71,325],[3326255,241,216,71,325],[3343019,241,216,71,325],[3359780,242,216,71,325],[3376539,242,216,71,325],[3393297,242,216,71,325],[3410041,243,216,71,325],[3426789,243,216,71,325],[3443533,243,216,71,325],[3460286,243,215,71,324],[3477045,244,215,71,324],[3493808,244,215,71,324],[3510571,244,215,71,324],[3527354,245,215,71,324],[3544113,245,215,71,324],[3560879,245,215,71,324],[3577654,245,216,71,324],[3594412,246,216,71,324],[3611183,246,216,71,324],[3627952,246,216,71,324],[3644700,246,216,71,324],[3661447,247,216,71,324],[3678195,247,216,71,324],[3694949,247,216,71,324],[3711708,247,216,71,324],[3728458,247,216,71,324],[3745219,248,216,71,324],[3761988,248,216,71,324],[3778754,248,216,71,324],[3795520,248,215,71,323],[3812277,248,215,71,323],[3829029,248,215,71,323],[3845776,248,215,71,323],[3862529,248,215,71,323],[3879293,248,215,71,323],[3896060,248,215,71,323],[3912853,248,215,71,323],[3929639,248,216,71,324],[3946435,248,216,71,324],[3963225,248,216,71,324],[3980016,248,216,71,324],[3996797,247,216,71,324]];
  
  const got=await fetch('rc_outfit.bin');if(!got.ok)throw Error('rc_outfit.bin');
  const file=await got.arrayBuffer();
  const src=new Uint16Array(file,4);
  const data=new Uint16Array(new DataView(file).getUint32(0,true));
  let j=0;
  for(let i=0;i<src.length;){
    const op=src[i++],n=op&32767;
    if(op&32768){
      const from=j-src[i++];
      for(let b=0;b<n;++b)data[j++]=data[from+b];
    }else{
      data.set(src.subarray(i,i+n),j);j+=n;i+=n;
    }
  }
  if(j!==data.length)throw Error('騎手のデータが不完全です。');
  const rgb=new Uint8Array(data.buffer,0,4096*48);
  const colors=new Uint32Array(16*4096);
  for(let i=0;i<colors.length;++i){
    const p=((i&4095)*16+(i>>12))*3;
    colors[i]=rgb[p]|rgb[p+1]<<8|rgb[p+2]<<16;
  }
  
  
  const surface=(w,h)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const context=c.getContext('2d');
    if(!context)throw Error('騎手の画像を準備できませんでした。');
    return {c,context};
  };
  function unpack(dst,stride,origin,id,tile){
    const width=tile[1],limit=width*tile[2],base=(id-1)<<12;
    let offset=tile[0],j=0;
    while(j<limit){
      const cmd=data[offset++];
      if(cmd&32768){j+=cmd&32767;continue}
      let left=cmd;
      while(left){
        const col=j%width,n=width-col<left?width-col:left;
        let pos=origin+((j/width)|0)*stride+col;
        for(let k=0;k<n;k++){
          const v=data[offset++];
          dst[pos++]=colors[base+(v&4095)]|((v>>>12)*17<<24);
        }
        left-=n;j+=n;
      }
    }
  }
  
  
  const cells=Array.from({length:17},()=>[]);
  function warm(first,end){
    let w=0,h=0;
    for(let i=first;i<end;i++){
      w=Math.max(w,tiles[i][1]+2);
      h+=tiles[i][2]+2;
    }
    const batch=Math.max(1,Math.min(16,Math.floor(4096/w)));
    for(let from=1;from<=16;from+=batch){
      const stop=Math.min(from+batch,17),width=w*(stop-from);
      const {c,context}=surface(width,h);
      const image=context.createImageData(width,h),dst=new Uint32Array(image.data.buffer);
      for(let i=first,y=1;i<end;i++){
        const tile=tiles[i],step=tile[1]+2;
        for(let id=from;id<stop;id++){
          const x=1+(id-from)*step;
          cells[id][i]={c,x,y};
          unpack(dst,width,y*width+x,id,tile);
        }
        y+=tile[2]+2;
      }
      context.putImageData(image,0,0);
    }
  }
  for(let i=216;i<252;i+=8){
    if(typeof setTimeout==='function')await new Promise(r=>setTimeout(r,0));
    warm(i,Math.min(i+8,252));
  }
  let east=0;
  
  
  const pages=new Set(),buffers=new Map();
  function prepare(id,first,count,until){
    const end=first+count,columns=Math.min(4,count);
    let dx=0,dy=0;
    for(let i=first;i<end;i++){
      dx=Math.max(dx,tiles[i][1]+2);
      dy=Math.max(dy,tiles[i][2]+2);
    }
    const width=columns*dx,height=Math.ceil(count/columns)*dy;
    const {c,context}=surface(width,height);
    let image=count===16?buffers.get(first):null;
    if(!image){
      image=context.createImageData(width,height);
      if(first<216&&count===16)buffers.set(first,image);
    }
    const dst=new Uint32Array(image.data.buffer);
    dst.fill(0);
    for(let i=first;i<end;i++){
      const x=1+((i-first)%columns)*dx,y=1+Math.floor((i-first)/columns)*dy;
      unpack(dst,width,y*width+x,id,tiles[i]);
    }
    context.putImageData(image,0,0);
    for(let i=first;i<end;i++){
      cells[id][i]={c,x:1+((i-first)%columns)*dx,y:1+Math.floor((i-first)/columns)*dy};
    }
    pages.add({id,first,end,c,until});
  }
  
  
  function retire(t){
    const all=t===Infinity;
    let freed=false,nextExpiry=Infinity;
    for(const page of pages){
      if(page.until>=t||(!all&&freed)){
        nextExpiry=Math.min(nextExpiry,page.until);
        continue;
      }
      const {id,first,end,c}=page;
      for(let i=first;i<end;i++)if(cells[id][i]?.c===c)cells[id][i]=null;
      c.width=c.height=0;
      pages.delete(page);
      freed=true;
    }
    if(all)buffers.clear();
    else if(!freed&&t>=20&&buffers.size)buffers.delete(buffers.keys().next().value);
    return buffers.size?Math.min(20,nextExpiry):nextExpiry;
  }
  function blit(ctx,id,i,x,y,factor){
    const tile=tiles[i],w=tile[1],h=tile[2];
    const src=cells[id][i];
    ctx.drawImage(src.c,src.x,src.y,w,h,x-tile[3]*factor,y-tile[4]*factor,w*factor,h*factor);
  }
  blit.prepare=prepare;
  blit.straight=()=>{
    if(east<24){warm(east,east+2);east+=2}
    return east===24;
  };
  blit.retire=retire;
  blit.ready=(id,i)=>!!cells[id][i];
  blit.primeStrip=(ctx,i)=>{
    if(!cells[1][2*i])return;
    const {c,x,y}=cells[1][2*i];
    ctx.drawImage(c,x+40,y+40,8,8,0,0,8,8);
  };
  return blit;
}



async function loadHorseSprites(){
  const slots={"field":{"east":[0,24,0,0.33],"quarter":[24,16,0.3,0.51],"b":[40,16,0.45,0.555],"c":[56,16,0.6,0.65],"d":[72,16,0.75,0.643],"e":[88,16,0.9,0.57],"f":[104,16,1.05,0.516],"g":[120,16,1.2,0.462],"h":[136,16,1.34,0.424],"i":[152,16,1.46,0.4],"j":[168,16,1.57,0.38],"k":[184,16,1.68,0.38],"l":[200,16,1.79,0.38],"front":[216,24,-1.5707963267948966,0.32],"held":[240,4,-1.5707963267948966,0.32],"ready":[244,8,-1.5707963267948966,0.32],"award":[252,30,-0.505,0.155],"near":[282,20,1.225,0.25]},"victor":{"chase":[0,48,1.225,0.25],"award":[48,90,-0.505,0.155]}};
  const field=[[0,384,340,176,180,173,84],[340,384,336,176,179,172,84],[0,560,336,172,177,170,84],[0,204,336,180,176,169,84],[336,204,336,180,176,167,84],[672,204,336,180,176,165,84],[676,384,336,176,176,163,84],[336,560,340,172,176,160,84],[676,560,340,168,177,157,84],[696,900,344,156,179,154,84],[1040,900,344,156,180,151,84],[348,1060,344,152,181,147,84],[696,1216,348,148,182,144,84],[692,1060,348,152,184,142,84],[1040,1060,348,152,185,142,84],[0,1216,348,152,185,143,84],[0,1060,348,156,186,146,84],[800,732,348,160,186,150,84],[0,900,348,160,187,155,84],[348,1216,348,152,186,160,84],[348,900,348,160,186,165,84],[340,732,344,164,185,169,84],[1016,560,344,168,183,172,84],[0,732,340,168,182,173,84],[260,3212,168,96,90,92,42],[428,3212,168,96,88,91,42],[784,3108,168,100,87,90,42],[88,3000,164,104,86,89,42],[252,3000,168,104,86,87,42],[420,3000,168,104,86,86,42],[952,3108,168,100,87,84,42],[0,3312,168,92,87,81,42],[840,3312,172,84,88,79,42],[1184,3312,172,80,89,78,42],[1012,3312,172,84,90,79,42],[668,3312,172,88,91,81,42],[168,3312,172,92,92,85,42],[596,3212,172,96,92,88,42],[768,3212,172,96,92,91,42],[940,3212,172,96,91,92,42],[1120,3108,160,100,86,95,42],[588,3000,160,104,84,95,42],[748,3000,160,104,83,93,42],[1096,2780,156,108,82,92,42],[1252,2780,156,108,81,91,42],[148,2664,160,112,81,89,42],[0,2892,160,108,81,88,42],[1280,3108,160,100,82,85,42],[1112,3212,160,96,83,84,42],[340,3312,164,92,84,83,42],[504,3312,164,92,85,83,42],[1272,3212,164,96,86,85,42],[0,3212,164,100,87,89,42],[908,3000,164,104,87,92,42],[1072,3000,164,104,87,94,42],[1236,3000,164,104,87,96,42],[0,3108,148,104,80,98,42],[148,3108,148,104,78,97,42],[308,2664,148,112,77,96,42],[972,2312,148,116,76,95,42],[1120,2312,144,116,75,94,42],[980,2068,144,120,74,93,42],[1124,2068,148,120,74,91,42],[456,2664,148,112,75,89,42],[160,2892,148,108,75,87,42],[296,3108,148,104,76,87,42],[444,3108,152,104,78,87,42],[308,2892,152,108,79,89,42],[460,2892,152,108,80,92,42],[604,2664,152,112,81,95,42],[612,2892,152,108,81,97,42],[764,2892,152,108,81,98,42],[756,2664,136,112,72,102,42],[1264,2312,132,116,71,101,42],[0,2432,132,116,69,100,42],[848,1940,132,124,68,99,42],[1272,2068,132,120,67,98,42],[936,1800,132,128,66,97,42],[980,1940,132,124,66,95,42],[1112,1940,132,124,66,94,42],[132,2432,132,116,67,92,42],[892,2664,132,112,68,91,42],[1024,2664,136,112,69,92,42],[264,2432,136,116,71,94,42],[400,2432,136,116,72,97,42],[536,2432,136,116,73,100,42],[672,2432,136,116,73,102,42],[1160,2664,136,112,73,103,42],[808,2432,120,116,63,106,42],[0,2192,116,120,61,105,42],[1244,1940,116,124,60,104,42],[1068,1800,112,128,58,103,42],[0,2068,112,124,57,102,42],[1312,1368,112,132,56,101,42],[1180,1800,112,128,56,99,42],[112,2068,112,124,56,97,42],[116,2192,112,120,56,95,42],[928,2432,116,116,57,94,42],[1044,2432,116,116,59,95,42],[1160,2432,120,116,61,97,42],[228,2192,120,120,62,100,42],[348,2192,120,120,63,103,42],[468,2192,120,120,64,106,42],[1280,2432,120,116,64,107,42],[588,2192,100,120,52,109,42],[688,2192,96,120,51,108,42],[224,2068,96,124,50,106,42],[696,1800,96,132,48,105,42],[1292,1800,92,128,47,104,42],[1348,0,92,132,47,103,42],[792,1800,96,132,48,101,42],[0,1940,92,128,46,99,42],[784,2192,92,120,45,97,42],[0,2548,92,116,46,96,42],[92,2548,96,116,48,97,42],[876,2192,96,120,49,99,42],[972,2192,100,120,51,102,42],[1072,2192,100,120,52,106,42],[1172,2192,100,120,53,108,42],[188,2548,100,116,53,109,42],[1272,2192,76,120,41,110,42],[1348,2192,76,120,40,109,42],[1360,1940,76,124,38,107,42],[1360,560,72,132,37,106,42],[92,1940,72,128,37,105,42],[1360,1512,76,132,39,104,42],[164,1940,76,128,39,102,42],[320,2068,76,124,38,100,42],[0,2312,72,120,36,98,42],[288,2548,72,116,34,97,42],[360,2548,72,116,35,97,42],[432,2548,76,116,37,100,42],[72,2312,76,120,39,103,42],[148,2312,76,120,40,106,42],[224,2312,76,120,41,109,42],[508,2548,76,116,41,110,42],[584,2548,56,116,29,110,42],[300,2312,56,120,28,109,42],[1384,1800,56,128,27,108,42],[1376,204,56,132,27,106,42],[240,1940,56,128,29,105,42],[1376,384,60,132,30,104,42],[296,1940,60,128,30,102,42],[396,2068,56,124,29,100,42],[640,2548,56,116,28,98,42],[1296,2664,56,112,26,97,42],[1352,2664,56,112,26,97,42],[696,2548,56,116,26,100,42],[752,2548,56,116,27,103,42],[356,2312,56,120,28,106,42],[412,2312,56,120,29,109,42],[808,2548,56,116,30,110,42],[1396,2312,44,116,21,110,42],[468,2312,44,120,21,109,42],[452,2068,44,124,21,107,42],[1380,732,44,132,22,106,42],[356,1940,44,128,22,105,42],[400,1940,44,128,23,103,42],[444,1940,44,128,23,102,42],[512,2312,44,120,22,99,42],[864,2548,44,116,22,97,42],[0,2780,44,112,21,96,42],[44,2780,44,112,21,97,42],[88,2780,44,112,21,99,42],[908,2548,44,116,21,103,42],[952,2548,44,116,21,106,42],[996,2548,44,116,21,109,42],[132,2780,44,112,21,110,42],[1400,2432,40,116,19,110,42],[556,2312,40,120,19,108,42],[496,2068,40,124,19,107,42],[1384,900,40,132,19,106,42],[488,1940,40,128,19,105,42],[528,1940,40,128,19,103,42],[536,2068,40,124,19,101,42],[596,2312,40,120,19,99,42],[176,2780,40,112,19,97,42],[916,2892,40,108,19,96,42],[956,2892,40,108,19,97,42],[216,2780,40,112,19,99,42],[1040,2548,40,116,19,102,42],[1080,2548,40,116,19,106,42],[1120,2548,40,116,19,109,42],[256,2780,40,112,19,110,42],[1160,2548,44,116,21,110,42],[636,2312,44,120,21,109,42],[576,2068,44,124,21,107,42],[1388,1060,44,132,21,106,42],[568,1940,44,128,22,105,42],[612,1940,44,128,22,103,42],[620,2068,44,124,21,101,42],[680,2312,44,120,21,99,42],[296,2780,48,112,21,97,42],[996,2892,44,108,21,96,42],[1040,2892,44,108,21,97,42],[344,2780,44,112,21,99,42],[388,2780,44,112,21,102,42],[1204,2548,44,116,21,106,42],[1248,2548,44,116,21,109,42],[432,2780,44,112,21,110,42],[1292,2548,52,116,26,109,42],[724,2312,52,120,26,108,42],[664,2068,52,124,26,107,42],[1376,1216,52,132,28,106,42],[716,2068,56,124,29,104,42],[772,2068,56,124,29,103,42],[828,2068,56,124,27,101,42],[776,2312,56,120,25,99,42],[476,2780,56,112,25,97,42],[1084,2892,56,108,25,96,42],[1140,2892,56,108,25,96,42],[532,2780,56,112,25,99,42],[588,2780,52,112,25,102,42],[1344,2548,52,116,25,106,42],[0,2664,52,116,25,108,42],[640,2780,52,112,25,110,42],[1196,2892,48,108,23,101,54],[596,3108,48,104,23,100,54],[644,3108,48,104,23,98,54],[1244,2892,48,108,23,98,54],[692,2780,48,112,23,98,54],[740,2780,48,112,23,99,54],[52,2664,48,116,23,100,54],[832,2312,48,120,23,101,54],[656,1940,48,128,23,103,54],[1372,1656,48,132,23,104,54],[704,1940,48,128,23,104,54],[752,1940,48,128,23,104,54],[800,1940,48,128,23,104,54],[888,1800,48,132,23,104,54],[884,2068,48,124,23,104,54],[932,2068,48,124,23,105,54],[880,2312,48,120,23,106,54],[100,2664,48,116,23,106,54],[1292,2892,48,108,23,106,54],[164,3212,48,100,23,106,54],[212,3212,48,100,23,106,54],[692,3108,48,104,23,106,54],[1340,2892,48,108,23,105,54],[1388,2892,48,108,23,103,54],[788,2780,44,112,21,92,50],[832,2780,44,112,21,92,50],[876,2780,44,112,21,92,50],[920,2780,44,112,21,92,50],[0,3000,44,108,22,97,52],[964,2780,44,112,22,95,52],[1008,2780,44,112,22,96,52],[928,2312,44,120,22,98,52],[1396,2548,44,116,22,98,52],[1052,2780,44,112,22,98,52],[44,3000,44,108,22,99,52],[740,3108,44,104,22,99,52],[176,1656,172,140,74,131,64],[348,1656,172,140,73,131,64],[520,1656,172,140,73,131,64],[692,1656,168,140,72,132,64],[860,1656,168,140,72,132,64],[1028,1656,168,140,72,132,64],[1044,1216,168,144,71,133,64],[1212,1216,164,144,71,133,64],[0,1368,164,144,71,134,64],[164,1368,164,144,71,134,64],[328,1368,164,144,72,135,64],[492,1368,164,144,72,135,64],[656,1368,164,144,72,136,64],[820,1368,164,144,72,136,64],[984,1368,164,144,72,136,64],[1148,1368,164,144,72,136,64],[0,1512,168,144,73,136,64],[168,1512,168,144,73,136,64],[336,1512,168,144,74,135,64],[504,1512,168,144,74,135,64],[672,1512,172,144,75,135,64],[844,1512,172,144,76,134,64],[1016,1512,172,144,76,134,64],[1188,1512,172,144,76,133,64],[0,1656,176,144,76,133,64],[1196,1656,176,140,76,132,64],[0,1800,176,140,76,132,64],[176,1800,176,140,76,131,64],[352,1800,172,140,75,131,64],[524,1800,172,140,75,131,64],[848,0,124,188,66,185,76],[480,0,124,196,65,184,76],[116,0,120,200,63,182,76],[236,0,120,200,61,180,76],[0,0,116,204,58,178,76],[604,0,120,196,61,176,76],[356,0,124,200,63,173,76],[724,0,124,196,64,170,76],[972,0,124,188,64,167,76],[1256,204,120,176,61,163,76],[1256,384,120,168,58,160,76],[1148,732,116,160,55,158,76],[1264,732,116,160,55,158,76],[684,732,116,164,57,160,76],[1136,384,120,172,60,165,76],[1012,384,124,176,63,170,76],[1008,204,124,180,65,176,76],[1096,0,128,184,67,181,76],[1224,0,124,184,67,184,76],[1132,204,124,180,67,185,76]];
  const solo=[[1924,544,324,508,176,504,210],[1276,544,324,512,174,503,210],[956,544,320,516,172,501,210],[636,544,320,520,170,499,210],[2496,0,316,528,168,497,210],[2812,0,316,528,165,494,210],[920,0,312,536,163,492,210],[612,0,308,540,160,490,210],[0,0,308,544,157,487,210],[308,0,304,544,155,485,210],[1232,0,304,536,152,483,210],[3128,0,308,528,156,480,210],[0,544,312,524,159,478,210],[3436,0,312,528,162,475,210],[1856,0,316,532,165,473,210],[1536,0,320,536,168,470,210],[2172,0,324,532,169,466,210],[312,544,324,524,170,462,210],[1600,544,324,512,170,458,210],[2248,544,324,504,168,454,210],[2900,544,320,492,166,450,210],[1968,1068,320,480,163,446,210],[3256,1068,316,464,160,441,210],[316,1556,312,452,157,438,210],[940,1556,308,444,153,434,210],[1556,1556,304,436,149,431,210],[2464,1556,300,428,145,429,210],[3748,0,296,428,140,428,210],[2164,1556,300,432,142,428,210],[2764,1556,300,428,144,429,210],[3064,1556,304,428,147,431,210],[1860,1556,304,436,150,434,210],[1248,1556,308,444,153,439,210],[628,1556,312,452,156,444,210],[0,1556,316,456,159,449,210],[3572,1068,316,464,162,455,210],[2936,1068,320,468,165,462,210],[2612,1068,324,476,168,469,210],[2288,1068,324,480,171,475,210],[1312,1068,328,484,173,481,210],[0,1068,328,488,175,487,210],[328,1068,328,488,176,492,210],[3220,544,328,492,177,496,210],[3548,544,328,492,178,500,210],[656,1068,328,488,178,502,210],[984,1068,328,488,178,504,210],[1640,1068,328,484,178,505,210],[2572,544,328,496,177,505,210],[2240,3332,316,256,136,244,121],[2556,3332,316,256,135,244,121],[2872,3332,316,256,135,244,121],[3188,3332,316,256,135,244,121],[3504,3332,312,256,134,244,121],[0,3592,312,256,134,244,121],[312,3592,312,256,133,244,121],[624,3592,312,256,133,244,121],[1268,2808,312,260,132,245,121],[1580,2808,312,260,132,245,121],[1892,2808,308,260,132,245,121],[2200,2808,308,260,132,245,121],[2508,2808,308,260,131,246,121],[2816,2808,308,260,131,246,121],[3124,2808,308,260,131,246,121],[3432,2808,308,260,131,246,121],[0,3072,308,260,131,247,121],[308,3072,308,260,131,247,121],[616,3072,308,260,131,247,121],[3740,2808,304,260,131,248,121],[924,3072,304,260,131,248,121],[1228,3072,304,260,131,248,121],[0,2280,304,264,131,249,121],[304,2280,304,264,131,249,121],[608,2280,304,264,131,249,121],[912,2280,304,264,131,250,121],[1216,2280,304,264,131,250,121],[1520,2280,304,264,131,250,121],[1824,2280,304,264,131,250,121],[2128,2280,304,264,131,251,121],[2432,2280,304,264,131,251,121],[2736,2280,304,264,131,251,121],[3040,2280,304,264,131,252,121],[3344,2280,300,264,131,252,121],[3644,2280,304,264,132,252,121],[0,2544,304,264,132,252,121],[304,2544,304,264,132,252,121],[3368,1556,304,268,132,253,121],[3672,1556,304,268,132,253,121],[0,2012,304,268,132,253,121],[304,2012,304,268,132,253,121],[608,2012,304,268,132,253,121],[912,2012,304,268,132,253,121],[1216,2012,304,268,133,253,121],[1520,2012,304,268,133,253,121],[1824,2012,304,268,133,253,121],[2128,2012,304,268,133,253,121],[2432,2012,304,268,133,253,121],[2736,2012,304,268,133,253,121],[3040,2012,304,268,133,253,121],[3344,2012,308,268,134,253,121],[3652,2012,308,268,134,253,121],[608,2544,308,264,135,252,121],[916,2544,308,264,135,252,121],[1224,2544,308,264,135,252,121],[1532,2544,312,264,136,252,121],[1844,2544,312,264,136,252,121],[2156,2544,312,264,137,251,121],[2468,2544,312,264,137,251,121],[2780,2544,312,264,138,251,121],[3092,2544,316,264,138,251,121],[3408,2544,316,264,138,250,121],[3724,2544,316,264,139,250,121],[0,2808,316,264,139,250,121],[316,2808,316,264,139,249,121],[632,2808,316,264,139,249,121],[948,2808,320,264,140,249,121],[1532,3072,320,260,140,248,121],[1852,3072,320,260,140,248,121],[2172,3072,320,260,140,248,121],[2492,3072,320,260,140,247,121],[2812,3072,320,260,140,247,121],[3132,3072,320,260,141,247,121],[3452,3072,320,260,141,246,121],[0,3332,320,260,141,246,121],[320,3332,320,260,140,246,121],[640,3332,320,260,140,246,121],[960,3332,320,260,140,245,121],[1280,3332,320,260,140,245,121],[1600,3332,320,260,140,245,121],[1920,3332,320,260,140,245,121],[936,3592,320,256,139,244,121],[1256,3592,320,256,139,244,121],[1576,3592,320,256,139,244,121],[1896,3592,320,256,138,244,121],[2216,3592,320,256,138,244,121],[2536,3592,320,256,138,244,121],[2856,3592,316,256,137,244,121],[3172,3592,316,256,137,244,121],[3488,3592,316,256,136,244,121]];
  const directions=Object.values(slots.field).slice(0,13);

  
  
  
  
  
  const lifts=directions.map(([, ,a,e])=>{
    const c=Math.cos(a),s=Math.sin(a),v=Math.sin(e),w=Math.cos(e);
    const right=[-s,0,c],down=[-v*c,-w,-v*s];
    const cov=([x,y,z])=>[.035*x,.16*y+.106*z,.106*y+.795*z];
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const u=cov(right),d=cov(down),xx=dot(u,right),xy=dot(u,down),yy=dot(d,down);
    const det=xx*yy-xy*xy;
    const px=u.map((n,k)=>(yy*n-xy*d[k])/det);
    const py=d.map((n,k)=>(xx*d[k]-xy*u[k])/det);
    const origin=[0,1.265,-.06],ox=dot(right,origin),oy=dot(down,origin);
    const pt=origin.map((n,k)=>n-ox*px[k]-oy*py[k]);
    return [px,py,pt];
  });
  const current=Array.from({length:17},()=>({
    last:null,cell:0,stamp:-1,m:new Float64Array(6),
    align(c,x,y,s){
      const m=this.m;
      c.transform(m[0],m[1],m[2],m[3],
        x*(1-m[0])-y*m[2]+s*m[4],y*(1-m[3])-x*m[1]+s*m[5]);
    }
  }));
  function reproject(view,dir,angle,elev){
    const a=dir[2],e=dir[3],v=lifts[directions.indexOf(dir)];
    const yaw=a+Math.max(-.14,Math.min(.14,angle-a));
    const pitch=e+Math.max(-.16,Math.min(.16,elev-e));
    const c=Math.cos(yaw),s=Math.sin(yaw),sn=Math.sin(pitch),cs=Math.cos(pitch);
    const m=view.m;
    for(let k=0;k<3;k++){
      const p=v[k];
      m[2*k]=c*p[2]-s*p[0];
      m[2*k+1]=-sn*(s*p[2]+c*p[0])-cs*p[1];
    }
  }
  const image=(name,index)=>new Promise((resolve,reject)=>{
    const img=new Image();
    img.decoding='async';
    img.onload=async()=>{
      try{await img.decode?.()}catch{ }
      resolve(img);
    };
    img.onerror=()=>reject(new Error('競走馬を読み込めませんでした。'));
    img.src='rc_'+name+index+'.webp';
  });
  const [horses,drawKit]=await Promise.all([
    Promise.all([0,1,2,3,4].map(i=>image('field',i))),
    loadRacingKit()
  ]);

  const portraits=new Map();
  let requested=false,fieldNeeded=false,eastReady=false,heroNeeded=false;
  
  function needField(straightOnly=false){
    if(!timeline||now>=30)return;
    if(fieldNeeded&&!(straightOnly===false&&skipBend&&now<20))return;
    fieldNeeded=true;skipBend=straightOnly;
    
    
    scan=straightOnly?1200:Math.min(1200,Math.max(480,Math.floor(now*60)));
    wake=-Infinity;
  }
  let skipBend=false;
  
  
  
  let jobs=[],latest=[],next=0,scan=480,timeline=null,now=0,timer=null,wake=-Infinity;
  let cleanedAt=-1,nextExpiry=Infinity,primed=0;
  
  
  
  function primeStraight(ctx,t){
    if(!timeline||!eastReady||primed>=17||t<18.45+primed*.05||t>=19.55)return;
    if(primed<5)ctx.drawImage(horses[primed],144,458,8,8,0,0,8,8);
    else drawKit.primeStrip(ctx,primed-5);
    primed++;
  }
  function scanFrame(){
    for(const e of timeline.at(scan/60,true).pack){
      const [first,count]=turnView(e.angle,e.elev);
      if(first===0)continue;
      const key=e.no*512+first,at=scan/60;
      let job=latest[key];
      if(!job||at>job.until+1){
        job=latest[key]={id:e.no,first,count,at:at-.05,until:at};
        jobs.push(job);
      }
      job.until=at+.13;
    }
    scan+=3;
    if(scan>=1200)jobs.sort((a,b)=>a.at-b.at);
  }
  function work(){
    
    
    if(now>=19.70&&now<20.50){wake=20.50;return false}
    if(cleanedAt!==now){
      nextExpiry=drawKit.retire(now);
      cleanedAt=now;
    }
    wake=nextExpiry;
    if(fieldNeeded&&!eastReady){
      eastReady=drawKit.straight();
      return true;
    }
    if(now<20&&scan<1200){
      scan=Math.max(scan,Math.floor(now*60));
      for(let k=0;k<3&&scan<1200;++k)scanFrame();
      return true;
    }
    while(next<jobs.length){
      const job=jobs[next];
      if(job.at>now+.66){wake=Math.min(wake,job.at-.66);return false}
      next++;
      if(job.until<now)continue;
      drawKit.prepare(job.id,job.first,job.count,job.until);
      nextExpiry=Math.min(nextExpiry,job.until);
      
      
      
      if(job.at>=21&&now<(job.at<30?29.25:37.25)){
        wake=Math.min(nextExpiry,now+(now>=28&&now<30 ? .010 : .025));
        return false;
      }
      return true;
    }
    return false;
  }
  function pump(){
    timer=null;
    if(timeline&&work())timer=setTimeout(pump,2);
  }
  function advance(t){
    now=t;
    
    
    if(timeline&&heroNeeded&&!requested&&t>=24)needPortraits();
    if(!timeline||timer!==null)return;
    if(t<wake)return;
    timer=setTimeout(pump,2);
  }
  function releaseRace(){
    if(timer!==null)clearTimeout(timer);
    timer=null;timeline=null;wake=-Infinity;jobs=[];latest=[];next=0;scan=480;
    cleanedAt=-1;nextExpiry=Infinity;primed=0;
    drawKit.retire(Infinity);
    portraits.clear();requested=false;fieldNeeded=false;heroNeeded=false;
    for(const v of current){v.last=null;v.stamp=-1}
  }
  function selected(){
    return now>=24?(timeline.liveWinners||timeline.winners):(timeline.portraitCandidates||timeline.winners);
  }
  function scene(at,until,[first,count],step,base=0){
    for(const {no:id} of selected()){
      for(let i=0;i<count;i+=step)
        jobs.push({id,at,until,first:base+first+i,count:Math.min(step,count-i)});
    }
  }
  
  
  function needPortraits(){
    if(!timeline||requested)return;
    heroNeeded=true;
    if(now<24)return;
    requested=true;
    for(const {coat} of selected()){
      if(portraits.has(coat))continue;
      const entry={atlas:null};portraits.set(coat,entry);
      image('victor',coat).then(a=>{entry.atlas=a}).catch(()=>{});
    }
    if(now<38){
      scene(21,38.2,slots.field.near,4);
      
      
      scene(28.74,38.2,slots.victor.chase,2,field.length);
    }
    scene(31,55,slots.field.award,4);
    scene(34,55,slots.victor.award,2,field.length);
    if(next){jobs=jobs.slice(next);next=0}
    if(scan>=1200)jobs.sort((a,b)=>a.at-b.at);
    wake=-Infinity;
  }
  function prepareRace(plan,heroWebGL=false,fieldWebGL=false){
    releaseRace();
    timeline=plan;now=0;scan=1200;
    if(!fieldWebGL)needField();
    if(!heroWebGL)needPortraits();
    
    wake=fieldNeeded ? .35 : Infinity;
  }
  function turnView(angle,elev){
    let direction=slots.field.j,best=Infinity;
    for(let i=0;i<directions.length;++i){
      const v=directions[i];
      const error=(angle-v[2])**2+.20*(elev-v[3])**2;
      if(error<best){best=error;direction=v}
    }
    return direction;
  }
  function drawSprite(ctx,coatIndex,x,y,scale,angle,elev,phase,run,sec,id=1){
    const hero=sec>=38?slots.victor.award:slots.victor.chase;
    const hd=sec>=30&&drawKit.ready(id,field.length+hero[0]+hero[1]-1)&&portraits.get(coatIndex)?.atlas;
    const atlas=hd || horses[coatIndex];
    const table=hd?solo:field;
    const plan=slots.field;
    let direction, point=phase,view;
    if(sec>=38){
      direction=hd?slots.victor.award:plan.award;
      point=(sec-38)/3+((timeline?.liveWinners||timeline?.winners)?.[1]?.no===id ? .267 : 0);
    }else if(sec>=30){
      direction=hd?slots.victor.chase:plan.near;
    }else if(sec<4){
      direction=run<.18?plan.held:run<.75?plan.ready:plan.front;
      if(direction===plan.held)point=sec/3+phase;
    }else if(sec>=8&&sec<20){
      view=current[id];
      const cell=Math.round(phase*16)%16;
      
      
      
      if(view.last&&view.cell===cell&&sec>=view.stamp&&sec-view.stamp<.05&&
         drawKit.ready(id,view.last[0])){
        direction=view.last;
      }else{
        direction=turnView(angle,elev);
        view.cell=cell;view.stamp=sec;view.last=direction;
      }
    }else{
      direction=plan.east;
    }
    
    
    const index=direction[0]+(Math.round((point-Math.floor(point))*direction[1]+(sec>=38?1e-6:0))%direction[1]);
    if(!hd&&!drawKit.ready(id,index)){
      const turn=sec>=8&&sec<20&&direction[0]!==0;
      
      
      const until=sec+(turn ? .85 : .34);
      drawKit.prepare(id,turn?direction[0]:index,turn?direction[1]:1,until);
      nextExpiry=Math.min(nextExpiry,until);
      wake=Math.min(wake,nextExpiry);
    }
    const tile=table[index],factor=scale/tile[6];
    if(view){
      reproject(view,direction,angle,elev);
      ctx.save();
      view.align(ctx,x,y,scale);
    }
    ctx.drawImage(atlas,tile[0],tile[1],tile[2],tile[3],x-factor*tile[4],y-factor*tile[5],factor*tile[2],factor*tile[3]);
    const tileIndex=index+(hd?field.length:0);
    drawKit(ctx,id,tileIndex,x,y,factor);
    if(view)ctx.restore();
    const poseRun=direction===plan.held||sec>=38?0:direction===plan.ready ? .48 : 1;
    const q=(index-direction[0])/direction[1];
    if(view){
      view.tileIndex=tileIndex;view.phase=q;view.run=poseRun;
      view.angle=direction[2];view.elev=direction[3];view.time=q*.45;view.rigId=2;
      return view;
    }
    return {tileIndex,phase:q,run:poseRun,angle:direction[2],elev:direction[3],time:q*(poseRun ? .45 : 3),rigId:2};
  }
  drawSprite.podiumCell=(sec,winners)=>{
    let key=0;
    for(let i=0;i<winners.length;i++){
      const {no,coat}=winners[i];
      const hd=drawKit.ready(no,field.length+slots.victor.award[0]+slots.victor.award[1]-1)&&portraits.get(coat)?.atlas;
      const count=hd?slots.victor.award[1]:slots.field.award[1];
      const point=(sec-38)/3+(i===1 ? .267 : 0);
      key=key*128+1+(hd?30:0)+Math.round((point-Math.floor(point))*count+1e-6)%count;
    }
    return key;
  };
  drawSprite.prepareRace=prepareRace;
  drawSprite.primeStraight=primeStraight;
  drawSprite.advance=advance;
  drawSprite.needPortraits=needPortraits;
  drawSprite.needField=needField;
  drawSprite.releaseRace=releaseRace;
  return drawSprite;
}

;


function paperStage(view,track){
  const W=1080,H=1920,fx=document.createElement('canvas');
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let plate,visible=false;
  const glints=[[540,26],[118,216],[870,136],[962,290],[313,192],[953,1021],
                [1018,1068],[369,1481],[113,1451],[608,1654],[855,1451]];
  const colors=[['#fff6bb','#ebb023'],['#ff6446','#c90b24'],['#fff8e7','#ecbb64'],
    ['#58daa2','#008558'],['#ffe15e','#d07b07'],['#ff9d96','#ec314b']];
  const flecks=Array.from({length:reduced?0:68},(_,i)=>({
    x:(i*433)%1170-45,y:(i*661)%1890,rate:205+(i*151)%205,
    w:5+i%6,h:13+(i*5)%13,phase:i*2.4,paint:colors[i%colors.length]
  }));
  fx.width=540;fx.height=960;
  const ink=fx.getContext('2d');
  ink.scale(.5,.5);
  async function load(){
    if(plate)return;
    plate=await raceImg('rc_stage.webp');
    for(const element of [plate,fx]){
      element.hidden=true;
      element.setAttribute('aria-hidden','true');
      element.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      track.before(element);
    }
    plate.alt='';
  }
  function polygon(c,paint,points){
    c.fillStyle=paint;c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fill();
  }
  function tint(c,y,h,a,b,d){
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,a);g.addColorStop(.47,b);g.addColorStop(1,d);
    return g;
  }
  function foil(c,x,y,s){
    polygon(c,'#ffce55',[x-s,y,x,y-s*1.4,x+s,y,x,y+s*1.4]);
    polygon(c,'#fff6be',[x-s,y,x,y-s*1.4,x,y]);
    polygon(c,'#bf6712',[x+s,y,x,y+s*1.4,x,y]);
  }
  function frame(t){
    const show=t>=38;
    if(show!==visible){
      visible=show;
      view.classList.toggle('awarding',show);
      if(plate)plate.hidden=!show;
      fx.hidden=!show||reduced;
    }
    if(!show||reduced)return;
    const u=t-38;
    ink.clearRect(0,0,W,H);
    
    
    for(const f of flecks){
      const a=f.phase+u*3.8;
      const h=(f.y+u*f.rate)%1890-80;
      if(h>1480)continue;
      const x=f.x+Math.sin(a*.46)*58+30*Math.sin(f.phase+u*.93);
      const w=f.w*(.65+.35*Math.sin(a*.83)),y=h+8*Math.sin(a);
      const k=f.h*Math.cos(a);
      ink.globalAlpha=Math.min(.93,(1480-h)*.011);
      polygon(ink,k>0?f.paint[0]:f.paint[1],[x-w,y,x+.25*w,y-k,x+w,y-.3*k,x+.35*w,y+.73*k]);
      polygon(ink,k>0?f.paint[1]:f.paint[0],[x-w,y,x+.25*w,y-k,x+.35*w,y+.73*k]);
    }
    for(let i=0;i<glints.length;i++){
      const v=Math.cos(u*2.65+i*4.8);
      if(v<.74)continue;
      const a=(v-.74)/.26,[x,y]=glints[i],s=36*a;
      ink.globalAlpha=.97*a;
      polygon(ink,'#ffe589',[x-s,y-s,x+5,y-5,x+s,y+s,x-5,y+5]);
      polygon(ink,'#fffeeb',[x-s,y,x-5,y-6,x,y-1.38*s,x+5,y-6,x+s,y,x+5,y+6,x,y+1.38*s,x-5,y+6]);
    }
    ink.globalAlpha=1;
  }
  
  
  
  function edge(t){
    if(t<=37.26||t>=38.65)return null;
    return smooth(t<38?(t-37.26)/.56:(t-38.07)/.58)*1.58-.145;
  }
  function curtain(c,t,split){
    const start=t<38,side=start?0:W,dir=start?-1:1;
    const x=W*split,slant=W*.29;
    c.save();
    c.beginPath();c.moveTo(side,0);c.lineTo(x,0);c.lineTo(x-slant,H);c.lineTo(side,H);
    c.closePath();c.clip();
    c.fillStyle=tint(c,0,H,'#004637','#097959','#002925');
    c.fillRect(0,0,W,H);
    for(let i=-1;i<=9;i++){
      const left=i*170;
      polygon(c,'#022a244d',[left,0,left+82,0,left-slant,H]);
      polygon(c,'#84ffc818',[left+82,0,left+170-slant,H,left-slant,H]);
    }
    const glow=tint(c,0,H,'#ed9917','#fff4b1','#da8313');
    for(const [width,fill] of [[59,'#dc8f1d'],[53,'#01342d'],[37,glow],[12,'#ffe683'],[5,'#79450c']]){
      const offset=dir*width;
      polygon(c,fill,[x,0,x+offset,0,x-slant+offset,H,x-slant,H]);
    }
    const a=smooth((t-37.65)/.22)*smooth((38.35-t)/.22);
    if(a>0){
      c.globalAlpha=a;
      c.translate(540+(t-38)*66,960);
      for(const flip of [1,-1]){
        c.save();c.scale(flip,1);
        foil(c,377,0,23);
        polygon(c,'#ffdc80',[336,72,358,77,0,81,0,77]);
        polygon(c,'#ffdc80',[336,-72,358,-77,0,-81,0,-77]);
        c.restore();
      }
      c.textAlign='center';c.textBaseline='middle';c.font='bold 134px Georgia,serif';
      c.fillStyle='#00231d';c.fillText('TENGER',0,11,632);
      c.fillStyle=tint(c,-50,100,'#fff7bf','#ffd66d','#f3ad30');c.fillText('TENGER',0,6,632);
    }
    c.restore();
  }
  
  
  function ribbon(c,winners,prize,t,label,identity){
    const pair=winners.length===2,top=343,bottom=pair?628:536;
    const rise=smooth((t-38.62)/.5);
    c.save();c.globalAlpha=rise;c.translate(0,reduced?0:-22*(1-rise));
    const gold=tint(c,top,bottom-top,'#fff6a7','#d89419','#ffda74');
    const tab=(k,dy,colour)=>polygon(c,colour,
      [158,top+k+dy,922,top+k+dy,955-k,top+33+dy,955-k,bottom-33+dy,
       922,bottom-k+dy,158,bottom-k+dy,125+k,bottom-33+dy,125+k,top+33+dy]);
    function mirror(fn){
      for(const f of [1,-1]){c.save();if(f<0){c.translate(W,0);c.scale(-1,1)}fn();c.restore()}
    }
    mirror(()=>{
      const y=bottom-122;
      polygon(c,gold,[43,y,188,y-18,188,y+128,43,y+142,81,y+66]);
      polygon(c,'#c3152c',[55,y+6,181,y-8,181,y+121,55,y+133,90,y+66]);
      polygon(c,'#ee3c38',[55,y+6,181,y-8,90,y+66]);
      polygon(c,'#8d0017',[55,y+133,181,y+121,121,y+68]);
      polygon(c,'#61021b',[112,y+35,188,y+27,188,y+128,112,y+85]);
    });
    tab(0,10,'#15221e80');tab(0,0,'#744409');tab(3,0,gold);tab(10,0,'#00352c');
    tab(15,0,'#d9a952');tab(17,0,tint(c,top,bottom-top,'#0a6c4d','#004032','#002e26'));
    mirror(()=>{
      polygon(c,'#16805c',[142,top+33,160,top+17,260,top+17]);
      polygon(c,'#036046',[142,bottom-33,160,bottom-17,235,bottom-17]);
      polygon(c,'#fff5b3',[128,top+33,158,top+3,159,top+10]);
      polygon(c,'#b4690d',[128,bottom-33,158,bottom-3,159,bottom-10]);
      const margin=prize?(pair?295:327):(pair?390:434);
      polygon(c,gold,[185,top+52,margin,top+49,margin,top+55]);
      foil(c,margin+8,top+52,10);
    });
    const title=pair?'同着優勝':'優　勝';
    label(prize?title+'　'+prize:title,540,top+51,45,'#ffe093','center',prize?(pair?422:364):235,true);
    winners.forEach((w,i)=>{
      const y=top+127+91*i;
      identity(c,w.no,223,y,71);
      label(w.name,583,y,55,'#fff8df','center',605,true);
    });
    c.restore();
  }
  return {load,frame,edge,curtain,ribbon};
}

;


const TengerCheer=(()=>{
  const limits=Object.freeze([4,8,20,24]);
  const stageAt=t=>!Number.isFinite(t)||t<4||t>=24 ? -1 : t<8 ? 0 : t<20 ? 1 : 2;
  function roll(a,b) {
    if(![a,b].every(r=>Number.isFinite(r)&&r>=0&&r<1)) throw Error('Invalid cheer sample');
    const active=a<1/15;
    return Object.freeze({active,hit:active&&b<1/3});
  }
  
  function promote(n) {return n===4||n===11?[4,11]:[n]}
  function finalDecision(draw,granted) {
    if(!granted||draw.playerWon||draw.skills?.guaranteed||draw.winners.includes(draw.n))return draw;
    return {...draw,first:draw.n,playerWon:true,winners:promote(draw.n)};
  }
  
  
  function comeback(race,base) {
    if(base.player.rank===0||race.playerWon||race.skills?.guaranteed)return base;
    const winners=promote(race.n),count=winners.length;
    const s=base.story;
    const order=winners.concat(s.order.filter(n=>!winners.includes(n)));
    const leaders=order.slice(0,Math.min(4,new Set([...winners,...s.leaders]).size));
    const gaps=order.map((n,i)=>{
      if(i<count)return 0;
      const gap=base.entries[n-1].deficit+.135;
      if(i>=leaders.length&&gap<4.85)return 4.92;
      return gap;
    });
    const story={...s,cheered:true,order,featured:leaders.slice(),leaders,gaps,
      winnerCount:count,outside:false,margin:gaps[1],
      photo:count===2?'1着同着':'応援が届いた！'};
    return planRace(race,story,base);
  }
  function candidates(race,plan){
    if(plan.player.rank===0)return plan.winners;
    return [...plan.winners,...promote(race.n).map(n=>plan.entries[n-1])];
  }
  
  function taps(input){
    if(!Array.isArray(input)||input.length>3)throw Error('Invalid cheer taps');
    const seen=new Set();
    return Array.from(input,item=>{
      const {stage,raceTime}=item||{};
      if(!Number.isInteger(stage)||stage<0||stage>2||seen.has(stage)||stageAt(raceTime)!==stage)
        throw Error('Invalid cheer stage or time');
      seen.add(stage);
      return {stage,raceTime};
    }).sort((a,b)=>a.stage-b.stage);
  }
  function snapshot(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw)||!Array.isArray(raw.rolls)||raw.rolls.length!==3)
      throw Error('Invalid cheer entry');
    const rolls=Array.from(raw.rolls,pair=>{
      if(!Array.isArray(pair)||pair.length!==2)throw Error('Invalid cheer rolls');
      const [a,b]=pair;roll(a,b);
      return Object.freeze([a,b]);
    });
    const used=taps(raw.used===undefined?[]:raw.used).map(Object.freeze);
    return Object.freeze({rolls:Object.freeze(rolls),used:Object.freeze(used)});
  }
  const states=new WeakMap();
  function forRace(race){
    if(states.has(race))return states.get(race);
    const taken=[null,null,null],issued=race.hostCheer;
    if(issued===null)return null;
    let granted=false;
    const state=Object.freeze({
      available(i){return Number.isInteger(i)&&i>=0&&i<(race.duel?TengerDuel.WINDOWS:3)&&!taken[i]},      
      tap(i,t,rng=Math.random) {
        if(stageAt(t)!==i || !state.available(i))return null;
        const result=issued?roll(...issued.rolls[i]):roll(rng(),rng());
        const flip=result.hit&&!granted&&!race.playerWon&&!race.skills?.guaranteed&&!race.winners.includes(race.n);
        if(result.hit)granted=true;
        return taken[i]=Object.freeze({stage:i,t,...result,flip});
      },
      outcome(){return finalDecision(race,granted)},
      records(){return taken.filter(Boolean)}
    });
    
    if(issued)for(const {stage,raceTime} of issued.used)state.tap(stage,raceTime);
    states.set(race,state);return state;
  }
  return Object.freeze({limits,stageAt,roll,snapshot,taps,forRace,candidates,comeback,finalDecision});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TengerCheer;

;








const TengerDuel=(()=>{
 'use strict';
 const S=typeof tengerSkills!=='undefined'?tengerSkills:require('./skills.js'),C=typeof TengerCheer!=='undefined'?TengerCheer:require('./cheer.js');
 const V=1,WINDOWS=2,CLOSE=20;                         
 const unit=r=>typeof r==='number'&&r>=0&&r<1;
 
 function horse(p,name){
   if(!p||typeof p!=='object')return null;
   const o={horseId:'h',name:typeof name==='string'?name:p.name,coat:p.coat,bond:p.bond,training:p.training,meters:Array.isArray(p.meters)?p.meters.slice(0,4):null};
   if(o.bond>99999||o.training>99999)return null;
   if(!o.meters||o.meters.reduce((a,b)=>a+(+b||0),0)>8)return null;      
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
 
 function decide(E){
   const n=E.rolls.map(r=>1+Math.floor(r[0]*16));
   if(n[1]===n[0])n[1]=n[1]%16+1;                      
   const skills=E.ps.map((p,i)=>{let k=1;return S.evaluate({...p,horseId:'h'},Math.ceil(n[i]/2),()=>E.rolls[i][k++])});
   const g=skills.map(s=>s.guaranteed),base=g[0]!==g[1]?(g[0]?0:1):(E.tie<.5?0:1);
   return {n,frame:n.map(v=>Math.ceil(v/2)),skills,base,sure:g[base]};
 }
 const cheerRoll=(E,i,s)=>C.roll(...E.cheer[i][s]);
 
 const stages=list=>Array.from(new Set((Array.isArray(list)?list:[]).filter(s=>Number.isInteger(s)&&s>=0&&s<WINDOWS))).sort();
 function final(E,used,d=decide(E)){
   const hit=[0,1].map(i=>stages(used&&used[i]).some(s=>cheerRoll(E,i,s).hit)),lose=1-d.base;
   const flip=!d.sure&&hit[lose]&&!hit[d.base];
   return {win:flip?lose:d.base,flip};
 }
 return Object.freeze({V,WINDOWS,CLOSE,horse,make,good,decide,final,cheerRoll,stages});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TengerDuel;

;

function createCheerUI(view, onTap) {
  const button = document.createElement('button');
  button.id = 'cheerRace';
  button.type = 'button';
  button.hidden = button.disabled = true;
  button.innerHTML = `
    <svg aria-hidden="true" focusable="false" viewBox="0 0 540 150">
      <defs>
        <linearGradient id="cheerGold" x2=".15" y2="1">
          <stop stop-color="#fffac7"/><stop offset=".18" stop-color="#ffcd60"/>
          <stop offset=".4" stop-color="#dc8520"/><stop offset=".67" stop-color="#fff5a9"/>
          <stop offset=".82" stop-color="#ffcb50"/><stop offset="1" stop-color="#9c4812"/>
        </linearGradient>
        <linearGradient id="cheerRed" x2="0" y2="1">
          <stop stop-color="#fa5830"/><stop offset=".49" stop-color="#d31c19"/>
          <stop offset=".5" stop-color="#b10a17"/><stop offset="1" stop-color="#770d18"/>
        </linearGradient>
        <linearGradient id="cheerGreen" x2="0" y2="1">
          <stop stop-color="#259868"/><stop offset=".49" stop-color="#00664a"/>
          <stop offset=".5" stop-color="#00543d"/><stop offset="1" stop-color="#003122"/>
        </linearGradient>
      </defs>
      <path fill="#692805" d="M36 8H504L539 42V114L504 149H36L1 114V42Z"/>
      <path fill="url(#cheerGold)" stroke="#7a340b" stroke-width="3"
            d="M36 2H504L538 36V108L504 142H36L2 108V36Z"/>
      <path class="cheerPlate" fill="url(#cheerRed)" stroke="#7a330e" stroke-width="5"
            d="M39 12H501L528 39V105L501 132H39L12 105V39Z"/>
      <path fill="#fff6b9" fill-opacity=".19" d="M39 15H231L15 72V39ZM15 72L121 42L42 101ZM499 15H454L525 71V40Z"/>
      <path fill="#470420" fill-opacity=".26" d="M16 105L40 129H189L15 72ZM498 129L525 104V72L418 129ZM525 72L499 17L463 73Z"/>
      <path fill="none" stroke="#ffe994" stroke-width="2.5" d="M43 19H497L520 42V102L497 125H43L20 102V42Z"/>
      <path fill="#fffbe0" d="M36 4L232 4L38 10L5 34ZM503 4L535 36L501 10L366 4Z"/>
      <g class="cheerHorn">
        <path fill="#5c2b12" stroke="#592310" stroke-width="6" stroke-linejoin="round"
              d="M49 68L75 60L102 30L127 93L82 87L91 108L73 113L63 93L55 94Z"/>
        <path fill="#df8823" d="M63 90L77 83L89 106L73 111Z"/>
        <path fill="#fff2a4" d="M63 90L70 87L78 109L73 111Z"/>
        <path fill="#ffcd49" d="M48 67L75 58L82 84L56 92Z"/>
        <path fill="#fffad5" d="M48 67L75 58L77 66L51 76Z"/>
        <path fill="#af5612" d="M54 83L80 76L82 84L56 92Z"/>
        <path fill="#fff5a8" d="M69 60L102 27L126 90L79 86Z"/>
        <path fill="#ffbd2f" d="M69 60L102 27L107 44L73 71Z"/>
        <path fill="#fffcd8" d="M69 60L102 27L87 55Z"/>
        <path fill="#ed9626" d="M76 78L119 69L126 90L79 86Z"/>
        <path fill="#8e3e0d" d="M79 86L101 73L126 90Z"/>
        <path fill="#af5011" stroke="#ffe473" stroke-width="4" d="M102 28L116 36L130 80L126 90Z"/>
        <path fill="#fff4a8" d="M122 36L130 17L137 22ZM130 49L151 35L154 45ZM135 61L157 60L154 69Z"/>
      </g>
      <path fill="url(#cheerGold)" d="M479 50L484 65L497 71L484 77L479 93L474 77L461 71L474 65Z"/>
      <path fill="#fff6ae" d="M464 37L466 44L472 47L466 50L464 57L462 50L456 47L462 44Z"/>
    </svg>
    <span class="cheerLabel" aria-hidden="true"></span>
    <span class="cheerMeter" aria-hidden="true"><i></i></span>
    <span class="cheerFlash" aria-hidden="true"></span>`;
  const live = document.createElement('span');
  live.className = 'sr';
  live.setAttribute('role', 'status');
  view.append(button, live);
  const cut = createCheerCutIn(view);
  const caption = button.querySelector('.cheerLabel');
  const fill = button.querySelector('.cheerMeter i');
  const names = ['最初の直線', 'コーナー', '最終直線'];
  let stage = -1, generation = 0, pressed = null, lastTap = -Infinity, lastStep = -1;
  
  button.addEventListener('pointerdown', () => { pressed = generation; });
  button.addEventListener('pointercancel', () => { pressed = -1; });
  button.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.repeat) e.preventDefault();
    else pressed = generation;
  });
  button.addEventListener('click', () => {
    const valid = pressed === null || pressed === generation;
    pressed = null;
    const now = performance.now();
    if (!valid || button.hidden || button.disabled || stage < 0 || now - lastTap < 360) return;
    lastTap = now;
    onTap(stage);
  });
  function show(next, progress) {
    cut.hide();
    if (next !== stage || button.hidden || button.disabled) {
      generation++;
      stage = next;
      live.textContent = '';
      button.dataset.cue = 'ready';
      caption.textContent = '応援する！';
      button.setAttribute('aria-label', names[stage] + '、応援する！');
      button.disabled = button.hidden = false;
      lastStep = -1;
    }
    const step = Math.round(300 * Math.min(1, Math.max(0, 1 - progress)));
    if (step !== lastStep) {
      fill.style.transform = 'scaleX(' + step / 300 + ')';
      lastStep = step;
    }
  }
  function feedback(next, active, fraction, horseName) {
    if (active) cut.paint(fraction, horseName);
    else cut.hide();
    if (next === stage && !button.hidden && button.disabled) return;
    generation++;
    stage = next;
    const text = active ? '応援発動！' : '応援を届けた！';
    button.disabled = true;
    button.dataset.cue = active ? 'active' : 'sent';
    button.hidden = false;
    live.textContent = text;
    caption.textContent = '応援を届けた！';
    button.setAttribute('aria-label', caption.textContent);
  }
  function hide() {
    cut.hide();
    if (button.hidden) return;
    generation++;
    button.hidden = button.disabled = true;
    stage = -1;
    live.textContent = '';
  }
  return { show, feedback, hide };
}



function createCheerCutIn(view) {
  const cutIn = document.createElement('div');
  cutIn.id = 'cheerCutIn';
  cutIn.hidden = true;
  cutIn.setAttribute('aria-hidden','true'); 
  cutIn.innerHTML = `
    <div class="cheerBand">
      <img class="cheerArt" src="rc_cheer.webp" width="2172" height="724" alt="" decoding="sync" draggable="false">
      <i class="cheerGlint"></i>
      <svg class="cheerWords" viewBox="0 0 1080 360" focusable="false">
        <defs>
          <linearGradient id="cheerFoil" x2="0" y2="1">
            <stop stop-color="#fff0a6"/><stop offset=".18" stop-color="#fffce6"/>
            <stop offset=".43" stop-color="#ffe183"/><stop offset=".54" stop-color="#ffbb26"/>
            <stop offset=".82" stop-color="#ffdf65"/><stop offset="1" stop-color="#fff39e"/>
          </linearGradient>
          <linearGradient id="cheerTrim">
            <stop stop-color="#ffc449" stop-opacity="0"/><stop offset=".25" stop-color="#ffc449"/>
            <stop offset=".5" stop-color="#ffffd7"/><stop offset=".75" stop-color="#ffc449"/>
            <stop offset="1" stop-color="#ffc449" stop-opacity="0"/>
          </linearGradient>
          <g id="cheerShout" font-size="115" font-weight="900" text-anchor="middle">
            <text>応援発動<tspan font-size="126" dx="3">!</tspan></text>
          </g>
          <path id="cheerDiamond" d="M0 -15L7 -4L19 0L7 4L0 15L-7 4L-19 0L-7 -4Z"/>
        </defs>
        <g class="cheerIdentity" text-anchor="middle" font-weight="700">
          <path d="M500 92H588M956 92H1044" stroke="url(#cheerTrim)" stroke-width="4"/>
          <use href="#cheerDiamond" x="567" y="92" fill="url(#cheerFoil)"/>
          <use href="#cheerDiamond" x="977" y="92" fill="url(#cheerFoil)"/>
          <text class="cheerHorseName" x="772" y="107" fill="#fff5ce" stroke="#500300" paint-order="stroke" stroke-width="6"/>
        </g>
        <g transform="translate(769 261) skewX(-9)" stroke-linejoin="round">
          <use href="#cheerShout" y="8" fill="#580500" stroke="#370200" stroke-width="19"/>
          <use href="#cheerShout" y="4" fill="#b54000" stroke="#ffb02b" stroke-width="10"/>
          <use href="#cheerShout" fill="url(#cheerFoil)" stroke="#6a1303" stroke-width="8" paint-order="stroke"/>
          <use href="#cheerShout" fill="url(#cheerFoil)" stroke="#fff6be" stroke-width="1.4"/>
        </g>
        <path d="M493 302L766 298L1033 302L766 306Z" fill="url(#cheerTrim)"/>
        <path d="M766 288L791 302L766 316L741 302Z" fill="#8b2604" stroke="#ffd474" stroke-width="3"/>
        <path d="M766 294L782 302L766 310L750 302Z" fill="url(#cheerFoil)"/>
      </svg>
      <i class="cheerSweep"></i>
    </div>
    <svg class="cheerEmbers" viewBox="0 0 1080 360" focusable="false">
      <path fill="#ffb128" d="M75 -62l53 23 -67 11Z M285 -7l10 -28 28 12Z M542 -54l18 33 -33 -9Z M887 -31l49 -3 -29 20Z M977 404l-24 -34 62 10Z M700 438l-5 -35 31 -14Z M480 370l-48 29 33 -2Z M105 381l-29 35 66 -16Z"/>
      <path fill="#ffef98" d="M75 -62l8 21 45 2Z M285 -7l10 -28 4 15Z M542 -54l18 33 -14 -13Z M887 -31l49 -3 -28 8Z M977 404l12 -19 26 -5Z M700 438l-5 -35 12 7Z M480 370l-48 29 25 -8Z M105 381l37 19 -37 -8Z"/>
      <path fill="#fff7b1" d="M-38 -9L385 -25L200 -14Z M600 -11L1034 -15L861 -9Z M103 390L400 368L314 380Z M642 377L1067 375L883 380Z"/>
    </svg>`;
  view.append(cutIn);
  
  const art = cutIn.querySelector('.cheerArt');
  if (art.decode) art.decode().catch(() => {});
  const words = cutIn.querySelector('.cheerWords');
  const title = cutIn.querySelector('.cheerHorseName');
  const eye = cutIn.querySelector('.cheerGlint');
  const streak = cutIn.querySelector('.cheerSweep');
  const sparks = cutIn.querySelector('.cheerEmbers');
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.max(0, Math.min(x, 1));
  function paint(fraction, name) {
    if (cutIn.hidden) {
      title.textContent = name;
      title.setAttribute('font-size', Math.min(47, 362 / Math.max(1,Array.from(name).length)));
      cutIn.hidden = false;
    }
    if (reduce?.matches) {
      cutIn.style.transform = 'none';
      words.style.transform = 'none';
      eye.style.opacity = streak.style.opacity = sparks.style.opacity = '0';
      return;
    }
    const p = clamp(fraction);
    const enter = (1 - clamp(p/.122))**3;
    const exit = clamp((p-.856)/.144)**3;
    const punch = clamp((p-.045)/.135);
    const flash = 1 - clamp(Math.abs(p-.25)/.18);
    cutIn.style.transform = 'translate3d('+(-108*enter+108*exit)+'%,0,0)';
    words.style.transform = 'translate3d('+(60*(1-punch)**3)+'%,0,0) scale('+
      (1 + .075*Math.sin(punch*Math.PI))+')';
    eye.style.transform = 'scale(' + (.26+flash*.85) + ')';
    eye.style.opacity = .24+.76*flash;
    streak.style.transform = 'translate3d('+(660*clamp((p-.17)/.52)-130)+'%,0,0) skewX(-20deg)';
    sparks.style.transform = 'translate3d('+(16-32*p)+'%,0,0) scaleY('+(1+.35*p)+')';
    sparks.style.opacity = .94 * clamp((p-.09)/.1) * (1-clamp((p-.53)/.31));
  }
  function hide(){ if(!cutIn.hidden)cutIn.hidden=true; }
  return {paint,hide};
}

;
function raceImg(url){
 return new Promise((yes,no)=>{
  const image=new Image();
  image.onload=()=>yes(image);
  image.onerror=()=>no(Error(url));
  image.src=url;
 });
}
const raceView=(()=>{
 const node=id=>document.getElementById(id);
 const view=node('race'),film=node('course'),poster=node('landscape'),canvas=node('track');
 let ctx=canvas.getContext('2d');
 const notice=node('raceNotice'),action=node('pauseRace'),skip=node('finishRace'),results=node('showPlaces'),line=node('raceStatus'),clock=node('timer');
 const W=1080,H=1920;
 const paper=paperStage(view,canvas);
 canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=true;
 const styles=raceColors;
 let paddock,bars,finishPlate,doors,cutFrames;
 let assets=null,video=false,portrait,artTimes,slides,render3D=null,sprites=null,plan,race;
 let active=false,playing=false,ended=false,runID=0,raf=0,videoFrame=null,t0=0,time=0,done,lastTick=0;
 let onFinishLine=null,roundTitle="",prizeText="";
 const num=v=>String(v).padStart(2,'0');
 
 
 const nativeWidth=()=>Math.min(1260,Math.max(1080,Math.round(Math.min(window.innerWidth||0,(window.innerHeight||0)*9/16)*(window.devicePixelRatio||1)/9)*9));
 let scale=1,photoKey=0;
 let field3D=false,hero3D=false,stageDrawn=false,framePTS=-1;
 let requestedAt=0,driftAt=0,lastMedia=0;
 
 
 const nextFrame=1000/120;
 const cuts=[4,8,20,28,30,38];
 let lastPaper=-Infinity,awardCell=-1,tickCost=0,guardUntil=0,drawCount=0;
 
 
 function guardCamera(t){
   if(drawCount<40||t<guardUntil||pressure||tickCost>37||
      performance.now()-lastTick>32)return true;
   return (t>=3.84&&t<4.04)||(t>=7.84&&t<8.06)||(t>=19.84&&t<20.14)||
       (t>=27.84&&t<28)||(t>=37.72&&t<38);
 }
 
 const beacon=document.createElement('div');
 beacon.className='racePointer';beacon.hidden=true;beacon.setAttribute('aria-hidden','true');
 view.append(beacon);
 
 
 let duel=null,held=false,holdTimer=0,foeNote=null;
 const HOLD=23.9,foeMark=document.createElement('div'),foeBox=document.createElement('div');
 foeMark.className='racePointer foe';foeMark.innerHTML='<b>相手</b>';foeBox.id='foeCheer';
 for(const x of [foeMark,foeBox]){x.hidden=true;x.setAttribute('aria-hidden','true');view.append(x)}
 function duelPick(){
   if(!duel||!duel.plans)return;
   const f=TengerDuel.final(duel.E,duel.used,duel.d),next=f.win===duel.d.base||!duel.plans.alt?duel.plans.base:duel.plans.alt;
   if(next===plan||time>24)return;
   plan=race.plan=next;window.tengerSound?.changeHoofbeats?.(plan.hoofbeats);
 }
 function hold(){
   held=true;playing=false;cancelTimers();film.pause();window.tengerSound?.pause();
   notice.classList.add('hold');notice.textContent='相手の応援を受け取っているよ…';notice.hidden=false;
   holdTimer=setTimeout(()=>{duel.locked=true;release()},8000);
 }
 function release(quiet){
   if(!held)return;
   held=false;clearTimeout(holdTimer);notice.hidden=true;notice.classList.remove('hold');
   if(!quiet&&active&&!ended){duelPick();play()}
 }
 function duelEvent(m){
   if(!duel||!active)return;
   if(m.tengelRace==='foecheer'&&time<24){
     const hot=Number.isInteger(m.stage)&&m.stage>=0&&m.stage<TengerDuel.WINDOWS&&TengerDuel.cheerRoll(duel.E,1-duel.me,m.stage).active;
     foeNote={text:hot?'相手の応援が発動！':'相手が応援したよ！',until:time+(hot?2:1.5)};
   }
   duelPick();
   if(duel.locked)release();
 }
 const foeRank=(frame,e,t)=>t>=28?plan.entries[duel.foeNo-1].rank+1:1+frame.pack.filter(q=>q.lead>e.lead).length;
 function paintFoe(frame,t){
   if(!duel)return;
   const e=t>=4&&t<27.91?frame.pack.find(q=>q.no===duel.foeNo):null,show=!!e&&e.x>=-20&&e.x<=W+20;
   if(foeMark.hidden===show)foeMark.hidden=!show;
   if(show){
     const near=Math.abs(e.x-frame.mine.x)<96&&Math.abs(e.y-frame.mine.y)<150;
     const y=e.y-2.44*e.s-12-(near?50:0),x=Math.max(60,Math.min(W-60,e.x));
     foeMark.style.transform='translate3d('+(x*100/112.32-50)+'%,'+(y*100/61.44-100)+'%,0)';
   }
   const note=foeNote&&time<foeNote.until?foeNote.text:'';
   if(foeBox.hidden===!!note)foeBox.hidden=!note;
   if(note&&foeBox.textContent!==note)foeBox.textContent=note;
   if(skip.hidden&&time>=30&&active&&!ended)skip.hidden=false;
 }
 
 let cheer=null,feedback=null,alternative=null;
 const uiCheer=typeof createCheerUI==='function'?createCheerUI(view,tryCheer):null;
 function allowCheer(){
   return !!(cheer&&active&&playing&&!ended&&!duel?.locked&&!document.hidden&&notice.hidden&&
      (!video||(!film.seeking&&film.readyState>=2&&!film.paused)));
 }
 function paintCheer(){
   if(!uiCheer)return;
   if(!allowCheer()){uiCheer.hide();return}
   const step=TengerCheer.stageAt(time);
   if(feedback&&time<feedback.until) {
     const progress = (time-feedback.t)/(feedback.until-feedback.t);
     uiCheer.feedback(feedback.stage,feedback.active,progress,race.horses[race.n-1][0]);return;
   }
   feedback=null;
   if(step<0||!cheer.available(step)){uiCheer.hide();return}
   const limits=TengerCheer.limits;
   uiCheer.show(step,(time-limits[step])/(limits[step+1]-limits[step]));
 }
 function tryCheer(step){
   if(!allowCheer()||feedback||race.receipt)return;
   const record=cheer.tap(step,time);
   if(!record)return;
   feedback={...record,until:time+(record.active?1.25:.76)};
   if(record.flip&&alternative){
     plan=race.plan=alternative;
     
     window.tengerSound?.changeHoofbeats?.(plan.hoofbeats);
   }
   if(duel){const u=duel.used[duel.me];if(!u.includes(step))u.push(step);duelPick()}
   race.noteCheer?.(record);
   paintCheer();
   
   
   if(record.active)window.tengerSound?.cheerCutIn?.();
 }
 function hideVictor(){
   beacon.hidden=true;
   if(render3D)render3D.canvas.hidden=true;
   stageDrawn=false;
 }
 let previousPaint=0,misses=0,samples=0,fastTicks=0,lateTicks=0;
 let deferredField=false,pressure=0;
 function resolution(next){
   if(scale===next)return;
   scale=next;
   canvas.width=W*scale;canvas.height=H*scale;
   ctx.setTransform(scale,0,0,scale,0,0);
   ctx.imageSmoothingEnabled=true;
   photoKey=0;stageDrawn=false;awardCell=-1;
 }
 function loadVideo(){
   return new Promise(resolve=>{
     let timer,finished=false;
     function end(ok){
       if(finished)return;
       finished=true;clearTimeout(timer);
       film.onloadeddata=film.oncanplay=film.onerror=null;resolve(ok);
     }
     film.muted=film.defaultMuted=true;film.playsInline=true;
     film.onloadeddata=film.oncanplay=()=>end(true);
     film.onerror=()=>end(false);
     timer=setTimeout(()=>end(film.readyState>=1),12000);
     film.src='rc_course2.mp4';film.load();
   });
 }
 function buffered(){
   for(let i=0;i<film.buffered.length;i++){
     if(film.buffered.start(i)<=.05)return film.buffered.end(i);
   }
   return 0;
 }
 
 
 async function primeStream(){
   if(!video)return;
   film.currentTime=0;
   if(buffered()>=5||film.readyState<2)return;
   await new Promise(resolve=>{
     const stop=()=>{clearTimeout(timer);film.removeEventListener('progress',check);resolve()};
     const check=()=>{if(buffered()>=5||film.error)stop()};
     const timer=setTimeout(stop,650);
     film.addEventListener('progress',check);
   });
 }
 async function loadSeries(){
   if(slides)return;
   const steps=[0,0.65,1.25,1.5,1.6,1.7,2,2.4,3,3.5,4,4.8,5.6,6.4,7.2,8,8.8,9.6,10.4,11.2,12,12.8,13.6,14.4,15.2,16,16.8,17.6,18.4,19.2,20,20.8,21.6,22.4,23.2,24,24.8,25.6,26.4,27,27.6,27.9,28,28.1,28.4,29,29.6,30,31,32,33,34,35,36,37];
   
   const frames=await Promise.all(steps.map((t,i)=>raceImg('rc_b'+String(i).padStart(3,'0')+'.webp')));
   artTimes=steps.slice(0,frames.length);slides=frames;
 }
 function warm(){
   if(!assets)assets=(async()=>{
     
     
     const horses=loadHorseSprites().then(render=>{sprites=render});
     const course=loadVideo().then(async ok=>{
       if(!ok)ok=await loadVideo();
       video=ok;if(!video)await loadSeries();
     });
     
     
     
     const guides=raceImg('rc_cuts2.webp').then(async img=>{
       try{await img.decode?.()}catch{}
       cutFrames=img;
     }).catch(()=>{});
     const kit=Promise.all(['rc_doors.webp','rc_line2.webp','rc_paddock.webp','rc_intro.webp'].map(raceImg))
       .then(v=>{[doors,finishPlate,paddock,bars]=v});
     const mesh=loadRacers(W,H,true).then(r=>{
       const scene=r.canvas;
       scene.id='victor';scene.hidden=true;
       scene.setAttribute('aria-hidden','true');
       view.querySelector('#victor')?.remove();
       canvas.after(scene);
       render3D=r;
     }).catch(()=>{render3D=null;field3D=false});
     await Promise.all([horses,course,kit,mesh,paper.load(),guides]);
   
   await Promise.all([paddock,bars,doors,finishPlate].map(async img=>{
     try{await img.decode?.()}catch{}
   }));
   })().catch(e=>{assets=null;throw e});
   return assets;
 }
 function showLandscape(t){
   if(video)return;
   let index=0;
   while(index+1<artTimes.length&&artTimes[index+1]<=t+.0001)index++;
   if(portrait!==index){poster.src=slides[index].src;portrait=index}
 }
 function identity(c,n,x,y,w){
   c.save();c.translate(x,y);c.fillStyle=styles[(n-1)>>1];c.strokeStyle='#ffe6a2';c.lineWidth=2;
   c.beginPath();c.roundRect(-w/2,-w/2,w,w,w*.13);c.fill();c.stroke();
   c.textAlign='center';c.textBaseline='middle';c.font='900 '+(w*.66)+'px system-ui,sans-serif';c.fillStyle=raceInk(n);
   c.fillText(n,0,-w*.013,w*.88);c.restore();
 }
 function panel(x,y,w,h,r,fill='#002a26e8',edge='#f7d284'){
   ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
   if(edge){ctx.strokeStyle=edge;ctx.lineWidth=3;ctx.stroke()}
 }
 function label(str,x,y,size,col='#fff',align='left',max=900,serif=false){
   ctx.fillStyle=col;ctx.textAlign=align;ctx.textBaseline='middle';ctx.font='bold '+size+'px '+(serif?'"Hiragino Mincho ProN","Yu Mincho",serif':'system-ui,sans-serif');
   ctx.fillText(str,x,y,max);
 }
 const pad=document.createElement('canvas');pad.width=200;pad.height=80;
 const pc=pad.getContext('2d');pc.translate(100,40);pc.scale(100,40);
 const soft=pc.createRadialGradient(0,0,0,0,0,1);soft.addColorStop(0,'rgba(13,31,16,.62)');soft.addColorStop(.55,'rgba(16,28,13,.36)');soft.addColorStop(1,'rgba(20,33,12,0)');pc.fillStyle=soft;pc.fillRect(-1,-1,2,2);
 const turfScatter=Array.from({length:17},(_,id)=>Array.from({length:5},(_,i)=>Math.sin(i*5.63+id)*.68));
 function shadows(pack,t){
   for(const e of pack){
     const cosine=Math.cos(e.angle),sine=Math.sin(e.angle),pitch=Math.sin(e.elev);
     const reach=Math.hypot(cosine,sine*pitch);
     const span=(.42+reach*(.99+.4*e.run))*e.s;
     const height=(.15+.39*pitch)*e.s;
     ctx.save();ctx.translate(e.x+.048*e.s,e.y);
     ctx.rotate(Math.atan2(-sine*pitch,cosine));
     ctx.globalAlpha=t<4?.62:.81;
     ctx.drawImage(pad,-span,-height,2*span,2*height);ctx.restore();
     if(t>1.9&&t<28){
       ctx.fillStyle='#8b9b3d';
       for(let i=0;i<5;i++){
        const d=(e.phase+i*.39)%1,aside=turfScatter[e.no][i]*d;
        const aft=.88+d*2.0;
        const x=e.x-e.s*(aft*cosine+aside*sine);
        const y=e.y+e.s*((aft*sine-aside*cosine)*pitch-1.04*d*(1-d));
        ctx.globalAlpha=(1-d)*.9;ctx.fillRect(x,y,e.s*.04,e.s*.028);
       }
       ctx.globalAlpha=1;
     }
   }
 }
 
 
 const bibs=bibAtlas(),offsets=[];
 const gearRig=new Float32Array(272);
 function bib(e,t,view){
   if(t<4)return;
   let basis=offsets[view.tileIndex];
   if(basis===undefined){
     const c=Math.cos(view.angle);
     if(Math.abs(c)<.255){offsets[view.tileIndex]=null;return}
     const s=Math.sin(view.angle),ce=Math.cos(view.elev),se=Math.sin(view.elev);
     const side=c>0?-1:1;
     const mat=horsePose(view.phase,view.run,view.time,view.rigId,gearRig);
     function xy(z,y) {
       const x=side*.356,dz=z*mat[10]+y*mat[6]+mat[14]+.24,dy=z*mat[9]+y*mat[5]+mat[13];
       return [c*dz-s*x,-ce*dy-se*(s*dz+c*x)];
     }
     const o=xy(-.439,1.322),u=xy(-.439-side*.466,1.322),v=xy(-.439,.934);
     basis=offsets[view.tileIndex]=[u[0]-o[0],u[1]-o[1],v[0]-o[0],v[1]-o[1],o[0],o[1]];
   }
   if(!basis)return;
   const p=e.s,q=p/256,n=e.no-1;
   ctx.save();
   if(view.align)view.align(ctx,e.x,e.y,e.s);
   ctx.transform(q*basis[0],q*basis[1],q*basis[2],q*basis[3],e.x+p*basis[4],e.y+p*basis[5]);
   ctx.drawImage(bibs,(n%4)*256,(n>>2)*256,256,256,-128,-128,256,256);
   ctx.restore();
 }
 function fallbackDrawing(pack,t){
   for(const e of pack){
     const view=sprites(ctx,e.coat,e.x,e.y,e.s,e.angle,e.elev,e.phase,e.run,t,e.no);
     bib(e,t,view);
   }
 }
 const canPoint=(e,t)=>e&&t<=27.91&&e.x>=0&&e.x<=W;
 
 const pointerX=e=>Math.max(24,Math.min(W-24,e.x));
 function downPointer(e,t){
   if(!canPoint(e,t))return;
   
   
   const free=smooth((t-2.31)/.23);
   if(free<1){
     ctx.save();ctx.globalAlpha=1-free;
     const w=e.gateW;
     ctx.lineWidth=3;ctx.strokeStyle='#fff3ab';
     ctx.beginPath();ctx.roundRect(e.gateNoX-w*.49,e.gateNoY-w*.30,w*.98,w*.60,4);ctx.stroke();ctx.restore();
   }
   const y=e.y-e.s*(t<4?2.79:2.44)-9-(5+4*Math.sin(6*t));
   ctx.save();
   if(free<.5){
     ctx.globalAlpha=1-2*free;
     ctx.translate(e.x,e.y+e.s*.39);ctx.scale(.68,-.68);
   }else{
     ctx.globalAlpha=2*free-1;ctx.translate(pointerX(e),y);
   }
   ctx.lineWidth=4;ctx.strokeStyle='#472200';ctx.fillStyle='#ffe260';ctx.beginPath();
   ctx.moveTo(0,0);ctx.lineTo(-21,-29);ctx.lineTo(21,-29);ctx.closePath();ctx.stroke();ctx.fill();
   ctx.fillStyle='#fffbca';ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(-16,-26);ctx.lineTo(0,-26);ctx.fill();ctx.restore();
 }
 
 
 
 function leftRunner(e,t){
   const enter=smooth(-e.x/24);
   ctx.save();
   ctx.globalAlpha=enter*smooth((28-t)/.1);
   ctx.translate(16-12*(1-enter),928);
   panel(0,-44,140,88,15,'#002a26f5','#ffdc86');
   ctx.fillStyle='#ffe260';ctx.beginPath();
   ctx.moveTo(11,0);ctx.lineTo(38,-24);ctx.lineTo(38,-9);ctx.lineTo(54,-9);
   ctx.lineTo(54,9);ctx.lineTo(38,9);ctx.lineTo(38,24);ctx.closePath();ctx.fill();
   identity(ctx,e.no,97,0,68);
   ctx.restore();
 }
 function namesOfWinners(){
   return plan.winners.map(w=>w.no+'番、'+w.name).join('と、');
 }
 function raceCall(t){
   const s=plan.story,[a,b]=s.callers||s.featured,star=duel?plan.winner.no:race.n;
   if(s.cheered&&t>=24.8)return s.winnerCount===2?'4番と11番、並んでゴールへ！':star+'番、最後のひと伸び！';
   if(s.special){
     const c=s.special;
     if(s.winnerCount===2&&t>=24.8)return '4番と11番、並んでゴールへ！';
     return star+'番、'+(t<20?c.turn:t<24.8?c.straight:c.finish);
   }
   if(t<20){
     const [start,mid,turn]=plan.calls;
     if(s.pace===8&&s.id!=='lead'&&s.id!=='wide'&&s.id!=='late')return '馬群がぎゅっと縮まった！';
     if(turn!==mid)return turn+'番が先頭に立った！';
     if(mid!==start)return mid+'番、先頭をキープ！';
     return start+'番が引っ張る展開';
   }
   if(s.outside&&t>26.34)return plan.winner.no+'番も迫る！';
   const far=t<24.8;
   switch(s.id){
     case 'lead':return far?'3番が先頭で直線へ':b+'番があと一歩まで迫る！';
     case 'late':return far?'3番が先頭、10番が追う':'10番、ここで差を詰める！';
     case 'wide':return far?'大外から16番が進出':'16番が一気に3番に迫る！';
     case 'nose':return far?'5番と9番、どちらが前か！':'5番と9番、譲らない！';
     case 'tie':return far?'4番と11番に注目！':'4番と11番、譲らない！';
     case 'three':return far?'3番、8番、13番の争い':'3頭が横一線！';
     default:{
       if(far)return [
         a+'番、リードを保てるか！',b+'番が好位から迫る！', 'コーナーから一気に加速！',
         '早めの仕掛けで直線へ！',b+'番が後方から猛追！',a+'番、もう一度加速！',
         a+'番、ここで巻き返す！','先行勢が譲らない！','馬群が広がり、直線勝負！',
         b+'番、大きくまくった！',a+'番と'+b+'番が追い上げる！','先頭が次々と入れ替わる！'
       ][s.pace];
       if(s.featured.length===4)return '4頭が並んでゴールへ！';
       if(s.featured.length===3)return '3頭の激しい追い比べ！';
       return a+'番と'+b+'番の競り合い';
     }
   }
 }
 
 
 const callSheet=document.createElement('canvas');
 callSheet.width=960;callSheet.height=104;
 const callInk=callSheet.getContext('2d');
 let lastCall=null;
 function marquee(msg,y,alpha=1){
   if(msg!==lastCall){
     const target=ctx;ctx=callInk;
     try{
       ctx.clearRect(0,0,960,104);
       const w=Math.min(938,Math.max(412,msg.length*44+155));
       panel(480-w/2,6,w,92,46,'#00291fea','#fae1a0');
       for(const side of [-1,1]){
         ctx.save();ctx.translate(480+side*(w/2-44),52);ctx.rotate(Math.PI/4);
         ctx.fillStyle='#ffd879';ctx.fillRect(-7,-7,14,14);ctx.restore();
       }
       label(msg,480,52,44,'#fff0bc','center',w-139,true);lastCall=msg;
     }finally{ctx=target}
   }
   ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(callSheet,60,y-6);ctx.restore();
 }
 function photo(frame,t){
   const s=plan.story;
   const reveal=t>=28.92;
   
   
   ctx.save();
   const a=1-smooth((t-28)/.22);ctx.fillStyle='rgba(255,251,226,'+a*.5+')';ctx.fillRect(0,0,W,H);
   ctx.shadowColor='#402700';ctx.shadowBlur=4;
   ctx.fillStyle='#fffbdc';ctx.fillRect(539,1145,2,775);
   ctx.restore();
   const title=reveal?s.photo:(s.special&&s.margin>2?'ゴール！':'写真判定');
   marquee(title,295,1);
   
   
   const cards=frame.pack.filter(e=>e.role>=0&&(!s.special||e.deficit<=4.6));
   const gaps=cards.map(e=>e.y-e.s*1.39);
   const rows=gaps.slice();
   for(let k=1;k<rows.length;k++)rows[k]=Math.max(rows[k],rows[k-1]+101);
   let end=rows.length-1;
   while(end>0){
     let j=end;
     while(j>0&&rows[j]-rows[j-1]<101.001)j--;
     let d=0;
     for(let i=j;i<=end;i++)d+=rows[i]-gaps[i];
     d=Math.min(d/(end+1-j),j>0?rows[j]-rows[j-1]-101:Infinity);
     for(let i=j;i<=end;i++)rows[i]-=d;
     end=j-1;
   }
   for(let k=0;k<cards.length;k++){
     const e=cards[k],y=rows[k],x=540-e.deficit*72;
     const colour=reveal&&e.rank===0?'#ffe47f':'#fff6d5';
     ctx.save();ctx.strokeStyle=colour;ctx.lineWidth=3;ctx.setLineDash([5,9]);
     ctx.beginPath();ctx.moveTo(x+6,gaps[k]);ctx.lineTo(571,gaps[k]);ctx.lineTo(609,y);ctx.lineTo(623,y);ctx.stroke();ctx.restore();
     panel(623,y-44,337,88,16,'#042a24ee',colour);
     identity(ctx,e.no,677,y,64);
     const place=plan.results.filter(p=>p.rank===e.rank).length===2?'同着':'';
     label(reveal?(e.rank+1)+'着'+place:e.name,834,y,reveal?43:32,colour,'center',210,true);
     if(duel&&(e.no===race.n||e.no===duel.foeNo)){      
       const me=e.no===race.n;panel(638,y-61,me?104:84,32,16,me?'#ffe47f':'#c8202b',me?'#7a3e00':'#fff3e6');label(me?'あなた':'相手',638+(me?52:42),y-44,24,me?'#3a2300':'#fff','center',96);
     }
   }
 }
 
 
 const badge=document.createElement('canvas');
 badge.width=728;badge.height=220;
 const badgeCtx=badge.getContext('2d');
 let badgeKey=-1;
 
 
 let freeze=null;
 function releasePhoto(){
   if(freeze){freeze.width=freeze.height=0;freeze=null}
 }
 function drawBadge(frame,t,waiting){
   const part=t<1.5?0:t<1.6?1:t<4?2:t<8?3:t<20?4:t<28?5:waiting?6:7;
   const key=part*32+(part<=1||waiting?0:frame.rank);
   if(badgeKey!==key){
     const target=ctx;ctx=badgeCtx;
     try{
       ctx.clearRect(0,0,badge.width,badge.height);
       panel(42,54,677,156,28);
       identity(ctx,race.n,118,132,91);
       
       
       const name=race.horses[race.n-1][0],letters=Array.from(name).length;
       const stacked=letters>9,left=188,rankX=614,rankWidth=156;
       const nameWidth=stacked?504:rankX-rankWidth/2-28-left;
       const nameSize=Math.max(32,Math.min(46,Math.floor(nameWidth/Math.max(1,letters))));
       label(name,left,stacked?96:101,nameSize,'#fff8dd','left',nameWidth,true);
       label(t<1.5?'ゲートイン':t<4?'スタート':t<8?'直線':t<20?'コーナー':t<28?'最終直線':'ゴール',left,161,34,'#ffe5a6','left',240);
       label(t<1.6?'16頭':waiting?'判定中':frame.rank+(t>=28?'着':'位'),rankX,stacked?160:130,waiting?40:stacked?46:65,'#ffdf7e','center',rankWidth,true);
       badgeKey=key;
     }finally{ctx=target}
   }
   ctx.drawImage(badge,0,0);
 }
 
 function foeBadge(frame,t,waiting){
   const e=frame.pack.find(q=>q.no===duel.foeNo);if(!e)return;
   panel(733,54,305,156,28,'#3a0810ee','#ffb9a0');
   label('相手',760,92,34,'#ffd9c8','left',140,true);identity(ctx,duel.foeNo,794,160,70);
   label(t<1.6||waiting?'―':foeRank(frame,e,t)+(t>=28?'着':'位'),934,143,62,'#ffe3b0','center',190,true);
 }
 function hud(frame,t){
   if(t<30){
     const waiting=t>=28&&t<28.92;
     drawBadge(frame,t,waiting);
     if(duel)foeBadge(frame,t,waiting);
     const f=bound((t-1.53)/26.47);
     panel(43,235,988,15,8,'#082720b5',null);
     panel(43,235,Math.max(15,988*f),15,8,'#ffdc7d',null);
     ctx.beginPath();ctx.arc(51+972*f,242,12,0,Math.PI*2);ctx.fillStyle='#fffadd';ctx.fill();
     if(t<3.1&&roundTitle)marquee(roundTitle,292,smooth((3.1-t)/.42));
     if(t>=24&&t<28&&frame.mine.x<0)leftRunner(frame.mine,t);
     else if(t>=4&&t<28&&beacon.hidden)downPointer(frame.mine,t);
     if(plan.story.special&&t>4.2&&t<7.85){
       marquee(plan.story.tempo+'　◆　'+plan.story.special.title,294,smooth((t-4.2)/.24)*smooth((7.85-t)/.24));
     }
     if(t>17.15&&t<19.56)marquee(raceCall(t),294,smooth((t-17.15)/.22)*smooth((19.56-t)/.2));
     if(t>20.6&&t<27.88)marquee(raceCall(t),294,smooth((t-20.6)/.28)*smooth((27.88-t)/.28));
     if(t>=28)photo(frame,t);
   }else if(t<37.37){
     if(t>31.1){
       ctx.save();ctx.globalAlpha=smooth((t-31.1)/.44)*smooth((37.37-t)/.3);
       plan.winners.forEach((w,i)=>{
         panel(42,67+i*139,677,128,26);
         identity(ctx,w.no,113,131+i*139,78);
         label(w.name,180,131+i*139,Array.from(w.name).length>11?42:52,'#fff6d9','left',508,true);
       });
       if(duel){const me=plan.winner.no===race.n;panel(42,207,me?420:330,78,39,me?'#ffe47fee':'#c8202bee',me?'#7a3e00':'#fff3e6');label(me?'あなたの勝ち！':'相手の勝ち',me?252:207,247,44,me?'#4a2000':'#fff','center',380,true)}
       ctx.restore();
     }
   }else if(t>=38.62){
     paper.ribbon(ctx,plan.winners,prizeText,t,label,identity);
   }
 }
 
 
 function cutSlot(t){
   if(t>=19.95&&t<20.05){
     const frame=Math.floor(t*60+1e-7);
     return (t<20?Math.min(1199,frame):Math.min(1202,frame))-1193;
   }
   if(t>=4-2/30&&t<4)return t<4-1/30?0:1;
   if(t>=8-2/30&&t<8)return t<8-1/30?2:3;
   return -1;
 }
 function draw(sec){
   paintCheer();
   const elapsed=Math.max(0,sec);
   if(elapsed>=28.92&&onFinishLine){
     const settle=onFinishLine;
     onFinishLine=null;
     const receipt=settle(plan);
     if(receipt?.amount)prizeText='+'+racePoints(receipt.amount);
   }
   const finish=elapsed>=28&&elapsed<30;
   const t=finish?28:elapsed;
   let tile=video&&cutFrames?cutSlot(t):-1;
   
   sprites.advance(elapsed);
   const nowLabel='0:'+num(Math.floor(elapsed));
   if(clock.textContent!==nowLabel)clock.textContent=nowLabel;
   
   const key=finish&&elapsed>=28.22?(elapsed<28.92?1:2):0;
   if(!finish||key===2&&photoKey===2)releasePhoto();
   
   
   if(key===1&&photoKey===0&&hero3D){
     const w=pressure||!field3D||render3D.canvas.width<1080?1080:nativeWidth();
     if(render3D.canvas.width!==w)render3D.resize(w,w*16/9);
     pressure=0;
   }
   if(key&&photoKey===key)return;
   photoKey=key;
   showLandscape(t);
   if(t>=38){
     
     
     if(t<39.2||t-lastPaper>=.014||t>=49.99){
       paper.frame(t);lastPaper=t;
     }
     
     
     
     if(t>=39.2&&!hero3D&&sprites.podiumCell){
       const cell=sprites.podiumCell(t,plan.winners);
       if(awardCell===cell)return;
       awardCell=cell;
     }
   }
   const plateTime=video||t>=1.4?t:artTimes[portrait];
   
   
   const hero=t>=30;
   const field=t>=4&&t<30;
   const useMesh=!!render3D&&(hero?hero3D:field&&field3D);
   let frame=plan.at(plateTime,!useMesh);
   paintFoe(frame,plateTime);
   const visible=e=>e.x<1080+e.s*2.5&&e.x>-e.s*2.5;
   let pack=frame.pack.filter(visible),layer;
   if(useMesh){
     try {
       layer=finish&&freeze?freeze:render3D(ctx,pack,t);
       if(finish&&!freeze&&layer){
         const still=document.createElement('canvas');
         still.width=layer.width;still.height=layer.height;
         const ink=still.getContext('2d');
         if(ink){ink.drawImage(layer,0,0);freeze=still;layer=freeze}
       }
     }
     catch(err){
       hideVictor();
       field3D=hero3D=false;
       sprites.needField?.();
       sprites.needPortraits();
       frame=plan.at(plateTime,true);
       pack=frame.pack.filter(visible);
     }
   }
   
   
   const direct=!!layer&&!finish;
   if((!layer||deferredField)&&t>=18.45&&t<19.54)sprites.primeStraight?.(ctx,t);
   if(!direct&&render3D&&!render3D.canvas.hidden)hideVictor();
   if(direct&&field&&canPoint(frame.mine,t)){
     const e=frame.mine;
     const y=e.y-2.44*e.s-14-4*Math.sin(6*t);
     if(beacon.hidden)beacon.hidden=false;
     beacon.style.transform='translate3d('+(pointerX(e)*100/48-50)+'%,'+(y*100/36-100)+'%,0)';
   }else if(!beacon.hidden)beacon.hidden=true;
   const split=paper.edge(t),wipe=split!==null;
   if(direct){
     const edge=t<38?100:0;
     const cut=wipe?'polygon('+split*100+'% 0,'+(split-.29)*100+'% 100%,'+edge+'% 100%,'+edge+'% 0)':'none';
     if(layer.style.clipPath!==cut)layer.style.clipPath=cut;
     if(layer.hidden)layer.hidden=false;
     
     
     if(stageDrawn&&t>=39.2)return;
     stageDrawn=t>=39.2;
   }
   if(sec>=0&&sec<3.1&&previousPaint>=0&&previousPaint<3.1){
     ctx.clearRect(0,0,W,400);
     ctx.clearRect(0,685,W,830);
   }else ctx.clearRect(0,0,W,H);
   previousPaint=sec;
   ctx.save();
   
   
   
   
   
   
   
   
   const gateCut=t>=3.1&&t<4.04;
   const turnCut=t>=6.90&&t<8.06;
   const homeCut=t>=19.05&&t<20.35;
   if(video&&cutFrames&&tile<0&&(gateCut||turnCut||homeCut)){
     const filmTime=film.currentTime;
     if(gateCut&&t<4&&filmTime>=3.94)tile=1;
     else if(turnCut&&t<8&&filmTime>=7.94)tile=3;
     else if(homeCut&&t<20&&filmTime>=19.94)tile=6;
     else if(homeCut&&t>=20&&filmTime<20)tile=7;
   }
   if(sec<0){
     const q=1-smooth((sec+1.31)/1.31),zoom=2.85;
     const pan=Math.min(0,Math.max(W*(1-zoom),W/2-frame.mine.x*zoom));
     ctx.translate(pan*q,(H*.526-1080*zoom)*q);
     ctx.scale(1+(zoom-1)*q,1+(zoom-1)*q);
     ctx.drawImage(paddock,0,0,W,H);
   }else if(finish)ctx.drawImage(finishPlate,0,0,W,H);
   else if(tile>=0){
     const sw=cutFrames.naturalWidth/5,sh=cutFrames.naturalHeight/2;
     ctx.drawImage(cutFrames,(tile%5)*sw,Math.floor(tile/5)*sh,sw,sh,0,0,W,H);
   }else if(video&&film.readyState>=2&&!film.seeking&&guardCamera(t)&&
      (homeCut||gateCut||turnCut||
       (t>=27.8&&t<28)||(t>=37.24&&t<38))){
     
     
     
     try{ctx.drawImage(film,0,0,W,H)}catch{ }
   }
   if(wipe){
     paper.curtain(ctx,t,split);
     const d=t-38,x=split*W;
     ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-.29*W,H);ctx.lineTo(d<0?W:0,H);ctx.lineTo(d<0?W:0,0);ctx.closePath();ctx.clip();
   }
   shadows(pack,t);
   if(!layer)fallbackDrawing(pack,sec<0?sec:plateTime);
   else if(!direct)ctx.drawImage(layer,0,0,W,H);
   if(sec<0)ctx.drawImage(bars,0,944,W,270);
   else if(plateTime<1.85){
     
     
     const f=Math.min(110,Math.floor(plateTime*60+.0001));
     const i=f<80?f>>1:f-40;
     ctx.globalAlpha=1-frame.mine.gateClear;
     ctx.drawImage(doors,(i%5)*720,Math.floor(i/5)*180,720,180,0,945,W,270);
     ctx.globalAlpha=1;
   }
   if(t<4)downPointer(frame.mine,t);
   ctx.restore();
   hud(frame,elapsed);
   const state=t<1.5?'ゲートイン':t<4?'スタート':t<8?'直線':t<20?'コーナー':t<28?'最終直線':t<30?(plan.story.special&&plan.story.margin>2?'ゴール':'写真判定'):t<38?'優勝馬を追走':'表彰';
   const msg=state+'。'+(t<30?'あなたの馬は'+race.n+'番'+(t<1.5||finish&&elapsed<28.92?'':'。'+frame.rank+(t>=28?'着':'位')):'優勝は'+namesOfWinners())+(plan.story.special?'。'+plan.story.tempo+'・'+plan.story.special.title:'');
   if(line.textContent!==msg)line.textContent=msg;
 }
 function visibility(){
   film.hidden=!video;poster.hidden=video;
   action.hidden=!active||ended||!!duel;skip.hidden=!active||ended||!!duel&&time<30;      
   results.hidden=!ended;
   action.setAttribute('aria-label',playing?'一時停止':'再生');
   action.classList.toggle('stopped',!playing);
   paintCheer();
 }
 function pause(){
   window.tengerSound?.pause();
   playing=false;cancelTimers();film.pause();visibility();
 }
 function problem(){
   pause();notice.hidden=false;
   notice.textContent='レースを読み込めなかったよ';
   node('returnList').hidden=false;
   action.hidden=skip.hidden=true;
 }
 async function useImages(){
   if(!video||!active||ended)return;
   const key=runID;pause();video=false;
   notice.textContent='競馬場を準備中…';notice.hidden=false;
   try{
     await loadSeries();if(!active||key!==runID)return;
     notice.hidden=true;play();
   }catch(e){if(key===runID&&active){assets=null;problem()}}
 }
 function cancelTimers(){
   if(videoFrame!=null)film.cancelVideoFrameCallback(videoFrame);
   videoFrame=null;cancelAnimationFrame(raf);
 }
 function play(){
   if(!active||ended)return;
   if(document.hidden){pause();return}
   playing=true;visibility();const key=runID;
   window.tengerSound?.racePlay(time,!!plan.story.special);
   cancelTimers();
   lastTick=driftAt=performance.now();t0=lastTick-time*1000;
   requestedAt=0;lastMedia=film.currentTime;framePTS=-1;
   if(video&&time>=0){
     film.play().catch(err=>{
       if(!active||!playing||key!==runID||err.name==='AbortError')return;
       if(err.name==='NotAllowedError'){pause();return}
       useImages();
     });
     if(film.requestVideoFrameCallback)videoFrame=film.requestVideoFrameCallback(onFilm);
   }
   raf=requestAnimationFrame(tick);
 }
 function end(){
   if(ended||!active)return;
   pause();ended=true;time=50;draw(49.999);clock.textContent='0:50';visibility();results.focus({preventScroll:true});
 }
 function present(next,now){
   if(next>=49.993){end();return}
   if(next<=time+.0001)return;
   if(duel){
     if(!duel.closed&&next>=TengerDuel.CLOSE){duel.closed=true;race.noteClose?.()}
     if(!duel.locked&&next>=HOLD&&time<24){hold();return}
   }
   const budget=now-lastTick;
   tickCost=budget;
   if(budget>42)guardUntil=next+1.45;
   drawCount++;
   
   
   
   const cut=(time<4&&next>=4)||(time<8&&next>=8)||(time<20&&next>=20)||
      (time<28&&next>=28)||(time<30&&next>=30)||(time<38&&next>=38);
   if(cut){
     fastTicks=lateTicks=samples=misses=0;
     if(deferredField&&next<28){field3D=false;deferredField=false}
   }
   if(!cut&&budget>0&&budget<240&&next-time<.24&&
      (next<3.05||time>4.13&&next<6.85||time>8.2&&next<19||
       time>20.5&&next<27.5||time>30.2&&next<37.15||time>39.2)){
     samples++;
     if(budget<21)fastTicks++;
     if(budget>25)lateTicks++;
     if(budget>42)misses++;
     if(samples>=42){
       
       const slow=misses>=6||(fastTicks>=10&&lateTicks>=13);
       pressure=slow?pressure+1:Math.max(0,pressure-1);
       if(slow){
         if(time>=4&&time<28&&field3D){
           if(render3D.canvas.width>1080)render3D.resize(1080,1920);
           else if(render3D.canvas.width>900)render3D.resize(900,1600);
           else if(render3D.canvas.width>810)render3D.resize(810,1440);
           else if(pressure>=2&&time<19){
             sprites.needField?.(time>=8);deferredField=true;
           }else if(pressure>=2&&scale>.75)resolution(.75);
           if(render3D.canvas.width<=810&&time<19)sprites.needField?.(time>=8);
         }else if(time>=30&&hero3D){
           
           
           if(render3D.canvas.width>1080)render3D.resize(1080,1920);
           else if(render3D.canvas.width>900)render3D.resize(900,1600);
           else if(render3D.canvas.width>810)render3D.resize(810,1440);
           else if(scale>.75)resolution(.75);
         }else if(scale===1)resolution(5/6);
         else if(scale>.75&&pressure>=2)resolution(.75);
       }
       fastTicks=lateTicks=samples=misses=0;
     }
   }
   time=next;lastTick=now;
   window.tengerSound?.raceFrame(next);
   draw(next);
 }
 
 
 function onFilm(now,metadata){
   videoFrame=null;
   if(!active||!playing||!video)return;
   if(!film.seeking&&Math.abs(metadata.mediaTime-film.currentTime)<.095)
     framePTS=metadata.mediaTime;
   videoFrame=film.requestVideoFrameCallback(onFilm);
 }
 function alongFilm(now){
   const elapsed=film.currentTime;
   const fresh=elapsed>lastMedia+.00005;
   if(fresh){driftAt=now;lastMedia=elapsed}
   
   
   
   
   if(film.seeking||film.paused||now-driftAt>66||film.readyState<2)return;
   const delta=(now-lastTick)*.001;
   if(delta<=0)return;
   const predicted=time+delta,error=elapsed-predicted;
   const limit=delta*.075;
   let next=predicted;
   if(Math.abs(error)>.085)next=elapsed;
   else if(fresh)next+=Math.max(-limit,Math.min(limit,error*.085));
   
   next=Math.min(next,elapsed+.050);
   const pts=framePTS>=0&&Math.abs(elapsed-framePTS)<.04?framePTS:elapsed;
   for(const cut of cuts){
     if(cut===20&&cutFrames)continue;
     
     
     if(pts+.0001<cut&&next>=cut&&time<cut)next=cut-.00001;
     else if(pts+.0001>=cut&&next<cut)next=cut;
   }
   present(next,now);
 }
 function tick(now){
   if(!active||!playing)return;
   if(video&&time>=0&&(film.ended||film.currentTime>=49.993)){end();return}
   
   
   if(!requestedAt||now+.8>=requestedAt){
     requestedAt=!requestedAt||now-requestedAt>nextFrame*.6?now+nextFrame:requestedAt+nextFrame;
     if(time<0||!video){
       const next=(now-t0)/1000;
       if(time<0&&next>=0){time=0;draw(0);play();return}
       present(next,now);
     }else{
       alongFilm(now);
       if(now-lastTick>160)window.tengerSound?.stall();
       if(now-lastTick>5500){useImages();return}
     }
   }
   if(playing)raf=requestAnimationFrame(tick);
 }
 film.addEventListener('waiting',()=>{
   if(playing&&time>0&&time<49)window.tengerSound?.stall();
 });
 async function start(data,finish,onBack,settle){
   onFinishLine=settle;prizeText='';
   roundTitle=data.duel?'馬バトル　VS　'+data.foe.name:data.round?'第'+data.round.number+'戦　'+data.round.name+'　優勝 '+racePoints(data.round.prize):'';
   duel=data.duel||null;release(true);foeNote=null;foeMark.hidden=foeBox.hidden=true;time=0;

   ctx.clearRect(0,0,W,H);race=data;done=finish;
   if(duel){if(!duel.plans)duel.plans=duelPlans(race);plan=race.plan=duel.plans.base;duelPick()}else plan=race.plan||(race.plan=planRace(race));
   feedback=null;alternative=null;
   cheer=uiCheer?TengerCheer.forRace(race):null;
   if(duel){if(duel.plans.alt&&!duel.locked)plan.portraitCandidates=[duel.plans.base.winners[0],duel.plans.alt.winners[0]]}      
   else if(cheer&&!plan.story.cheered&&plan.player.rank>0){
     
     
     alternative=TengerCheer.comeback(race,plan);
     
     alternative.story.callers=plan.story.featured;
     if(cheer.outcome().playerWon)plan=race.plan=alternative;
     else plan.portraitCandidates=TengerCheer.candidates(race,plan);
   }
   window.tengerSound?.raceStart(plan.hoofbeats);
   const key=++runID;
   paper.frame(0);
   active=true;ended=playing=false;time=0;photoKey=0;hideVictor();previousPaint=0;
   pressure=fastTicks=lateTicks=samples=misses=0;
   deferredField=false;badgeKey=-1;view.hidden=false;
   drawCount=guardUntil=tickCost=0;awardCell=-1;lastPaper=-Infinity;
   notice.hidden=false;notice.classList.remove('hold');notice.textContent=duel?'馬バトル':data.round?'第'+data.round.number+'戦　'+data.round.name:'競馬場を準備中…';
   action.hidden=results.hidden=skip.hidden=node('returnList').hidden=true;
   node('returnList').onclick=()=>{exit();onBack()};
   try{
     await warm();if(!active||key!==runID)return;
     
     resolution(1);
     if(render3D&&render3D.canvas.width!==1080)render3D.resize(1080,1920);
     const ready=primeStream();
     hero3D=field3D=false;
     
     if(render3D){
       try{
         await render3D.equip(plan.portraitCandidates||plan.winners);
         if(!active||key!==runID)return;
         const layer=render3D(ctx,plan.at(32).pack,32);
         const probe=document.createElement('canvas');probe.width=40;probe.height=72;
         const c=probe.getContext('2d',{willReadFrequently:true});
         const drawn=()=>{
           c.clearRect(0,0,40,72);
           c.drawImage(layer,0,0,40,72);
           return c.getImageData(0,0,40,72).data.some((x,i)=>i%4===3&&x>12);
         };
         hero3D=drawn();
         if(hero3D){
           
           render3D(ctx,plan.at(20).pack,20);
           field3D=drawn();
         }
         probe.width=probe.height=0;
       }catch{hero3D=field3D=false}
     }
     sprites.prepareRace(plan,hero3D,field3D);
     await ready;if(!active||key!==runID)return;
     if(cheer&&plan.portraitCandidates){
       
       const source=plan;
       Object.defineProperty(source,'liveWinners',{get(){return plan.winners},configurable:true});
     }
     time=-1.65;
     draw(time);notice.hidden=true;play();
   }catch(e){if(key===runID&&active){console.error(e);problem()}}
 }
 function exit(){
   window.tengerSound?.exit();
   release(true);foeMark.hidden=foeBox.hidden=true;
   ++runID;active=false;onFinishLine=null;cheer=null;feedback=null;alternative=null;pause();hideVictor();view.hidden=true;
   paper.frame(0);
   releasePhoto();sprites?.releaseRace();
 }
 action.onclick=()=>playing?pause():play();
 function showResults(){
   if(!active)return;
   exit();done(plan);
 }
 skip.onclick=results.onclick=showResults;
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause();else if(!document.hidden&&duel&&active&&!playing&&!ended&&!held&&notice.hidden)play()});      
 function unlock(){
   if(!film.src)return;
   try{
     const p=film.play();
     p?.then?.(()=>{if(!(active&&playing&&time>=0)){film.pause();if(film.currentTime>0)film.currentTime=0}}).catch(()=>{});
   }catch{}
 }
 return {start,warm,unlock,duel:duelEvent};
})();

;
(function() {
'use strict';
const el = id => document.getElementById(id);
const stage=el('screen'), ui=gameUI(()=>profile.name), field=el('display'), fx=el('spark'), live=el('status');
const draw=el('draw'), machine=el('machine'), lineup=el('lineup'), back=el('closeList');
let series=gameSeries('integrated');
let profile=tengerSkills.profile({horseId:'tenger-star',bond:0,training:0,meters:[0,0,0,0]});
const fitness=el('fitness'),flag=el('switchFlag');
const stats=trainingPanel(stage);
fitness.addEventListener('click',()=>stats.open());
const link=raceLink((entry,rename)=>{
  if(!rename)series=gameSeries('host',entry.series);
  profile=entry.profile;
  dress(profile.coat);
  ready('');
  el('boot').hidden=true;
  stage.hidden=false;
});

function dress(coat){
  const art=el('artCoat'),name={'黒':'black','白':'white','月毛':'hada','ぶち柄':'madara'}[coat];
  art.hidden=!name;
  if(name&&art.dataset.coat!==name){art.dataset.coat=name;art.src='rc_draw_'+name+'.webp'}
}

const duel=()=>link&&link.duel()||null,foe=()=>link.foe(),wait=el('duelWait');
const plain=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const info=el('seriesInfo'),board=el('seriesBoard');
function ribbon(round){
  info.classList.toggle('duel',!!duel());
  if(duel()){
    info.innerHTML='<span class="raceNo">馬バトル</span><span class="raceTitle">VS　'+plain(foe().name)+'</span><span class="racePurse">先着した方の勝ち</span>';
    info.setAttribute('aria-label',roundLabel(round));return;
  }
  info.innerHTML=roundStrip(round);
  info.setAttribute('aria-label',roundLabel(round)+'。全6戦の一覧と獲得ポイントを見る');
}
function roundLabel(round){
  if(duel())return '馬バトル。相手は'+foe().name;
  return '第'+round.number+'戦、'+round.name+'。優勝 '+racePoints(round.prize);
}
info.addEventListener('click',()=>{
  if(duel()||mode!=='ready'&&mode!=='done')return;
  el('seriesBody').innerHTML=seriesTable(series.history());
  board.showModal();
});
el('seriesClose').addEventListener('click',()=>board.close());
board.addEventListener('click',e=>{if(e.target===board)board.close()});
const enter=el('enterRace'),after=el('afterRace');
const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const animated = !reduced && typeof window.requestAnimationFrame === 'function';

const coats=['白','黒','黒','茶色','黒','茶色','黒','茶色','黒','ぶち柄','茶色','黒','月毛','茶色','黒'];
let award=null, result, mode, timeout, animation, started, lastStep, offset;
const duration = animated ? 2320 : 180;
const rand = n=> Math.floor(Math.random()*n);

function duelRace(decision){
  const d=decision.duel,mine=[profile.name,profile.coat],other=[foe().name,foe().coat];
  const horses=withSeed((d.seed^0x5bd1e995)>>>0,()=>{
    const names=shuffled(horseNames),kinds=shuffled(coats);
    return Array.from({length:16},(_,i)=>[names[i],kinds[i%kinds.length]]);
  });
  const spare=horseNames.filter(n=>!horses.some(h=>h[0]===n));
  horses[decision.n-1]=mine;horses[d.foeNo-1]=other;
  horses.forEach((h,i)=>{if(i!==decision.n-1&&i!==d.foeNo-1&&(h[0]===mine[0]||h[0]===other[0]))h[0]=spare.pop()||h[0]});
  return {horses,...decision,round:{number:0,name:'馬バトル',prize:0,serial:0}};
}
function newRace(){
  if(duel())return duelRace(link.decision());
  
  const player=[profile.name,profile.coat];
  const pool=horseNames.filter(n=>n!==player[0]);
  const horses=[player];
  for(const coat of coats) {
    const j=rand(pool.length);
    horses.push([pool[j],coat]);
    pool[j]=pool[pool.length-1];
    pool.pop();
  }
  for(let i=horses.length-1;i>0;i--){
    const other=rand(i+1);
    [horses[i],horses[other]]=[horses[other],horses[i]];
  }
  const decision=link?link.decision():tengerSkills.decide(profile,Array.from({length:8},()=>Math.random()));
  const from=horses.indexOf(player),to=decision.n-1;
  [horses[from],horses[to]]=[horses[to],horses[from]];
  return {horses,...decision,round:series.current()};
}
function graphic(view,shape){
  return '<svg aria-hidden="true" focusable="false" viewBox="'+view+'">'+shape+'</svg>';
}
const readyButton=graphic('160 -5 760 183',ui.press('抽選する',false,'main'));
const busyButton=graphic('160 -5 760 183',ui.press('抽選中…',false,'main'));
el('base').innerHTML=ui.base();


const fullRim=graphic('160 -5 760 183',ui.press('',false,'main'));
const pairRim=graphic('418 -5 564 183',ui.press('',true,'main'));
function paintAction(button,label){
  button.textContent=label;
  const frame=document.createElement('span');
  frame.className='actionRim';
  frame.innerHTML=button===enter?pairRim:fullRim;
  button.append(frame);
}
paintAction(el('showPlaces'),'着順を見る');
paintAction(el('returnList'),'出走表に戻る');
lineup.innerHTML=graphic('160 -5 760 183',ui.press('出走表を見る',false,'main'));
back.innerHTML=graphic('95 -5 314 183',ui.press('戻る',true,'back'));
function controls(next,notice){
  mode=stage.dataset.state=next;
  window.tengerSound?.scene(next);
  info.hidden=!['ready','done','drawing'].includes(next);
  info.disabled=next==='drawing';
  fitness.hidden=next!=='ready'&&next!=='done';
  flag.hidden=true;
  if(!fitness.hidden){
    const report=result?.skills;
    const active=report?.effects.filter(e=>e.active)||[];
    const tags=active.map(e=>e.label+'・'+tengerSkills.styles[e.style]+(e.matched?' 一致':''));
    if(tags.length){
      flag.textContent=tags.length===1?tags[0]+'！':active.length+'種発動　'+(active.some(e=>e.matched)?'脚質一致！':'脚質適性を見る');
      flag.hidden=false;
      notice+=tags.join('。')+'。';
    }
    fitness.setAttribute('aria-label','脚質適性　'+profile.name+(tags.length?'　'+tags.join('、'):''));
    stats.update(profile,report);
  }
  if(!info.hidden)ribbon(result?.round||series.current());
  draw.hidden=next!=='ready' && next!=='drawing';
  draw.disabled=next!=='ready';
  machine.hidden=next!=='ready';
  lineup.hidden=next!=='done';
  enter.hidden=next!=='list';after.hidden=next!=='places';
  back.hidden=next!=='list';
  if(!draw.hidden) {
    draw.innerHTML=next==='drawing'?busyButton:readyButton;
    draw.setAttribute('aria-label',next==='drawing'?'抽選中':'抽選する');
  }
  live.textContent=notice;
}
function stop(){
  window.tengerSound?.haltDraw();
  if(animation!=null) cancelAnimationFrame(animation);
  animation=null;
  clearTimeout(timeout);
  if(award) {
    award.reset();
    award=null;
  }
  stage.removeAttribute('data-playing');
  fx.textContent='';
}
function roll(){
  if(mode!=='ready')return;
  stop();
  result=newRace();
  raceView.warm().catch(()=>{});
  const race=result;
  started=Date.now();
  offset=rand(16);
  lastStep=0;
  controls('drawing','抽選中');
  window.tengerSound?.spin(duration);
  
  timeout=setTimeout(()=>finish(race),duration);
  field.innerHTML=ui.dynamic('drawing',0,offset+1);
  if(!animated)return;
  const cursor=field.querySelector('#drawCursor');
  const spin=typeof lotteryFX==='function'?lotteryFX(fx):null;
  function tick(){
    if(mode!=='drawing'||race!==result)return;
    const elapsed=Math.max(0,Date.now()-started);
    if(elapsed>=duration){finish(race);return}
    const step=Math.min(18,Math.floor(20*(1-Math.pow(1-elapsed/duration,1.56))));
    if(lastStep!==step){
      cursor.setAttribute('transform',ui.cursor(step===18?race.n:1+(offset+step*5)%16));
      lastStep=step;
    }
    if(spin)spin(elapsed/1000);
    animation=requestAnimationFrame(tick);
  }
  animation=requestAnimationFrame(tick);
}
function renderResult(){
  field.innerHTML=ui.dynamic('done',result.n);
  controls('done','枠番決定。'+profile.name+'は'+result.frame+'枠、馬番'+result.n+'番。');
  lineup.focus({preventScroll:true});
}
function finish(race){
  if(mode!=='drawing'||race!==result)return;
  stop();
  renderResult();
  link?.drawn(race);
  celebrate();
}
function celebrate(){
  if(mode!=='done' || award || typeof winnerFX!=='function')return;
  window.tengerSound?.win(result.skills?.guaranteed);
  const current=winnerFX(field,fx,result,reduced);
  award=current;
  stage.setAttribute('data-playing','true');
  const epoch=Date.now();
  const end=()=>{
    if(award!==current)return;
    stop();
  };
  const update=()=>{
    if(award!==current)return;
    const seconds=Math.max(0,(Date.now()-epoch)/1000);
    if(seconds>=current.duration){end();return}
    current.frame(seconds);
    if(typeof requestAnimationFrame==='function')animation=requestAnimationFrame(update);
    else setTimeout(update,40);
  };
  timeout=setTimeout(end,1000*current.duration+150);
  update();
}
function show(){
  if(!['done','race','places'].includes(mode))return;
  stop();
  field.innerHTML=ui.list(result.n,result.horses,null,result.round,null,duel()&&{no:duel().foeNo});
  controls('list',roundLabel(result.round)+'。出走表。あなたの馬は'+result.frame+'枠'+result.n+'番。');
  el('table').textContent=result.horses.map((horse,i)=>Math.ceil((i+1)/2)+'枠'+(i+1)+'番、'+horse[0]+'、'+horse[1]+'。').join(' ');
  paintAction(enter,result.plan?'レースを見る':'出走する');
  if(duel()?.waiting&&!duel().started)waiting(duel());
  enter.focus({preventScroll:true});
}
function closeList(){
  if(mode!=='list')return;
  el('table').textContent='';
  renderResult();
}
function ready(notice){
  stop();
  result=null;
  el('table').textContent='';
  field.innerHTML=ui.dynamic();
  controls('ready',notice+roundLabel(series.current())+'。あなたの馬は'+profile.name+'。出走16頭、8枠。');
}
function syncRound(){
  if(duel()||mode==='race'||mode==='places')return;
  const round=series.current();
  if(result&&result.round.serial!==round.serial)ready('別の画面でレースが終了しました。');
  else if(mode==='ready')ribbon(round);
  if(board.open)el('seriesBody').innerHTML=seriesTable(series.history());
}
window.addEventListener('storage',e=>{if(e.key===series.key)syncRound()});
window.addEventListener('pageshow',syncRound);
function resume(){
  if(mode==='drawing'&&Date.now()-started>=duration)finish(result);
}
document.addEventListener('visibilitychange',resume);
window.addEventListener('pageshow',resume);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeList()});
draw.addEventListener('click',roll);
machine.addEventListener('click',roll);

function waiting(d,text){
  if(text)d.text=text;
  wait.hidden=mode!=='list'||d.started;wait.textContent=d.text||'';
  if(!wait.hidden)enter.hidden=back.hidden=true;
}
function gate(d){
  if(d.waiting)return;
  d.waiting=true;waiting(d,'競馬場を準備しているよ…');
  raceView.warm().catch(()=>{}).then(()=>{d.warm=true;link.tell('ready2');if(!d.go)waiting(d,'相手を待っているよ…')});
}
if(link)link.onDuel(m=>{
  const d=duel();if(!d)return;
  if(m.tengelRace==='foeready'){d.foeReady=true;if(!d.waiting&&!d.started)live.textContent='相手は出走の準備ができたよ';return}
  if(m.tengelRace==='go'){
    if(d.go)return;
    d.go=true;waiting(d,'まもなく出走！');
    setTimeout(()=>{d.started=true;wait.hidden=true;if(mode==='list')begin()},Math.max(0,Math.min(6000,+m.in||0)));return;
  }
  if(m.tengelRace==='foecheer'){const u=d.used[1-d.me];if(Number.isInteger(m.stage)&&m.stage>=0&&m.stage<TengerDuel.WINDOWS&&!u.includes(m.stage))u.push(m.stage)}
  else if(m.tengelRace==='lock'){d.used=[0,1].map(i=>TengerDuel.stages(m.us?.[i]));d.locked=true}
  else if(m.tengelRace==='solo')d.locked=true;
  raceView.duel(m);
});
enter.addEventListener('click',()=>{
 if(mode!=='list')return;
 raceView.unlock();
 syncRound();
 if(mode!=='list')return;
 if(duel()&&!duel().started){gate(duel());return}
 begin();
});
function begin(){
 stop();
 const race=result;
 controls('race',roundLabel(race.round));
 el('table').textContent='';
 
 
 function settle(plan){
   if(race.receipt)return race.receipt;
   if(result!==race||mode!=='race')return;
   race.receipt=series.settle(race.round,plan.player.rank);
   link?.finish(race,plan,race.receipt);
   return race.receipt;
 }
 raceView.start(race,plan=>{
  if(result!==race||mode!=='race')return;
  const receipt=settle(plan);
  const d=duel(),vs=d&&{no:d.foeNo,won:plan.player.rank===0,foeRank:plan.entries[d.foeNo-1].rank};
  const prize=vs?(vs.won?'あなたの勝ち！':'相手の勝ち'):receipt.stale?'別の画面で確定済み':('獲得 '+racePoints(receipt.amount));
  field.innerHTML=ui.list(race.n,race.horses,plan,race.round,receipt,vs);
  paintAction(after,vs?'次へ':link?'トレーニングセンターへ':'次のレースへ');
  controls('places',roundLabel(race.round)+'。優勝は'+plan.winners.map(w=>w.no+'番、'+w.name).join('と、')+'。あなたの馬は'+(plan.player.rank+1)+'着。'+prize+(vs?'。':'、累計 '+racePoints(receipt.total)+'。'));
  el('table').textContent=plan.results.map(p=>(p.rank+1)+'着 '+p.no+'番 '+p.name).join('。');
  after.focus({preventScroll:true});
 },()=>{if(mode==='race'&&result===race)show()},settle);
}
after.addEventListener('click',()=>{
 if(mode!=='places')return;
 if(link){window.tengerSound?.scene('boot');link.leave();return}
 const final=result.round.number===tengerRounds.length;
 ready(final?'全6戦終了。新しいシリーズです。':'次のレースの枠番を抽選できます。');
 draw.focus({preventScroll:true});
});
lineup.addEventListener('click',show);
back.addEventListener('click',closeList);
if(link)link.wait();
else{ready('');stage.hidden=false;el('boot').hidden=true}
})();

