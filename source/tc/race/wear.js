// TENGER • bridle, tack and rider. Positions follow the original horse skin
// matrices in metres. Local +Z runs toward the nose, +Y is vertical.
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
 // Head pieces are fitted to the mesh in its unturned reference frame.
 function H(z,y,x=0){
   const l=z-.98059,x0=x-.017;
   return bone(32,.98059+.8688*l+.4952*x0,y,.8688*x0-.4952*l);
 }
 function N(z,y,x=0){return bone(16,z,y,x)}
 // Sweep a shaped cross section along a segment with optional stripe rows.

 // Reuse ring storage for every mesh. A loft emits triangles eagerly;
 // no subsequent component holds references to these vertices.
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
   // Saddlecloth shaped over the withers, contrasting rolled binding.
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
     // Girth, roller buckle, and dark leather saddle flap.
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
     // Breastplate straps meet at a central brass boss.
     const plate=[B(.05,1.579,.22*s),B(.265,1.393,.348*s),B(.48,1.271,.287*s),B(.619,1.201,.154*s),B(.653,1.191,0)];
     panel(plate,0,.057,0,brown);
     tube(plate.map(p=>add(p,[.003*s,.024,.006])),.009,edge,4);
     if(full){
       tube(plate.map(p=>add(p,[.006*s,-.015,.005])),.006,tan,4);
       ring(plate[2],.038,gold);
     }
   }
   oval(B(.652,1.19,0),.025,.049,.048,gold,7);
   // Curved seat, raised cantle and padded pommel.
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
   // Reins travel from the moving bit, around the neck, to the gloves.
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
 // The head and the peak of the helmet point along the rider's gaze.
 function hat(head,cap,accent,dir,complexion){
   const up=[0,dir[2],-dir[1]],face=(z,y,x=0)=>off(off(add(head,[x,0,0]),dir,z),up,y);
   const n=full?16:8;
   // A tapered jaw, cheekbones and a visor casting a shadow across the brow.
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
     // Curved wraparound goggle shell, sunlit upper glass, dark lower glass.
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
   // Thin dark underbrim under a short curved silk-covered peak.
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
   // Keep the pelvis free of the saddle. The jockey absorbs the vertical
   // travel through bent knees and maintains a more stable line of sight.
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
     // Short racing irons: ankle pivots on the tread, with the heel down.
     const ankle=B(-.06-.023*r*cyc,1.285-.123*relax,.378*s);
     const dy=ankle[1]-thigh[1],dz=ankle[2]-thigh[2],dist=sqrt(dy*dy+dz*dz);
     const along=(dist*dist+.419*.419-.375*.375)/(2*dist),bend=sqrt(max(.0009,.419*.419-along*along));
     const knee=[.326*s,thigh[1]+(dy*along+dz*bend)/dist,thigh[2]+(dz*along-dy*bend)/dist];
     const top=mix(knee,ankle,.156);
     // Round off the upper leg into the seat of the breeches. The
     // proximal end is visible from the rear, even in a full crouch.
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
   // Curved aerodynamic back. Narrow alternating rows give the jacket
   // creases where it catches against the belt and shoulder blades.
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
