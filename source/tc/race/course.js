const raceColors=['#fffefb','#25212e','#c71927','#145ec5','#ffd12a','#098955','#ff8018','#ff82b9'];
const raceInk=n=>[0,4,6,7].includes((n-1)>>1)?'#222120':'#fff';
const between=(a,b,f)=>a+(b-a)*f, bound=x=>Math.max(0,Math.min(x,1));
const smooth=x=>{const v=bound(x);return v*v*(3-2*v)};
const coatLookup={'茶色':0,'黒':1,'白':2,'月毛':3,'ぶち柄':4};
// Race selection is by horse number (1–16), independent of the frame colour.
// The draw fixes a single path. Pausing or replaying it never rolls another result.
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
// Two principal runners. Each row records metres ahead of the dolly at
// the break, backstretch, bend, turn exit, home stretch and final surge.
// Their actual identities, winner and last strides are resolved separately.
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
// Rotate presentations only. Nothing stored here influences the draw,
// horses' identities or the chance of any number winning a new race.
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
function raceStory(race){
 const draw=shuffled(Array.from({length:16},(_,i)=>i+1));
 const target=race.skills?.guaranteed?race.n:race.first;
 if(target){
   const at=draw.indexOf(target);
   if(at<0)throw Error('Invalid race winner');
   [draw[0],draw[at]]=[draw[at],draw[0]];
 }
 const first=draw[0];
 // Only the player's own number activates a signature finish. All sixteen
 // numbers are in every field, so looking at the roster would always match.
 const choices=matchups.filter(v=>v.nos.includes(race.n));
 const chosen=choices.length?choices[choices.length===1?0:rotatePace('three',choices.length)]:
   {id:'open',label:'直線の攻防',nos:[]};
 const {id,label}=chosen;
 const pace=rotatePace('pack',paceCards.length);
 const featured=chosen.nos.slice();
 const normal=id==='open'?rotatePace('wire',6):-1;
 if(id==='open'){
   // Do not stage a reserved pair by accident in an ordinary race.
   const count=[2,2,3,2,3,4][normal];
   const reserved=matchups.filter(v=>v.nos.length>1);
   for(const n of draw){
     if(reserved.some(v=>v.nos.includes(n)&&v.nos.every(k=>k===n||featured.includes(k))))continue;
     featured.push(n);
     if(featured.length===count)break;
   }
   // A familiar pace must not tell the player which horse will win.
   featured.splice(0,count,...shuffled(featured));
 }
 if(id==='lead')featured.push(first===3?draw[1]:first);
 const outside=!featured.includes(first);
 const tied=id==='tie';
 const leaders=draw.filter(n=>featured.includes(n));
 if(tied)leaders.splice(0,2,4,11);
 // An outsider can win while the duel still happens just behind them.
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
   if(i>=leaders.length)return tail+(i-leaders.length)*.48+Math.random()*.29;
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
function planRace(race){
 const {PI,cos,sin,atan,abs,min,max}=Math;
 const story=raceStory(race);
 const {id,featured,order,leaders,winnerCount,gaps}=story;
 const R=160/PI;
 const radius=(s,b)=>s<0?[s,-R-b]:s>160?[160-s,R+b]:[(R+b)*sin(s/R),-(R+b)*cos(s/R)];
 const entries=race.horses.map(([name,color],i)=>{
  const no=i+1,position=order.indexOf(no),role=featured.indexOf(no);
  const rank=id==='tie'&&no===11?position-1:position;
  return {no,name,color,coat:coatLookup[color],lane:i-7.5,rank,role,position,phase0:Math.random(),freq:2.31+Math.random()*.17,
    deficit:gaps[position]};
 });
 const results=order.map(k=>entries[k-1]),winner=results[0],winners=results.slice(0,winnerCount);
 // All sixteen horses stay in the rail-to-rail strip of turf. A long
 // lens enlarges the group about the same pivot as the course master.
 // Allocate part of the strip to each stall and reserve the rest for
 // separation between contenders. Never extrapolate past the outer stalls.
 const lanes=featured.slice().sort((a,b)=>a-b);
 function targetLane(no){
   const total=lanes.length;
   let idx=lanes.findIndex(p=>p>=no);
   let fraction=idx<0?1:idx===0?0:
     (idx-1+(no-lanes[idx-1])/(lanes[idx]-lanes[idx-1]))/(total-1);
   const spread=total===4?.174:total===3?.159:.128;
   return .657+(no-1)/15*(.224-spread)+spread*fraction;
 }
 for(const e of entries)e.finishLane=targetLane(e.no);
 // Build a continuous velocity profile once per runner. Monotone cubic
 // interpolation cannot introduce an extra overtake between adjacent knots.
 const times=[4,7.7,10.9,14.8,18.8,21.85,24.28,26.15,27.41,28];
 const [,driver,hunter]=paceCards[story.pace];
 const pace=story.pace;
 const extras=shuffled(entries.filter(e=>e.role<0));
 const pressure=pickOne([.74,.86,.98,1.1]),speedShift=.35*(Math.random()-.5);
 const raceSwing=Math.random()*1.25-.625;
 const distance=()=>Math.random()*2-1;
 const escape=id==='lead'||id==='late'||id==='wide';
 // Separate pace, running line, and eventual placing. Keep the outcome
 // from raceStory, including ties. A closer can sit in behind until the run home.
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
   const flash=k===0&&[2,3,5,8,10].includes(pace)&&id!=='lead';
   let line;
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
   const end=3.7-e.deficit;
   if(k>=0){
     // Stagger the pursuit, midfield, and trailers. Nearby horses share
     // a slipstream, but have separate kicks and no common braking point.
     const seat=(k+.25+.5*Math.random())/extras.length;
     const target=(3.9-seat*15.4)*spread;
     const recover=between(target,end,.40);
     const slots=[.28,.78,.98,1,1,.95,.9];
     const changes=[.44,.70,.81,.92,.85,.72,.55];
     line=line.map((v,j)=>slots[j]*target+v*changes[j]+.31*distance());
     if(flash)line=[1.91,4.28,5.18,4.9,pace===10?4.36:2.94,1.65,.51];
     if(id==='lead')line=line.map((v,j)=>Math.min(v,[1.6,3.0,3.52,3.46,3.25,3.14,2.52][j]));
     line[4]=between(line[4],recover,.3);
     line[5]=between(line[5],end,.37);
     line[6]=between(line[6],end,.7);
     line.push(between(line[6],end,.7));
     line.push(between(line[7],end,.8));
   }else{
     // Let a lone pacemaker clear the chasing group, or let a late
     // challenger save ground behind it and accelerate on the run home.
     line=line.map((v,j)=>v*[1,1.35,1.52,1.50,1.39,1.20,1.03,1][j]);
     const incoming=story.outside&&e.no===winner.no;
     const late=escape&&e.role===1;
     const close=incoming?3.38:late?3.49:escape?3.79:between(line[7],3.7,.39);
     line.push(close+distance()*.03);
   }
   e.first=id==='lead'&&drive?2.13:Math.max(-3.32,Math.min(id==='lead'?1.78:2.13,line[0]));
   line[0]=e.first;
   e.release=1.502+.044*Math.random()+.008*(2.13-e.first);
   e.route=distance()*.53;
   e.charging=(id==='wide'&&e.no===16)||(e.role>=0&&line[3]<-.8);
   line.push(end);
   const knots=times.map((t,j)=>t+(j===0||j===9?0:j===8?.086*distance():raceSwing*.44+speedShift+.195*distance()));
   const v=knots.map((t,i)=>i?(line[i]-line[i-1])/(t-knots[i-1]):0);
   const m=v.map((a,i)=>i>0&&i<9&&a*v[i+1]>0?2*a*v[i+1]/(a+v[i+1]):0);
   e.path={line,knots,m};
 }
 function lead(e,t){
   const {line,knots,m}=e.path;
   if(t>=28)return line[9];
   let j=0;
   while(t>knots[j+1])j++;
   const span=knots[j+1]-knots[j],u=(t-knots[j])/span;
   const a=span*m[j],b=span*m[j+1],d=line[j+1]-line[j];
   return line[j]+u*(a+u*(3*d-2*a-b+u*(a+b-2*d)));
 }
 // Precompute a metre-space path for the entire group. Neighbours
 // sharing a stretch of turf must retain a clear corridor; horses several
 // lengths apart can tuck in behind the very same runner. Look ahead so a
 // change of line begins BEFORE drawing level. No contact solver in draw().
 const hz=8,steps=(28-4)*hz;
 const rows=[],ahead=1.08,dolly=2.82;
 // A full stride extends from the tail at -2.17 to the nose at +1.89.
 // The tightest inside line shortens the arc by 15 percent. Keep the
 // entire lateral corridor until even that shorter arc clears both horses.
 const guard=(i,j,d)=>min(1.04*(j-i),1.24)*smooth((6.22-d)/1.30);
 const closest=(a,b)=>a*b<0?0:min(abs(a),abs(b));
 const offsets=t=>entries.map(e=>lead(e,min(28,max(4,t))));
 for(let q=0;q<=steps;q++){
   const t=4+q/hz,start=smooth((t-4)/5.35),exit=smooth((t-17.8)/7.3);
   const approach=start*(1-exit),drift=smooth((t-12)/6.75)*(1-smooth((t-19)/5.5));
   const side=entries.map(e=>between(e.lane*1.04,e.lane*lineWidth+bias+e.route,approach)
     +(e.charging?(e.no===16?3.85:1.65):0)*drift);
   const lo=offsets(t-ahead),now=offsets(t),hi=offsets(t+ahead);
   const need=[];
   for(let i=0;i<15;i++)for(let j=i+1;j<16;j++){
     const d=now[i]-now[j];
     const clearance=guard(i,j,min(closest(d,lo[i]-lo[j]),closest(d,hi[i]-hi[j])));
     if(clearance>0)need.push([i,j,clearance]);
   }
   // Project only overlapping neighbours apart, preserving their order.
   // These constraints always admit the original gate pitch as a solution.
   for(let m=0;m<6;m++){
     let slack=0;
     for(let h=0;h<need.length;h++){
       const [i,j,limit]=need[m%2?h:need.length-1-h];
       const diff=limit+side[i]-side[j];
       if(diff<=0)continue;
       slack=max(diff,slack);
       const half=min(diff,max(diff*.5,diff+side[j]-7.8),side[i]+7.8);
       side[i]-=half;side[j]=min(7.8,side[j]+diff-half);
     }
     if(slack<.001)break;
   }
   // The links are ordered by the starting stall. A final directed pass
   // meets every hard clearance even for a long chain beside the rail.
   for(let j=0;j<16;j++)side[j]=max(-7.8,min(side[j],7.8));
   for(const [i,j,limit] of need)side[j]=max(side[j],side[i]+limit);
   const overflow=max(0,max(...side)-7.8);
   if(overflow>0){
     for(let j=0;j<16;j++)side[j]=min(side[j],7.8);
     for(let k=need.length-1;k>=0;k--){
       const [i,j,limit]=need[k];side[i]=min(side[i],side[j]-limit);
     }
   }
   rows.push(side);
 }
 const atRow=q=>max(0,min(steps,q));
 for(const e of entries){
   const y=e.no-1,tracks=e.tracks=new Float64Array(steps+1),extra=e.extra=new Float64Array(steps+1);
   let prev=0;
   for(let q=0;q<=steps;q++){
     // Binomial-like smoothing across time, then cubic sub-frame sampling.
     let sum=0;
     for(let j=-8;j<=8;j++)sum+=rows[atRow(q+j)][y]*(1+cos(j*PI/9));
     tracks[q]=sum/18;
     const u=bound(((4+q/hz-9)*16+lead(e,4+q/hz)+dolly)/160);
     if(q>0)extra[q]=extra[q-1]+PI*(u-prev)*(tracks[q-1]+tracks[q])*.5;
     prev=u;
   }
 }
 function sample(list,t){
   const u=(t-4)*hz,i=Math.floor(u);
   if(i>=steps)return list[steps];
   const f=u-i,v=list[i],d=list[i+1]-v,a=.5*(list[i+1]-list[atRow(i-1)]),b=.5*(list[atRow(i+2)]-v);
   return v+f*(a+f*(3*d-2*a-b+f*(a+b-2*d)));
 }
 // Use a common linear lens across the field. Squeezing the two edges
 // independently made a trailing forefoot appear inside the next horse.
 // A second pass reserves space in screen depth for high-reaching feet.
 // The order stays fixed even when two runners exchange the lead.
 const view=[],lens=[],centre=[],lanesY=entries.map(()=>[]);
 const wideScale=i=>52+.83*i;
 const spanY=611;
 for(let q=0;q<=steps;q++){
   const gaps=offsets(4+q/hz),low=min(...gaps),high=max(...gaps);
   const px=min(97,826/max(1,high-low)),feet=[0];
   for(let j=1;j<16;j++){
     let y=feet[j-1]+17;
     for(let i=max(0,j-7);i<j;i++){
       const dx=(gaps[j]-gaps[i])*px;
       const size=(wideScale(j)+wideScale(i))*.5;
       const d=abs(dx)/size;
       const risk=smooth((d-.40)/.51)*smooth((3.69-d)/.6);
       const clearance=dx>0?1.82:.74;
       y=max(y,feet[i]+size*max(.42*smooth((3.7-d)/.8),clearance*risk));
     }
     feet.push(y);
   }
   const fit=min(1,spanY/feet[15]),rest=max(0,spanY-feet[15]);
   view[q]={px,x:(low+high)*.5,feet:feet.map((y,i)=>y*fit+rest*i/15)};
 }
 // Filter the framing in race time, before rendering. Lookup is a cubic
 // interpolation, independent of refresh rate or dropped display frames.
 for(let q=0;q<=steps;q++){
   let x=0,z=0;
   const row=Array(16).fill(0);
   for(let a=-8;a<=8;a++){
     const v=view[atRow(q+a)],w=(1+cos(a*PI/9))/18;
     x+=v.x*w;z+=v.px*w;
     for(let i=0;i<16;i++)row[i]+=v.feet[i]*w;
   }
   centre.push(x);lens.push(z);
   for(let i=0;i<16;i++)lanesY[i].push(row[i]);
 }
 function gate(e,t){
  // The movie dolly has a fixed position. Integrate each runner separately
  // so a powerful first jump actually gains on the lens, even at 30 Hz.
  const push=smooth((t+.42)/2.36),d=Math.max(0,t-1.53),r=smooth(d/2.65),travel=3.27*d*d;
  const camX=39.15-2.83*push+travel-r*1.6+1.69*(1-smooth((d-1.2)/1.27));
  const camY=3.86-.53*push+4.76*r,f=1080*1.748*(1+.06*r);
  const h=1920*(.614+.012*push+.031*r)-camY*f/(camX-travel+1.82*r);
  const dt=Math.max(0,t-e.release),dur=4-e.release;
  const drive=v=>16.45*(v-.965*(1-Math.exp(-v/.965)));
  const dist=drive(dt)+(26.02+e.first-drive(dur))*smooth(dt/dur);
  const depth=camX+1.82-dist,s=f/depth;
  const offset=e.lane*between(1.225,.93,smooth((d-.48)/1.99));
  const run=smooth(dt/.205);
  // Short steps at the break, full stride by the end of the tracking shot.
  const beats=v=>v-.11*(1-Math.exp(-v/.44));
  const phase=e.phase0+e.freq*(beats(dt)-beats(dur));
  // The camera sees the front uprights and an inner bracing post 1.78m back.
  // Keep the helmet and head centred between them. Blend to full parallax
  // per horse as its shoulders cross the threshold and the leaves swing clear.
  const held=1-smooth((dist-.04)/1.98);
  const opening=540-offset*f/(camX+.91), gateNoX=540-offset*f/(camX-.12);
  const x=between(540-offset*s,opening+s*.035,held);
  const y=h+camY*s, angle=-PI/2-atan(offset/depth)*(1-.93*held);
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
  const yaw=(fair(t-9)-fair(t-19))*PI*.1+arc*.155+high*.791;
  const height=11.47+13.45*high,dist=27.5+3.5*arc;
  let lens=1920*.794*(1-.055*wide-.111*high);
  const pitch=atan(height/dist)-atan(.154*1920/lens);
  const u=smooth((t-10.7)/3.51)*smooth((18.6-t)/3.31);
  lens*=dist/(cos(pitch)*dist+sin(pitch)*height)*(.945+.305*u);
  return {s,aim,yaw,height,dist,lens,mx:1080*(.5+.086*high-u*.081),my:1920*.637-lens*height/dist};
 }
 function actor(e,t,c){
  if(t<4)return gate(e,t);
  const gap=lead(e,t),lane=sample(e.tracks,t);
  const phase=e.phase0+((t-4)*16+gap-e.first+sample(e.extra,t))*e.freq/16;
  if(c){
   // The dolly centres on midfield. Account for the longer line of
   // runners along the master film's fixed camera path.
   const slip=c.s+gap+dolly;
   const [wx,wy]=radius(slip,lane);
   const dx=wx-c.aim[0],dy=wy-c.aim[1],cs=cos(c.yaw),sn=sin(c.yaw);
   const side=dx*sn-dy*cs,depth=c.dist+dx*cs+dy*sn,m=c.lens/depth;
   // Tangent at this horse's own distance, eased through each transition.
   // Steering includes the lateral velocity, not just the camera's yaw.
   const eased=v=>v<=-7?0:v>=7?v:(v+7)**2/28;
   const turn=(eased(slip)-eased(slip-160))/160;
   const steer=atan((sample(e.tracks,t+.3)-sample(e.tracks,t-.3))/9.6);
   const angle=PI/2-c.yaw+turn*PI+atan(side/depth)+steer;
   return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,x:c.mx+side*m,y:c.my+c.height*m,s:m*.985,angle,elev:atan(c.height/depth),
    depth,phase,run:1,lead:gap,lean:.14*smooth((slip+3)/19)*smooth((163-slip)/19)};
  }
  const zoom=1+.77*smooth((t-25.84)/3.43),focus=smooth((t-25.64)/2.16);
  const y0=.625+sample(lanesY[e.no-1],t)/1920;
  const y1=e.finishLane;
  const laneY=between(y0,y1,focus);
  const y=1920*(.805+(laneY-.805)*zoom);
  const closeScale=lanes.length===4?.70:lanes.length===3?.74:.76;
  const photoScale=1920*(laneY-.282)/11.47*zoom*between(.824+.176*smooth((t-23.35)/2.5),closeScale,focus);
  const s=between(wideScale(e.no-1),photoScale,smooth((t-24.4)/2.7));
  const trackX=540+(gap-sample(centre,t))*sample(lens,t);
  const x=between(trackX,540+s*(gap-5.554),smooth((t-25.0)/2.06));
  return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,x,y,s,angle:0,elev:atan((laneY-.282)/.89),depth:23-e.no,phase,run:1,lead:gap};
 }
 const last=winners.map(e=>actor(e,30,null));
 function solo(t,e,j){
  const pair=winners.length>1;
  if(t<38){
    const u=t-30,a=bound(u/7),m=smooth(u/5.2),dist=14.5*u-8.2*(7*a*a*a*(1-.5*a)+Math.max(0,u-7));
    return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,x:1080*((pair?.257+.48*j:.45)+.022*m+.005*sin(2.1*u+j)),y:1920*(pair?.726+.087*m-.054*j:between(.754,.877,m)),
     s:1920*(pair?between(.119,.142,m):between(.189,.273,m)),angle:PI/2-between(pair?.255:.49,pair?.165:.35,m)+.029*sin(.85*u),
     elev:.292-.076*m,phase:last[j].phase+dist*e.freq/16,run:1-.16*m,depth:j};
  }
  if(pair)return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,x:264+427*j,y:1294+j*37,s:141,angle:-.475,elev:.105,phase:(t-38)*.15+j*.24,run:0,depth:2-j};
  return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,x:474,y:1335,s:282,angle:-.475,elev:.125,phase:(t-38)*.15,run:0,depth:1};
 }
 function at(t,lightweight=false){
  const camera=t>=8&&t<20?bendCamera(t):null;
  const pack=t>=30?winners.map((e,j)=>solo(t,e,j)):entries.map(e=>actor(e,t,camera));
  const mine=pack.find(e=>e.no===race.n);
  let rank=t>=28?entries[race.n-1].rank+1:1;
  for(const e of pack){
    if(t<28&&e.lead>mine.lead)rank++;
    e.phase-=Math.floor(e.phase);
    if(t>=25.1&&t<30){
      e.x+=e.s*(1.854-noseReach(e,t,lightweight))*smooth((t-25.1)/1.9);
      // Use a single horizontal scale for the photo finish, even though
      // lanes nearer the camera have a larger projected body size.
      e.x+=(e.s-115)*(3.7-e.lead)*smooth((t-27.25)/.75);
    }
  }
  if(t<4||camera||t>=30)pack.sort((a,b)=>b.depth-a.depth);
  return {pack,mine,rank};
 }
 function leaderAt(t){return entries.reduce((a,b)=>lead(a,t)>lead(b,t)?a:b).no}
 const calls=[6.4,12,17.2].map(leaderAt);
 return {at,winner,winners,entries,results,player:entries[race.n-1],story,calls};
}
