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
 // アプリの 中の 動画は 1本（60コマ／秒）。もとの「軽い 方の 動画」は、iPhone が 核の 数を いつも 2と 答える ので いつも えらばれて いた → なくした。
 //   おくれる 端末では 絵の 細かさを ひとりでに 下げる（下の present の pressure）
 const nativeWidth=()=>Math.min(1260,Math.max(1080,Math.round(Math.min(window.innerWidth||0,(window.innerHeight||0)*9/16)*(window.devicePixelRatio||1)/9)*9));
 let scale=1,photoKey=0;
 let field3D=false,hero3D=false,stageDrawn=false,framePTS=-1;
 let requestedAt=0,driftAt=0,lastMedia=0;
 // Use the display clock up to 120 Hz. The background uses its own
 // decoder clock, and the foreground interpolates between source frames.
 const nextFrame=1000/120;
 const cuts=[4,8,20,28,30,38];
 let lastPaper=-Infinity,awardCell=-1,tickCost=0,guardUntil=0,drawCount=0;
 // Bound the extra work of a video blit on a healthy compositor. Widen
 // the protection after a delayed frame and until the renderer has settled.
 function guardCamera(t){
   if(drawCount<40||t<guardUntil||pressure||tickCost>37||
      performance.now()-lastTick>32)return true;
   return (t>=3.84&&t<4.04)||(t>=7.84&&t<8.06)||(t>=19.84&&t<20.14)||
       (t>=27.84&&t<28)||(t>=37.72&&t<38);
 }
 // A small pointer over the WebGL surface stays visible in a tight pack.
 const beacon=document.createElement('div');
 beacon.className='racePointer';beacon.hidden=true;beacon.setAttribute('aria-hidden','true');
 view.append(beacon);
 // 馬バトル（第4.330版）：相手の 馬に もう 1つの 目印・右上に 相手の 札・相手が 応援した ときの 知らせ。
 //   2人の 応援が そろう（locked）までは 最後の 直線の さいご（24秒）へ 進まない ＝ 2人の 画面の 着順は いつも 同じ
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
 // A hosted entry without a cheer allocation keeps the original race.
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
     // Portraits and equipment were prepared together when the race began.
     window.tengerSound?.changeHoofbeats?.(plan.hoofbeats);
   }
   if(duel){const u=duel.used[duel.me];if(!u.includes(step))u.push(step);duelPick()}
   race.noteCheer?.(record);
   paintCheer();
   // One cue on activation, independent of the subsequent victory roll.
   // Repainting the cut-in after pause must not replay this sound.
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
 // Give streaming clients a short head start. Some iOS players do not
 // preload beyond metadata, so never require playback to fill this buffer.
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
   // The podium owns its final twelve seconds and has its own transition.
   const frames=await Promise.all(steps.map((t,i)=>raceImg('rc_b'+String(i).padStart(3,'0')+'.webp')));
   artTimes=steps.slice(0,frames.length);slides=frames;
 }
 function warm(){
   if(!assets)assets=(async()=>{
     // Sprites cover the gate and the low-power fallback. The live
     // field uses one GPU surface, with full textures for winners only.
     const horses=loadHorseSprites().then(render=>{sprites=render});
     const course=loadVideo().then(async ok=>{
       if(!ok)ok=await loadVideo();
       video=ok;if(!video)await loadSeries();
     });
     // 5 x 2 source frames. Slots 0..3 cover the 4s and 8s cuts.
     // Slots 4..9 are original 60 Hz frames 1197..1202, camera switch
     // between 1199 and 1200. Decode before the race, reuse the same atlas.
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
   // Decode the large opaque and alpha plates away from the starting bell.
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
 // A pose always projects its saddle number in the same direction.
 // Reuse the printed digits and the local transform across all 16 riders.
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
 // Keep only the tip's graphic inside the viewport. Never move a horse.
 const pointerX=e=>Math.max(24,Math.min(W-24,e.x));
 function downPointer(e,t){
   if(!canPoint(e,t))return;
   // Highlight the number and point UP from the grass while the gate is shut.
   // A downward pointer here would cover the jockey or the stall number.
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
 // When the finish camera leaves our saddle behind, point back to it.
 // This strip above the home-straight runners stays clear of both the
 // separate WebGL layer and the cheer banner, including on small screens.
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
 // The call text usually stays unchanged for hundreds of display ticks.
 // Rasterise it once per line, preserving the original fade on each frame.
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
   // The line in line.webp is at x=540. Both renderers are calibrated to
   // the muzzle, so the still can double as the photo-finish ruling.
   ctx.save();
   const a=1-smooth((t-28)/.22);ctx.fillStyle='rgba(255,251,226,'+a*.5+')';ctx.fillRect(0,0,W,H);
   ctx.shadowColor='#402700';ctx.shadowBlur=4;
   ctx.fillStyle='#fffbdc';ctx.fillRect(539,1145,2,775);
   ctx.restore();
   const title=reveal?s.photo:(s.special&&s.margin>2?'ゴール！':'写真判定');
   marquee(title,295,1);
   // Lay out ruling cards on their own rail, separate from nose positions.
   // The far side of the track has fewer pixels between adjacent lanes.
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
     if(duel&&(e.no===race.n||e.no===duel.foeNo)){      // 馬バトル：2人の 馬の しるし
       const me=e.no===race.n;panel(638,y-61,me?104:84,32,16,me?'#ffe47f':'#c8202b',me?'#7a3e00':'#fff3e6');label(me?'あなた':'相手',638+(me?52:42),y-44,24,me?'#3a2300':'#fff','center',96);
     }
   }
 }
 // Draw name, badge and position only when their displayed values
 // change. Reuse the sheet at native resolution on high-refresh devices.
 const badge=document.createElement('canvas');
 badge.width=728;badge.height=220;
 const badgeCtx=badge.getContext('2d');
 let badgeKey=-1;
 // The finish is one photograph. Keep only its transparent horses
 // through the short flash instead of resubmitting 16 rigs per tick.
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
       // Reserve a fixed column for the rank, including two-digit places.
       // A long name gets its own row with the rank beside the phase below.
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
 // 馬バトルの 右上の 札：相手の 馬番と 順位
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
 // Select an exact source frame using the very same time as the horses.
 // No video-to-canvas readback or duplicate 30 Hz stills at the home turn.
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
   // Keep the page loader running during the two-second still photograph.
   sprites.advance(elapsed);
   const nowLabel='0:'+num(Math.floor(elapsed));
   if(clock.textContent!==nowLabel)clock.textContent=nowLabel;
   // A finish is a still photo. Only paint the flash and the reveal.
   const key=finish&&elapsed>=28.22?(elapsed<28.92?1:2):0;
   if(!finish||key===2&&photoKey===2)releasePhoto();
   // The frozen plate no longer depends on WebGL. Take advantage of
   // the pause to restore detail for the single-winner camera.
   if(key===1&&photoKey===0&&hero3D){
     const w=pressure||!field3D||render3D.canvas.width<1080?1080:nativeWidth();
     if(render3D.canvas.width!==w)render3D.resize(w,w*16/9);
     pressure=0;
   }
   if(key&&photoKey===key)return;
   photoKey=key;
   showLandscape(t);
   if(t>=38){
     // Decorative paper has its own lightweight cadence on high refresh
     // panels. Live horse poses continue to advance on every display tick.
     if(t<39.2||t-lastPaper>=.014||t>=49.99){
       paper.frame(t);lastPaper=t;
     }
     // After the ribbon settles, a canvas-only horse can share a frame
     // until one of the two actual atlas poses changes. The podium FX and
     // sound above have independent clocks.
     if(t>=39.2&&!hero3D&&sprites.podiumCell){
       const cell=sprites.podiumCell(t,plan.winners);
       if(awardCell===cell)return;
       awardCell=cell;
     }
   }
   const plateTime=video||t>=1.4?t:artTimes[portrait];
   // At each start draw a single continuous set of pre-rendered poses,
   // including the pullback, the opening of all 16 doors and the break.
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
   // Do not switch canvas, change Z-order or copy a GPU surface at 20s.
   // Only the still photo needs a flattened scene for its ruling overlay.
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
     // The winner continues moving. Only the title and stationary shadow
     // underneath the 3D surface can be reused after the entrance fade.
     if(stageDrawn&&t>=39.2)return;
     stageDrawn=t>=39.2;
   }
   if(sec>=0&&sec<3.1&&previousPaint>=0&&previousPaint<3.1){
     ctx.clearRect(0,0,W,400);
     ctx.clearRect(0,685,W,830);
   }else ctx.clearRect(0,0,W,H);
   previousPaint=sec;
   ctx.save();
   // All layers paint back to front. The movie is a sibling BELOW this
   // canvas. Never copy it over riders or erase the horses with a mask.
   // Keep the previous horse pose and its own background together even
   // if the compositor advances the movie while the main thread is busy.
   // On a slow display the video compositor can reach a new camera
   // while the overlay still shows the previous angle. Keep the plate
   // on our own surface before each change. If the decoder has already
   // crossed the cut, use the last matching frame of the outgoing shot.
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
     // A compositor can show the next camera before it presents the
     // previous transparent overlay. Lock these few backgrounds to the
     // riders by presenting them on the same surface, scenery first.
     try{ctx.drawImage(film,0,0,W,H)}catch{/* The video plane remains available. */}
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
     // Every 60 Hz gate pose from 1⅓ seconds through the release
     // has a matching door matte. The slower push-in shares pairs.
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
   action.hidden=!active||ended||!!duel;skip.hidden=!active||ended||!!duel&&time<30;      // 馬バトルは とめない（2人 いっしょに 見る）・「結果へ」は ゴールの あと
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
   // Queue a cheaper renderer only under sustained pressure. Crossing a
   // camera boundary is a safe place to change projections; keep all 16
   // horses on the same rig for each shot, including a tight finish.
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
       // A stable 30 Hz display is not a dropped-frame signal.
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
           // A billboard and a skinned model have different viewing
           // angles. Preserve the winner's pose while reducing fill cost.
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
 // Video callbacks report a presentation timestamp, not a second draw
 // loop. There is exactly one owner of all the foreground surfaces.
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
   // A currentTime reading is often quantised to 30 Hz even when the
   // screen runs at 120 Hz. Re-applying that stale value on every refresh
   // causes a slow-fast gait and can freeze every other sample. Predict on
   // the display clock and correct only when a new media reading arrives.
   if(film.seeking||film.paused||now-driftAt>66||film.readyState<2)return;
   const delta=(now-lastTick)*.001;
   if(delta<=0)return;
   const predicted=time+delta,error=elapsed-predicted;
   const limit=delta*.075;
   let next=predicted;
   if(Math.abs(error)>.085)next=elapsed;
   else if(fresh)next+=Math.max(-limit,Math.min(limit,error*.085));
   // Bound free-running prediction to a single coarse timer interval.
   next=Math.min(next,elapsed+.050);
   const pts=framePTS>=0&&Math.abs(elapsed-framePTS)<.04?framePTS:elapsed;
   for(const cut of cuts){
     if(cut===20&&cutFrames)continue;
     // Never let a delayed timestamp pull a horse back into a previous
     // angle. Hold at the last instant until the incoming frame arrives.
     if(pts+.0001<cut&&next>=cut&&time<cut)next=cut-.00001;
     else if(pts+.0001>=cut&&next<cut)next=cut;
   }
   present(next,now);
 }
 function tick(now){
   if(!active||!playing)return;
   if(video&&time>=0&&(film.ended||film.currentTime>=49.993)){end();return}
   // Cumulative deadlines keep a 120 Hz screen from dropping to 60 Hz
   // after a small refresh jitter. Never submit a burst of catch-up draws.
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
   if(duel){if(duel.plans.alt&&!duel.locked)plan.portraitCandidates=[duel.plans.base.winners[0],duel.plans.alt.winners[0]]}      // どちらの 馬が 勝っても 優勝の 姿を 先に 用意
   else if(cheer&&!plan.story.cheered&&plan.player.rank>0){
     // Precompute once, before playback. Do not reshuffle the roster,
     // draw a new scenario or run a collision solver inside a tap.
     alternative=TengerCheer.comeback(race,plan);
     // 実況の 札：応援で 逆転する レースでも、最後の ひと伸び（24.8秒）までは もとの 先頭の 馬の 番号で（まだ うしろに いる 自分の 馬を「リードを保てるか！」と 言わない）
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
     // 前の レースで 絵の 細かさを 下げて いても、次の レースは もとの 細かさから
     resolution(1);
     if(render3D&&render3D.canvas.width!==1080)render3D.resize(1080,1920);
     const ready=primeStream();
     hero3D=field3D=false;
     // A single offscreen startup probe for each rendering path.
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
           // Upload and exercise all five coats before the gates open.
           render3D(ctx,plan.at(20).pack,20);
           field3D=drawn();
         }
         probe.width=probe.height=0;
       }catch{hero3D=field3D=false}
     }
     sprites.prepareRace(plan,hero3D,field3D);
     await ready;if(!active||key!==runID)return;
     if(cheer&&plan.portraitCandidates){
       // Slots are pre-warmed. The second winner in a tie is resolved lazily.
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
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause();else if(!document.hidden&&duel&&active&&!playing&&!ended&&!held&&notice.hidden)play()});      // 馬バトルは もどったら 自分で 動きだす（とめる ボタンが ない）
 function unlock(){
   if(!film.src)return;
   try{
     const p=film.play();
     p?.then?.(()=>{if(!(active&&playing&&time>=0)){film.pause();if(film.currentTime>0)film.currentTime=0}}).catch(()=>{});
   }catch{}
 }
 return {start,warm,unlock,duel:duelEvent};
})();
