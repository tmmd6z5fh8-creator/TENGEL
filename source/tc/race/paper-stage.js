// The podium and light paper fragments live beneath both horse renderers.
// All animation is a pure function of the race clock, including after pause.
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
    // Two faces of each paper flake turn in the air. Keep the lowest part
    // clear around the number on the front of the podium.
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
  // The leading fold is slightly ahead of the movie's former transition.
  // After 38s only the new stage is underneath. Use the very same edge for
  // masking WebGL riders, sprite riders and shadows.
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
  // The ribbon expands downwards for a dead heat. Its lower corners clear
  // the highest point of the helmet throughout the winner's idle animation.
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
