// The 1254px illustration doubles as a sprite sheet: all eight paper
// colours come from the very same facets visible before the draw.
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
 // The second green ball starts inside the dispenser. Everything else
 // occupies its illustrated position as the blower starts.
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
 // Rebuild the refracted sky, rails and brass spindle BEHIND the moving
 // paper spheres. The opaque window plate hides the printed ones completely.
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
 // Fixed small physics steps keep the collisions stable even on a slower
 // phone. A tangential jet under the balls, gravity and elastic reflections
 // at the glass wall keep the movement inside the drum.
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
// One set of SVG objects per reveal. Animate only transforms and opacity so
// the decorative game board and the number paths stay intact on mobile.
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
  // Only animate foil during its flight, not before launch or off the stage.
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
    // Foil strips and sparks take different ballistic paths from the rim.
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
