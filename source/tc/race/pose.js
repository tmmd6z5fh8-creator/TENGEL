// Rest-space skin matrices for the 17-joint TENGER stage-five mesh.
// +Z = direction of travel. Each basis includes its inverse bind offset.
var horsePose = (function(){
  const TAU=2*Math.PI, sin=Math.sin, cos=Math.cos;
  // Pivots (z,y). This GLB's bind joints are axes-aligned translations.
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
  // Ground-relative keyframes: cycle, toe depth from shoulder/hip,
  // sole clearance, pastern rotation (radians), upper-joint glide.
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
  // Cubic splines with a fixed linear sweep during support, matching the
  // speed of the turf. The airborne arc joins with zero vertical velocity.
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
  // Both the gait and the chase audio use the instant each sole touches turf.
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
    // A long reach and a soft, delayed nod complement torso rotation.
    const nz=bz(...rest[1]),ny=by(...rest[1]);
    const neck=pitch+r*(-.325+.087*cos(w-.87))+idle*.035*sin(breeze);
    matrix(out,1,nz,ny,neck);
    // Counter the baked leftward head turn. Raw muzzle x=-.223, posed x≈0.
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
    // Four independent feet. Hind pair strikes first, then fore pair, then
    // suspension. Fit two-link chains to the hooves with opposing flexion.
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
      // Additional scapular/stifle travel at maximum reach, instead of stretching shin bones.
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
