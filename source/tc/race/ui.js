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
// Names arrive as plain text from the host. Escape once, at the SVG boundary.
const escapeText=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const nameLength=t=>Array.from(t).length;
function txt(x,y,t,size,fill=ivory,font=serif,anchor="middle",stroke="none",sw=0,letter=0,width=0){
 const fit=width?' textLength="'+width+'" lengthAdjust="spacingAndGlyphs"':'';
 return '<text x="'+x+'" y="'+y+'" font-family="'+font+'" font-size="'+size+'" font-weight="bold" text-anchor="'+anchor+'" stroke="'+stroke+'" stroke-width="'+sw+'" paint-order="stroke fill" fill="'+fill+'" letter-spacing="'+letter+'"'+fit+'>'+escapeText(t)+'</text>';
}
// Keep long names intact, including joined emoji. Measure only when a roster
// or panel is rebuilt, never in the race or lottery animation loop.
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

// Folded card corners and foil leaves share one set of planes throughout the draw.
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
 // Paired pleats along the branch, with a single upright folded tip.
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
 // Thin asanoha lines follow the folds of the paper, without a noise filter.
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
 // Wide planes at the edges leave the name, series strip and grid unobstructed.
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
// These lining figures share the same ink box (y = 0 … 100) and are
// centred as a group. Their baselines do not depend on a device font.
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
 // Move the crest beside the skill tab to free the full line below it.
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
 // The gate colour is printed on a cuff folded around the dark green card.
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
  // The ribbon ends are folded under the front face, keeping the lettering clear.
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
 // An accordion-fold foil rosette encircles the centred numerals.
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
// vs（馬バトル・第4.330版）：{ no：相手の 馬番, won：自分の 勝ち, foeRank：相手の 着順 }。相手の 馬は 赤い 行
function list(n,order,results,round,receipt,vs) {
 let s=rect(0,0,1080,1920,0,'#00251f')+rect(0,0,1080,1920,0,'url(#velvet)')+'<g opacity=".12">'+rect(0,0,1080,1920,0,'url(#engrave)')+'</g>';
 s+=cut(22,24,1036,1872,35,'none',gold,6)+cut(35,37,1010,1846,33,'none','#fada83',1.7);
 const title=vs?round.name:'第'+round.number+'戦　'+round.name;
 s+=pair(540,Math.min(384,title.length*24+32),99,.49)+rich(540,115,title,46,'url(#type)',serif,'#14281e',1,2);
 s+=rich(540,205,results?'レース結果':'出走表',72,ivory,serif,'#0e241f',6,3);
 const same=results&&results.results.filter(p=>p.rank===results.player.rank).length>1;
 const mine=frameOf(n)+'枠 '+n+'番';
 // 「あなた」「相手」の 色の 見本つきの 1行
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
