const TC_PANEL_CSS = "#trainingPanel {\n--tr-forest:#004838;\n--tr-foil:linear-gradient(125deg,#c98629,#fff2ae 19%,#b8741b 42%,#fdd776 69%,#a15810 90%,#ffe496);\n--tr-cream:#fffaec;\n--tr-mincho:\"Noto Serif CJK JP\",\"Hiragino Mincho ProN\",\"Yu Mincho\",serif;\nwidth:min(94vw,28rem);max-width:98vw;max-height:94vh;\nmax-height:calc(96dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));\nmargin:auto;padding:3px;border:0;border-radius:.55rem;color:#432310;\nbackground:var(--tr-foil);box-shadow:0 1rem 4rem #001b19b8;\ncontainer-type:inline-size;overflow:hidden;color-scheme:light;\nfont-family:\"Noto Sans CJK JP\",\"Hiragino Kaku Gothic ProN\",system-ui,sans-serif;\n-webkit-text-size-adjust:none;text-size-adjust:none;\n}\n#trainingPanel[open]{display:flex;flex-direction:column}\n#trainingPanel::backdrop {background:#001f1ace;backdrop-filter:blur(3px)}\n#trainingPanel :is(h2,h3,h4,p,ul,dl,dd) {margin:0;padding:0}\n#trainingPanel button {\nposition:static;inset:auto;z-index:auto;width:auto;height:auto;min-width:0;\nmargin:0;padding:0;box-shadow:none;border:none;border-radius:0;\ncolor:inherit;background:none;font:inherit;touch-action:manipulation;\n}\n#trainingPanel button:focus-visible,#trainingPanel summary:focus-visible {\noutline:.58cqw solid #2b77dd;outline-offset:-.6cqw;\n}\n#trainingPanel button:active:enabled {transform:none;filter:brightness(1.1)}\n#trainingPanel header,#trainingPanel footer {\nflex:none;display:flex;align-items:center;justify-content:center;\nbackground:linear-gradient(133deg,#dfa746 0 3%,#ffe497 3% 5%,transparent 5% 100%),\nlinear-gradient(-133deg,#af641d 0 3%,#ffd067 3% 5%,transparent 5% 100%),\nlinear-gradient(31deg,#067a52 0 13%,#ffffff0e 13% 23%,transparent 23% 100%),\nlinear-gradient(-31deg,#03543b 0 13%,#001c251f 13% 23%,transparent 23% 100%),\nlinear-gradient(125deg,#085c3c,#003929);\nfont-family:var(--tr-mincho);color:#fff9d7;\n}\n#trainingPanel header {gap:12cqw;min-height:14.3cqw;border-bottom:.6cqw solid #e2ad46;border-radius:.36rem .36rem 0 0}\n#trainingPanel h2 {font-size:6.4cqw;letter-spacing:.19em;text-indent:.19em;line-height:1.2;text-shadow:0 .6cqw #001916}\n#trainingPanel header svg {width:7.2cqw;height:7.2cqw;filter:drop-shadow(0 .6cqw .3cqw #002819)}\n#trainingPanel .tr-page {\nmin-height:0;overflow:auto;overscroll-behavior:contain;padding:3cqw 3.5cqw;\nfont-size:3.65cqw;line-height:1.38;font-weight:600;scrollbar-width:thin;\nbackground:linear-gradient(138deg,#daa65433 0 5%,transparent 5%),\nlinear-gradient(-141deg,#ffedbf 0 4%,transparent 4%),\nradial-gradient(ellipse at 50% 24%,#fffef6,#fff3d9 80%,#f6dda8);\n}\n#trainingPanel .tr-draw {\nbackground:#fffaf1d4;border-radius:1.2cqw;overflow:hidden;\nborder:.35cqw solid #cb995c;margin-bottom:2.2cqw;\n}\n#trainingPanel .tr-draw h3 {display:flex;align-items:center;justify-content:space-between;\nbackground:linear-gradient(120deg,#077357 0 40%,#005442 40% 100%);\ncolor:#ffefba;padding:1.45cqw 3.4cqw;font:700 4.1cqw/1.16 var(--tr-mincho)}\n#trainingPanel .tr-draw strong {font-size:4.6cqw;color:white}\n#trainingPanel .tr-draw ul {list-style:none;padding:.7cqw 3.4cqw}\n#trainingPanel .tr-draw li {display:flex;align-items:center;justify-content:space-between;padding:.72cqw 0}\n#trainingPanel .tr-draw li+li {border-top:1px solid #e8d4b4}\n#trainingPanel .tr-draw b {color:#775f4b;font-size:3.55cqw}\n#trainingPanel .tr-draw b.tr-active {color:#ac1d1a}\n#trainingPanel .tr-meters {--style:13cqw;--gates:15.6cqw;--rate:14.5cqw}\n#trainingPanel .tr-meters h3,#trainingPanel .tr-meter {\ndisplay:grid;align-items:center;text-align:center;\ngrid-template-columns:var(--style) var(--gates) 1fr var(--rate);\n}\n#trainingPanel .tr-meters h3 {\ncolor:#845124;line-height:1.1;font-size:3.3cqw;font-weight:650;margin:1cqw 0 .65cqw;\n}\n#trainingPanel .tr-meter {min-height:10.4cqw;padding:.64cqw 0}\n#trainingPanel .tr-style {color:#542507;font:700 5cqw/1.2 var(--tr-mincho)}\n#trainingPanel .tr-frames {color:#785022;font-weight:700;font-size:3.43cqw;white-space:nowrap}\n#trainingPanel .tr-rate {font-size:4.1cqw;font-variant-numeric:tabular-nums;color:var(--tr-forest);font-weight:800}\n#trainingPanel .tr-match {background:#f9dc8e80;border-radius:1cqw;box-shadow:inset 0 0 0 .3cqw #dfb453}\n#trainingPanel .tr-match .tr-style {color:#a32a12}\n#trainingPanel .tr-scale {\ndisplay:grid;grid-template-columns:repeat(4,1fr);overflow:hidden;border:.32cqw solid #bd8435;border-radius:1.3cqw;\nbackground:linear-gradient(#ead2a5,#f7eacc);box-shadow:inset 0 .55cqw .85cqw #81521338,0 .33cqw white;\n}\n#trainingPanel .tr-scale i {height:6cqw}\n#trainingPanel .tr-scale > *+* {border-left:1px solid #ba8b4d9c}\n#trainingPanel .tr-scale .tr-fill {\ncolor:#fffae3;background:linear-gradient(139deg,#28ae83 0 28%,#0b8d69 28% 56%,#056b50 56% 82%,#005941 82%);\ntext-shadow:0 .25cqw #093b2f;\n}\n#trainingPanel .tr-counters {display:grid;grid-template-columns:1fr 1fr;gap:2.3cqw;\nborder-top:1px solid #c58f4c8a;margin:2.4cqw 0;padding-top:3cqw}\n#trainingPanel .tr-counter h4 {font:700 4cqw/1.25 var(--tr-mincho);color:var(--tr-forest);display:flex;\njustify-content:space-between;align-items:center}\n#trainingPanel .tr-counter h4 b {font:700 5.6cqw/1.1 Georgia,serif;color:#842412}\n#trainingPanel .tr-switch {color:#69401d;font-size:3.22cqw;display:flex;justify-content:space-between;\nalign-items:baseline;margin:1.1cqw 0 1.55cqw;white-space:nowrap}\n#trainingPanel .tr-switch span {font-weight:800;color:#005543;font-size:3.36cqw}\n#trainingPanel .tr-next {margin:.7cqw 0 0;text-align:right;color:#7a4b22;font-size:3.1cqw;font-weight:700;line-height:1.3}\n#trainingPanel details {margin-top:3cqw;border-top:1px solid #c48c466b}\n#trainingPanel summary {display:flex;justify-content:center;gap:2.4cqw;align-items:center;\nlist-style:none;cursor:pointer;min-height:9.5cqw;font-size:3.7cqw;color:var(--tr-forest)}\n#trainingPanel summary::-webkit-details-marker {display:none}\n#trainingPanel summary::after {content:'';width:1.75cqw;height:1.75cqw;border-right:.52cqw solid;\nborder-bottom:.52cqw solid;transform:translateY(-.43cqw) rotate(45deg)}\n#trainingPanel details[open] summary::after {transform:translateY(.5cqw) rotate(225deg)}\n#trainingPanel .tr-guide {font-size:3.74cqw;line-height:1.55;font-weight:500;margin:0 1cqw}\n#trainingPanel .tr-guide h4 {color:var(--tr-forest);font:700 4.2cqw/1.5 var(--tr-mincho);margin:3cqw 0 .6cqw}\n#trainingPanel .tr-guide dl {display:grid;grid-template-columns:repeat(3,1fr);font-size:3.25cqw;margin-top:1.5cqw;text-align:center}\n#trainingPanel .tr-guide dl div {background:#ffe6aa}\n#trainingPanel .tr-guide dl div+div {border-left:1px solid #e0b467}\n#trainingPanel .tr-guide dd {background:#fff9ec;color:var(--tr-forest);font-weight:700;font-size:4cqw}\n#trainingPanel .tr-guide table {width:100%;text-align:center;border-collapse:collapse;font-size:3.5cqw;margin:2cqw 0}\n#trainingPanel .tr-guide :is(th,td) {padding:.77cqw .4cqw;border:1px solid #ddb77a;background:#fff9ec}\n#trainingPanel .tr-guide th {background:#ffe6aa}\n#trainingPanel .tr-guide td {color:var(--tr-forest);font-weight:700}\n#trainingPanel footer {padding:2.6cqw 0;border-radius:0 0 .36rem .36rem;\nborder-top:.66cqw solid #c48738;background:#003f31}\n#trainingPanel .tr-close {width:53%;min-height:max(39px,11.45cqw);border-radius:1.4cqw;\nfont:700 4.8cqw/1 var(--tr-mincho);letter-spacing:.13em;text-indent:.13em;\nborder:.51cqw solid #ffdc83;color:#fffbe4;background:\nlinear-gradient(135deg,#26865a 0 9%,transparent 9% 100%),\nlinear-gradient(-44deg,#026047 0 10%,transparent 10% 100%),\nlinear-gradient(145deg,#0b7855,#004334);\nbox-shadow:inset 0 0 0 .42cqw #003e31,0 .7cqw #002319;\n}\n@media (max-height:445px) {\n#trainingPanel header {min-height:10cqw}\n#trainingPanel h2 {font-size:5.4cqw}\n#trainingPanel footer {padding:1.5cqw 0}\n#trainingPanel .tr-close {min-height:9cqw}\n}\n#trainingPanel .tr-counter h4 b{font-size:4.8cqw}";




(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

  
  const M = {
    id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    mul: (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
    tr: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
    rz: a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    ry: a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
    rx: a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
    sc: (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  };

  const VS = [
    'attribute vec3 aPos;attribute vec4 aCol,aNrm;attribute float aBone,aBone2,aBw,aCv;attribute vec2 aUV;uniform float uBlend;',       
    'uniform mat4 uB[18];uniform mat4 uV;uniform mat3 uR;uniform vec4 uP;uniform vec4 uEm;',     
    'varying vec3 vN;varying vec4 vC;varying vec3 vW;varying vec2 vUV;varying vec3 vR0,vR1,vR2;varying vec4 vP;varying float vAo,vCv,vB;',
    'void main(){float bw=aBw*uBlend;mat4 B=uB[int(aBone+0.5)]*(1.0-bw)+uB[int(aBone2+0.5)]*bw;vec4 w=B*vec4(aPos,1.0);vec4 q=uV*w;mat3 RB=uR*mat3(B);',
    '  gl_Position=vec4(uP.x+q.x,uP.y+q.y,0.5-q.z*uP.z,1.0);vN=RB*aNrm.xyz;vAo=aNrm.w;vCv=aCv*2.0-1.0;vB=aBone;vC=aCol;vW=w.xyz;vUV=aUV;vR0=RB[0];vR1=RB[1];vR2=RB[2];vP=vec4(aPos-uEm.xyz,abs(aBone-uEm.w)<0.5?1.0:0.0);}'].join('\n');
  const FS = [
    'precision highp float;varying vec3 vN;varying vec4 vC;varying vec3 vW;varying vec2 vUV;varying vec3 vR0,vR1,vR2;varying vec4 vP;varying float vAo,vCv,vB;',
    'uniform vec3 uSun,uSunC,uAmb,uFill;uniform float uA,uTexOn,uNrmOn,uLift;uniform sampler2D uTex,uNrm;',
    'uniform vec3 uSky,uGnd;uniform float uAoOn,uSm,uGrain,uCv,uDbg;',      
    'uniform vec3 uE0,uE1,uGc;uniform vec2 uGr;',       
    'uniform vec3 uFix;',      
    'float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}',
    'float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);',       
    '  return mix(mix(mix(h(i),h(i+vec3(1.0,0.0,0.0)),f.x),mix(h(i+vec3(0.0,1.0,0.0)),h(i+vec3(1.0,1.0,0.0)),f.x),f.y),',
    '    mix(mix(h(i+vec3(0.0,0.0,1.0)),h(i+vec3(1.0,0.0,1.0)),f.x),mix(h(i+vec3(0.0,1.0,1.0)),h(i+vec3(1.0,1.0,1.0)),f.x),f.y),f.z);}',
    'void main(){vec3 n=normalize(vN);bool bk=!gl_FrontFacing;float fx=uFix.z*vC.a;',      
    '  if(uNrmOn>0.5){vec3 nm=normalize(mat3(vR0,vR1,vR2)*(texture2D(uNrm,vUV).xyz*2.0-1.0));',     
    '    float sl=length(vN);vec3 ns=vN/max(sl,0.0001);float dn=dot(nm,ns),ok=step(0.5,sl);float k=uSm*ok*smoothstep(0.0,0.35,dn);',      
    '    k=max(k,ok*max(fx,uFix.y*(1.0-smoothstep(-0.5,-0.2,dn))));n=normalize(mix(nm,ns,k));}',      
    '  else if(bk)n=-n;',
    '  float av=vAo,cv=vCv;if(uFix.x>0.5&&bk&&n.z<0.0){n=-n;av=max(av,0.72);cv=-cv;}',      
                                                                                           
    '  float ds=dot(n,uSun);float d=mix(max(ds,0.0),max((ds+0.3)/1.3,0.0),0.55);',       
    '  float ao=uAoOn>0.5?mix(1.0,clamp(av,0.0,1.0),0.55):1.0;float gc=mix(0.8,1.0,smoothstep(0.0,0.42,vW.y));',      
    '  vec3 hemi=mix(uGnd,uSky,0.5+0.5*n.y);',      
    '  float rim=uTexOn>0.5?pow(1.0-abs(n.z),3.0)*0.16:pow(1.0-abs(n.z),2.0)*0.12;',
    '  vec3 hv=normalize(uSun+vec3(0.0,0.0,1.0));float sp=uTexOn>0.5?pow(max(dot(n,hv),0.0),24.0)*0.14:0.0;',      
    '  vec3 base=uTexOn>0.5?mix(texture2D(uTex,vUV).rgb,vC.rgb,fx):vC.rgb;',     
    '  float g=uTexOn>0.5?1.0+uGrain*((vn3(vP.xyz*38.0)-0.5)+0.7*(vn3(vP.xyz*8.0+7.0)-0.5)):0.97+0.06*h(floor(vW*90.0));',   
    '  vec3 fd=normalize(vec3(-uSun.x,0.25,0.65));float fl=uTexOn>0.5?max(dot(n,fd),0.0)*0.22:0.0;',      
    '  float kk=uTexOn>0.5?1.12:1.0;',
    '  vec3 tn=uTexOn>0.5?mix(vec3(1.0),base/max(max(base.r,base.g),max(base.b,0.04)),0.65):vec3(1.0);',      
    '  float cr=max(cv,0.0),cc=max(-cv,0.0);float fold=1.0+uCv*(0.55*cr*(0.45+0.55*d)-0.25*cc);',      
    '  vec3 hv2=normalize(uSun+vec3(0.0,0.0,1.0));float sh=uTexOn>0.5?pow(max(dot(n,hv2),0.0),6.0)*0.07*uSm:0.0;',      
    '  vec3 c=base*(hemi*ao*gc+uSunC*d*kk*mix(1.0,ao,0.3)*gc+fl*uFill*ao+uLift)*g*fold+(rim*0.5+sp+sh)*uSunC*tn*ao;',      
    '  if(uTexOn>0.5){float mx=max(c.r,max(c.g,c.b));if(mx>0.8)c*=(0.8+0.2*(1.0-exp((0.8-mx)*5.0)))/mx;}',      
    '  if(uGr.y>0.0){float e=min(length(vP.xyz-uE0),length(vP.xyz-uE1))/uGr.x;',       
    '    float gg=(1.0-smoothstep(0.55,1.35,e))*vP.w*uGr.y;float co=1.0-smoothstep(0.0,0.6,e);',
    '    c=mix(c,mix(uGc,vec3(1.0,0.98,0.94),co*0.6),clamp(gg,0.0,1.0));}',
    '  if(uDbg>0.5)c=vec3(fract(vB*0.37+0.1),fract(vB*0.61+0.3),fract(vB*0.83+0.5));',      
    '  gl_FragColor=vec4(c*uA,uA);}'].join('\n');
  const SVS = 'attribute vec2 p;uniform vec4 uE;varying vec2 v;void main(){v=p;gl_Position=vec4(uE.x+p.x*uE.z,uE.y+p.y*uE.w,0.0,1.0);}';
  const SFS = 'precision mediump float;varying vec2 v;uniform float uO;void main(){float r=length(v);float a=uO*(1.0-smoothstep(0.35,1.0,r));gl_FragColor=vec4(0.0,0.0,0.0,a);}';
  const GFS = 'precision mediump float;varying vec2 v;uniform vec3 uGc;uniform float uGk;void main(){float r=length(v);float a=exp(-r*r*5.0)*(1.0-smoothstep(0.75,1.0,r));float co=exp(-r*r*45.0);' +
    'vec3 c=uGc*a*1.15+vec3(1.0,0.97,0.92)*co*0.7;gl_FragColor=vec4(c*uGk,a*uGk*0.4);}';
  
  
  const PFS = 'precision mediump float;varying vec2 v;uniform sampler2D uT;uniform vec3 uTint;void main(){vec4 c=texture2D(uT,vec2(v.x*0.5+0.5,0.5-v.y*0.5));gl_FragColor=vec4(c.rgb*uTint*c.a,c.a);}';
  
  
  const RVS = 'attribute vec2 p;uniform vec4 uE;uniform vec4 uM;uniform vec2 uZ;varying vec2 v;void main(){v=p;gl_Position=vec4(uE.x+uM.x*p.x+uM.y*p.y,uE.y+uM.z*p.x+uM.w*p.y,uE.z+uZ.x*p.x+uZ.y*p.y,1.0);}';
  const TFS = 'precision mediump float;varying vec2 v;uniform sampler2D uT;uniform vec3 uTint;uniform float uA;void main(){vec4 c=texture2D(uT,vec2(v.x*0.5+0.5,0.5-v.y*0.5));gl_FragColor=vec4(c.rgb*uTint*c.a*uA,c.a*uA);}';
  const EYE_GLOW = { purple: [0.78, 0.36, 1.0], gold: [1.0, 0.78, 0.25] };

  
  
  
  
  const PROGS = typeof WeakMap === 'function' ? new WeakMap() : null;
  function prog(gl, vs, fs) {
    let m = PROGS && PROGS.get(gl); if (PROGS && !m) { m = new Map(); PROGS.set(gl, m); }
    const key = vs + '\u0000' + fs, got = m && m.get(key);
    if (got) return got;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    if (m) m.set(key, p);
    return p;
  }

  
  
  
  const bump = (x, p) => Math.pow(Math.max(0, Math.sin(Math.PI * clamp(x, 0, 1))), p);     
  function legAngles(ph, g, front, amp) {
    ph = ((ph % 1) + 1) % 1; amp = amp == null ? 1 : amp;
    const A = g.A * amp, lift = 0.4 + 0.6 * Math.min(1, amp);
    let u, k, f;
    if (ph < g.st) {                                  
      const x = ph / g.st;
      u = A - 2 * A * x;
      k = 0; f = 0;                                   
    } else {                                          
      const x = (ph - g.st) / (1 - g.st), m = -2 * A / g.st * (1 - g.st), x2 = x * x, x3 = x2 * x;
      u = -A + 2 * A * (3 * x2 - 2 * x3) + m * (2 * x3 - 3 * x2 + x);
      k = -g.K * lift * bump(x + 0.4 * x * (1 - x), 2);      
      f = -g.F * lift * bump(x + 0.6 * x * (1 - x), 2);      
    }
    if (!front) k *= 0.85;
    return [u, k, f];
  }
  const GAITS = {
    walk: { T: 1.3, st: 0.62, A: 0.22, K: 0.55, F: 0.45, ph: { HL: 0, FL: 0.25, HR: 0.5, FR: 0.75 }, bob: 0.012, pitch: 0.01, nod: 0.045 },      
    run: { T: 0.5, st: 0.38, A: 0.5, K: 1.3, F: 1.0, ph: { HL: 0, HR: 0.1, FL: 0.52, FR: 0.62 }, bob: 0.028, pitch: 0.045, nod: 0.12 },      
  };
  const DEEP_N = 0.22, DEEP_H = 0.1;                 
  const RUN_MIX = 0.83;                              
  const RUN_V = 7.5;                                  
  
  
  
  
  
  
  
  
  
  const WALK = {
    T: 0.98, stride: 1.65,
    touch: { HL: 0, FL: 0.258, HR: 0.5, FR: 0.758 },
    F: { beta: 0.70, piv: [-0.03, 1.45], c: -0.07, lift: 0.1, peak: 0.36, bo: 0.55, boLen: 0.12, land: 0.15, landLen: 0.10, flex: 1.35, fpeak: 0.3, bend: 1 },
    H: { beta: 0.73, piv: [-0.08, 1.36], c: -0.07, lift: 0.07, peak: 0.42, bo: 0.5, boLen: 0.12, land: 0.10, landLen: 0.08, flex: 0.8, fpeak: 0.32, bend: -1 },
    nod: 0.056, pitch: 0.0, roll: 0.027, tail: 0.14, drop: 0.036, slide: 0.16, neck: 0.15,
  };
  
  
  
  
  
  
  const RUN = {
    T: 0.55,
    touch: { HR: 0, HL: 0.07, FR: 0.32, FL: 0.47 },
    F: { beta: 0.29, c: 0.12, lift: 0.42, peak: 0.34, bo: 0.8, boLen: 0.1, land: 0.2, landLen: 0.1, flex: 2.6, fpeak: 0.3, bend: 1, back: 0.12, reach: 0.38 },
    H: { beta: 0.27, c: -0.06, lift: 0.24, peak: 0.55, bo: 0.7, boLen: 0.1, land: 0.12, landLen: 0.08, flex: 1.5, fpeak: 0.42, bend: -1, back: 0.38, reach: 0.12 },
    pitch: 0.07, nod: 0.16, bob: 0.03, drop: 0.05, slide: 0.16, tail: 0.25,
  };
  
  function walkOf(h) {
    if (h.walk) return h.walk;
    const hv = h.opt.heavy != null ? h.opt.heavy : ((h.opt.stage || 1) > 1.3 ? 1 : 0), W = JSON.parse(JSON.stringify(WALK));
    W.T *= 1 + 0.32 * hv; W.stride *= 1 + 0.06 * hv; W.nod *= 1 + 0.7 * hv; W.roll *= 1 + 1.4 * hv; W.neck += 0.08 * hv; W.drop += 0.012 * hv; W.tail *= 1 + 0.5 * hv;
    W.F.lift *= 1 - 0.3 * hv; W.H.lift *= 1 - 0.25 * hv; W.F.flex *= 1 - 0.2 * hv;
    W.T *= Math.pow(clamp(h.opt.stage || 1, 0.5, 1), 0.35);      
    W.heavy = hv; h.walk = W; return W;
  }
  
  function walkSpeed(h, e, w) {
    const W = walkOf(h), a = (0.5 + 0.5 * e) * (w == null ? 1 : w), c = 0.7 + 0.3 * e;
    return W.stride * a * c / W.T;
  }
  const rot2 = (a, v) => [Math.cos(a) * v[0] - Math.sin(a) * v[1], Math.sin(a) * v[0] + Math.cos(a) * v[1]];
  
  const peakBump = (x, pk) => { x = clamp(x, 0, 1); const p = 2.2, q = p * (1 - pk) / pk; return Math.pow(x, p) * Math.pow(1 - x, q) / (Math.pow(pk, p) * Math.pow(1 - pk, q)); };
  
  function ik2(P, Q, L1, L2, bend) {
    const dx = Q[0] - P[0], dy = Q[1] - P[1], d = Math.hypot(dx, dy), base = Math.atan2(dy, dx);
    const dm = clamp(d, Math.abs(L1 - L2) + 1e-6, (L1 + L2) * 0.999999);
    const A = Math.acos(clamp((L1 * L1 + dm * dm - L2 * L2) / (2 * L1 * dm), -1, 1));
    const a1 = base + bend * A, kx = P[0] + L1 * Math.cos(a1), ky = P[1] + L1 * Math.sin(a1);
    return { a1, a2: Math.atan2(Q[1] - ky, Q[0] - kx), short: d - (L1 + L2) };
  }
  
  function stanceFoot(lg, g, phi, A, S, xc0, gnd) {
    const xc = xc0 + S * (0.5 - phi / g.beta);        
    const bs = g.beta - g.boLen; let th = 0, pv = lg.cen;
    if (phi < g.landLen) { th = g.land * A * Math.pow(1 - phi / g.landLen, 2); pv = lg.heel; }        
    else if (phi > bs) { th = -g.bo * A * Math.pow((phi - bs) / g.boLen, 2); pv = lg.toe; }          
    const gx = xc + pv[0] - lg.cen[0], r = rot2(th, pv);
    return [[gx - r[0], gnd(gx) - r[1]], th];
  }
  
  
  const slideOf = (lg, Fp, m) => { const x = Math.hypot(Fp[0] - lg.P[0], Fp[1] - lg.P[1]) - (lg.L1 + lg.L2); return m * Math.tanh(x / m); };
  
  function walkLeg(lg, g, phi, A, S, gnd, msl) {
    const xc0 = lerp(lg.restC, lg.P[0] + lg.cen[0] + g.c, Math.min(1, A));       
    let Fp, th, sl; const stance = phi < g.beta;
    if (stance) { [Fp, th] = stanceFoot(lg, g, phi, A, S, xc0, gnd); sl = slideOf(lg, Fp, msl); }
    else {
      const s = (phi - g.beta) / (1 - g.beta), e = 1e-3, sw = 1 - g.beta;
      const [F0, t0] = stanceFoot(lg, g, g.beta - 1e-6, A, S, xc0, gnd), [F0b] = stanceFoot(lg, g, g.beta - e, A, S, xc0, gnd);
      const [F1, t1] = stanceFoot(lg, g, 0, A, S, xc0, gnd), [F1b] = stanceFoot(lg, g, e, A, S, xc0, gnd);
      const m0 = [(F0[0] - F0b[0]) / e * sw, (F0[1] - F0b[1]) / e * sw], m1 = [(F1b[0] - F1[0]) / e * sw, Math.min(0, (F1b[1] - F1[1]) / e * sw)];      
      const s2 = s * s, s3 = s2 * s, h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
      const up = smooth(s / g.peak) * (1 - smooth((s - 0.72) / 0.28));          
      
      const ex = (g.back ? -g.back * A * peakBump(s, 0.3) : 0) + (g.reach ? g.reach * A * peakBump(s, 0.7) : 0);
      Fp = [h00 * F0[0] + h10 * m0[0] + h01 * F1[0] + h11 * m1[0] + ex, h00 * F0[1] + h10 * m0[1] + h01 * F1[1] + h11 * m1[1] + g.lift * A * up];
      const sl0 = slideOf(lg, F0, msl), sl1 = slideOf(lg, F1, msl); sl = lerp(sl0, sl1, smooth(s));
      
      const P0 = [lg.P[0], lg.P[1] - sl0], P1 = [lg.P[0], lg.P[1] - sl1], Pc = [lg.P[0], lg.P[1] - sl];
      const k0 = ik2(P0, F0, lg.L1, lg.L2, g.bend), k1 = ik2(P1, F1, lg.L1, lg.L2, g.bend), kc = ik2(Pc, Fp, lg.L1, lg.L2, g.bend);
      const r0 = t0 - angDiff(lg.a2r, k0.a2), r1 = t1 - angDiff(lg.a2r, k1.a2);
      th = lerp(t0, t1, smooth(s / 0.78)) - g.flex * A * peakBump(s, g.fpeak);       
    }
    const Ps = [lg.P[0], lg.P[1] - sl], k = ik2(Ps, Fp, lg.L1, lg.L2, g.bend);
    const au = angDiff(lg.a1r, k.a1), ak = angDiff(lg.a2r, k.a2) - au, af = th - au - ak;
    const dP = [lg.P[0] - lg.U[0], lg.P[1] - lg.U[1]], rP = rot2(au, dP);
    return { au, ak, af, tr: [dP[0] - rP[0], dP[1] - rP[1] - sl], short: stance ? k.short : -1 };
  }
  
  function walkLegs(bones, bi, pos, bone, nv) {
    const legs = {}, pivX = {};
    for (const s of ['F', 'H']) if (bi[s + 'L_u'] != null && bi[s + 'R_u'] != null) pivX[s] = (bones[bi[s + 'L_u']].head[0] + bones[bi[s + 'R_u']].head[0]) / 2;
    for (const L of ['FL', 'FR', 'HL', 'HR']) {
      const bu = bi[L + '_u'], bk = bi[L + '_k'], bf = bi[L + '_f']; if (bu == null || bk == null || bf == null || pivX[L[0]] == null) continue;
      const g = WALK[L[0]], U = bones[bu].head, K = bones[bk].head, F = bones[bf].head;
      let my = 1e9; for (let i = 0; i < nv; i++) if (bone[i] === bf && pos[i * 3 + 1] < my) my = pos[i * 3 + 1];
      let tx = -1e9, hx = 1e9; for (let i = 0; i < nv; i++) if (bone[i] === bf && pos[i * 3 + 1] < my + 0.025) { tx = Math.max(tx, pos[i * 3]); hx = Math.min(hx, pos[i * 3]); }
      const P = [pivX[L[0]] + g.piv[0], g.piv[1]];
      legs[L] = { g, U, K, F, P, toe: [tx - F[0], my - F[1]], heel: [hx - F[0], my - F[1]], cen: [(tx + hx) / 2 - F[0], my - F[1]],
        L1: Math.hypot(K[0] - P[0], K[1] - P[1]), L2: Math.hypot(F[0] - K[0], F[1] - K[1]),
        a1r: Math.atan2(K[1] - P[1], K[0] - P[0]), a2r: Math.atan2(F[1] - K[1], F[0] - K[0]), restC: (tx + hx) / 2 };
    }
    return legs;
  }
  
  
  function gaitBody(h, G, p, A, sweep, off, wgt) {
    const bh = h.bones[0].head, out = {};
    
    let drop = G.drop * Math.min(1, A);
    for (let it = 0; it < 3; it++) {
      const oy = off[1] - drop, cp = Math.cos(off[3] || 0), sp = Math.sin(off[3] || 0);
      const gnd = x => bh[1] - (bh[1] + oy + (x - bh[0]) * sp) / cp;
      let need = 0;
      for (const L of ['FL', 'FR', 'HL', 'HR']) {
        const lg = h.legs[L]; if (!lg) continue;
        const g = G[L[0]], phi = ((p - G.touch[L]) % 1 + 1) % 1;
        out[L] = walkLeg(lg, g, phi, A, sweep(g), gnd, G.slide);
        const rp = smooth(phi / 0.12) * smooth((g.beta - phi) / 0.08);       
        need = Math.max(need, out[L].short * rp);
      }
      if (need <= 1e-4) break;
      drop += need * 1.02;                            
    }
    off[1] -= drop * wgt;
    return out;
  }

  
  
  
  
  
  const FOLD_F = [1.33, -1.52, -2.0], FOLD_H = [-1.36, 1.55, 1.75];      
  const XE = 0.22;            
  
  const LIE_DEF = {   
    gather: { p: -0.04, x: 0, d: 0.04, legs: { FL: ['rest', 0], FR: ['rest', 0], HL: ['rest', 0], HR: ['rest', 0] }, neck: -0.45, head: -0.25, tail: 0 },
    bend: { p: -0.07, x: 0.01, d: 0.06, legs: { FL: ['rest', 0], FR: ['rest', 0], HL: ['rest', 0], HR: ['rest', 0] }, neck: -0.42, head: -0.25, tail: -0.05 },
    fold1: { p: -0.1, x: 0.03, legs: { FL: ['abs', [0.12, -0.75, -1.45]], FR: ['rest', 0], HL: ['rest', 0], HR: ['rest', 0] }, neck: -0.4, head: -0.24, tail: -0.03 },      
    knee1: { p: -0.1, x: 0.0, contact: 'lowF', legs: { FL: ['abs', [0.02, -1.15, -1.65]], FR: ['abs', [0.08, -0.9, -1.55]], HL: ['rest', 0], HR: ['rest', 0] }, neck: -0.38, head: -0.22, tail: 0 },
    kneel: { p: -0.13, x: -0.04, contact: 'kneeF', legs: { FL: ['abs', [0.02, -1.5, -1.8]], FR: ['abs', [0.06, -1.5, -1.8]], HL: ['rest', 0], HR: ['rest', 0] }, neck: -0.35, head: -0.2, tail: 0 },      
    settle: { p: -0.07, x: -0.06, contact: 'kneeF', legs: { FL: ['abs', [0.7, -1.52, -1.95]], FR: ['abs', [0.66, -1.5, -1.95]], HL: ['abs', [-0.75, 0.95, 1.1]], HR: ['abs', [-0.72, 0.92, 1.05]] }, neck: -0.3, head: -0.18, tail: -0.15 },      
    down: { p: -0.02, x: 0.0, contact: 'low', legs: { FL: ['abs', FOLD_F], FR: ['abs', [1.3, -1.5, -2.0]], HL: ['abs', FOLD_H], HR: ['abs', [-1.33, 1.52, 1.7]] }, neck: -0.3, head: -0.15, tail: -0.3 },
    rest: { p: 0.04, x: 0, r: 0.05, contact: 'low', legs: { FL: ['abs', FOLD_F], FR: ['abs', [1.3, -1.5, -2.0]], HL: ['abs', FOLD_H], HR: ['abs', [-1.33, 1.52, 1.7]] }, neck: 0.04, head: -0.1, tail: -0.35, tailY: 0.35 },      
    liftK: { p: 0.18, x: 0.02, r: 0.07, contact: 'lowH', legs: { FL: ['abs', [1.6, -0.8, -1.2]], FR: ['abs', [1.5, -0.95, -1.35]], HL: ['abs', FOLD_H], HR: ['abs', [-1.33, 1.52, 1.7]] }, neck: 0.25, head: 0.06, tail: -0.3, tailY: 0.15 },      
    liftF: { p: 0.3, x: 0.03, r: 0.05, contact: 'lowH', legs: { FL: ['abs', [1.55, 0.2, 0.45]], FR: ['abs', [1.45, 0.05, 0.35]], HL: ['abs', FOLD_H], HR: ['abs', [-1.33, 1.52, 1.7]] }, neck: 0.28, head: 0.08, tail: -0.3, tailY: 0.1 },
    frontOut: { p: 0.42, x: 0.0, contact: 'lowH', legs: { FL: ['rest', XE], FR: ['rest', XE], HL: ['abs', [-1.2, 1.55, 1.75]], HR: ['abs', [-1.15, 1.5, 1.7]] }, neck: 0.2, head: 0.02, tail: -0.35, tailY: 0.1 },
    dogSit: { p: 0.55, x: 0.14, contact: 'lowH', legs: { FL: ['rest', XE], FR: ['rest', XE], HL: ['abs', [-0.85, 1.5, 1.7]], HR: ['abs', [-0.8, 1.45, 1.65]] }, neck: 0.1, head: -0.05, tail: -0.4 },
    hindPush: { p: 0.16, x: 0.23, d: 0.22, legs: { FL: ['rest', XE], FR: ['rest', XE], HL: ['rest', XE], HR: ['rest', XE] }, neck: 0.05, head: -0.05, tail: -0.12 },
    standUp: { p: 0, x: XE, d: 0, legs: { FL: ['rest', XE], FR: ['rest', XE], HL: ['rest', XE], HR: ['rest', XE] }, neck: 0, head: 0, tail: 0 },
  };
  
  const LIE_SEQ = [[0, 'stand'], [0.18, 'gather'], [0.33, 'bend'], [0.43, 'fold1'], [0.54, 'knee1'], [0.64, 'kneel'], [0.75, 'settle'], [0.87, 'down'], [1, 'rest']];      
  const LIE_DUR = 4.6, RISE_DUR = 1.7, POOP_DUR = 3.4;      
  const RISE_SEQ = [[0, 'rest'], [0.12, 'liftK'], [0.24, 'liftF'], [0.4, 'frontOut'], [0.58, 'dogSit'], [0.8, 'hindPush'], [1, 'standUp']];      
  const KCH = ['d', 'p', 'x', 'r', 'neck', 'head', 'tail', 'tailY', 'nf'];      
  function buildLieKeys(bones, probe) {      
    const B = {}; bones.forEach(b => { B[b.name] = b.head; });
    const bx = B.body[0], by = B.body[1];
    const dirv = a => [Math.sin(a), -Math.cos(a)], ang = v => Math.atan2(v[0], -v[1]), len = v => Math.hypot(v[0], v[1]);
    const tf = (p, d, x, q) => { const c = Math.cos(p), sn = Math.sin(p), u = q[0] - bx, v = q[1] - by; return [bx + c * u - sn * v + x, by + sn * u + c * v - d]; };
    const SEG = {}, AF0 = 0.25;
    for (const L of ['FL', 'FR', 'HL', 'HR']) {
      const u = B[L + '_u'], k = B[L + '_k'], f = B[L + '_f'], s3 = [0.05, -f[1]];
      SEG[L] = { u, fy: f[1], segs: [[k[0] - u[0], k[1] - u[1]], [f[0] - k[0], f[1] - k[1]], s3], toe: [f[0] + len(s3) * Math.sin(AF0), f[1] - len(s3) * Math.cos(AF0)] };
    }
    const chain = (L, p, d, x, A) => { const S = SEG[L]; let P = tf(p, d, x, S.u); const pts = [P]; for (let i = 0; i < 3; i++) { const l = len(S.segs[i]), dv = dirv(A[i]); P = [P[0] + l * dv[0], P[1] + l * dv[1]]; pts.push(P); } return pts; };
    
    const ikToe = (L, p, d, x, T, af) => {
      const S = SEG[L], P = tf(p, d, x, S.u), L1 = len(S.segs[0]), L2 = len(S.segs[1]), L3 = len(S.segs[2]), dv3 = dirv(af);
      const F = [T[0] - L3 * dv3[0], T[1] - L3 * dv3[1]], D = [F[0] - P[0], F[1] - P[1]], bend = L[0] === 'H' ? -1 : 1;
      const dist = clamp(len(D), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3);
      const a1 = Math.acos(clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1)), Au = ang(D) + bend * a1, dv = dirv(Au);
      return [Au, ang([F[0] - P[0] - L1 * dv[0], F[1] - P[1] - L1 * dv[1]]), af];
    };
    const REST = {}; for (const L in SEG) REST[L] = SEG[L].segs.map(ang);
    const rel = (L, A, p) => { const r = REST[L], c = [A[0] - r[0], A[1] - r[1], A[2] - r[2]]; return [c[0] - p, c[1] - c[0], c[2] - c[1]]; };
    
    
    const rot2 = (q, a, o) => { const cc = Math.cos(a), ss = Math.sin(a), u = q[0] - o[0], v = q[1] - o[1]; return [o[0] + cc * u - ss * v, o[1] + ss * u + cc * v]; };
    const geoLow = (L, A, p, d, lvMin) => {
      const r = rel(L, A, p), hu = B[L + '_u'], hk = B[L + '_k'], hf = B[L + '_f']; let m = 1e9;
      for (const [lv, q0] of probe[L]) {
        if (lv < lvMin) continue;
        let q = q0; if (lv >= 2) q = rot2(q, r[2], hf); if (lv >= 1) q = rot2(q, r[1], hk); q = rot2(q, r[0], hu);
        m = Math.min(m, tf(p, d, 0, q)[1]);
      }
      return m;
    };
    const GEO = !!(probe && probe.FL && probe.FL.length && probe.FR && probe.FR.length), TG = 0.004;
    const stand = { d: 0, p: 0, x: 0, r: 0, neck: 0, head: 0, tail: 0, tailY: 0, FL: [0, 0, 0], FR: [0, 0, 0], HL: [0, 0, 0], HR: [0, 0, 0], pl: {}, tx: {}, ty: {}, af: {} };
    for (const L of ['FL', 'FR', 'HL', 'HR']) { stand.pl[L] = 1; stand.tx[L] = SEG[L].toe[0]; stand.ty[L] = SEG[L].toe[1]; stand.af[L] = AF0; }
    const out = { stand };
    const T0 = 0.06, belly = B.FL_u[1];
    let prev = stand;
    for (const name in LIE_DEF) {
      const k = LIE_DEF[name], p = k.p, x = k.x || 0;
      const toeOf = L => { const [m, v, af] = k.legs[L];
        if (m === 'rest') return [SEG[L].toe[0] + v, SEG[L].toe[1], AF0];
        if (m === 'toe') return [prev.tx[L] != null ? prev.tx[L] : SEG[L].toe[0], prev.ty[L] != null ? prev.ty[L] : SEG[L].toe[1], af];
        return null; };
      const legsAt = d => { const o = {}; for (const L in k.legs) { const tt = toeOf(L); o[L] = tt ? ikToe(L, p, d, x, tt, tt[2]) : k.legs[L][1].slice(); } return o; };
      const low = d => {
        const lg = legsAt(d); let m = 1e9;
        for (const L in lg) {
          const pts = chain(L, p, d, x, lg[L]);
          if (k.contact === 'kneeF') { if (L[0] === 'F') m = Math.min(m, GEO ? geoLow(L, lg[L], p, d, 1) - TG : pts[1][1] - T0); }      
          else if (k.contact === 'lowH') { if (L[0] === 'H') pts.slice(1).forEach(q => { m = Math.min(m, q[1] - T0); }); }
          else if (k.contact === 'lowF') { if (L[0] === 'F') { if (GEO) m = Math.min(m, geoLow(L, lg[L], p, d, 0) - TG); else pts.slice(1).forEach(q => { m = Math.min(m, q[1] - T0); }); } }
          else pts.slice(1).forEach(q => { m = Math.min(m, q[1] - T0); });
        }
        if (k.contact === 'low') for (let i = 0; i < 6; i++) m = Math.min(m, tf(p, d, x, [-0.8 + 0.22 * i, belly])[1] - 0.02);     
        return m;
      };
      let lo = -0.2, hi = 1.4;
      for (let it = 0; it < 50 && k.d == null; it++) { const mid = (lo + hi) / 2; if (low(mid) > 0) lo = mid; else hi = mid; }
      
      const d = k.d != null ? k.d : (lo + hi) / 2, lg = legsAt(d), key = { d, p, x, r: k.r || 0, neck: k.neck, head: k.head, tail: k.tail - p, tailY: k.tailY || 0, nf: k.contact === 'kneeF' || k.contact === 'low' ? 1 : 0, pl: {}, tx: {}, ty: {}, af: {} };
      for (const L in lg) {
        key[L] = rel(L, lg[L], p);
        const tt = toeOf(L);
        key.pl[L] = tt ? 1 : 0; key.tx[L] = tt ? tt[0] : null; key.ty[L] = tt ? tt[1] : null; key.af[L] = tt ? tt[2] : null;
      }
      out[name] = key; prev = key;
    }
    out.geo = { bx, by, SEG, REST, chain: (p, d, x, L, A) => chain(L, p, d, x, A), ikToe, rel };
    return out;
  }
  
  function plantLegs(h, k) {
    const G = h.lie.geo;
    for (const L of ['FL', 'FR', 'HL', 'HR']) {
      const w = k.pl ? k.pl[L] : 0; if (!(w > 0.001) || k.tx[L] == null) continue;
      const r = G.rel(L, G.ikToe(L, k.p, k.d, k.x, [k.tx[L], k.ty[L]], k.af[L]), k.p);
      k[L] = k[L].map((v, j) => v + (r[j] - v) * w);
    }
    return k;
  }
  function fixGround(h, k) {
    const G = h.lie.geo, c = Math.cos(k.p), sn = Math.sin(k.p);
    const rot = (q, a, o) => { const cc = Math.cos(a), ss = Math.sin(a), u = q[0] - o[0], v = q[1] - o[1]; return [o[0] + cc * u - ss * v, o[1] + ss * u + cc * v]; };
    const legPts = (L, a, lvMin) => {       
      const hu = h.bones[h.bi[L + '_u']].head, hk = h.bones[h.bi[L + '_k']].head, hf = h.bones[h.bi[L + '_f']].head, o = [];
      for (const [lv, q0] of (h.probe && h.probe[L]) || []) {
        if (lv < lvMin) continue;
        let q = q0;
        if (lv >= 2) q = rot(q, a[2], hf);
        if (lv >= 1) q = rot(q, a[1], hk);
        o.push(rot(q, a[0], hu));
      }
      return o;
    };
    const lowOf = (L, a, lvMin) => {        
      let m = 1e9;
      for (const q of legPts(L, a, lvMin)) { const u = q[0] - G.bx, v = q[1] - G.by, y = G.by + sn * u + c * v - k.d; if (y < m) m = y; }
      return m;
    };
    const U = h.under;
    const into = (L, a) => {                
      if (!U) return -1; let m = -1;
      for (const q of legPts(L, a, 1)) { const j = Math.floor((q[0] - U.x0) / U.dx); if (j >= 0 && j < U.y.length) m = Math.max(m, q[1] - (U.y[j] - 0.015)); }
      return m;
    };
    let lowY = 1e9;
    for (const L of ['FL', 'FR', 'HL', 'HR']) {
      const a = k[L].slice(), flex = L[0] === 'F' ? -1 : 1, in0 = Math.max(0, into(L, a)) + 0.002;
      
      
      const nMax = Math.round(150 * (L[0] === 'F' ? 1 - clamp(k.nf || 0, 0, 1) : 1));
      for (let i = 0; i < nMax && lowOf(L, a, 1) < -0.006; i++) { a[1] += 0.01 * flex; if (into(L, a) > in0) { a[1] -= 0.01 * flex; break; } }
      for (let i = 0; i < 200 && lowOf(L, a, 2) < -0.006; i++) { a[2] -= 0.01; if (into(L, a) > in0) { a[2] += 0.01; break; } }      
      k[L] = a; lowY = Math.min(lowY, lowOf(L, a, 0));
    }
    if (lowY < -0.006) k.d -= -0.006 - lowY;          
    if (h.tailTip) {            
      const tb = h.bones[h.bi.tail].head, u = tb[0] - G.bx, v = tb[1] - G.by;
      const py = G.by + sn * u + c * v - k.d, pts = h.tailProbe || [h.tailTip];
      for (let i = 0; i < 30; i++) {
        const th = k.p + k.tail, ss = Math.sin(th), cc = Math.cos(th);
        let ty = 1e9; for (const q of pts) ty = Math.min(ty, py + ss * q[0] + cc * q[1]);
        if (ty >= 0.03) break; k.tail -= 0.06;
      }
    }
    return k;
  }
  
  function keyAt(keys, seq, u) {
    u = clamp(u, 0, 1);
    let i = 0; while (i < seq.length - 2 && u > seq[i + 1][0]) i++;
    const t0 = seq[i][0], t1 = seq[i + 1][0], s = (u - t0) / (t1 - t0), s2 = s * s, s3 = s2 * s;
    const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
    const K = j => keys[seq[clamp(j, 0, seq.length - 1)][1]], T = j => seq[clamp(j, 0, seq.length - 1)][0];
    const tan = (j, get) => (j <= 0 || j >= seq.length - 1) ? 0 : (get(K(j + 1)) - get(K(j - 1))) / (T(j + 1) - T(j - 1));
    const one = get => h00 * get(K(i)) + h10 * (t1 - t0) * tan(i, get) + h01 * get(K(i + 1)) + h11 * (t1 - t0) * tan(i + 1, get);
    const o = {};
    KCH.forEach(c => { o[c] = one(q => q[c] || 0); });
    ['FL', 'FR', 'HL', 'HR'].forEach(L => { o[L] = [0, 1, 2].map(j => one(q => q[L][j])); });
    o.pl = {}; o.tx = {}; o.ty = {}; o.af = {};
    ['FL', 'FR', 'HL', 'HR'].forEach(L => {
      o.pl[L] = clamp(one(q => q.pl[L]), 0, 1);
      for (const c of ['tx', 'ty', 'af']) {                       
        const a = K(i)[c][L], b = K(i + 1)[c][L];
        o[c][L] = a == null ? b : b == null ? a : a + (b - a) * smooth(s);
      }
    });
    return o;
  }

  
  
  
  function morphStance(meta, pos, bone, nv, sp) {
    const bones = meta.bones, bi = {}; bones.forEach((b, i) => { bi[b.name] = i; });
    let x0 = 1e9, x1 = -1e9; for (let i = 0; i < nv; i++) if (bone[i] === bi.body) { x0 = Math.min(x0, pos[i * 3]); x1 = Math.max(x1, pos[i * 3]); }
    const xs = x0 + (x1 - x0) * 0.75; let z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < nv; i++) if (bone[i] === bi.body && Math.abs(pos[i * 3] - xs) < 0.05) { z0 = Math.min(z0, pos[i * 3 + 2]); z1 = Math.max(z1, pos[i * 3 + 2]); }
    const kB = sp.bodyW && z1 > z0 ? sp.bodyW / (z1 - z0) : 1;
    const legOf = {}, hoofZ = {}, topY = {}, topZ = {};
    for (const L of ['FL', 'FR', 'HL', 'HR']) {
      for (const k of ['_u', '_k', '_f']) if (bi[L + k] != null) legOf[bi[L + k]] = L;
      const b = bi[L + '_f']; if (b == null || bi[L + '_u'] == null) continue; let my = 1e9;
      for (let i = 0; i < nv; i++) if (bone[i] === b && pos[i * 3 + 1] < my) my = pos[i * 3 + 1];
      let sz = 0, c = 0; for (let i = 0; i < nv; i++) if (bone[i] === b && pos[i * 3 + 1] < my + 0.04) { sz += pos[i * 3 + 2]; c++; }
      hoofZ[L] = c ? sz / c : 0; const hu = bones[bi[L + '_u']].head; topY[L] = hu[1]; topZ[L] = hu[2];
    }
    const side = L => (L === 'FL' || L === 'HL' ? -1 : 1) * (Math.sign(topZ[L] || 0) || 1) * (L === 'FL' || L === 'HL' ? -1 : 1);      
    const out = sp.topOut || 0;          
    const dzLeg = (L, y) => {
      if (topY[L] == null) return 0;
      const u = clamp((topY[L] - y) / Math.max(0.1, topY[L]), 0, 1), e = u * u * (3 - 2 * u);
      const want = sp.hoofZ && sp.hoofZ[L] != null ? sp.hoofZ[L] : hoofZ[L] * kB;
      return (1 - e) * (topZ[L] * (kB - 1) + side(L) * out) + e * (want - hoofZ[L]);
    };
    const topX = {}; for (const L in topY) topX[L] = bones[bi[L + '_u']].head[0];
    const bodyOut = (x, y, z) => {       
      let d = 0; for (const L in topY) { if (Math.sign(z) !== side(L)) continue; const r = Math.hypot(x - topX[L], (y - topY[L]) * 1.2); d += side(L) * out * smooth(clamp(1 - r / 0.5, 0, 1)); }
      return d;
    };
    const nB = bi.neck, hB = bi.head, nh = nB != null ? bones[nB].head : null, hh = hB != null ? bones[hB].head : null;
    const nL = nh && hh ? Math.hypot(hh[0] - nh[0], hh[1] - nh[1]) || 1 : 1;
    for (let i = 0; i < nv; i++) {
      const b = bone[i], x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      let dz = 0;
      if (legOf[b]) dz = dzLeg(legOf[b], y);
      else if (b === bi.body) dz = z * (kB - 1) + bodyOut(x, y, z);
      else if (b === nB && nh) { const u = clamp(Math.hypot(x - nh[0], y - nh[1]) / nL, 0, 1); dz = z * (kB - 1) * (1 - smooth(u / 0.55)); }      
      pos[i * 3 + 2] = z + dz;
    }
    bones.forEach((bo, k) => { const L = legOf[k]; if (L) bo.head = [bo.head[0], bo.head[1], bo.head[2] + dzLeg(L, bo.head[1])]; });
  }

  function mkTex(gl, img, later) {         
    const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    
    
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (later) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.activeTexture(gl.TEXTURE0); return tx; }
    gl.activeTexture(gl.TEXTURE0);
    return mipTex(gl, tx);
  }
  function mipTex(gl, tx) {                 
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const an = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));      
    gl.activeTexture(gl.TEXTURE0);
    return tx;
  }
  
  
  
  function createProp(gl, meta, bin, opt) {
    opt = opt || {};
    const lay = meta.layout, nv = meta.v;
    const mk = (data, target) => { const b = gl.createBuffer(); gl.bindBuffer(target || gl.ARRAY_BUFFER, b); gl.bufferData(target || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
    const pos = new Float32Array(bin, lay.pos[0], nv * 3);
    const idx = meta.idx32 ? new Uint32Array(bin, lay.idx[0], meta.i) : new Uint16Array(bin, lay.idx[0], meta.i);
    if (meta.idx32) gl.getExtension('OES_element_index_uint');
    const cvb = lay.cv ? new Uint8Array(bin, lay.cv[0], nv) : null;
    const B = { pos: mk(pos), nrm: mk(new Int8Array(bin, lay.nrm[0], nv * 4)), uv: mk(new Uint16Array(bin, lay.uv[0], nv * 2)), bone: mk(new Float32Array(nv)), bw: mk(new Uint8Array(nv)), cv: cvb ? mk(cvb) : null, idx: mk(idx, gl.ELEMENT_ARRAY_BUFFER) };
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < nv; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    return { gl, B, meta, tex: opt.texImg ? mkTex(gl, opt.texImg) : null, ntex: opt.nrmImg ? mkTex(gl, opt.nrmImg) : null, box: [x0, y0, z0, x1, y1, z1] };
  }
  
  function propSkin(P, img) { return P && img ? Object.assign({}, P, { tex: mkTex(P.gl, img), img: null, skin: true }) : null; }
  function drawProps(h, st, view) {
    const gl = h.gl, Q = view.quality || {};
    const at = (b, loc, n, type, norm, stride) => { if (loc < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, type || gl.FLOAT, !!norm, stride || 0, 0); };
    gl.useProgram(h.P); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    for (const pr of st.props) {
      const P = pr.P; if (!P || !pr.m) continue;
      at(P.B.pos, h.loc.aPos, 3); at(P.B.bone, h.loc.aBone, 1); at(P.B.bone, h.loc.aBone2, 1); at(P.B.bw, h.loc.aBw, 1, gl.UNSIGNED_BYTE, true);
      at(P.B.nrm, h.loc.aNrm, 4, gl.BYTE, true, 4); at(P.B.uv, h.loc.aUV, 2, gl.UNSIGNED_SHORT, true);
      if (h.loc.aCol >= 0) { gl.disableVertexAttribArray(h.loc.aCol); gl.vertexAttrib4f(h.loc.aCol, 1, 1, 1, 0); }
      gl.uniform3f(h.loc.uFix, 0, 0, 0);      
      if (h.loc.aCv >= 0) { if (P.B.cv) at(P.B.cv, h.loc.aCv, 1, gl.UNSIGNED_BYTE, true); else { gl.disableVertexAttribArray(h.loc.aCv); gl.vertexAttrib1f(h.loc.aCv, 0.5); } }
      gl.uniform1f(h.loc.uBlend, 0); gl.uniformMatrix4fv(h.loc.uB, false, new Float32Array(pr.m));      
      gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, P.tex); gl.uniform1i(h.loc.uTex, 6); gl.uniform1f(h.loc.uTexOn, P.tex ? 1 : 0);
      gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, P.ntex); gl.uniform1i(h.loc.uNrm, 7); gl.uniform1f(h.loc.uNrmOn, P.ntex && Q.nm !== 0 ? 1 : 0); gl.activeTexture(gl.TEXTURE0);
      gl.uniform1f(h.loc.uAoOn, P.meta.ao && Q.ao !== 0 ? 1 : 0); gl.uniform1f(h.loc.uCv, P.B.cv ? (Q.cv != null ? Q.cv : 1) : 0); gl.uniform1f(h.loc.uLift, pr.lift || 0);
      gl.uniform4f(h.loc.uEm, 0, 0, 0, -9); gl.uniform2f(h.loc.uGr, 1, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, P.B.idx);
      gl.drawElements(gl.TRIANGLES, P.meta.i, P.meta.idx32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
    }
    [h.loc.aPos, h.loc.aNrm, h.loc.aCol, h.loc.aBone, h.loc.aBone2, h.loc.aBw, h.loc.aUV, h.loc.aCv].forEach(l => { if (l >= 0) gl.disableVertexAttribArray(l); });
  }
  function spriteTex(gl, im) {             
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0);
    return { t, w: im.width, h: im.height };
  }
  
  
  function create(gl, meta, bin, opt) { const it = make(gl, meta, bin, opt); let r = it.next(); while (!r.done) r = it.next(); return r.value; }
  function* make(gl, meta, bin, opt) {
    opt = opt || {};
    const P = prog(gl, VS, FS), S = prog(gl, SVS, SFS), G = prog(gl, SVS, GFS), PS = prog(gl, SVS, PFS), TS = prog(gl, RVS, TFS);
    const lay = meta.layout, nv = meta.v;
    const buf = (key, Type, n) => new Type(bin, lay[key][0], n);
    const fmt2 = meta.fmt === 2;        
    const pos = buf('pos', Float32Array, nv * 3), bone = new Uint8Array(bin, lay.bone[0], nv);
    if (opt.stance) morphStance(meta, pos, bone, nv, opt.stance);      
    const nrm = fmt2 ? new Int8Array(bin, lay.nrm[0], nv * 4) : buf('nrm', Float32Array, nv * 3);
    const col = fmt2 ? null : new Uint8Array(bin, lay.col[0], nv * 3), uv = fmt2 ? new Uint16Array(bin, lay.uv[0], nv * 2) : null;
    const idx = meta.idx32 ? new Uint32Array(bin, lay.idx[0], meta.i) : new Uint16Array(bin, lay.idx[0], meta.i);
    if (meta.idx32) gl.getExtension('OES_element_index_uint');
    const mk = (data, target) => { const b = gl.createBuffer(); gl.bindBuffer(target || gl.ARRAY_BUFFER, b); gl.bufferData(target || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
    const bone2 = lay.bone2 ? new Uint8Array(bin, lay.bone2[0], nv) : bone, bwt = lay.bw ? new Uint8Array(bin, lay.bw[0], nv) : new Uint8Array(nv);
    const cvb = lay.cv ? new Uint8Array(bin, lay.cv[0], nv) : null;      
    const fxb = fmt2 && lay.fx ? new Uint8Array(bin, lay.fx[0], nv * 4) : null;      
    const B = { cv: cvb ? mk(cvb) : null, fx: fxb ? mk(fxb) : null, pos: mk(pos), nrm: mk(nrm), col: col ? mk(col) : null, uv: uv ? mk(uv) : null, bone: mk(new Float32Array(bone)), bone2: mk(new Float32Array(bone2)), bw: mk(bwt), idx: mk(idx, gl.ELEMENT_ARRAY_BUFFER), quad: mk(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])) };
    const tex = fmt2 && opt.texImg ? mkTex(gl, opt.texImg) : null, ntex = fmt2 && opt.nrmImg ? mkTex(gl, opt.nrmImg) : null;      
    const L = n => gl.getAttribLocation(P, n), U = n => gl.getUniformLocation(P, n);
    const loc = { aPos: L('aPos'), aNrm: L('aNrm'), aCol: L('aCol'), aBone: L('aBone'), aBone2: L('aBone2'), aBw: L('aBw'), uBlend: U('uBlend'), aUV: L('aUV'), uB: U('uB'), uV: U('uV'), uR: U('uR'), uP: U('uP'), uSun: U('uSun'), uSunC: U('uSunC'), uAmb: U('uAmb'), uA: U('uA'), uTexOn: U('uTexOn'), uTex: U('uTex'), uNrmOn: U('uNrmOn'), uNrm: U('uNrm'),
      sp: gl.getAttribLocation(S, 'p'), uE: gl.getUniformLocation(S, 'uE'), uO: gl.getUniformLocation(S, 'uO'),
      uFill: U('uFill'), uLift: U('uLift'), uSky: U('uSky'), uGnd: U('uGnd'), uAoOn: U('uAoOn'), uSm: U('uSm'), uGrain: U('uGrain'), uCv: U('uCv'), aCv: L('aCv'), uDbg: U('uDbg'), uFix: U('uFix'), uEm: U('uEm'), uE0: U('uE0'), uE1: U('uE1'), uGc: U('uGc'), uGr: U('uGr'),
      gp: gl.getAttribLocation(G, 'p'), gE: gl.getUniformLocation(G, 'uE'), gGc: gl.getUniformLocation(G, 'uGc'), gGk: gl.getUniformLocation(G, 'uGk'),
      pp: gl.getAttribLocation(PS, 'p'), pE: gl.getUniformLocation(PS, 'uE'), pT: gl.getUniformLocation(PS, 'uT'), pTint: gl.getUniformLocation(PS, 'uTint'),
      tp: gl.getAttribLocation(TS, 'p'), tE: gl.getUniformLocation(TS, 'uE'), tM: gl.getUniformLocation(TS, 'uM'), tT: gl.getUniformLocation(TS, 'uT'), tTint: gl.getUniformLocation(TS, 'uTint'), tA: gl.getUniformLocation(TS, 'uA'), tZ: gl.getUniformLocation(TS, 'uZ') };
    yield 'gl';                                  
    const bones = meta.bones, bi = {}; bones.forEach((b, i) => { bi[b.name] = i; });
    const H = meta.height || 2.15;
    const legLen = bi.FL_u != null ? bones[bi.FL_u].head[1] : 1.0;
    
    
    const BX = (() => { const cnt = new Uint32Array(257), at = new Uint32Array(257); for (let i = 0; i < nv; i++) cnt[bone[i]]++; for (let k = 1; k <= 256; k++) at[k] = at[k - 1] + cnt[k - 1]; const ix = new Uint32Array(nv), w = at.slice(); for (let i = 0; i < nv; i++) ix[w[bone[i]]++] = i; return { ix, at, cnt }; })();
    const vOf1 = b => (b == null || b < 0 || b > 255 ? new Uint32Array(0) : BX.ix.subarray(BX.at[b], BX.at[b] + BX.cnt[b]));
    const vOfN = bs => { const u = [...new Set(bs.filter(b => b != null))]; if (u.length === 1) return vOf1(u[0]); const a = []; u.forEach(b => { const v = vOf1(b); for (let j = 0; j < v.length; j++) a.push(v[j]); }); return Uint32Array.from(a).sort(); };
    const probe = {};
    for (const L of ['FL', 'FR', 'HL', 'HR']) {
      probe[L] = [];
      ['_u', '_k', '_f'].forEach((sfx, lv) => {
        const b = bi[L + sfx]; if (b == null) return; const vs = vOf1(b);
        for (let dI = 0; dI < 8; dI++) {
          const dx = Math.cos(dI * Math.PI / 4), dy = Math.sin(dI * Math.PI / 4); let best = -1e9, q = null;
          for (let j = 0; j < vs.length; j++) { const i = vs[j]; const v = pos[i * 3] * dx + pos[i * 3 + 1] * dy; if (v > best) { best = v; q = [pos[i * 3], pos[i * 3 + 1]]; } }
          if (q) probe[L].push([lv, q]);
        }
      });
    }
    
    let under = null;
    if (bi.body != null) {
      const vb = vOf1(bi.body); let x0 = 1e9, x1 = -1e9; for (let k = 0; k < vb.length; k++) { const i = vb[k]; x0 = Math.min(x0, pos[i * 3]); x1 = Math.max(x1, pos[i * 3]); }
      const dx = 0.05, n = Math.max(1, Math.ceil((x1 - x0) / dx)), y = new Array(n).fill(1e9);
      for (let k = 0; k < vb.length; k++) { const i = vb[k]; const j = Math.min(n - 1, Math.floor((pos[i * 3] - x0) / dx)); if (pos[i * 3 + 1] < y[j]) y[j] = pos[i * 3 + 1]; }
      under = { x0, dx, y };
    }
    let tailTip = null, tailProbe = null;
    if (bi.tail != null) {
      const vt = vOfN([bi.tail, bi.tail2]);      
      const th = bones[bi.tail].head; let my = 1e9; for (let k = 0; k < vt.length; k++) { const i = vt[k]; if (pos[i * 3 + 1] < my) { my = pos[i * 3 + 1]; tailTip = [pos[i * 3] - th[0], pos[i * 3 + 1] - th[1]]; } }
      tailProbe = [];
      for (let dI = 0; dI < 12; dI++) {          
        const dx = Math.cos(dI * Math.PI / 6), dy = Math.sin(dI * Math.PI / 6); let best = -1e9, q = null;
        for (let k = 0; k < vt.length; k++) { const i = vt[k]; const v = pos[i * 3] * dx + pos[i * 3 + 1] * dy; if (v > best) { best = v; q = [pos[i * 3] - th[0], pos[i * 3 + 1] - th[1]]; } }
        if (q) tailProbe.push(q);
      }
    }
    yield 'probe';                               
    const legs = walkLegs(bones, bi, pos, bone, nv);
    const hoof = {};
    for (const L of ['FL', 'FR', 'HL', 'HR']) {
      const b = bi[L + '_f']; if (b == null) continue; let my = 1e9; const vh = vOf1(b);
      for (let k = 0; k < vh.length; k++) { const i = vh[k]; if (pos[i * 3 + 1] < my) my = pos[i * 3 + 1]; }
      let sx = 0, sy = 0, sz = 0, c = 0;
      for (let k = 0; k < vh.length; k++) { const i = vh[k]; if (pos[i * 3 + 1] < my + 0.04) { sx += pos[i * 3]; sy += pos[i * 3 + 1]; sz += pos[i * 3 + 2]; c++; } }
      if (c) hoof[L] = [sx / c, sy / c, sz / c];
    }
    
    const eyes = meta.eyes && meta.eyes.length === 2 && bi.head != null ? meta.eyes : null;
    const em = eyes ? [0, 1, 2].map(k => (eyes[0].p[k] + eyes[1].p[k]) / 2) : [0, 0, 0];
    const glow = opt.eyeGlow ? (typeof opt.eyeGlow === 'string' ? EYE_GLOW[opt.eyeGlow] : opt.eyeGlow) : null;
    yield 'legs';                                
    
    const anchors = {};
    const pick = (bs, score, frac) => {          
      
      
      const vs = vOfN(bs), m = vs.length; if (!m) return null;
      const sc = new Float64Array(m); for (let k = 0; k < m; k++) { const i = vs[k]; sc[k] = score(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); }
      const n = Math.max(1, Math.floor(m * frac)), th = Float64Array.from(sc).sort()[m - n], top = [];
      for (let k = 0; k < m; k++) if (sc[k] > th) top.push(k);
      for (let k = 0; k < m && top.length < n; k++) if (sc[k] === th) top.push(k);
      top.sort((a, c) => (sc[c] - sc[a]) || (a - c));
      let x = 0, y = 0, z = 0;
      for (let k = 0; k < n; k++) { const i = vs[top[k]]; x += pos[i * 3]; y += pos[i * 3 + 1]; z += pos[i * 3 + 2]; } return [x / n, y / n, z / n];
    };
    const hb = [bi.head, bi.jaw].filter(v => v != null), nb = [bi.neck].filter(v => v != null), bb = [bi.body].filter(v => v != null);
    if (hb.length) { anchors.nose = { b: bi.head, p: pick(hb, (x) => x, 0.03) }; anchors.poll = { b: bi.head, p: pick(hb, (x, y) => y, 0.03) }; }
    if (eyes) anchors.eye = { b: bi.head, p: em.slice() };
    else if (anchors.nose && anchors.nose.p && anchors.poll && anchors.poll.p) anchors.eye = { b: bi.head, p: [0, 1, 2].map(k => anchors.poll.p[k] + (anchors.nose.p[k] - anchors.poll.p[k]) * 0.42) };      
    if (nb.length) anchors.neck = { b: bi.neck, p: pick(nb, (x, y) => y + 0.3 * x, 0.25) };
    yield 'head';                                
    if (bb.length) {
      const vb = vOf1(bi.body); let x0 = 1e9, x1 = -1e9; for (let k = 0; k < vb.length; k++) { const i = vb[k]; x0 = Math.min(x0, pos[i * 3]); x1 = Math.max(x1, pos[i * 3]); }
      const at = (fx) => pick(bb, (x, y, z) => y - 4 * Math.abs(x - (x0 + (x1 - x0) * fx)) - 0.5 * Math.abs(z), 0.03);
      anchors.withers = { b: bi.body, p: at(0.78) }; anchors.back = { b: bi.body, p: at(0.5) }; anchors.rump = { b: bi.body, p: at(0.18) };
    }
    yield 'body';                                
    const samp = []; for (let i = 0; i < nv; i += 7) samp.push(i);          
    const sampP = new Float32Array(samp.length * 3), sampB = new Uint8Array(samp.length);
    samp.forEach((i, k) => { sampP[k * 3] = pos[i * 3]; sampP[k * 3 + 1] = pos[i * 3 + 1]; sampP[k * 3 + 2] = pos[i * 3 + 2]; sampB[k] = bone[i]; });
    return { sampP, sampB, anchors, gl, P, S, G, B, loc, bones, bi, meta, H, legLen, opt, lie: buildLieKeys(bones, probe), tailTip, tailProbe, probe, under, tex, ntex, fmt2, eyes, em, eyeR: meta.eye_r || 0.02, glow, legs, hoof, PS,
      poopTex: (opt.poopImgs || []).map(im => spriteTex(gl, im)), TS, trashTex: (opt.trashImgs || []).map(im => im ? spriteTex(gl, im) : null) };      
  }

  
  function boneMats(h, rot, bodyOff, trs) {
    const out = new Array(h.bones.length);
    h.bones.forEach((b, i) => {
      const r = rot[b.name] || [0, 0], q = trs && trs[b.name];
      let local = M.mul(M.tr(b.head[0], b.head[1], b.head[2]), M.mul(M.mul(M.ry(r[1] || 0), M.rz(r[0] || 0)), M.tr(-b.head[0], -b.head[1], -b.head[2])));
      if (q) local = M.mul(M.tr(q[0], q[1], q[2] || 0), local);
      if (b.parent < 0) {              
        const e = bodyOff[4] || 0, sc = M.sc(1 + e, 1 + e * 0.6, 1 + e);
        local = M.mul(M.tr(bodyOff[0], bodyOff[1], bodyOff[2]), M.mul(M.tr(b.head[0], b.head[1], b.head[2]), M.mul(M.rz(bodyOff[3] || 0), M.mul(M.rx(bodyOff[5] || 0), M.mul(sc, M.tr(-b.head[0], -b.head[1], -b.head[2]))))));
      }
      out[i] = b.parent < 0 ? local : M.mul(out[b.parent], local);
    });
    return out;
  }

  
  
  function legIK(h, set, p, d, x, f) {
    const G = h.lie.geo;
    for (const L of ['FL', 'FR', 'HL', 'HR']) {
      const S = G.SEG[L]; if (!S) continue; const [dx, dy, da] = f(L);
      const R = G.rel(L, G.ikToe(L, p, d, x, [S.toe[0] + dx, S.toe[1] + dy], 0.25 + da), p);
      set(L + '_u', R[0]); set(L + '_k', R[1]); set(L + '_f', R[2]);
    }
  }
  
  function pose(h, st, t) {
    const rot = {}, off = [0, 0, 0, 0, 0, 0];
    const set = (n, a, b) => { rot[n] = [(rot[n] ? rot[n][0] : 0) + a, (rot[n] ? rot[n][1] : 0) + (b || 0)]; };
    
    const br = Math.sin(TAU * t / (st.mode === 'sleep' ? 4.2 : 3.1));
    off[4] = 0.006 * br * (st.mode === 'sleep' ? 2.2 : 1);
    const fY = st.flickY || 0, fY2 = st.flickY2 || 0;      
    set('tail', 0.05 * Math.sin(TAU * t / 2.1) + st.tailFlick, 0.2 * Math.sin(TAU * t / 2.9 + 1) + fY);
    if (h.bi.tail2 != null && !(st.sl > 0.001)) set('tail2', 0.035 * Math.sin(TAU * t / 2.1 - 0.8), 0.16 * Math.sin(TAU * t / 2.9 + 0.3) + fY2);     
    
    const mix = (n, a) => set(n, a[0], a[1]);
    const trs = {};
    const ww = smooth(st.gw), wr = smooth(st.gr);
    const addLegs = (legs, k) => {
      for (const L in legs) {
        const r = legs[L];
        set(L + '_u', r.au * k); set(L + '_k', r.ak * k); set(L + '_f', r.af * k);
        const q = trs[L + '_u'] || [0, 0, 0]; trs[L + '_u'] = [q[0] + r.tr[0] * k, q[1] + r.tr[1] * k, 0];
      }
    };
    if (ww > 0.001 && h.legs && h.legs.FL) {         
      const W = walkOf(h), A = (st.wAmp || 1) * ww, p = st.phase.walk, k = 1 - wr, Am = Math.min(1, A);
      off[4] *= 1 - ww;                                         
      off[3] += -W.pitch * Am * k * Math.cos(TAU * 2 * p);      
      off[5] += W.roll * Am * k * Math.sin(TAU * (p - 0.11));      
      addLegs(gaitBody(h, W, p, A, g => W.stride * g.beta * A, off, k), k);
      set('neck', -W.nod * Am * k * Math.cos(TAU * 2 * (p - W.touch.FL)) - W.neck * ww * k); set('head', -W.nod * 0.35 * Am * k * Math.cos(TAU * 2 * (p - W.touch.FL) - 0.5) + W.neck * 0.45 * ww * k);      
      set('tail', 0, W.tail * Am * k * Math.sin(TAU * (p - 0.36))); set('tail2', 0.03 * Am * k * Math.sin(TAU * 2 * p), 1.2 * W.tail * Am * k * Math.sin(TAU * (p - 0.5)));
    }
    if (wr > 0.001 && h.legs && h.legs.FL) {         
      const p = st.phase.run, vr = Math.max(st.runV || 0, 0.01), cr = 0.8 + 0.2 * clamp(vr / RUN_V, 0, 1), Te = RUN.T / cr;
      const A = clamp(vr / RUN_V, 0.35, 1);
      off[4] *= 1 - wr;
      off[3] += RUN.pitch * A * wr * Math.sin(TAU * (p - 0.45));          
      off[1] += -RUN.bob * A * wr * (0.5 + 0.5 * Math.cos(TAU * (p - 0.45)));   
      addLegs(gaitBody(h, RUN, p, A, g => vr * g.beta * Te, off, wr), wr);
      set('neck', -RUN.nod * A * wr * Math.cos(TAU * (p - 0.5)) - 0.3 * wr); set('head', RUN.nod * 0.4 * A * wr * Math.cos(TAU * (p - 0.5) - 0.4) + 0.14 * wr);     
      
      const fl = smooth(clamp((vr - 1.5) / 4.5, 0, 1)) * wr;
      set('tail', -1.05 * fl + 0.1 * fl * Math.sin(TAU * (p - 0.15)), 0.1 * fl * Math.sin(TAU * (p - 0.1)));
      set('tail2', -0.3 * fl + 0.28 * fl * Math.sin(TAU * (p - 0.4)) + 0.08 * fl * Math.sin(TAU * 2 * p + 1.3), 0.16 * fl * Math.sin(TAU * (p - 0.35)));
    }
    if (st.upT != null && t - st.upT < 0.9) {          
      const u = (t - st.upT) / 0.9, e = Math.sin(Math.PI * u) * Math.pow(1 - u, 1.5);
      off[1] += 0.035 * e; set('neck', 0.22 * e); set('head', -0.08 * e);
    }
    if (h.bi.jaw != null) set('jaw', h.meta.jaw_close || 0);      
    if (st.poopE > 0.001) {                  
      const k = smooth(st.poopE); set('tail', -0.85 * k, 0); if (h.bi.tail2 != null) set('tail2', -0.35 * k); off[1] -= 0.015 * k;
    }
    
    
    
    
    const lieF = st.sl > 0.001 ? 1 - smooth(clamp(st.sl / 0.12, 0, 1)) : 1;
    for (const r of (st.reacts || [])) {
      const u = (t - r.t0) / r.dur; if (u < 0 || u > 1) continue;
      const gn = lieF * (r.cut != null ? 1 - smooth(clamp((t - r.cut) / 0.25, 0, 1)) : 1); if (gn <= 0.001) continue;
      const e = smooth(clamp(u / 0.18, 0, 1)) * (1 - smooth(clamp((u - 0.78) / 0.22, 0, 1))) * gn, tt = t - r.t0;
      if (r.k === 'nuzzle') { set('neck', -0.16 * e); set('head', -0.12 * e + 0.075 * e * Math.sin(TAU * 1.9 * tt), 0.12 * e * (r.side || 1)); }            
      else if (r.k === 'swish') { set('tail', -0.25 * e, 0.75 * e * Math.sin(TAU * 1.7 * tt)); if (h.bi.tail2 != null) set('tail2', 0, 0.62 * e * Math.sin(TAU * 1.7 * tt - 0.9)); }      
      else if (r.k === 'stretch' && h.lie) {          
        
        const G = h.lie.geo, D = 0.3, st_ = (a, b) => smooth(clamp((u - a) / (b - a), 0, 1)), lf = (a, b) => { const q = clamp((u - a) / (b - a), 0, 1); return Math.sin(Math.PI * q); };
        const fw = { FL: st_(0.05, 0.19) - st_(0.8, 0.9), FR: st_(0.19, 0.33) - st_(0.88, 0.98), HL: 0, HR: 0 };
        const up = { FL: lf(0.05, 0.19) + lf(0.8, 0.9), FR: lf(0.19, 0.33) + lf(0.88, 0.98), HL: 0, HR: 0 };
        for (const L in fw) { fw[L] *= gn; up[L] *= gn; }
        const sk = st_(0.35, 0.52) * (1 - st_(0.68, 0.8)) * gn, p = -0.06 * sk, d = 0.06 * sk + 0.01 * (up.FL + up.FR), x = -0.07 * sk;
        off[0] += x; off[1] -= d; off[3] += p;
        legIK(h, set, p, d, x, L => [D * fw[L], 0.12 * up[L], -1.0 * up[L]]);
        set('neck', -0.34 * sk - 0.06 * (up.FL + up.FR)); set('head', 0.24 * sk + 0.04 * Math.sin(TAU * 0.8 * tt) * sk); set('tail', -0.12 * sk);
      }
      else if (r.k === 'sneeze') { const j = Math.exp(-Math.pow((u - 0.45) / 0.06, 2)) * gn; set('neck', -0.05 * e - 0.18 * j); set('head', -0.3 * j); off[1] -= 0.012 * j; }          
      else if ((r.k === 'hop' || r.k === 'frisk') && h.lie) {      
        const per = r.k === 'hop' ? 0.5 : 0.42, ph = tt / per, k = e, hi = r.k === 'hop' ? 1 : 0.85;
        const sw = L => { const q = ((ph + (L === 'FL' || L === 'HR' ? 0 : 0.5)) % 1 + 1) % 1; return q < 0.56 ? Math.pow(Math.sin(Math.PI * q / 0.56), 1.3) : 0; };
        const bob = 0.03 * k * Math.abs(Math.sin(TAU * ph));                     
        off[1] += bob; off[3] += 0.03 * k;                                       
        legIK(h, set, 0.03 * k, -bob, 0, L => { const w = sw(L) * k * hi, f = L[0] === 'F'; return [(f ? 0.07 : -0.03) * w, (f ? 0.3 : 0.13) * w, (f ? -1.35 : -0.7) * w]; });
        set('neck', (0.12 + 0.05 * Math.sin(TAU * 2 * ph)) * k); set('head', -0.08 * k * Math.abs(Math.sin(TAU * ph)));
        set('tail', -0.45 * k, 0.32 * k * Math.sin(TAU * ph));
      }
      else if (r.k === 'tilt') { set('head', 0.1 * e, 0.38 * e * (r.side || 1)); set('neck', 0.05 * e, 0.1 * e * (r.side || 1)); }                  
      else if (r.k === 'nod') { set('neck', -0.17 * e * (0.5 + 0.5 * Math.sin(TAU * 2.0 * tt - 1.57))); set('head', -0.08 * e * Math.sin(TAU * 2.0 * tt)); }   
      else if (r.k === 'yawn') { const k = Math.sin(Math.PI * clamp(u * 1.15, 0, 1)) * gn; set('neck', 0.22 * k); set('head', 0.34 * k); off[4] += 0.01 * k; }          
      else if (r.k === 'sniff') { set('neck', -0.5 * e); set('head', -0.28 * e + 0.04 * e * Math.sin(TAU * 4.5 * tt), 0.15 * e * (r.side || 0)); }       
      else if (r.k === 'eat') { set('neck', -0.08 * e - 0.025 * e * Math.sin(TAU * 1.3 * tt)); set('head', 0.06 * e + 0.045 * e * Math.sin(TAU * 2.6 * tt), 0.1 * e * (r.side || 0)); }          
      else if (r.k === 'beg') { set('neck', 0.04 * e); set('head', 0.06 * e, 0.3 * e * (r.side || 1)); }                                          
      else if (r.k === 'happy') { const j = Math.max(0, Math.sin(TAU * 1.5 * tt)) * e; set('neck', 0.1 * j); set('head', -0.06 * j); set('tail', -0.2 * e, 0.55 * e * Math.sin(TAU * 2.0 * tt)); }  
      else if (r.k === 'shake') {          
        const j = Math.exp(-tt * 3.2) * smooth(clamp(tt / 0.08, 0, 1)) * gn, w = Math.sin(TAU * 4.6 * tt) * j;
        set('neck', 0.06 * e, 0.2 * w * (r.side || 1)); set('head', -0.05 * j * Math.abs(Math.sin(TAU * 4.6 * tt)), 0.34 * w * (r.side || 1)); off[5] += 0.012 * w;
      }
      else if (r.k === 'paw') {            
        const L = (r.side || 1) > 0 ? 'FR' : 'FL', ph = clamp((u - 0.12) / 0.76, 0, 1), lift = Math.sin(Math.PI * ph) * gn;
        set(L + '_u', (0.32 * Math.sin(TAU * ph * 1.5)) * lift + 0.18 * lift); set(L + '_k', 0.85 * lift); set(L + '_f', 0.5 * lift);
        set('neck', -0.08 * e); set('head', -0.05 * e);
      }
      else if (r.k === 'headup') { set('neck', 0.3 * e); set('head', -0.12 * e + 0.03 * e * Math.sin(TAU * 0.8 * tt), 0.08 * e * (r.side || 1)); }      
      else if (r.k === 'sway') { const w = Math.sin(TAU * tt / r.dur); off[5] += 0.03 * w * e; off[2] += 0.012 * w * e; set('neck', 0.04 * e, 0.12 * w * e); set('head', 0, 0.1 * w * e); }      
      else if (r.k === 'gather') { set('neck', -0.18 * e); set('head', 0.1 * e); off[1] -= 0.025 * e; off[3] -= 0.02 * e; set('tail', -0.15 * e); }      
      else if (r.k === 'calm') { const w = Math.sin(TAU * 0.35 * tt); set('neck', -0.14 * e + 0.02 * w * e); set('head', 0.04 * e, 0.22 * e * (r.side || 1)); off[5] += 0.02 * e * (r.side || 1); set('tail', 0, 0.25 * e * w); }      
      else if (r.k === 'deep') {           
        const d = r.ds && r.ds.length ? r.ds.reduce((a, s) => a + smooth(clamp((t - s) / 0.45, 0, 1)), 0) / r.ds.length : 0;
        const dn = r.dn != null ? r.dn : DEEP_N, dh = r.dh != null ? r.dh : DEEP_H;
        
        const dg = 0.5 - 0.5 * Math.cos(TAU * 1.05 * tt);
        set('neck', (-0.1 - dn * d) * e - 0.04 * e * dg, 0.02 * e * Math.sin(TAU * 0.52 * tt)); set('head', (-0.14 + dh * d) * e + 0.03 * e * dg + 0.042 * e * Math.sin(TAU * 2.1 * tt), 0.03 * e * Math.sin(TAU * 0.52 * tt + 0.6));
      }      
      else if (r.k === 'lick') { const j = Math.sin(Math.PI * clamp((u - 0.2) / 0.6, 0, 1)); set('neck', -0.1 * e); set('head', 0.12 * j, 0.1 * j * (r.side || 1)); }      
      else if (r.k === 'nibble') { set('neck', -0.3 * e); set('head', -0.05 * e + 0.05 * e * Math.sin(TAU * 3.2 * tt), 0.2 * e * (r.side || 0)); }      
    }
    
    const gz = smooth(st.graze), lk = st.lookS || st.look;
    set('neck', -0.62 * gz + 0.05 * lk[1], 0.35 * lk[0]); set('head', -0.38 * gz + 0.04 * lk[1], 0.25 * lk[0]);
    if (gz > 0.5) {      
      const k = smooth((gz - 0.5) * 2), q = (t / 1.2) % 1, pull = Math.pow(Math.max(0, Math.sin(Math.PI * clamp(q / 0.38, 0, 1))), 1.6);
      set('head', (0.032 * Math.sin(TAU * t * 1.9) - 0.05 * pull) * k); set('neck', 0.045 * pull * k, 0.03 * k * Math.sin(TAU * t / 3.4));
    }
    
    if (!h.lie) h.lie = buildLieKeys(h.bones, h.probe);
    
    const slE = lerp(st.sl, smooth(st.sl), 0.5), riE = Math.pow(st.rise, 1.3);
    const lieK = st.poseKey || (st.sl > 0.001 ? fixGround(h, plantLegs(h, st.rise > 0 ? keyAt(h.lie, RISE_SEQ, riE) : keyAt(h.lie, LIE_SEQ, slE))) : null);
    if (lieK) {
      off[0] += lieK.x; off[1] += -lieK.d; off[3] += lieK.p; off[5] = (off[5] || 0) + lieK.r;
      for (const L of ['FL', 'FR', 'HL', 'HR']) { set(L + '_u', lieK[L][0]); set(L + '_k', lieK[L][1]); set(L + '_f', lieK[L][2]); }
      set('neck', lieK.neck); set('head', lieK.head); set('tail', lieK.tail, lieK.tailY);
      const dz = smooth(st.doze || 0); set('neck', -0.26 * dz); set('head', -0.2 * dz);      
      if (st.flop != null) {             
        const k = smooth(clamp((st.sl - 0.8) / 0.2, 0, 1)) * (1 - smooth(clamp(st.rise * 2.5, 0, 1))), tt = t - st.flop;
        off[5] += 0.02 * Math.sin(TAU * 0.55 * tt) * k; set('neck', -0.08 * k + 0.04 * k * Math.sin(TAU * 0.4 * tt)); set('head', -0.08 * k, 0.12 * k);      
        set('tail', 0, 0.3 * k * Math.sin(TAU * 0.7 * tt));
      }
    }
    return boneMats(h, rot, off, trs);
  }

  
  
  const AREA = { cx: 526, cy: 1090, rx: 280, ry: 300 }, TRACK = { cx: 526, cy: 1070, rx: 400, ry: 410, n: 3.2 };
  
  let TP = null;
  function trackPts() {
    if (TP) return TP;
    const N = 1200, e = 2 / TRACK.n, P = [];
    for (let i = 0; i < N; i++) {
      const th = Math.PI / 2 - i / N * TAU, c = Math.cos(th), sn = Math.sin(th);
      P.push([TRACK.cx + TRACK.rx * Math.sign(c) * Math.pow(Math.abs(c), e), TRACK.cy + TRACK.ry * Math.sign(sn) * Math.pow(Math.abs(sn), e)]);
    }
    const L = [0];
    for (let i = 1; i <= N; i++) { const a = P[i - 1], b = P[i % N]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], (b[1] - a[1]) / 0.5)); }
    TP = { P, L, N, total: L[N] }; return TP;
  }
  function trackAt(sArc) {           
    const tp = trackPts(), N = tp.N; const s = ((sArc % tp.total) + tp.total) % tp.total;
    let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tp.L[m] <= s) lo = m; else hi = m; }
    const f = (s - tp.L[lo]) / ((tp.L[hi] - tp.L[lo]) || 1), a = tp.P[lo % N], b = tp.P[hi % N];
    const p0 = tp.P[(lo - 4 + N) % N], p1 = tp.P[(hi + 4) % N];        
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2((p1[1] - p0[1]) / 0.5, p1[0] - p0[0])];
  }
  function trackNear(x, y) {         
    const tp = trackPts(); let bi = 0, bd = 1e18;
    for (let i = 0; i < tp.N; i += 2) { const d = (tp.P[i][0] - x) ** 2 + ((tp.P[i][1] - y) / 0.5) ** 2; if (d < bd) { bd = d; bi = i; } }
    return [tp.L[bi], Math.sqrt(bd)];
  }     
  
  function pickWalkTarget(h, st, rnd) {
    const fits = (x, y) => { const sc = scaleAt(h, y), d = Math.atan2((y - st.y) / 0.5, x - st.x), hx = sc * (1.45 * Math.abs(Math.cos(d)) + 0.35); return x - hx >= 8 && x + hx <= 1044; };
    
    const clear = (x, y) => !(st.poops || []).some(q => { const d = y - q.y, sc = scaleAt(h, y); return !q.sw && d > 0 && d < 0.95 * sc && Math.abs(x - q.x) < 1.25 * sc; });
    st.tgt = null;
    for (let k = 0; k < 30; k++) {
      const a = rnd() * TAU, r = Math.sqrt(rnd());
      const x = AREA.cx + Math.cos(a) * r * AREA.rx, y = AREA.cy + Math.sin(a) * r * AREA.ry;
      if (Math.hypot(x - st.x, (y - st.y) * 1.6) > 140 && fits(x, y) && (k >= 24 || clear(x, y))) { st.tgt = [x, y]; break; }
    }
    if (!st.tgt) {                     
      const y = AREA.cy + (rnd() * 2 - 1) * AREA.ry; st.tgt = [clamp(st.x, AREA.cx - 40, AREA.cx + 40), y];
    }
    return true;
  }
  function brain(opt) {
    const rnd = opt.rnd || Math.random;
    const st = { x: 520, y: 1120, dir: Math.PI * 0.15, dirV: 0, mode: 'idle', until: 0, gw: 0, gr: 0, phase: { walk: 0, run: 0 }, graze: 0, look: [0, 0], lookS: [0, 0], sleep: 0, tailFlick: 0,
      eff: 0.6, wAmp: 1, rAmp: 1, runV: 0, tPrev: null, sl: 0, rise: 0, doze: 0,
      tgt: null, n: 0, tod: opt.tod || 'morning', lap: 0, lapA: 0, want: { graze: 0, look: [0, 0] }, nextFlick: 2, force: opt.force || null, stand: !!opt.stand };
    return st;
  }
  const depth = y => clamp((y - 600) / (1550 - 600), 0, 1);
  function decide(h, st, t, rnd) {
    st.n++;
    
    let special = null, fsec = 0;
    if (st.force && st.force.length) { const f = st.force.shift().split(':'); st._lastForce = f; special = f[0]; fsec = Number(f[1] || 0); }
    else if (rnd() < 1 / 30) special = 'special';
    st.forcedWalk = false;
    
    
    if (st.stand && !['idle', 'look', 'shake', 'paw', 'headup', 'nod', 'swish', 'sway'].includes(special)) {
      const k = rnd(); special = k < 0.26 ? 'idle' : k < 0.44 ? 'look' : k < 0.58 ? 'shake' : k < 0.68 ? 'paw' : k < 0.78 ? 'headup' : k < 0.86 ? 'sway' : k < 0.93 ? 'swish' : 'nod';
      if (!fsec) fsec = special === 'idle' ? 3 + rnd() * 3 : 0;
    }
    if (['shake', 'paw', 'headup', 'nod', 'swish', 'sway'].includes(special)) {
      const D = { shake: 1.1, paw: 2.2, headup: 3.2, nod: 1.6, swish: 2.2, sway: 4.2 }[special], side = rnd() < 0.5 ? -1 : 1;
      st.mode = 'idle'; st.want.graze = 0; st.want.look = [0, 0]; react(st, special, D, t, { side });
      st.until = t + D + (fsec || 0.8 + rnd() * 1.6); return;
    }
    if (st.stand && special === 'look') { st.mode = 'idle'; st.until = t + (fsec || 3 + rnd() * 2.5); st.want.graze = 0; st.want.look = [(rnd() < 0.5 ? -1 : 1) * (0.45 + 0.4 * rnd()), 0.1 + 0.2 * rnd()]; return; }
    if (special === 'gallop') { st.mode = 'gallop'; st.until = t + 1e9; st.runV = st.runV || 0; return; }      
    if (special === 'walkto') { const f = st._lastForce; st.tgt = [Number(f[1]), Number(f[2])]; st.mode = 'walk'; st.until = t + 30; st.forcedWalk = true; return; }
    if (special === 'poop') { st.mode = 'idle'; st.until = t + (fsec || 4); st.want.graze = 0; st.want.look = [0, 0]; st.poopReq = true; return; }      
    if (special === 'idle' || special === 'graze' || special === 'look') {
      st.mode = 'idle'; st.until = t + (fsec || 5);
      st.want.graze = special === 'graze' ? 1 : 0; st.want.look = special === 'look' ? [0.7, -0.2] : [0, 0]; return;
    }
    if (special === 'special' || special === 'run' || special === 'sleep') {
      
      
      if (special === 'sleep' || (st.tod === 'night' && special !== 'run')) { st.mode = 'idle'; st.until = t + (special === 'sleep' ? Math.max(3, fsec || 6) : 6); st.want.graze = 0; st.want.look = [0.6, 0.35]; return; }
      if (st.tod !== 'night' && (h.opt.stage || 1) > 1.4) {      
        st.mode = 'idle'; st.until = t + 6; st.want.graze = 0; st.want.look = [0.6, 0.35]; return;
      }
      if (st.tod !== 'night') {
        st.mode = 'run'; st.lap = 0; st.runV = 0; st.runEnd = 0; st.runT = 0; st.tPrev = null; st.toTrack = true; return;
      }
    }
    if (special === 'walk' || (!special && rnd() < 0.5)) {          
      pickWalkTarget(h, st, rnd);
      st.mode = 'walk'; st.until = t + 30; return;
    }
    
    st.mode = 'idle'; st.until = t + 3.5 + rnd() * 5;      
    const k = rnd();
    st.want.graze = k < 0.35 ? 1 : 0;
    st.want.look = k >= 0.35 && k < 0.7 ? [(rnd() - 0.5) * 1.6, (rnd() - 0.5) * 0.8] : [0, 0];
    if (k >= 0.7 && !(st.force && st.force.length)) {      
      const a = rnd(), kind = a < 0.34 ? 'swish' : a < 0.6 ? 'shake' : a < 0.82 ? 'headup' : 'paw';
      react(st, kind, { swish: 1.8, shake: 1.1, headup: 2.4, paw: 1.8 }[kind], t + 0.5 + rnd() * 1.2, { side: rnd() < 0.5 ? -1 : 1 });
    }
  }
  
  function steer(st, target, dt, maxW, gain, resp, ff) {
    const w = clamp(angDiff(st.dir, target) * gain + (ff || 0), -maxW, maxW);
    st.dirV += (w - st.dirV) * Math.min(1, dt * resp);
    st.dir += st.dirV * dt;
  }
  
  function step(h, st, t, dt, rnd) {
    rnd = rnd || Math.random;
    
    if (st.mode === 'sleep') { st.mode = 'idle'; st.until = Math.min(st.until, t + 2); }      
    if (t >= st.until && st.mode !== 'run' && !st.careHold) decide(h, st, t, rnd);      
    const s = scaleAt(h, st.y);
    let wantW = 0, wantR = 0, effT = st.eff, steered = false;
    
    
    const hk = (st.mode === 'walk' || st.mode === 'turn') && st.hurry > 1 ? st.hurry : 1;
    if (st.mode === 'walk' && st.tgt) {
      const dx = st.tgt[0] - st.x, dy = st.tgt[1] - st.y, dist = Math.hypot(dx, dy / 0.5);
      const want = Math.atan2(dy / 0.5, dx), turn = angDiff(st.dir, want);
      steer(st, want, dt, 1.5 * hk, 2.3 * hk, 5 * hk); steered = true;      
      wantW = 1;
      effT = lerp(1, hk > 1 && dist > 170 ? 0.5 : 0.25, smooth((Math.abs(turn) - 0.25) / 0.9)) * clamp(dist / 90, 0.5, 1);   
      
      st.closeT = dist < 110 ? (st.closeT || 0) + dt : 0;
      if (dist < Math.max(hk > 1 ? 40 : 28, 0.06 * s * h.H) || (hk > 1 && st.closeT > 1.4)) {
        st.closeT = 0;
        
        if (!(st.force && st.force.length) && !st.forcedWalk && !st.careHold && rnd() < 0.55 && pickWalkTarget(h, st, rnd)) { st.until = t + 30; }
        else { st.mode = 'idle'; st.until = st.force && st.force.length ? t : t + 2.5 + rnd() * 4.5; st.want.graze = rnd() < 0.3 ? 1 : 0; st.want.look = [0, 0]; }
      }
    } else if (st.mode === 'turn') {               
      const d = angDiff(st.dir, st.turnTo);
      steer(st, st.turnTo, dt, 1.6 * hk, 3 * hk, 6 * hk); steered = true;
      wantW = Math.abs(d) > 0.07 ? 1 : 0; effT = 0.3;
      if (Math.abs(d) < 0.05 && Math.abs(st.dirV) < 0.12 * hk) { st.mode = 'idle'; st.until = st.careHold ? t + 1e3 : t + 3; }
    } else if (st.mode === 'gallop') {             
      const vWalk = walkSpeed(h, 1, 1);
      st.runV += clamp(RUN_V - st.runV, -3.6 * dt, 3.0 * dt);
      wantR = clamp((st.runV - vWalk) / RUN_MIX, 0, 1); wantW = st.runV > 0.05 ? 1 - wantR : 0; effT = 1;
      st.x += Math.cos(st.dir) * st.runV * s * dt; st.y += Math.sin(st.dir) * st.runV * s * dt * 0.5;
    } else if (st.mode === 'run') {
      
      const vWalk = walkSpeed(h, 1, 1);
      const tv = st.toTrack ? 3.4 : st.lap < 0.9 ? RUN_V : vWalk * 0.9;      
      st.runV += clamp(tv - st.runV, -3.6 * dt, 3.0 * dt);                   
      wantR = clamp((st.runV - vWalk) / RUN_MIX, 0, 1); wantW = st.runV > 0.05 ? 1 - wantR : 0;   
      effT = clamp(st.runV / vWalk, 0.25, 1);
      const v = st.runV * s;                                                 
      if (st.toTrack) {
        
        const [s0, d0] = trackNear(st.x, st.y), q = trackAt(s0 + 260);
        const ox = (q[0] - TRACK.cx) * 1.08 + TRACK.cx, oy = (q[1] - TRACK.cy) * 1.08 + TRACK.cy;
        st.runT = (st.runT || 0) + dt;
        steer(st, Math.atan2((oy - st.y) / 0.5, ox - st.x), dt, 2.2, 3.0, 6); steered = true;
        st.x += Math.cos(st.dir) * v * dt; st.y += Math.sin(st.dir) * v * dt * 0.5;
        if (d0 < 22 || st.runT > 4) { st.toTrack = false; st.lapS = s0; st.lapS0 = s0; st.tPrev = null; }
      } else {
        st.lapS += v * dt; st.lap = (st.lapS - st.lapS0) / trackPts().total;      
        const q = trackAt(st.lapS);
        const e = Math.min(1, dt * 8); st.x += (q[0] - st.x) * e; st.y += (q[1] - st.y) * e;
        const ta = q[2];
        const ff = st.tPrev == null || dt <= 0 ? 0 : angDiff(st.tPrev, ta) / dt; st.tPrev = ta;     
        steer(st, ta, dt, 4, 5, 8, ff); steered = true;
        if (st.lap >= 1 && st.runV < vWalk * 0.95) {                          
          st.runEnd += dt;
          if (st.runEnd > 1.6) { st.mode = 'idle'; st.until = st.force && st.force.length ? t : t + 3 + rnd() * 4; st.want.graze = 0; st.want.look = [0, 0]; }
        }
      }
    }
    if (!steered) { st.dirV *= Math.max(0, 1 - dt * 4); st.dir += st.dirV * dt; }      
    
    st.eff += (effT - st.eff) * Math.min(1, dt * 3.4 * hk);
    st.gw += clamp(wantW - st.gw, -dt * 2.4 * hk, dt * 2.4 * hk); st.gr += clamp(wantR - st.gr, -dt * 1.6, dt * 1.6);
    const gz = st.mode === 'idle' ? st.want.graze : 0; st.graze += clamp(gz - st.graze, -dt * 1.15, dt * 1.15);      
   
    const lk = st.mode === 'idle' ? st.want.look : [0, 0]; st.look = st.look.map((v, i) => v + clamp(lk[i] - v, -dt * 2.0, dt * 2.0));      
    st.lookS = st.lookS.map((v, i) => v + (st.look[i] - v) * Math.min(1, dt * 5.5));
    
    
    
    
    st.sl = 0; st.rise = 0; st.doze = 0; st.sleep = 0; st.flop = null; st.lieDur = null;
    
    const g = GAITS.walk, gR = GAITS.run;
    st.wAmp = 0.5 + 0.5 * st.eff;
    st.phase.walk = (st.phase.walk + dt / walkOf(h).T * (0.7 + 0.3 * st.eff) * hk * (st.gw > 0.01 ? 1 : 0)) % 1;
    const vr = Math.max(st.runV || 0, 0.01), cr = 0.8 + 0.2 * clamp(vr / RUN_V, 0, 1);
    st.rAmp = clamp(Math.asin(clamp(vr * gR.st * gR.T / (2 * h.legLen * cr), 0, 0.99)) / gR.A, 0.35, 1.15);
    st.phase.run = (st.phase.run + dt / gR.T * cr * (st.gr > 0.01 ? 1 : 0)) % 1;
    if (st.mode !== 'run' && st.mode !== 'gallop') {
      const v = walkSpeed(h, st.eff, smooth(st.gw)) * s * (st.mode === 'turn' ? 0.25 : 1) * hk;      
      st.x += Math.cos(st.dir) * v * dt; st.y += Math.sin(st.dir) * v * dt * 0.5;
    }
    
    if (t > st.nextFlick) { st.nextFlick = t + 1.6 + rnd() * 3.6; st.flickT = t; st.flickS = rnd() < 0.5 ? -1 : 1; }
    
    
    if (st.nextReset == null) st.nextReset = t + 120;
    if (t >= st.nextReset) { st.nextReset += 120; if (rnd() < 1 / 7) st.poopReq = true; }
    if (st.stand) st.poopReq = false;          
    if (st.poopReq && st.poopT == null && !st.poopHold && !(st.sl > 0.001) && st.mode !== 'run' && st.mode !== 'gallop') {      
      st.poopT = t; st.poopReq = false; st.mode = 'idle'; st.until = Math.max(st.until, t + POOP_DUR + 0.3); st.want.graze = 0; st.want.look = [0, 0];
      st.poopImg = Math.floor(rnd() * 3) % 3; st.poopDone = false;
    }
    if (st.poopT != null) {
      const pu = (t - st.poopT) / POOP_DUR;
      st.poopE = pu < 1 ? smooth(clamp(pu / 0.22, 0, 1)) * (1 - smooth(clamp((pu - 0.72) / 0.28, 0, 1))) : 0;
      if (pu >= 0.42 && !st.poopDone) {
        st.poopDone = true; st.poops = st.poops || [];
        const back = 1.34 * s, in0 = 0.24 * s, cx = Math.cos(st.dir), sy = Math.sin(st.dir) * 0.5;      
        st.poops.push({ x: st.x - cx * back, y: st.y - sy * back, sx: cx * in0, sy: sy * in0, img: st.poopImg, t0: t, h0: 1.05, w: [0.3, 0.5, 0.42][st.poopImg] * (h.opt.stage || 1) });
        const live = st.poops.filter(q => !q.sw); if (live.length > 3) st.poops.splice(st.poops.indexOf(live[0]), 1);      
      }
      if (pu >= 1) { st.poopT = null; st.poopE = 0; }
    }
    const fu = st.flickT ? (t - st.flickT) / 0.85 : 9, fw = u => (u > 0 && u < 1 ? Math.sin(TAU * 1.5 * u) * Math.pow(Math.sin(Math.PI * u), 0.8) : 0);      
    st.tailFlick = fu < 1 ? 0.24 * bump(fu, 1.4) : 0; st.flickY = 0.5 * (st.flickS || 1) * fw(fu); st.flickY2 = 0.62 * (st.flickS || 1) * fw((fu - 0.12) / 0.88);
  }
  
  function scaleAt(h, y) { return (h.opt.base || 175) * lerp(0.68, 1.18, depth(y)) * (h.opt.stage || 1); }     

  
  const LIGHT = {
    morning: { sun: [-0.45, 0.75, 0.48], sunC: [1.0, 0.97, 0.9], amb: [0.53, 0.52, 0.51], fill: [0.9, 0.88, 0.9], shadow: 0.32, skyT: [0.569, 1.083, 1.348], gndT: [1.313, 1.012, 0.675] },      
    evening: { sun: [-0.8, 0.35, 0.45], sunC: [1.05, 0.72, 0.48], amb: [0.42, 0.36, 0.38], fill: [0.85, 0.78, 0.82], shadow: 0.26, skyT: [1.134, 0.941, 0.924], gndT: [1.471, 0.978, 0.551] },
    night: { sun: [0.3, 0.6, 0.7], sunC: [0.36, 0.42, 0.62], amb: [0.2, 0.22, 0.3], fill: [0.75, 0.82, 1.0], shadow: 0.18, skyT: [0.214, 0.919, 1.867], gndT: [1.055, 0.962, 0.983] },
    divine: { sun: [0.45, 0.8, 0.45], sunC: [1.08, 1.0, 0.86], amb: [0.6, 0.57, 0.52], fill: [0.98, 0.92, 0.84], shadow: 0.26, skyT: [0.812, 1.013, 1.175], gndT: [1.364, 1.02, 0.616] },      
    abyss: { sun: [0.25, 0.6, 0.75], sunC: [0.6, 0.48, 0.82], amb: [0.3, 0.24, 0.42], fill: [0.78, 0.6, 1.0], shadow: 0.22, skyT: [0.412, 0.683, 1.905], gndT: [0.984, 0.938, 1.078] },        
  };

  
  const hemiOf = lt => lt.hemi || (lt.hemi = {
    sky: lt.amb.map((a, i) => a * (1 + 0.3 * ((lt.skyT || [1, 1, 1])[i] - 1))),
    gnd: lt.amb.map((a, i) => a * (1 + 0.6 * ((lt.gndT || [1, 1, 1])[i] - 1)) * 0.5) });
  
  function blendOf(st) { return st.sl > 0.001 ? (st.rise > 0 ? smooth((st.rise - 0.7) / 0.3) : 1 - smooth(st.sl * 3)) : 1; }
  
  function draw(h, st, t, view) {
    const gl = h.gl, lt = LIGHT[st.light || st.tod];
    const s = scaleAt(h, st.y) * view.k;                     
    const cx = (st.x * view.k + view.ox) / view.W * 2 - 1, cy = 1 - (st.y * view.k + view.oy) / view.H * 2;
    const mats = pose(h, st, t);
    const pitch = view.pitch != null ? view.pitch : 0.49;      
    let V = M.mul(M.rx(pitch), M.ry(-st.dir));              
    const R3 = [V[0], V[1], V[2], V[4], V[5], V[6], V[8], V[9], V[10]];      
    V = M.mul(M.sc(s / view.W * 2, s / view.H * 2, 0.4), V);
    h.last = { mats, V, cx, cy, view, s, R3 };                
    if (view.dry) return;                                     
    const sg = view.sign && view.sign.tex ? view.sign : null, sgBack = !!sg && sg.base <= st.y;      
    const PO = st.poops && st.poops.length && h.poopTex.length ? st.poops : null, pBack = q => sgBack && q.y < sg.base, pTop = q => !!sg && !sgBack && q.y >= sg.base;      
    if (PO && sgBack) drawPoops(h, st, t, view, lt, s, 'flat', pBack);
    if (sgBack) drawSign(h, sg, view);
    if (st.trash && st.trash.length && h.trashTex.length) drawTrash(h, st, t, view, lt);      
    
    gl.useProgram(h.S); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, h.B.quad); gl.enableVertexAttribArray(h.loc.sp); gl.vertexAttribPointer(h.loc.sp, 2, gl.FLOAT, false, 0, 0);
    const len = 0.62 * (1 - st.sleep * 0.15), sx = s * (Math.abs(Math.cos(st.dir)) * len + 0.32) / view.W * 2, sy = s * (0.2 + 0.2 * Math.abs(Math.sin(st.dir))) / view.H * 2;      
    gl.uniform4f(h.loc.uE, cx + (st.tod === 'evening' ? sx * 0.25 : 0), cy, sx * (st.tod === 'evening' ? 1.3 : 1), sy);
    gl.uniform1f(h.loc.uO, lt.shadow);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (h.hoof && (view.quality || {}).hoof !== 0) for (const L of ['FL', 'FR', 'HL', 'HR']) {      
      const b = h.bi[L + '_f'], p = h.hoof[L]; if (b == null || !p) continue; const Bm = mats[b];
      const w = [0, 1, 2].map(r => Bm[r] * p[0] + Bm[4 + r] * p[1] + Bm[8 + r] * p[2] + Bm[12 + r]);
      const k = 1 - smooth(clamp((w[1] - 0.03) / 0.45, 0, 1)); if (k < 0.01) continue;
      const qx = V[0] * w[0] + V[8] * w[2] + V[12], qy = V[1] * w[0] + V[9] * w[2] + V[13], r = 0.2 * s;
      gl.uniform4f(h.loc.uE, cx + qx, cy + qy, r / view.W * 2, r * 0.42 / view.H * 2);
      gl.uniform1f(h.loc.uO, lt.shadow * 0.9 * k);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (st.props) for (const pr of st.props) {      
      if (!pr.sh || !(pr.sh[3] > 0.001)) continue; const [x, z, r, o] = pr.sh;
      const qx = V[0] * x + V[8] * z + V[12], qy = V[1] * x + V[9] * z + V[13];
      gl.uniform4f(h.loc.uE, cx + qx, cy + qy, r * s / view.W * 2, r * s * 0.42 / view.H * 2); gl.uniform1f(h.loc.uO, lt.shadow * o);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disableVertexAttribArray(h.loc.sp);
    if (PO) drawPoops(h, st, t, view, lt, s, 'sh', q => !pBack(q) && !pTop(q));
    
    gl.useProgram(h.P); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthFunc(gl.LEQUAL);
    const at = (b, loc, n, type, norm, stride) => { if (loc < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, type || gl.FLOAT, !!norm, stride || 0, 0); };
    at(h.B.pos, h.loc.aPos, 3); at(h.B.bone, h.loc.aBone, 1); at(h.B.bone2, h.loc.aBone2, 1); at(h.B.bw, h.loc.aBw, 1, gl.UNSIGNED_BYTE, true);
    gl.uniform1f(h.loc.uBlend, blendOf(st));
    if (h.loc.aCv >= 0) { if (h.B.cv) at(h.B.cv, h.loc.aCv, 1, gl.UNSIGNED_BYTE, true); else { gl.disableVertexAttribArray(h.loc.aCv); gl.vertexAttrib1f(h.loc.aCv, 0.5); } }
    if (h.fmt2) {
      at(h.B.nrm, h.loc.aNrm, 4, gl.BYTE, true, 4); at(h.B.uv, h.loc.aUV, 2, gl.UNSIGNED_SHORT, true);
      if (h.loc.aCol >= 0) { if (h.B.fx) at(h.B.fx, h.loc.aCol, 4, gl.UNSIGNED_BYTE, true); else { gl.disableVertexAttribArray(h.loc.aCol); gl.vertexAttrib4f(h.loc.aCol, 1, 1, 1, 0); } }
      const fix = h.meta.fix || {}; gl.uniform3f(h.loc.uFix, fix.two ? 1 : 0, fix.nfix ? 1 : 0, h.B.fx ? 1 : 0);      
      
      gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, h.tex); gl.uniform1i(h.loc.uTex, 6); gl.uniform1f(h.loc.uTexOn, h.tex ? 1 : 0);
      gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, h.ntex); gl.uniform1i(h.loc.uNrm, 7); gl.uniform1f(h.loc.uNrmOn, h.ntex && (view.quality || {}).nm !== 0 ? 1 : 0); gl.activeTexture(gl.TEXTURE0);
    } else {
      at(h.B.nrm, h.loc.aNrm, 3); at(h.B.col, h.loc.aCol, 3, gl.UNSIGNED_BYTE, true);
      if (h.loc.aUV >= 0) { gl.disableVertexAttribArray(h.loc.aUV); gl.vertexAttrib2f(h.loc.aUV, 0, 0); }
      gl.uniform1f(h.loc.uTexOn, 0); gl.uniform1f(h.loc.uNrmOn, 0); gl.uniform3f(h.loc.uFix, 0, 0, 0);
    }
    
    const UB = h.ub || (h.ub = { b: new Float32Array(18 * 16), v: new Float32Array(16), r: new Float32Array(9), id: M.id() });
    for (let bi = 0; bi < 18; bi++) { const m = bi < mats.length ? mats[bi] : UB.id, o = bi * 16; for (let j = 0; j < 16; j++) UB.b[o + j] = m[j]; }
    gl.uniformMatrix4fv(h.loc.uB, false, UB.b);
    UB.v.set(V); UB.r.set(R3); gl.uniformMatrix4fv(h.loc.uV, false, UB.v); gl.uniformMatrix3fv(h.loc.uR, false, UB.r);
    gl.uniform4f(h.loc.uP, cx, cy, 0.08, 0);
    const n = Math.hypot(...lt.sun); gl.uniform3f(h.loc.uSun, lt.sun[0] / n, lt.sun[1] / n, lt.sun[2] / n);
    gl.uniform3fv(h.loc.uSunC, lt.sunC); gl.uniform3fv(h.loc.uAmb, lt.amb); gl.uniform3fv(h.loc.uFill, lt.fill); gl.uniform1f(h.loc.uLift, h.opt.lift || 0); gl.uniform1f(h.loc.uA, 1);
    const hm = hemiOf(lt); gl.uniform3fv(h.loc.uSky, hm.sky); gl.uniform3fv(h.loc.uGnd, hm.gnd);
    const Q = view.quality || {};          
    gl.uniform1f(h.loc.uAoOn, h.fmt2 && h.meta.ao && Q.ao !== 0 ? 1 : 0); gl.uniform1f(h.loc.uSm, Q.sm != null ? Q.sm : 0.55); gl.uniform1f(h.loc.uGrain, Q.grain != null ? Q.grain : 0); gl.uniform1f(h.loc.uCv, h.B.cv ? (Q.cv != null ? Q.cv : 1) : 0); gl.uniform1f(h.loc.uDbg, Q.dbg ? 1 : 0);      
    
    const gk = h.glow && h.eyes ? (0.84 + 0.16 * Math.sin(TAU * t / 2.8)) * (1 - 0.92 * smooth(st.doze || 0)) * (st.glowK != null ? st.glowK : 1) * (h.opt.glowK != null ? h.opt.glowK : 1) : 0;      
    gl.uniform4f(h.loc.uEm, h.em[0], h.em[1], h.em[2], h.bi.head != null ? h.bi.head : -9);
    if (gk > 0) {
      const e0 = h.eyes[0].p, e1 = h.eyes[1].p;
      gl.uniform3f(h.loc.uE0, e0[0] - h.em[0], e0[1] - h.em[1], e0[2] - h.em[2]); gl.uniform3f(h.loc.uE1, e1[0] - h.em[0], e1[1] - h.em[1], e1[2] - h.em[2]);
      gl.uniform3fv(h.loc.uGc, h.glow); gl.uniform2f(h.loc.uGr, h.eyeR, Math.min(1, gk * 1.1));
    } else gl.uniform2f(h.loc.uGr, 1, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, h.B.idx);
    gl.drawElements(gl.TRIANGLES, h.meta.i, h.meta.idx32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
    [h.loc.aPos, h.loc.aNrm, h.loc.aCol, h.loc.aBone, h.loc.aBone2, h.loc.aBw, h.loc.aUV, h.loc.aCv].forEach(l => { if (l >= 0) gl.disableVertexAttribArray(l); });
    if (st.props && st.props.length) drawProps(h, st, view);      
    if (st.inpan && st.inpan.length && (h.trashTex.length || h.poopTex.length)) drawInPan(h, st, view, lt, V, cx, cy);      
    if (PO) drawPoops(h, st, t, view, lt, s, 'img', q => !pBack(q) && !pTop(q));
    gl.disable(gl.DEPTH_TEST);
    if (gk > 0) drawEyeGlow(h, mats, V, R3, cx, cy, s, view, gk);
    if (sg && !sgBack) { drawSign(h, sg, view); if (PO) { drawPoops(h, st, t, view, lt, s, 'top', pTop); gl.disable(gl.DEPTH_TEST); } }
  }
  
  
  
  function drawSign(h, sg, view) {
    const gl = h.gl;
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, h.B.quad);
    gl.useProgram(h.PS); gl.enableVertexAttribArray(h.loc.pp); gl.vertexAttribPointer(h.loc.pp, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, sg.tex); gl.uniform1i(h.loc.pT, 5); gl.activeTexture(gl.TEXTURE0);
    gl.uniform3f(h.loc.pTint, 1, 1, 1);
    const cx = (sg.x + sg.w / 2) * view.k + view.ox, cy = (sg.y + sg.h / 2) * view.k + view.oy;
    gl.uniform4f(h.loc.pE, cx / view.W * 2 - 1, 1 - cy / view.H * 2, sg.w * view.k / view.W, sg.h * view.k / view.H);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disableVertexAttribArray(h.loc.pp);
  }
  
  
  
  
  const TRASH_KY = 0.6;
  function drawTrash(h, st, t, view, lt) {
    const gl = h.gl, tint = [0, 1, 2].map(i => Math.min(1.05, lt.amb[i] + lt.sunC[i] * 0.55));
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, h.B.quad);
    for (let pass = 0; pass < 2; pass++) {               
      if (pass === 0) { gl.useProgram(h.S); gl.enableVertexAttribArray(h.loc.sp); gl.vertexAttribPointer(h.loc.sp, 2, gl.FLOAT, false, 0, 0); }
      else { gl.useProgram(h.TS); gl.enableVertexAttribArray(h.loc.tp); gl.vertexAttribPointer(h.loc.tp, 2, gl.FLOAT, false, 0, 0); gl.uniform3fv(h.loc.tTint, tint); gl.uniform1i(h.loc.tT, 5); }
      for (const q of st.trash) {
        if (!q.items) continue;
        const ss = scaleAt(h, q.y) / (h.opt.stage || 1) * view.k, sp = q.sp != null ? q.sp : 1, qa = q.a != null ? q.a : 1; if (qa <= 0.004) continue;
        for (const it of q.items) {
          const tex = h.trashTex[it.k % h.trashTex.length]; if (!tex) continue;
          const u = q.t0 != null ? clamp((t - q.t0 - (it.d || 0)) / 0.42, 0, 1) : 1; if (u <= 0) continue;
          const fall = (1 - u) * (1 - u), a = qa * Math.min(1, u * 2.5), kk = (0.55 + 0.45 * sp) * (1 + 0.25 * fall);
          const wpx = it.w * ss * kk, hpx = wpx * tex.h / tex.w, r = it.r + (q.tw || 0) * (it.k % 2 ? 1 : -1) + fall * 2.2 * (it.k % 2 ? 1 : -1), c = Math.cos(r), sn = Math.sin(r);
          const gx = (q.x + it.dx * sp * ss / view.k) * view.k + view.ox, gy = (q.y + it.dy * sp * TRASH_KY * ss / view.k) * view.k + view.oy - fall * 0.55 * ss;
          if (pass === 0) { gl.uniform4f(h.loc.uE, gx / view.W * 2 - 1, 1 - (gy + 0.03 * ss) / view.H * 2, wpx * 0.56 / view.W * 2, wpx * 0.56 * TRASH_KY / view.H * 2); gl.uniform1f(h.loc.uO, lt.shadow * 0.55 * a * (1 - fall)); }
          else { gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tex.t); gl.activeTexture(gl.TEXTURE0);
            gl.uniform4f(h.loc.tE, gx / view.W * 2 - 1, 1 - gy / view.H * 2, 0, 0); gl.uniform4f(h.loc.tM, c * wpx / view.W, -sn * hpx / view.W, sn * wpx * TRASH_KY / view.H, c * hpx * TRASH_KY / view.H); gl.uniform1f(h.loc.tA, a); }
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
      gl.disableVertexAttribArray(pass === 0 ? h.loc.sp : h.loc.tp);
    }
  }
  
  
  
  
  function drawInPan(h, st, view, lt, V, cx, cy) {
    const gl = h.gl, tint = [0, 1, 2].map(i => Math.min(1.05, lt.amb[i] + lt.sunC[i] * 0.55) * 0.92);      
    const P = w => [V[0] * w[0] + V[4] * w[1] + V[8] * w[2] + V[12], V[1] * w[0] + V[5] * w[1] + V[9] * w[2] + V[13], 0.5 - (V[2] * w[0] + V[6] * w[1] + V[10] * w[2] + V[14]) * 0.08];
    gl.useProgram(h.TS); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, h.B.quad); gl.enableVertexAttribArray(h.loc.tp); gl.vertexAttribPointer(h.loc.tp, 2, gl.FLOAT, false, 0, 0); gl.uniform1i(h.loc.tT, 5);
    for (const e of st.inpan) {
      const L = e.poop ? h.poopTex : h.trashTex, tex = L.length ? L[e.k % L.length] : null; if (!tex || !(e.a > 0.004)) continue;
      const ar = tex.h / tex.w, vv = [e.v[0] * ar, e.v[1] * ar, e.v[2] * ar], c = [e.c[0] + vv[0] * e.cy, e.c[1] + vv[1] * e.cy, e.c[2] + vv[2] * e.cy];
      const q0 = P(c), qu = P([c[0] + e.u[0], c[1] + e.u[1], c[2] + e.u[2]]), qv = P([c[0] + vv[0], c[1] + vv[1], c[2] + vv[2]]);
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tex.t); gl.activeTexture(gl.TEXTURE0);
      gl.uniform3fv(h.loc.tTint, e.gold ? [1.55, 1.2, 0.42] : tint); gl.uniform1f(h.loc.tA, e.a);
      gl.uniform4f(h.loc.tE, cx + q0[0], cy + q0[1], q0[2], 0); gl.uniform4f(h.loc.tM, qu[0] - q0[0], qv[0] - q0[0], qu[1] - q0[1], qv[1] - q0[1]); gl.uniform2f(h.loc.tZ, qu[2] - q0[2], qv[2] - q0[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.uniform2f(h.loc.tZ, 0, 0); gl.depthMask(true); gl.disableVertexAttribArray(h.loc.tp);
  }
  
  
  
  
  
  function drawPoops(h, st, t, view, lt, s, part, pick) {
    const gl = h.gl, pitch = view.pitch != null ? view.pitch : 0.49, sp = Math.sin(pitch), cp = Math.cos(pitch), stage = h.opt.stage || 1;
    const tint = [0, 1, 2].map(i => Math.min(1.05, lt.amb[i] + lt.sunC[i] * 0.55));
    const list = st.poops.filter(q => h.poopTex[q.img % h.poopTex.length] && (!pick || pick(q))).sort((a, b) => a.y - b.y); if (!list.length) return;      
    const geo = q => {
      const tex = h.poopTex[q.img % h.poopTex.length], ss = scaleAt(h, q.y) / stage * view.k;                
      const tau = t - q.t0, TF = 0.32, fall = clamp(tau / TF, 0, 1);
      const hgt = q.h0 * (1 - fall * fall), sq = tau < TF ? 0.75 + 0.25 * fall : 1 - 0.12 * Math.exp(-(tau - TF) * 14) * Math.cos((tau - TF) * 30);
      const wpx = q.w * ss * (0.7 + 0.3 * fall), hpx = wpx * tex.h / tex.w * sq, up = hgt * ss * stage;      
      const gx = (q.x + (q.sx || 0) * (1 - fall)) * view.k + view.ox, gy0 = (q.y + (q.sy || 0) * (1 - fall)) * view.k + view.oy;      
      return { q, tex, fall, wpx, hpx, gx, gy0, gy: gy0 - up * cp, up };
    };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, h.B.quad);
    if (part !== 'img') {      
      gl.disable(gl.DEPTH_TEST); gl.useProgram(h.S); gl.enableVertexAttribArray(h.loc.sp); gl.vertexAttribPointer(h.loc.sp, 2, gl.FLOAT, false, 0, 0);
      for (const q of list) {
        const g = geo(q);
        for (const [rx, ry, o, dy] of [[0.95, 0.36, 0.9, 0.02], [0.66, 0.22, 1.5, 0.03]]) {      
          gl.uniform4f(h.loc.uE, g.gx / view.W * 2 - 1, 1 - (g.gy0 + g.wpx * dy) / view.H * 2, g.wpx * rx / view.W * 2, g.wpx * ry / view.H * 2); gl.uniform1f(h.loc.uO, Math.min(0.5, 0.1 + lt.shadow * o) * g.fall);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
      gl.disableVertexAttribArray(h.loc.sp);
    }
    if (part !== 'sh') {      
      if (part === 'flat') gl.disable(gl.DEPTH_TEST); else { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); }
      gl.useProgram(h.TS); gl.enableVertexAttribArray(h.loc.tp); gl.vertexAttribPointer(h.loc.tp, 2, gl.FLOAT, false, 0, 0); gl.uniform1i(h.loc.tT, 5); gl.uniform1f(h.loc.tA, 1);
      for (const q of list) {
        const g = geo(q), z0 = ((g.gy0 - (st.y * view.k + view.oy)) / sp * cp + g.up * sp + g.wpx * 0.3) / s, d = z => 0.5 - 0.032 * z, z1 = z0 + g.hpx / s * sp / cp;
        gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, g.tex.t); gl.activeTexture(gl.TEXTURE0);
        gl.uniform3fv(h.loc.tTint, q.gold ? [1.55, 1.2, 0.42] : tint);      
        gl.uniform4f(h.loc.tE, g.gx / view.W * 2 - 1, 1 - (g.gy - g.hpx * 0.46) / view.H * 2, (d(z0) + d(z1)) / 2, 0); gl.uniform4f(h.loc.tM, g.wpx / view.W, 0, 0, g.hpx / view.H); gl.uniform2f(h.loc.tZ, 0, (d(z1) - d(z0)) / 2);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.uniform2f(h.loc.tZ, 0, 0); gl.depthMask(true); gl.disableVertexAttribArray(h.loc.tp);
    }
  }
  
  function drawEyeGlow(h, mats, V, R3, cx, cy, s, view, gk) {
    const gl = h.gl, Bh = mats[h.bi.head];
    gl.useProgram(h.G); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, h.B.quad); gl.enableVertexAttribArray(h.loc.gp); gl.vertexAttribPointer(h.loc.gp, 2, gl.FLOAT, false, 0, 0);
    gl.uniform3fv(h.loc.gGc, h.glow);
    const rpx = h.eyeR * s * 4.5 * (0.96 + 0.04 * gk) * (h.opt.glowR || 1);
    for (const e of h.eyes) {
      const p = e.p, w = [0, 1, 2].map(r => Bh[r] * p[0] + Bh[4 + r] * p[1] + Bh[8 + r] * p[2] + Bh[12 + r]);
      const nb = [0, 1, 2].map(r => Bh[r] * e.n[0] + Bh[4 + r] * e.n[1] + Bh[8 + r] * e.n[2]);
      const fz = R3[2] * nb[0] + R3[5] * nb[1] + R3[8] * nb[2];          
      const f = smooth((fz + 0.05) / 0.45); if (f <= 0.001) continue;
      const qx = V[0] * w[0] + V[4] * w[1] + V[8] * w[2] + V[12], qy = V[1] * w[0] + V[5] * w[1] + V[9] * w[2] + V[13];
      gl.uniform4f(h.loc.gE, cx + qx, cy + qy, rpx / view.W * 2, rpx / view.H * 2);
      gl.uniform1f(h.loc.gGk, gk * f);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disableVertexAttribArray(h.loc.gp);
  }

  
  function where(h, name, ground) {   
    const L = h.last, a = h.anchors[name]; if (!L || !a || !a.p) return null;
    const Bm = L.mats[a.b], p = a.p, w = [0, 1, 2].map(r => Bm[r] * p[0] + Bm[4 + r] * p[1] + Bm[8 + r] * p[2] + Bm[12 + r]);
    if (ground) w[1] = 0;
    const V = L.V, qx = V[0] * w[0] + V[4] * w[1] + V[8] * w[2] + V[12], qy = V[1] * w[0] + V[5] * w[1] + V[9] * w[2] + V[13];
    const px = (L.cx + qx + 1) / 2 * L.view.W, py = (1 - (L.cy + qy)) / 2 * L.view.H;
    return [(px - L.view.ox) / L.view.k, (py - L.view.oy) / L.view.k];
  }
  
  function extent(h) {
    const L = h.last; if (!L) return null; const V = L.V; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < h.sampB.length; k++) {
      const Bm = L.mats[h.sampB[k]], p0 = h.sampP[k * 3], p1 = h.sampP[k * 3 + 1], p2 = h.sampP[k * 3 + 2];
      const w0 = Bm[0] * p0 + Bm[4] * p1 + Bm[8] * p2 + Bm[12], w1 = Bm[1] * p0 + Bm[5] * p1 + Bm[9] * p2 + Bm[13], w2 = Bm[2] * p0 + Bm[6] * p1 + Bm[10] * p2 + Bm[14];
      const qx = V[0] * w0 + V[4] * w1 + V[8] * w2 + V[12], qy = V[1] * w0 + V[5] * w1 + V[9] * w2 + V[13];
      const x = ((L.cx + qx + 1) / 2 * L.view.W - L.view.ox) / L.view.k, y = ((1 - (L.cy + qy)) / 2 * L.view.H - L.view.oy) / L.view.k;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return [x0, y0, x1, y1];
  }
  
  function wherePose(h, mats, name, ground) {
    const L = h.last, a = h.anchors[name]; if (!L || !a || !a.p) return null;
    const Bm = mats[a.b], p = a.p, w = [0, 1, 2].map(r => Bm[r] * p[0] + Bm[4 + r] * p[1] + Bm[8 + r] * p[2] + Bm[12 + r]);
    if (ground) w[1] = 0;
    const V = L.V, qx = V[0] * w[0] + V[4] * w[1] + V[8] * w[2] + V[12], qy = V[1] * w[0] + V[5] * w[1] + V[9] * w[2] + V[13];
    return [((L.cx + qx + 1) / 2 * L.view.W - L.view.ox) / L.view.k, ((1 - (L.cy + qy)) / 2 * L.view.H - L.view.oy) / L.view.k];
  }
  
  function anchorPose(h, mats, name) {
    const a = h.anchors[name]; if (!a || !a.p) return null; const Bm = mats[a.b], p = a.p;
    return [0, 1, 2].map(r => Bm[r] * p[0] + Bm[4 + r] * p[1] + Bm[8 + r] * p[2] + Bm[12 + r]);
  }
  
  function project(h, w) {
    const L = h.last; if (!L) return null; const V = L.V;
    const qx = V[0] * w[0] + V[4] * w[1] + V[8] * w[2] + V[12], qy = V[1] * w[0] + V[5] * w[1] + V[9] * w[2] + V[13];
    return [((L.cx + qx + 1) / 2 * L.view.W - L.view.ox) / L.view.k, ((1 - (L.cy + qy)) / 2 * L.view.H - L.view.oy) / L.view.k];
  }
  
  
  
  const UNZ_W = [1, 128, 16384, 2097152, 268435456, 34359738368, 4398046511104, 562949953421312, 72057594037927940];
  function unz(ab) {
    const u = new Uint8Array(ab);
    if (u.length < 24 || u[0] !== 0x54 || u[1] !== 0x47 || u[2] !== 0x49 || u[3] !== 0x5A) return ab;
    const dv = new DataView(ab), L = dv.getUint32(4, true), io = dv.getUint32(8, true), ib = dv.getUint32(12, true), n = dv.getUint32(16, true), pl = dv.getUint32(20, true), tail = L - io - ib;
    if (tail < 0 || 24 + io + tail + pl !== u.length || ib !== n * 4 || io % 4) throw new Error('bin');
    const out = new ArrayBuffer(L), o8 = new Uint8Array(out); o8.set(u.subarray(24, 24 + io), 0); o8.set(u.subarray(24 + io, 24 + io + tail), io + ib);
    const idx = new Uint32Array(out, io, n), end = u.length; let p = 24 + io + tail, prev = 0;
    
    for (let i = 0; i < n; i++) {
      let v = 0, s = 0, b;
      do { if (p >= end) throw new Error('bin'); b = u[p++]; v += (b & 127) * (s < 9 ? UNZ_W[s] : Math.pow(2, 7 * s)); s++; } while (b & 128);
      prev += (v % 2) ? -(v + 1) / 2 : v / 2; idx[i] = prev;
    }
    if (p !== end) throw new Error('bin');
    return out;
  }
  function react(st, k, dur, t, o) { st.reacts = (st.reacts || []).filter(r => t - r.t0 < r.dur); st.reacts.push(Object.assign({ k, t0: t, dur }, o || {})); }
  
  
  function setTex(h, which, img, later) { if (!h || !h.fmt2 || !img || h.gone) return; const t = mkTex(h.gl, img, later); if (which === 'n') { if (h.ntex) h.gl.deleteTexture(h.ntex); h.ntex = t; } else { if (h.tex) h.gl.deleteTexture(h.tex); h.tex = t; } }
  function setMip(h, which) { const t = h && !h.gone ? (which === 'n' ? h.ntex : h.tex) : null; if (t) mipTex(h.gl, t); }
  
  function dispose(h) {
    if (!h || h.gone) return; h.gone = true; const gl = h.gl;
    try {
      for (const k in h.B) if (h.B[k]) gl.deleteBuffer(h.B[k]);
      if (h.tex) gl.deleteTexture(h.tex); if (h.ntex) gl.deleteTexture(h.ntex);
      (h.poopTex || []).concat(h.trashTex || []).forEach(x => { if (x && x.t) gl.deleteTexture(x.t); });
    } catch (e) {   }
    h.tex = h.ntex = null;
  }
  window.TCHorse = { create, createSteps: make, createProp, propSkin, anchorPose, project, M, brain, step, draw, pose, where, wherePose, react, unz, extent, scaleAt: (h, y) => scaleAt(h, y), GAITS, WALK, RUN, AREA, TRACK, EYE_GLOW, walkLegs, walkSpeed, blendOf, setTex, setMip, dispose };
})();

;



const TCField = (() => {
const CFG = { w: 1052, h: 1657, amp: [5.0, 4.2, 4.6], per: [4.6, 3.7, 5.3], ph: [0.0, 0.37, 0.71] };
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}';
const FS = ['precision highp float;', 'uniform sampler2D uImg,uMap,uLit;uniform vec2 uSz,uRes;uniform vec4 uXf;uniform float uT,uA,uLitOn,uFx;uniform vec3 uAmp,uPer,uPh;uniform float uK[12];',
  'const float TAU=6.2831853;',
  
  'float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
  'float vn(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.0-2.0*f);return mix(mix(hs(i),hs(i+vec2(1.0,0.0)),u.x),mix(hs(i+vec2(0.0,1.0)),hs(i+vec2(1.0,1.0)),u.x),u.y);}',
  'float fbm(vec2 p){float a=0.5,s=0.0;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=0.5;}return s;}',
  
  'float motes(vec2 ip,float t,float cs,float pr,float sz,float up,float sd){vec2 q=ip+vec2(6.0*sin(t*0.21+ip.y*0.004),t*up);vec2 c=floor(q/cs),f=fract(q/cs)-0.5;',
  '  vec2 r=vec2(hs(c+sd),hs(c+sd+3.7))-0.5;float d=length(f-r*0.6)*cs;float tw=0.5+0.5*sin(t*(0.9+0.6*hs(c+sd+5.3))+hs(c+sd+9.1)*TAU);',
  '  return step(1.0-pr,hs(c+sd+1.3))*tw*tw*((1.0-smoothstep(0.0,sz,d))+0.3*(1.0-smoothstep(0.0,sz*3.0,d)));}',
  
  'float flakes(vec2 ip,float t,float cs,float pr,float sz,float sp,float sd){float cx=floor(ip.x/cs);float v=sp*(0.6+0.8*hs(vec2(cx,sd)));',
  '  float qy=ip.y-t*v+hs(vec2(cx,sd+1.0))*cs*7.0;vec2 c=vec2(cx,floor(qy/cs));vec2 f=vec2(fract(ip.x/cs),fract(qy/cs))-0.5;float ph=hs(c+sd+2.1)*TAU;',
  '  vec2 o=vec2(0.22*sin(t*(0.7+0.5*hs(c+sd+4.4))+ph),0.18*(hs(c+sd+6.6)-0.5));float d=length(f-o)*cs;',
  '  float fl=abs(sin(t*(0.8+0.6*hs(c+sd+8.8))+ph));',
  '  return step(1.0-pr,hs(c+sd+1.3))*(0.25+0.75*fl*fl)*((1.0-smoothstep(0.0,sz,d))+0.35*(1.0-smoothstep(0.0,sz*3.2,d)));}',
  
  
  'vec3 divine(vec3 col,vec2 ip,float t){',
  '  vec2 v=ip-vec2(600.0,-380.0);float an=atan(v.x,v.y),dd=length(v);float r=0.0;',
  '  for(int i=0;i<7;i++){float fi=float(i);float th=-0.55+fi*0.16+0.035*sin(t*(0.09+0.025*fi)+fi*1.7);float wd=0.04+0.045*hs(vec2(fi,2.0));',
  '    float am=0.5+0.5*sin(t*TAU/(8.0+1.7*fi)+fi*2.1);float x=(an-th)/wd;r+=(0.35+0.65*am)*exp(-x*x);}',
  '  r*=0.7+0.6*fbm(vec2(an*18.0,dd*0.003-t*0.05));',       
  '  float fall=smoothstep(60.0,480.0,dd)*(1.0-smoothstep(700.0,2300.0,dd));float glow=exp(-dd/650.0)*(0.8+0.2*sin(t*0.45));',
  '  vec3 L=vec3(1.0,0.92,0.7)*min(r*0.36*fall+glow*0.3,0.7);col=1.0-(1.0-col)*(1.0-L);',        
  '  return col;}',
  
  'vec3 abyss(vec3 col,vec2 ip,float t){',
  '  float vg=smoothstep(1300.0,380.0,length((ip-vec2(526.0,900.0))*vec2(1.0,0.72)));col*=0.72+0.2*vg;',
  '  vec2 w=vec2(fbm(ip*0.0024+vec2(t*0.03,0.0)),fbm(ip*0.0024+vec2(3.1,-t*0.025)));',
  '  float n=fbm(ip*0.0034+1.6*w+vec2(t*0.045,-t*0.012)),n2=fbm(ip*0.0072+1.2*w+vec2(-t*0.06,t*0.02)+5.0);',
  '  float den=smoothstep(0.45,0.85,0.65*n+0.35*n2);float m=0.4+0.6*smoothstep(380.0,720.0,ip.y);',
  '  float gl=0.6+0.4*sin(t*0.55+n2*9.0);float edge=den*(1.0-den)*4.0;',
  '  vec3 smk=mix(vec3(0.3,0.12,0.45),vec3(0.78,0.42,1.0),den);',
  '  col=mix(col,smk,den*m*0.42);col+=vec3(0.72,0.3,1.0)*(edge*0.22+den*den*0.18)*m*gl;',
  '  col+=vec3(0.85,0.5,1.0)*motes(ip,t,92.0,0.32,4.5,11.0,3.0)*0.6*m;',
  '  return col;}',
  'void main(){',
  '  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);vec2 ip=px*uXf.xy+uXf.zw;',
  '  vec3 w=texture2D(uMap,ip/uSz).rgb;vec2 d=vec2(0.0);',
  '  if(w.r+w.g+w.b>0.002){',
  '    vec3 a=TAU*(uT/uPer+uPh)-(ip.x*0.004+ip.y*0.0025);',
  '    vec3 s=sin(a)*0.62+sin(a*1.73+1.1)*0.24+sin(a*0.41+2.3)*0.3;',
  '    float g=0.78+0.22*sin(TAU*uT/12.7+0.6)+0.16*sin(TAU*uT/6.1+1.9);',
  '    float dx=dot(w*uAmp,s)*g*uA;d=vec2(dx,-0.16*abs(dx));',
  '  }',
  '  vec3 col=texture2D(uImg,(ip-d)/uSz).rgb;',
  '  if(uLitOn>0.5){vec3 L=texture2D(uLit,ip/uSz).rgb;',
  '    if(L.r>0.004){float id=floor(L.g*255.0/16.0+0.5);float k=0.0;',
  '      for(int i=0;i<12;i++){if(abs(id-float(i))<0.5)k=uK[i];}',
  '      col*=1.0-L.r*L.b*k;}}',
  '  if(uFx>0.5&&uFx<1.5)col=divine(col,ip,uT);else if(uFx>1.5)col=abyss(col,ip,uT);',
  '  gl_FragColor=vec4(col,1.0);',
  '}'].join('\n');




function mkRand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const FL = { rnd: mkRand(20261108), lamps: [] };
function flNext(L, t) {
  const r = FL.rnd, k = r();
  L.at = t + 0.8 + r() * 6.2;
  if (k < 0.4) { L.ty = 0; L.dur = 2.8 + r() * 1.2; L.sk = 0.45 + r() * 0.1; L.dep = 0.2 + r() * 0.1; }
  else if (k < 0.8) { L.ty = 1; L.dur = 1.0 + r() * 0.6; L.sk = 0.25 + r() * 0.1; L.dep = 0.28 + r() * 0.12; }
  else { L.ty = 2; L.dur = 2.0 + r() * 0.8; L.sk = 0.5; L.dep = 0.26 + r() * 0.1; }
}
const hump = (u, sk) => { const x = u < sk ? u / sk : 1 - (u - sk) / (1 - sk); return 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, x))); };
for (let i = 0; i < 12; i++) { const L = {}; flNext(L, -FL.rnd() * 6); FL.lamps.push(L); }
function flK(t) {
  return FL.lamps.map((L, i) => {
    while (t > L.at + L.dur) flNext(L, L.at + L.dur);
    let k = 0.012 * (0.5 + 0.5 * Math.sin(t * 0.9 + i * 1.3));
    if (t >= L.at) {
      const u = (t - L.at) / L.dur;
      const e = L.ty === 2 ? (u < 0.45 ? hump(u / 0.45, 0.4) : 0.75 * hump((u - 0.45) / 0.55, 0.4)) : hump(u, L.sk);
      k += L.dep * e;
    }
    return k;
  });
}

  const AP = p => (typeof window !== 'undefined' && typeof window.TC_ASSET === 'function') ? window.TC_ASSET(p) : p;
  
  
  const loadImg = s => new Promise((ok, ng) => { const im = new Image(); im.decoding = 'async'; im.onload = () => { (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(() => ok(im)); }; im.onerror = () => ng(new Error('img ' + s)); im.src = AP(s); });
  function create(cv) {
    const gl = cv.getContext('webgl', { preserveDrawingBuffer: false, premultipliedAlpha: false, alpha: false, depth: true, antialias: true });
    if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const PR = gl.createProgram(); gl.attachShader(PR, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(PR, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(PR);
    const QB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, QB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    
    
    const LP = gl.getAttribLocation(PR, 'p'), UL = {}, U = n => (n in UL ? UL[n] : (UL[n] = gl.getUniformLocation(PR, n)));
    
    
    const FC = new Map(), FC_MAX = 3;
    let T = null;
    function up(tex, unit, im, raw) {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, raw ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
    }
    let cur = null, lit = false, fxn = 0, t0 = null, loading = null;
    async function setField(name) {             
      if (cur === name) return; const want = name;
      let e = FC.get(name);
      if (!e) {
        const tod = ['morning', 'evening', 'night'].includes(name) ? name : null;
        const p = Promise.all([loadImg(`tc_field_${name}.webp`), loadImg(tod ? `tc_sway_${tod}.webp` : 'tc_sway_none.webp'), tod && tod !== 'morning' ? loadImg(`tc_light_${tod}.webp`) : Promise.resolve(null)]);
        loading = p; const [img, map, lmap] = await p;
        if (loading !== p) return;
        e = FC.get(name);
        if (!e) {
          const t3 = [gl.createTexture(), gl.createTexture(), lmap ? gl.createTexture() : null];
          up(t3[0], 0, img, false); up(t3[1], 1, map, true); if (lmap) up(t3[2], 2, lmap, true);
          e = { T: [t3[0], t3[1], t3[2] || t3[1]], lit: !!lmap, own: t3.filter(Boolean) };
        }
      }
      loading = null;
      FC.delete(name); FC.set(name, e);           
      for (const [k, v] of FC) { if (FC.size <= FC_MAX) break; if (k !== name) { FC.delete(k); v.own.forEach(t => gl.deleteTexture(t)); } }
      T = e.T; cur = want; lit = e.lit; fxn = name === 'divine' ? 1 : name === 'abyss' ? 2 : 0; t0 = null;
    }
    
    async function prefetch(name) {
      if (!name || cur === name || FC.has(name)) return false;
      const tod = ['morning', 'evening', 'night'].includes(name) ? name : null;
      const [img, map, lmap] = await Promise.all([loadImg(`tc_field_${name}.webp`), loadImg(tod ? `tc_sway_${tod}.webp` : 'tc_sway_none.webp'), tod && tod !== 'morning' ? loadImg(`tc_light_${tod}.webp`) : Promise.resolve(null)]);
      if (cur === name || FC.has(name)) return false;
      const t3 = [gl.createTexture(), gl.createTexture(), lmap ? gl.createTexture() : null];
      up(t3[0], 0, img, false); up(t3[1], 1, map, true); if (lmap) up(t3[2], 2, lmap, true);      
      FC.set(name, { T: [t3[0], t3[1], t3[2] || t3[1]], lit: !!lmap, own: t3.filter(Boolean) });
      for (const [k, v] of FC) { if (FC.size <= FC_MAX) break; if (k !== name && k !== cur) { FC.delete(k); v.own.forEach(t => gl.deleteTexture(t)); } }
      return true;
    }
    function render(t, Z) {                       
      if (!cur) { gl.clearColor(0.85, 0.72, 0.52, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); return; }
      if (t0 == null) t0 = t;
      const cw = gl.canvas.width, ch = gl.canvas.height, z = Z ? Z.z : 1, zx = Z ? Z.cx : CFG.w / 2, zy = Z ? Z.cy : CFG.h / 2, kz = cw / CFG.w * z;
      gl.viewport(0, 0, cw, ch); gl.useProgram(PR);
      gl.bindBuffer(gl.ARRAY_BUFFER, QB); gl.enableVertexAttribArray(LP); gl.vertexAttribPointer(LP, 2, gl.FLOAT, false, 0, 0);
      for (let i = 0; i < 3; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[i]); }
      gl.uniform1i(U('uImg'), 0); gl.uniform1i(U('uMap'), 1); gl.uniform1i(U('uLit'), lit ? 2 : 1); gl.uniform1f(U('uLitOn'), lit ? 1 : 0);
      gl.uniform2f(U('uSz'), CFG.w, CFG.h); gl.uniform2f(U('uRes'), cw, ch); gl.uniform1f(U('uFx'), fxn);
      gl.uniform4f(U('uXf'), 1 / kz, 1 / kz, zx - cw / 2 / kz, zy - ch / 2 / kz);
      gl.uniform3fv(U('uAmp'), CFG.amp); gl.uniform3fv(U('uPer'), CFG.per); gl.uniform3fv(U('uPh'), CFG.ph);
      const ua = Math.min(1, (t - t0) / 1.2);
      gl.uniform1fv(U('uK'), flK(t)); gl.uniform1f(U('uT'), t); gl.uniform1f(U('uA'), ua * ua * (3 - 2 * ua));
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(LP);
    }
    return { gl, setField, prefetch, render, get field() { return cur; }, get cached() { return [...FC.keys()]; } };
  }
  return { create, CFG, mkRand };
})();

;





























































const TCCare = (() => {
  const TAU = Math.PI * 2, W = 1052, H = 1657;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, u) => a + (b - a) * u, mixP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const backOut = x => { x = clamp(x, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const easeOut = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3), easeIO = x => { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  const FONT = '"BIZ UDPGothic", BIZ, "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
  const AP = p => (typeof window !== 'undefined' && typeof window.TC_ASSET === 'function') ? window.TC_ASSET(p) : p;      
  const RULE = { strokes: 3, strokeLen: 34, cool: 7, streak: 5, petHearts: [[1 / 2, 1], [1 / 5, 2], [1 / 8, 3]], max: 10, win: 1 / 4, unlock: 5, stockMax: 25, stockEvery: 480, stockStep: 5, lotStock: 20, autoEvery: 180, autoGive: 3, autoMax: 7, tr: { win: 1 / 5, autoEvery: 180, autoGive: 3, autoMax: 9 } };      
  
  
  
  const HURRY = 2.0, ZOOM_IN = 0.5, ZOOM_OUT = 0.6, NEAR_Y = 1040, STEP_Y = 230, ZOOM_MIN = 2.2, ZOOM_MAX = 2.7;
  
  

  let g = null, G0 = null, G1 = null, HO = null, BR = null, O = {}, rnd = Math.random, apple = null, carrot = null, carrotG = null, bucket = null, BANNER = null, PROPS = null, appleG = null, PROPG = null;      
  const FRONT = { x: 526, y: 1372 };          
  function front() {                          
    let y = FRONT.y; while (y > 960 && TCHorse.scaleAt(HO, y) * 1.8 > 0.47 * W) y -= 8; return { x: FRONT.x, y, big: y < FRONT.y };      
  }
  const BTN = { pet: [170, 1494], feed: [407, 1494], clean: [644, 1494], call: [881, 1494] }, BTN_R = 70, HELP = [678, 97];      
  
  
  
  
  const BTN_X5 = { pet: 128, feed: 327, clean: 526, call: 725 }, BUYG = { x: 924, y: 1494, d: 142, name: 'トークン購入' };      
  let buyIm = null;
  const S = { on: false, heart: 0, heartShow: 0, stock: 3, stockShow: 3, coolUntil: -1e9, coolFrom: -1e9, ses: null, hand: null, fx: [], ev: [], sched: [],
    greeted: false, busy: false, lot: null, holdUntil: -1, drainT: null, demo: null, t0: null, finger: null, readyT: null, stockBump: null,
    petN: 0, petLast: -1e9, petGen: 0, petDraw: false, callN: 0, callLast: -1e9, callCoolUntil: -1e9, callCoolFrom: -1e9,
    phase: 'idle', mode: null, route: null, zoom: { z: 1, cx: W / 2, cy: H / 2 }, zA: null, zB: null, zT0: 0, zDur: 1, marks: {}, press: { pet: -9, call: -9, feed: -9, clean: -9 }, petIdle: 0, callKind: null,
    chooser: null, feed: null, clean: null, fav: 'apple', high: 0, highBump: null, stockDrop: null, test: null, push: null, bulk: false, ask: null, askOut: null, withLot: true,
    tr: 0, trShow: 0, trDrainT: null, lotKind: null, gs: 'heart', gsFrom: null, gsT: -9, runK: 0, fitK: 0 };      
  const POOP = [];          

  
  function tone(hex, k) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    if (k >= 1) { const u = k - 1; r += (255 - r) * u; gg += (255 - gg) * u; b += (255 - b) * u; } else { r *= k; gg *= k; b *= k; }
    return `rgb(${r | 0},${gg | 0},${b | 0})`;
  }
  
  
  
  const tq = (t, hz) => Math.floor(t * hz) / hz;
  function pf(pts, fill) {            
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath();
    g.fillStyle = fill; g.fill(); g.strokeStyle = fill; g.stroke();
  }
  function polyP(q, x, y, r, n, rot) { q.beginPath(); for (let i = 0; i < n; i++) { const an = rot + i * TAU / n; if (i) q.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); else q.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } q.closePath(); }      
  function line(a, b, col) { g.strokeStyle = col; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  function label(txt, x, y, size, fill, edge, ew, align) {
    g.font = `700 ${size}px ${FONT}`; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    if (edge) { g.lineJoin = 'round'; g.lineWidth = ew; g.strokeStyle = edge; g.strokeText(txt, x, y); }
    g.fillStyle = fill; g.fillText(txt, x, y);
  }
  
  const HP = [[0, 0.95], [-0.98, -0.02], [-1.0, -0.42], [-0.72, -0.82], [-0.3, -0.86], [0, -0.5], [0.3, -0.86], [0.72, -0.82], [1.0, -0.42], [0.98, -0.02]];
  function heart(x, y, r, rot, a, col) {
    if (a <= 0.003 || r <= 0.3) return;
    col = col || '#ff7aa6';
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot || 0); g.scale(r, r); g.lineWidth = 0.9 / r; g.lineJoin = 'round';
    const [B, L1, L2, L3, L4, C, R4, R3, R2, R1] = HP;
    pf([B, L1, C], tone(col, 1.05)); pf([L1, L2, L3, C], tone(col, 1.15)); pf([L3, L4, C], tone(col, 1.3));
    pf([B, C, R1], tone(col, 0.84)); pf([C, R3, R2, R1], tone(col, 0.93)); pf([C, R4, R3], tone(col, 1.05));
    g.lineWidth = 1.2 / r; line(B, C, 'rgba(120,40,70,0.22)'); line(L1, C, 'rgba(120,40,70,0.1)'); line(R1, C, 'rgba(120,40,70,0.12)'); line(L3, C, 'rgba(255,255,255,0.25)'); line(R3, C, 'rgba(120,40,70,0.1)');
    g.restore();
  }
  function heartSlot(x, y, r) {        
    g.save(); g.translate(x, y); g.scale(r, r); g.lineWidth = 2 / r;
    g.beginPath(); HP.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    g.fillStyle = '#f6e2e6'; g.fill(); g.strokeStyle = '#e8c1cc'; g.stroke(); g.restore();
  }
  
  function star(x, y, r, rot, a, col) {
    if (a <= 0.003 || r <= 0.3) return; col = col || '#f5d06a';
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot || 0); g.lineWidth = 0.8;
    const k = 0.3;
    pf([[0, -r], [r * k, -r * k], [r, 0], [r * k, r * k], [0, r], [-r * k, r * k], [-r, 0], [-r * k, -r * k]], tone(col, 1.18));
    pf([[0, -r], [r * k, -r * k], [r, 0], [0, 0]], col); pf([[0, r], [-r * k, r * k], [-r, 0], [0, 0]], col);
    g.restore();
  }
  
  const HAND = (() => {
    const F = [[-0.335, 0.15, 0.215], [-0.105, 0.0, 0.225], [0.125, 0.08, 0.215], [0.34, 0.3, 0.19]], base = 0.76;
    const fingers = F.map(([cx, tip, w]) => ({
      L: [[cx - w / 2, base], [cx - w / 2, tip + w * 0.45], [cx - w * 0.2, tip], [cx, tip], [cx, base]],
      R: [[cx, base], [cx, tip], [cx + w * 0.2, tip], [cx + w / 2, tip + w * 0.45], [cx + w / 2, base]],
      k: [[cx - w / 2, tip + (base - tip) * 0.5], [cx + w / 2, tip + (base - tip) * 0.5]] }));
    const T = [[-0.47, 1.12], [-0.73, 0.82], [-0.8, 0.55], [-0.69, 0.46], [-0.56, 0.62], [-0.46, 0.8]];
    return { fingers, thumb: [[T[0], T[1], T[2], T[3]], [T[0], T[3], T[4], T[5]]],
      palm: [[[-0.47, 0.72], [0.47, 0.72], [0.0, 1.08]], [[0.47, 0.72], [0.5, 1.2], [0.28, 1.5], [0.0, 1.08]], [[-0.47, 0.72], [0.0, 1.08], [-0.27, 1.5], [-0.49, 1.18]], [[0.0, 1.08], [0.28, 1.5], [-0.27, 1.5]]],
      cuff: [[[-0.31, 1.45], [0.31, 1.45], [0.34, 1.62], [-0.34, 1.62]], [[-0.34, 1.62], [0.34, 1.62], [0.36, 1.82], [-0.36, 1.82]]] };
  })();
  let HAND_PATH = null, HAND_BB = null;
  function handPath() {                
    if (!HAND_PATH) {
      HAND_PATH = new Path2D(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of [...HAND.thumb, ...HAND.palm, ...HAND.cuff, ...HAND.fingers.flatMap(f => [f.L, f.R])]) {
        HAND_PATH.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) HAND_PATH.lineTo(p[i][0], p[i][1]); HAND_PATH.closePath();
        for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
      }
      HAND_BB = [x0, y0, x1, y1];
    }
    return HAND_PATH;
  }
  const HAND_SH = {};
  function handShadow(lv) {            
    if (HAND_SH[lv]) return HAND_SH[lv];
    const path = handPath(), [x0, y0, x1, y1] = HAND_BB, S0 = 64, bl = (1.5 + 3.5 * lv / 4) * S0 / 62, pad = Math.ceil(bl * 3) + 2;
    const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * S0) + pad * 2; c.height = Math.ceil((y1 - y0) * S0) + pad * 2;
    const q = c.getContext('2d'), off = c.width + 60;
    q.shadowColor = '#2b1a0e'; q.shadowBlur = bl * 2; q.shadowOffsetX = off;      
    q.setTransform(S0, 0, 0, S0, pad - x0 * S0 - off, pad - y0 * S0); q.fillStyle = '#2b1a0e'; q.fill(path, 'nonzero');
    c._fix = true;                                    
    return (HAND_SH[lv] = { c, S0, ox: pad - x0 * S0, oy: pad - y0 * S0 });
  }
  function hand(x, y, s, rot, press, a, open) {
    if (a <= 0.003 || open <= 0.003) return;
    const lift = 1 - press, P = '#fdf1dd';
    const sh = handShadow(Math.round(clamp(lift, 0, 1) * 4));
    g.save(); g.globalAlpha *= a * (0.2 + 0.08 * press);
    g.translate(x + (4 + 12 * lift) * s / 46, y + (6 + 16 * lift) * s / 46); g.rotate(rot); g.scale(s * open / sh.S0, s / sh.S0); g.drawImage(sh.c, -sh.ox, -sh.oy);
    g.restore();
    g.save(); g.globalAlpha *= a; g.translate(x, y - 5 * lift * s / 46); g.rotate(rot); const sc = s * (1 + 0.05 * lift); g.scale(sc * open, sc); g.lineWidth = 0.9 / sc; g.lineJoin = 'round';
    const [c0, c1] = HAND.cuff; pf(c0, '#9fd0f0'); pf(c1, '#7db9e2'); g.lineWidth = 1.2 / sc; line([-0.34, 1.62], [0.34, 1.62], 'rgba(40,80,120,0.25)'); g.lineWidth = 0.9 / sc;
    const [p0, p1, p2, p3] = HAND.palm; pf(p0, tone(P, 1.04)); pf(p2, tone(P, 0.97)); pf(p1, tone(P, 0.88)); pf(p3, tone(P, 0.92));
    pf(HAND.thumb[0], tone(P, 1.02)); pf(HAND.thumb[1], tone(P, 0.9));
    for (const f of HAND.fingers) { pf(f.L, tone(P, 1.03)); pf(f.R, tone(P, 0.9)); }
    g.lineWidth = 1.3 / sc;
    for (const f of HAND.fingers) line(f.k[0], f.k[1], 'rgba(150,100,60,0.22)');
    line([-0.47, 0.72], [0.47, 0.72], 'rgba(150,100,60,0.18)'); line([0, 1.08], [-0.47, 0.72], 'rgba(150,100,60,0.12)'); line([0, 1.08], [0.47, 0.72], 'rgba(150,100,60,0.16)');
    g.restore();
  }
  function paperSquare(x, y, r, rot, a) {       
    if (a <= 0.003 || r <= 0.3) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.lineWidth = 0.8;
    pf([[0, -r], [r, 0], [0, r], [-r, 0]], '#fbeeda'); pf([[0, -r], [r, 0], [0, r]], '#ecd9bb'); pf([[-r, 0], [0, -r], [0, 0]], '#fff6e8');
    g.restore();
  }
  
  function tag(x, y, txt, size, a, sc, rot, col) {
    if (a <= 0.003 || sc <= 0.01) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot || 0); g.scale(sc, sc);
    g.font = `700 ${size}px ${FONT}`; const w = g.measureText(txt).width + size * 1.0, h = size * 1.55, c = size * 0.38; g.lineWidth = 0.8;
    pf([[-w / 2 + 4, -h / 2 + 6], [w / 2 + 4, -h / 2 + 6], [w / 2 + 4, h / 2 + 6], [-w / 2 + 4, h / 2 + 6]], 'rgba(40,20,5,0.18)');
    pf([[-w / 2, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2], [-w / 2, h / 2]], '#fff8ea');
    pf([[-w / 2, 0.06 * h], [w / 2, 0.06 * h], [w / 2, h / 2], [-w / 2, h / 2]], '#f6e8cc');
    pf([[w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2 - c, -h / 2 + c]], '#e3c993');
    label(txt, 0, 1, size, col || '#7a4520');
    g.restore();
  }
  
  function panel(x, y, w, h, c) {
    g.save(); g.lineWidth = 0.8;
    pf([[x + 5, y + 7], [x + w + 5, y + 7], [x + w + 5, y + h + 7], [x + 5, y + h + 7]], 'rgba(40,20,5,0.2)');
    pf([[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h]], '#fff8ec');
    pf([[x, y + h * 0.55], [x + w, y + h * 0.55], [x + w, y + h], [x, y + h]], '#f8ecd4');
    pf([[x + w - c, y], [x + w, y + c], [x + w - c, y + c]], '#e6cf9f');
    g.restore();
  }

  
  const toS = p => [(p[0] - S.zoom.cx) * S.zoom.z + W / 2, (p[1] - S.zoom.cy) * S.zoom.z + H / 2];       
  const toW = q => [(q[0] - W / 2) / S.zoom.z + S.zoom.cx, (q[1] - H / 2) / S.zoom.z + S.zoom.cy];
  function setZoom(t, to, dur) { S.zA = Object.assign({}, S.zoom); S.zB = to; S.zT0 = t; S.zDur = dur; }
  const zCap = y => clamp(ZOOM_MIN * TCHorse.scaleAt(HO, FRONT.y) / TCHorse.scaleAt(HO, y), ZOOM_MIN, ZOOM_MAX);      
  function zoomFor() {                 
    const e = TCHorse.extent(HO); if (!e) return { z: 1, cx: W / 2, cy: H / 2 };
    const z = clamp(Math.min(0.8 * W / (e[2] - e[0]), 0.56 * H / (e[3] - e[1])), 1, zCap(BR.y));
    const hw = W / (2 * z), hh = H / (2 * z);
    return { z, cx: clamp((e[0] + e[2]) / 2, hw, W - hw), cy: clamp((e[1] + e[3]) / 2 + 0.01 * H / z, hh, H - hh) };
  }

  
  const P = n => TCHorse.where(HO, n);
  const CHAIN = [['nose', 'nose'], ['eye', 'head'], ['poll', 'head'], ['neck', 'neck'], ['withers', 'neck'], ['back', 'back'], ['rump', 'back']];
  function zoneAt(x, y) {              
    const pts = CHAIN.map(([n, z]) => [P(n), z]).filter(q => q[0]);
    if (pts.length < 2) return null;
    const R = 0.46 * TCHorse.scaleAt(HO, BR.y); let best = null;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i][0], b = pts[i + 1][0], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L2, 0, 1), d = Math.hypot(x - a[0] - dx * u, y - a[1] - dy * u);
      if (d < R && (!best || d < best.d)) best = { d, zone: u < 0.5 ? pts[i][1] : pts[i + 1][1] };
    }
    return best;
  }
  function sideToward(x, y) {          
    
    const L = HO.last, n = P('nose'); if (!L || !n) return 1;
    const zz = L.R3[8], zx = L.R3[6];
    if (Math.abs(zz) > 0.25) return zz > 0 ? -1 : 1;
    return ((x - n[0]) * -zx) >= 0 ? 1 : -1;
  }
  const react = (k, dur, t, o) => TCHorse.react(BR, k, dur, t, o);
  const ev = (t, k, o) => { const e = Object.assign({ t: +t.toFixed(4), k }, o || {}); if (S.demo || !O.onEvent) S.ev.push(e); if (O.onEvent) { try { O.onEvent(e); } catch (er) { } } };
  const at = (t, fn) => S.sched.push({ t, fn });
  const fx = o => S.fx.push(o);
  const SLOT = i => [26 + 134 + i * 44, 34 + 86];          
  const mark = (k, t) => { if (S.marks[k] == null) S.marks[k] = t - S.t0; };
  
  const T1 = (k, f) => { const T = S.test; if (T && T[k] != null) { const v = T[k]; delete T[k]; return v; } return f(); };
  const tagW = (p, txt, t, o) => { if (p) fx(Object.assign({ k: 'tag', t0: t, w: p.slice(), txt, size: 36, dur: 1.5, rot: (hash(t) - 0.5) * 0.16 }, o || {})); };      

  
  function zoomGuess(x, y) {            
    const sc = TCHorse.scaleAt(HO, y), z = clamp(Math.min(0.8 * W / (2.75 * sc), 0.56 * H / (1.8 * sc)), 1, zCap(y)), hw = W / (2 * z), hh = H / (2 * z);
    return { z, cx: clamp(x, hw, W - hw), cy: clamp(y - 0.83 * sc + 0.01 * H / z, hh, H - hh) };
  }
  function approach(t) {               
    
    
    
    const fr = front(), ex = fr.big ? fr.x : lerp(fr.x, clamp(BR.x, fr.x - 170, fr.x + 170), 0.45), ey = fr.big ? fr.y : clamp(BR.y + STEP_Y, NEAR_Y, fr.y);
    S.route = [[ex, ey]]; S.turnAfter = false; S.phase = 'approach'; nextLeg(t);
  }
  
  function camYaw() {
    const L = HO.last; if (!L) return 0;
    return clamp(Math.atan2(-L.R3[8], L.R3[2]) / (Math.PI / 2), -1, 1);      
  }
  
  const sideDir = () => (BR.x > FRONT.x + 170 ? Math.PI - 0.12 : BR.x < FRONT.x - 170 ? 0.12 : Math.cos(BR.dir) >= 0 ? 0.12 : Math.PI - 0.12);
  function comeNear(t) {                
    
    
    const fr = front(), sc = TCHorse.scaleAt(HO, BR.y), want = sideDir(), right = Math.cos(want) >= 0;
    const headM = (S.mode === 'feed' ? 2.4 : 1.9) * sc + 12, tailM = 1.75 * sc + 12, x0 = right ? tailM : headM, x1 = W - (right ? headM : tailM);
    let tx = BR.x, ty = BR.y;
    if (fr.big) { if (Math.abs(BR.x - fr.x) > 50) tx = fr.x; if (BR.y > fr.y + 36) ty = fr.y; }
    else if (x0 < x1 && (BR.x < x0 - 20 || BR.x > x1 + 20)) tx = clamp(BR.x, Math.min(x0 + 44, (x0 + x1) / 2), Math.max(x1 - 44, (x0 + x1) / 2));      
    const here = Math.abs(tx - BR.x) < 20 && ty === BR.y, side = Math.abs(Math.sin(BR.dir)) < 0.4 && (Math.cos(BR.dir) >= 0) === right;
    if (here && side) { if (BR.mode === 'walk' || BR.mode === 'run') { BR.mode = 'idle'; BR.until = t + 30; } arrived(t); return; }
    S.turnAfter = true; S.phase = 'approach'; BR.want.graze = 0; BR.want.look = [0, 0];
    if (here) { S.route = []; BR.hurry = HURRY; BR.mode = 'idle'; BR.until = t + 30; }      
    else { S.route = [[tx, ty]]; nextLeg(t); }
    setZoom(t, zoomGuess(tx, ty), 0.8); ev(t, 'zoomin');
  }
  function nextLeg(t) {                 
    
    
    const p = S.route[0], dx = p[0] - BR.x, dz = (p[1] - BR.y) / 0.5, d = Math.hypot(dx, dz), want = Math.atan2(dz, dx);
    BR.want.graze = 0; BR.want.look = [0, 0]; if (S.apprT == null) S.apprT = t;
    if (d < 36) { S.route.shift(); S.legTurn = false; Object.assign(BR, { mode: 'idle', until: t + 30, forcedWalk: true, hurry: HURRY }); return; }      
    if (d < 190 && !S.legTurn && Math.abs(angDiff(BR.dir, want)) > 0.45) { S.legTurn = true; Object.assign(BR, { mode: 'turn', turnTo: want, until: t + 30, forcedWalk: true, hurry: HURRY }); return; }
    S.legTurn = false; S.route.shift(); Object.assign(BR, { tgt: p, mode: 'walk', until: t + 30, forcedWalk: true, hurry: HURRY });
  }
  function arrived(t) {
    mark('A', t); BR.hurry = 1; S.apprT = null; S.legTurn = false;
    if (S.mode === 'pet' || S.mode === 'feed') {
      const zf = zoomFor();
      if (S.mode === 'feed') { const n = P('nose'); if (n) { const hw = W / (2 * zf.z); zf.cx = clamp(lerp(zf.cx, n[0], 0.3), hw, W - hw); } }      
      if (S.zoom.z > 1.05 || S.zB) {      
        setZoom(t, zf, 0.25);
        if (S.mode === 'feed') feedStart(t); else { S.phase = 'pet'; S.petIdle = t; mark('R', t); ev(t, 'ready2'); }
      } else { S.phase = 'zoomin'; setZoom(t, zf, ZOOM_IN); ev(t, 'zoomin'); }
    }
    else callArrive(t);
  }
  function endCare(t) {                 
    if (S.zoom.z > 1.001 || S.zB) { S.phase = 'zoomout'; setZoom(t, { z: 1, cx: W / 2, cy: H / 2 }, ZOOM_OUT); ev(t, 'zoomout'); }
    else release(t);
  }
  function release(t) {
    const m = S.mode; S.phase = 'idle'; S.mode = null; mark('Z', t); BR.careHold = false; BR.want.look = [0, 0]; BR.until = t + 2.5; BR.forcedWalk = false; BR.hurry = 1; S.grazeOK = false;
    if (m === 'call') { S.callLast = t; if (S.callN >= RULE.streak) { S.callN = 0; S.callCoolUntil = t + RULE.cool; S.callCoolFrom = t; ev(t, 'callcool'); } }      
    if ((m === 'feed' || m === 'clean') && S.withLot) pushOpen(t + 0.15);      
    else if (m === 'feed' || m === 'clean') { fx({ k: 'tagUI', t0: t + 0.15, x: W / 2, y: PUSHG.y - 300, txt: '抽選なしのお世話（トークンはそのまま）', size: 32, dur: 2.0 }); ev(t, 'nolot'); }      
    if (m === 'clean' && S.clean && S.clean.sniff && !BR.stand) {          
      const c = { x: S.clean.sniff[0], y: S.clean.sniff[1] }; S.clean = null; BR.careHold = true; S.mode = 'after'; S.phase = 'after'; S.holdUntil = Infinity; S.afterT = t;
      const d = Math.atan2((c.y - BR.y) / 0.5, c.x - BR.x), sc = TCHorse.scaleAt(HO, c.y);
      Object.assign(BR, { tgt: [c.x - Math.cos(d) * 1.05 * sc, c.y - Math.sin(d) * 0.5 * 1.05 * sc], mode: 'walk', until: t + 30, forcedWalk: true, hurry: HURRY });
      S.afterSniff = true;
    } else if (m === 'clean') { S.clean = null; mark('Z2', t); }
    if (m === 'feed') S.feed = null;
  }

  
  const FOOD = { esa: 'エサ', apple: 'リンゴ', carrot: 'ニンジン' };
  
  
  
  const stockFull = () => S.stock >= (O.stockMax || RULE.stockMax);
  const LOT_WAIT = 1.0;                  
  function maxTag(t) { if (t - (S.maxTagT || -9) < 3) return; S.maxTagT = t; fx({ k: 'tagUI', t0: t, x: 256, y: BTN.pet[1] - 150, txt: 'お世話トークンが最大だよ！', size: 32, dur: 2.4 }); }
  
  
  
  
  const lotOK = () => S.stock < RULE.lotStock;
  const lotWaiting = () => S.heart >= RULE.max && !S.lot && !S.busy && S.drainT == null;      
  function lotNote(t) { if (t - (S.lotNoteT || -9) < 3) return; S.lotNoteT = t; fx({ k: 'note', t0: t, txt: `トークンが${RULE.lotStock}個を切ったら抽選だよ`, dur: 3.0 }); ev(t, 'wait'); }
  
  function petRoll() { const r = rnd(); let a = 0; for (const [p, n] of RULE.petHearts) { a += p; if (r < a) return n; } return 0; }
  function petStart(t) {                 
    S.petDraw = false;                   
    if (!S.lotKind) gaugeTo(t, 'heart');
    S.mode = 'pet'; BR.careHold = true; S.holdUntil = Infinity;
    if (BR.stand) { BR.reacts = []; S.phase = 'pet'; S.petIdle = t; mark('A', t); mark('R', t); ev(t, 'ready2'); return; }      
    comeNear(t);
  }
  function lotAuto(t, kind) {            
    S.lotGo = true; S.lotKind = kind === 'tr' ? 'tr' : null; gaugeTo(t, S.lotKind || 'heart'); fx({ k: 'note', t0: t, txt: S.lotKind ? 'トレーニングトークンの抽選！' : '仲良しハートの抽選！', dur: 2.6 }); ev(t, 'ready'); petStart(t);
  }
  
  
  
  
  
  const trWaiting = () => !!O.run && S.tr >= RULE.max && !S.lot && !S.busy && S.trDrainT == null;
  function gaugeTo(t, side) { if (!O.run || S.gs === side) return false; S.gsFrom = S.gs; S.gs = side; S.gsT = t; return true; }
  function trAuto(t, n) {                
    const i0 = S.tr; n = Math.max(0, Math.min(Math.round(+n || 0), RULE.max - i0)); if (!n) return 0;
    S.tr = i0 + n; for (let k = 0; k < n; k++) at(t + 0.1 + 0.16 * k, tt => { const i = i0 + k; if (S.tr <= i) return; S.trShow = Math.max(S.trShow, i + 1); if (S.gs === 'tr') fx({ k: 'pop', t0: tt, x: SLOT(i)[0], y: SLOT(i)[1] }); });
    fx({ k: 'plusH', g: 'tr', t0: plusAt(t + 0.1), txt: '+' + n, dur: 2.0 }); return n;
  }
  function pressTrain(t) {
    S.press.train = t; O.run.press('train', t); ev(t, 'button');
    if (!O.run.open()) { O.run.tap('lockTrain'); ev(t, 'wait'); return; }
    if (S.busy || S.phase !== 'idle' || S.mode) return;
    gaugeTo(t, 'tr');
    const full = S.tr >= RULE.max, i0 = S.tr, give = full ? 0 : Math.min(T1('trHearts', petRoll), RULE.max - i0);
    S.tr = i0 + give;                    
    S.mode = 'train'; S.phase = 'train'; S.busy = true; BR.careHold = true; S.holdUntil = Infinity;
    O.run.train(() => trainBack(S.lastT || t, i0, give, full));
  }
  function trainBack(t, i0, give, full) {
    if (S.phase !== 'train') { S.trShow = S.tr; return; }
    S.phase = 'idle'; S.mode = null; S.busy = false; BR.careHold = false; S.holdUntil = -1; BR.until = t + 2;
    if (full) { at(t + 0.4, lotNote); return; }                                    
    if (!give) { at(t + 0.35, tt => { fx({ k: 'note', t0: tt, txt: '今回はトークンが出なかったよ', dur: 2.4 }); ev(tt, 'nope'); }); return; }
    const gap = 0.22;
    for (let k = 0; k < give; k++) {
      const i = i0 + k; fx({ k: 'fly', g: 'tr', t0: t + 0.25 + gap * k, x: W / 2 + (k - (give - 1) / 2) * 74, y: 800 - (k % 2) * 18, i, dur: 0.8 }); ev(t + 0.25 + gap * k, 'heart');
      at(t + 1.05 + gap * k, tt => { S.trShow = Math.max(S.trShow, i + 1); ev(tt, 'slot', { n: i + 1 }); fx({ k: 'pop', t0: tt, x: SLOT(i)[0], y: SLOT(i)[1] }); });
    }
    fx({ k: 'plusH', g: 'tr', t0: plusAt(t + 1.05 + gap * (give - 1)), txt: '+' + give, dur: 1.8 });
    if (S.tr >= RULE.max && !lotOK()) at(t + 1.4 + gap * give, lotNote);           
  }
  
  
  const plusAt = t0 => S.fx.reduce((m, f) => (f.k === 'plusH' ? Math.max(m, f.t0 + f.dur) : m), t0);      
  function heartAuto(t, n) {
    const i0 = S.heart; n = Math.max(0, Math.min(Math.round(+n || 0), RULE.max - i0)); if (!n) return 0;
    S.heart = i0 + n;
    const t1 = S.fx.reduce((m, f) => (f.k === 'fly' ? Math.max(m, f.t0 + f.dur) : m), t) + 0.1;
    for (let k = 0; k < n; k++) at(t1 + 0.16 * k, tt => { const i = i0 + k; if (S.heart <= i) return; S.heartShow = Math.max(S.heartShow, i + 1); ev(tt, 'slot', { n: i + 1, auto: true, mute: true }); fx({ k: 'pop', t0: tt, x: SLOT(i)[0], y: SLOT(i)[1] }); });
    fx({ k: 'plusH', t0: plusAt(t1), txt: '+' + n, dur: 2.0 });
    return n;
  }
  function haveToken(t, k) {
    if (S.stock < 1) { fx({ k: 'tagUI', t0: t, x: BTN[k][0], y: BTN[k][1] - 150, txt: 'お世話トークンがたまるまで待ってね', size: 30, dur: 1.8 }); ev(t, 'wait'); return false; }
    return true;
  }
  function careLottery() {               
    if (O.lottery) return O.lottery();
    if (S.demo && S.demo.pt !== undefined) return S.demo.pt;
    const r = rnd(); let a = 0;
    for (const [p, v] of [[1 / 85, 100], [1 / 99, 200], [1 / 121, 300]]) { a += p; if (r < a) return v; }
    return null;
  }
  
  
  const drawOut = () => !!(O.drawLeft && O.drawLeft() < 1);
  function drawOutTag(t) { if (t - (S.drawOutT == null ? -9 : S.drawOutT) < 1.2) return; S.drawOutT = t; fx({ k: 'tagUI', t0: t, x: W / 2, y: PUSHG.y - 300, txt: 'この馬の抽選は終わったよ', size: 34, dur: 1.6 }); ev(t, 'wait'); }
  function pressFeed(t) {
    if (pushLive()) { pushWait(t); return; }
    if (drawOut()) { drawOutTag(t); return; }
    cancelAfter(t);
    S.press.feed = t; ev(t, 'button');
    if (S.phase === 'ask' && S.ask) { askBack(t); return; }      
    if (S.phase === 'choose' && S.chooser && !S.chooser.pick) { chooserBack(t); return; }      
    if (S.busy || S.phase !== 'idle' || BR.sl > 0.001) return;
    if (askOn()) askOpen(t, 'feed'); else { S.withLot = true; feedOpen(t); }
  }
  function feedOpen(t) { S.chooser = { t0: t, pick: null, pickT: null }; S.phase = 'choose'; S.mode = 'feed'; BR.careHold = true; S.holdUntil = Infinity; ev(t, 'chooser'); }
  
  
  
  
  
  
  
  
  const ASKG = { y: 1268, w: 400, h: 196, dx: 216 };      
  const askOn = () => !S.demo && !!O.lottery;
  function askOpen(t, kind) { S.ask = { t0: t, kind, pick: null, pickT: null }; S.askOut = null; S.phase = 'ask'; S.mode = 'ask'; BR.careHold = true; S.holdUntil = Infinity; ev(t, 'chooser'); }
  function askEnd(A, t, how) { A.pick = how; A.pickT = t; S.askOut = A; S.ask = null; S.phase = 'idle'; S.mode = null; BR.careHold = false; S.holdUntil = -1; }
  function askBack(t) { const A = S.ask; if (!A) return; ev(t, 'fold'); askEnd(A, t, '-'); }
  function askPick(t, yes) {
    const A = S.ask; if (!A) return;
    if (yes && S.stock < 1) { if (t - (A.noT == null ? -9 : A.noT) > 1.2) { A.noT = t; fx({ k: 'tagUI', t0: t, x: W / 2 - ASKG.dx, y: ASKG.y - ASKG.h / 2 - 46, txt: 'お世話トークンがないよ', size: 32, dur: 1.8 }); ev(t, 'wait'); } return; }
    ev(t, 'pick'); askEnd(A, t, yes ? 'y' : 'n'); S.withLot = !!yes;
    if (A.kind === 'feed') feedOpen(t); else cleanGo(t);
  }
  
  
  const CHBACK = { x: 262, y: 1109, w: 200, h: 58 };
  function chooserBack(t) {
    const C = S.chooser; if (!C || C.pick) return;
    C.pick = '-'; C.pickT = t; ev(t, 'fold');                                 
    at(t + 0.25, tt => { if (S.chooser === C) { S.chooser = null; S.phase = 'idle'; S.mode = null; BR.careHold = false; S.holdUntil = -1; } });
  }
  function pick(t, kind) {
    if (!S.chooser || S.chooser.pick) return;
    S.chooser.pick = kind; S.chooser.pickT = t; ev(t, 'pick'); ev(t, 'care', { kind });      
    at(t + 0.25, tt => {
      S.chooser = null;
      if (S.withLot && !haveToken(tt, 'feed')) { S.phase = 'idle'; S.mode = null; BR.careHold = false; return; }
      
      const gold = !!S.withLot && (S.demo ? !!S.demo.gold : !!T1('gold', () => rnd() < 1 / 30));
      if (gold) { if (kind === 'apple') appleGold(); else if (kind === 'esa') propsGold(); }      
      S.feed = { kind, gold, fav: kind === S.fav, bites: 0, t0: tt };
      if (BR.stand) { BR.reacts = []; mark('A', tt); feedStart(tt); return; }          
      comeNear(tt);
    });
  }
  function feedStart(t) {
    const F = S.feed; S.phase = 'feed'; mark('F', t); ev(t, 'feedstart');
    BR.want.look = [0, 0]; BR.reacts = (BR.reacts || []).filter(r => r.k !== 'look');      
    const s = TCHorse.scaleAt(HO, BR.y), n = P('nose');
    if (F.kind === 'esa') {             
      const tmp = Object.assign({}, BR, { graze: 1, look: [0, 0], lookS: [0, 0], reacts: [{ k: 'deep', t0: t - 2, dur: 4.4 }] }), mats = TCHorse.pose(HO, tmp, t);
      const gq = TCHorse.wherePose(HO, mats, 'nose', true) || [BR.x, BR.y], nq = TCHorse.wherePose(HO, mats, 'nose'), pq = TCHorse.wherePose(HO, mats, 'poll');
      
      
      const eq = TCHorse.wherePose(HO, mats, 'eye'), bx = nq ? (pq ? nq[0] * 0.86 + pq[0] * 0.14 : nq[0]) : gq[0];
      const by = gq[1] + 4, rimW = nq && eq ? nq[1] - 0.3 * (nq[1] - eq[1]) : by - 0.78 * s;
      const lh = clamp((by - rimW) / s - 0.48, 0.04, 0.9);          
      F.bucket = { x: bx, y: by, lh, level: 3, t0: t, hideT: null }; ev(t, 'unfold'); at(t + 0.25, tt => ev(tt, 'bucket'));
      const M0 = 1.0, MG = 0.85, ME = 3.65, ds = [0, 1, 2].map(k => t + M0 + k * MG);          
      if (PROPS && PROPS.bucket) {                      
        const tmp1 = Object.assign({}, tmp, { reacts: [{ k: 'deep', t0: t - 2, dur: 4.4, ds: [t - 10] }] }), mats1 = TCHorse.pose(HO, tmp1, t);
        F.b3 = place3(TCHorse.anchorPose(HO, mats, 'nose'), TCHorse.anchorPose(HO, mats, 'eye'), TCHorse.anchorPose(HO, mats, 'poll'), TCHorse.anchorPose(HO, mats1, 'nose'), ds);
      }
      at(t + 0.3, tt => { S.grazeOK = true; BR.want.graze = 1; react('deep', F.b3 ? 4.0 : 3.7, tt, F.b3 ? { ds } : null); });
      const rim = () => { const b = F.bucket; return (F.b3 ? TCHorse.project(HO, [F.b3.cx, F.b3.R, F.b3.cz]) : null) || [b.x, b.y - (b.lh + 0.48) * s]; };      
      if (F.gold) at(t + 0.3, tt => { F.glintW = rim(); goldTag(tt); });      
      for (let k = 0; k < 3; k++) at(t + M0 + k * MG, tt => { F.bucket.level = 2 - k; ev(tt, 'munch', { n: k }); fx({ k: 'crumbs', t0: tt, w: rim(), col: F.gold ? GOLD_CRUMBS : ['#e8c46a', '#d9a94a', '#f2dc94'] }); });
      at(t + ME, tt => { BR.want.graze = 0; S.grazeOK = false; });
      at(t + ME + 0.35, tt => { react('lick', 1.1, tt, { side: sideToward(BR.x, BR.y + 200) }); ev(tt, 'lick'); tagW(P('nose'), 'ぺろっ', tt + 0.2, { off: [0, -90], size: 34 }); });
      at(t + ME + 1.35, tt => { F.bucket.hideT = tt; ev(tt, 'fold'); });
      at(t + ME + 1.85, tt => feedAfter(tt));
    } else {                            
      F.handT = t; F.itemW = itemPos(); ev(t, 'unfold');
      if (F.gold) at(t + 0.3, tt => goldTag(tt));      
      for (let k = 0; k < 3; k++) at(t + (F.gold ? 1.1 : 0.6) + k * 0.85, tt => {
        F.bites = k + 1; react('eat', 0.82, tt, { side: sideToward(BR.x, BR.y + 200) }); ev(tt, 'bite', { n: k, kind: F.kind });
        const q = F.itemW; fx({ k: 'crumbs', t0: tt, w: q, col: F.gold ? GOLD_CRUMBS : F.kind === 'apple' ? ['#f4efe0', '#d9343c', '#f7e9c8'] : ['#f08a2a', '#ffb25c', '#f6c38a'] });
        if (k === 0) tagW(P('nose'), 'シャクッ', tt + 0.05, { off: [-20, -100], size: 34, dur: 1.0 });
      });
      at(t + (F.gold ? 3.5 : 3.0), tt => { F.handHide = tt; ev(tt, 'fold'); });
      at(t + (F.gold ? 3.85 : 3.35), tt => feedAfter(tt));
    }
  }
  const GOLD_NAME = { esa: '金のエサ！', apple: '金のリンゴ！', carrot: '金のニンジン！' }, GOLD_CRUMBS = ['#ffd65c', '#fff1b0', '#e9b13a'];
  function goldTag(t) {                   
    const F = S.feed; fx({ k: 'glint', t0: t, dur: 3.2 }); ev(t, 'gold');
    tagW(P('nose'), GOLD_NAME[F.kind] || GOLD_NAME.carrot, t + 0.1, { off: [0, -150], size: 36, dur: 1.8, col: '#b07a10' });
  }
  function feedAfter(t) {                
    const F = S.feed; let end = t + 0.4;
    if (F.fav) { at(t + 0.1, tt => { react('happy', 2.3, tt); react('nod', 1.2, tt + 0.3); ev(tt, 'yummy'); tagW(P('poll'), '大好き！', tt + 0.1, { off: [30, -100], size: 40, dur: 2.0 });
      for (let k = 0; k < 5; k++) at(tt + 0.2 + k * 0.3, t2 => { const p = P('poll'); if (p) fx({ k: 'mini', t0: t2, w: [p[0] + (hash(t2 * 3) - 0.5) * 120, p[1] - 10], r: 22, dx: (hash(t2 * 7) - 0.5) * 70 }); ev(t2, 'heartpop'); }); }); end = t + 2.5; }
    if (F.gold) {                       
      for (let k = 0; k < 3; k++) at(t + 0.3 + k * 0.3, tt => {
        const q = toS(F.itemW || F.glintW || itemPos()), i = Math.min(S.heart, RULE.max - 1); fx({ k: 'fly', t0: tt, x: q[0], y: q[1], i, dur: 0.8 }); ev(tt, 'heart'); S.heart = Math.min(RULE.max, S.heart + 1);
        at(tt + 0.8, t2 => { S.heartShow = Math.max(S.heartShow, i + 1); ev(t2, 'slot', { n: i + 1 }); fx({ k: 'pop', t0: t2, x: SLOT(i)[0], y: SLOT(i)[1] }); });
      });
      at(t + 0.3, tt => tagW(P('poll'), '仲良し +3', tt, { off: [30, -110], size: 38, dur: 1.8, col: '#c2456f' }));
      end = Math.max(end, t + 2.2);
    }
    const beg = S.demo && S.demo.beg != null ? S.demo.beg : T1('beg', () => rnd() < 1 / 4);
    if (beg) {                          
      at(end, tt => { mark('B', tt); const side = sideToward(BR.x, BR.y + 200); react('beg', 2.4, tt, { side }); BR.want.look = [side * 0.6, 0.2]; ev(tt, 'beg');
        tagW(P('poll'), 'おかわり…？', tt + 0.2, { off: [30, -100], size: 34, dur: 2.4 }); S.begT = tt; });
    }
    S.phase = 'feedwait'; S.holdUntil = end; at(end, tt => { S.phase = 'feeddone'; });
  }
  function itemPos() {                   
    const n = P('nose') || [BR.x, BR.y - 200], s = TCHorse.scaleAt(HO, BR.y);
    return [n[0] + Math.cos(BR.dir) * 0.02 * s, n[1] + 0.07 * s];
  }

  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  const CLEAN = { hit: 0.46, mouth: 0.45, panD: 1.0, broom: 1.35, pan: 0.75, idle: 25 };      
  const PITCH = 0.49;                                      
  const psAt = y => TCHorse.scaleAt(HO, y) / ((HO && HO.opt && HO.opt.stage) || 1);      
  const gdist = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) * 2);      
  const cleanTargets = () => [...(BR.trash || []).filter(q => q.items && q.out == null).map(o => ({ o })), ...(BR.poops || []).filter(q => !q.sw).map(o => ({ o, poop: true }))];
  const canClean = () => cleanTargets().length > 0;
  
  
  
  
  
  
  function cleanView(xs, ys) {           
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const z = BR.stand ? 1 : clamp(Math.min(W / (x1 - x0 + 520), H * 0.62 / (y1 - y0 + 430)), 1, 1.7), hw = W / (2 * z), hh = H / (2 * z);
    return { z, cx: clamp((x0 + x1) / 2 - 20, hw, W - hw), cy: clamp((y0 + y1) / 2 - 70, hh, H - hh) };
  }
  const poopComing = () => !!(BR && BR.poopT != null && !BR.poopDone);      
  function cleanAdopt(t) {               
    const C = S.clean; if (!C || (S.phase !== 'zoomin' && S.phase !== 'clean')) return 0;
    let n = 0;
    for (const o of (BR.poops || [])) {
      if (o.sw || C.tg.some(T => T.o === o)) continue;
      o.sw = true; C.tg.push({ o, poop: true, late: t }); n++;
      if (!C.sniff) C.sniff = [o.x, o.y];          
      if (o.gold) { C.gold = true; if (S.phase === 'clean') at(t + 0.2, tt => { tagW([o.x, o.y], '金のうんち！', tt, { off: [0, -120], size: 36, dur: 1.8, col: '#b07a10' }); ev(tt, 'gold'); }); }      
    }
    if (n) { C.frame = true; if (S.phase === 'clean' && C.pan && !S.demo) panAim(t); }      
    return n;
  }
  function cleanFrame(t) {               
    const C = S.clean; if (!C || !C.frame || C.down || (S.phase !== 'zoomin' && S.phase !== 'clean')) return;
    if (S.phase === 'clean' && S.zB) return;          
    C.frame = false;
    const v = S.zB || S.zoom, left = C.tg.filter(T => !T.done);
    const off = T => { const sx = (T.o.x - v.cx) * v.z + W / 2, sy = (T.o.y - v.cy) * v.z + H / 2; return sx < 70 || sx > W - 70 || sy < 240 || sy > 1400; };      
    if (!left.some(T => T.late != null && off(T))) return;
    const pts = left.map(T => [T.o.x, T.o.y]); if (C.bro) pts.push([C.bro.x, C.bro.y]); if (C.pan) { const pn = panNow(t); pts.push([pn.x, pn.y]); }
    let nv = cleanView(pts.map(p => p[0]), pts.map(p => p[1])); if (nv.z <= 1.02) nv = { z: 1, cx: W / 2, cy: H / 2 };
    if (Math.abs(nv.z - v.z) < 0.01 && Math.abs(nv.cx - v.cx) < 2 && Math.abs(nv.cy - v.cy) < 2) return;
    setZoom(t, nv, ZOOM_IN);
  }
  function pressClean(t) {
    if (pushLive()) { pushWait(t); return; }
    if (drawOut()) { drawOutTag(t); return; }
    cancelAfter(t);
    S.press.clean = t; ev(t, 'button');
    if (S.phase === 'ask' && S.ask) { askBack(t); return; }      
    if (S.busy || S.phase !== 'idle') return;
    const tg = cleanTargets();
    if (!tg.length) {                    
      const m = S.trashIn > 0 ? Math.ceil(S.trashIn / 60) : 0;
      fx({ k: 'tagUI', t0: t, x: BTN.clean[0] - 30, y: BTN.clean[1] - 150, txt: m ? `ゴミはあと${m}分で出るよ` : 'ゴミが出たらお掃除できるよ', size: 30, dur: 1.8 }); ev(t, 'wait'); return;
    }
    if (askOn()) { askOpen(t, 'clean'); return; }      
    S.withLot = true; cleanGo(t);
  }
  function cleanGo(t) {                  
    const tg = cleanTargets(); if (!tg.length) return;
    if (S.withLot && !haveToken(t, 'clean')) return;
    ev(t, 'care', { kind: 'clean' });
    S.mode = 'clean'; BR.careHold = true; S.holdUntil = Infinity;
    if (tg.some(T => !T.poop)) BR.trashDone = true;          
    for (const T of tg) { if (T.poop) T.o.sw = true; else delete T.o.t0; }
    const lp = tg.filter(T => T.poop).pop(), xs = tg.map(T => T.o.x), ys = tg.map(T => T.o.y);
    S.clean = { t0: t, tg, got: 0, sw: 0, gold: tg.some(T => T.poop && T.o.gold), sniff: lp ? [lp.o.x, lp.o.y] : null, pan: null, bro: null, side: -1, pg: [], inp: [], pm: null, actT: t, grab: null, goff: [0, 0] };      
    const v = cleanView(xs, ys);          
    if (v.z > 1.02) { S.phase = 'zoomin'; setZoom(t, v, ZOOM_IN); ev(t, 'zoomin'); }
    else cleanStart(t);
    if (!BR.stand) { const side = sideToward((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2); BR.want.look = [side * 0.6, -0.1]; }
  }
  function cleanStart(t) {
    const C = S.clean; S.phase = 'clean'; mark('C', t); C.toolT = t; C.actT = t; ev(t, 'unfold'); at(t + 0.2, tt => ev(tt, 'unfold'));
    const T0 = C.tg.reduce((a, b) => (b.o.y > a.o.y ? b : a)), ps = psAt(T0.o.y);      
    C.bro = { x: clamp(T0.o.x + 0.8 * ps, 80, W - 80), y: T0.o.y + 8 };
    aimPan(t, T0, [C.bro.x, C.bro.y], true);
    if (!S.demo) at(t + 0.55, tt => { if (S.clean === C && !C.down && !C.got) tagW([(C.bro.x + C.pan.x) / 2, Math.min(C.bro.y, C.pan.y)], 'ほうきとちりとりは指で運べるよ', tt, { off: [0, -170], size: 30, dur: 2.4, rot: 0 }); });      
    const gp = C.tg.find(T => T.poop && T.o.gold);
    if (gp) at(t + 0.2, tt => { tagW([gp.o.x, gp.o.y], '金のうんち！', tt, { off: [0, -120], size: 36, dur: 1.8, col: '#b07a10' }); ev(tt, 'gold'); });
  }
  function aimPan(t, T, from, snap) {    
    const C = S.clean, o = T.o, ps = psAt(o.y); let ux = o.x - from[0], uz = (o.y - from[1]) * 2; const L = Math.hypot(ux, uz);
    if (L < 24) { ux = -1; uz = 0; } else { ux /= L; uz /= L; }
    let px = o.x + ux * CLEAN.panD * ps, py = o.y + uz * CLEAN.panD * ps * 0.5;
    if (px < 90 || px > W - 90 || py < 790 || py > 1430) {          
      px = clamp(px, 90, W - 90); py = clamp(py, 790, 1430); const dx = o.x - px, dz = (o.y - py) * 2, d = Math.hypot(dx, dz) || 1;
      if (d < 0.5 * ps) { px = clamp(o.x + (o.x > W / 2 ? -1 : 1) * CLEAN.panD * ps, 90, W - 90); py = clamp(o.y, 790, 1430); }
    }
    const fx_ = o.x - px, fz = (o.y - py) * 2, yaw = Math.atan2(-fz, fx_);          
    const cur = C.pan ? panNow(t) : null;
    C.pan = snap || !cur ? { x: px, y: py, yaw, fx: px, fy: py, fyaw: yaw, t0: t - 1 } : { x: px, y: py, yaw, fx: cur.x, fy: cur.y, fyaw: cur.yaw, t0: t };
    C.act = T;
  }
  const GRAB = { pan: 0.62, tip: 0.5, rod: 0.24, pad: 34, bx: [40, W - 40], by: [770, 1460], px: [90, W - 90], py: [790, 1430] };      
  const segDist = (px, py, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, k = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1); return Math.hypot(px - ax - vx * k, py - ay - vy * k); };
  function broomRod() {                  
    const C = S.clean, L = CLEAN.broom * psAt(C.bro.y) * 0.86, sd = C.sideS == null ? C.side : C.sideS; return [C.bro.x, C.bro.y, C.bro.x - sd * 0.22 * L, C.bro.y - L];
  }
  function grabAt(t, x, y) {             
    const C = S.clean, pn = panNow(t), bs = psAt(C.bro.y), rod = broomRod();
    const dp = gdist(x, y, pn.x, pn.y) / (GRAB.pan * CLEAN.pan * psAt(pn.y) + GRAB.pad);
    const db = Math.min(gdist(x, y, C.bro.x, C.bro.y) / (GRAB.tip * bs + GRAB.pad), segDist(x, y, rod[0], rod[1], rod[2], rod[3]) / (GRAB.rod * bs + GRAB.pad));
    return dp >= 1 && db >= 1 ? null : db <= dp ? 'broom' : 'pan';
  }
  function panAim(t) {                   
    const C = S.clean, q = C.pan, left = C.tg.filter(T => !T.done); if (!q || !left.length) return;
    const pn = panNow(t), T = left.find(z => z.held) || left.reduce((a, b) => (gdist(b.o.x, b.o.y, pn.x, pn.y) < gdist(a.o.x, a.o.y, pn.x, pn.y) ? b : a));
    C.act = T; const fx_ = T.o.x - pn.x, fz = (T.o.y - pn.y) * 2; if (Math.hypot(fx_, fz) < 14) return;      
    const yaw = Math.atan2(-fz, fx_); if (Math.abs(angDiff(q.yaw, yaw)) < 0.03) return;
    q.fx = q.x = pn.x; q.fy = q.y = pn.y; q.fyaw = pn.yaw; q.yaw = yaw; q.t0 = t;
  }
  function panNow(t) {                   
    const q = S.clean.pan, k = easeOut((t - q.t0) / 0.22);
    return { x: lerp(q.fx, q.x, k), y: lerp(q.fy, q.y, k), yaw: q.fyaw + angDiff(q.fyaw, q.yaw) * k };
  }
  function retarget(t, from, force) {    
    const C = S.clean, left = C.tg.filter(T => !T.done); if (!left.length) return;
    const T = left.reduce((a, b) => (gdist(b.o.x, b.o.y, from[0], from[1]) < gdist(a.o.x, a.o.y, from[0], from[1]) ? b : a));
    if (force || T !== C.act) aimPan(t, T, from, false);
  }
  function sweepMove(t, x, y, dx, dy) {  
    const C = S.clean, pn = panNow(t);
    for (const T of C.tg) {
      if (T.done) continue; const o = T.o, ps = psAt(o.y);
      if (!T.held && gdist(o.x, o.y, x, y) < CLEAN.hit * ps) {
        T.held = true; T.off = [o.x - x, o.y - y];
        if (!T.touched) { T.touched = true; C.sw++; ev(t, 'sweep', { n: C.sw }); fx({ k: 'dust', t0: t, w: [o.x, o.y] }); }
      }
      if (!T.held) continue;
      T.off[0] *= 0.9; T.off[1] *= 0.9; o.x = clamp(x + T.off[0], 60, W - 60); o.y = clamp(y + T.off[1], 780, 1440);
      if (!T.poop) { o.sp = Math.max(0.6, (o.sp != null ? o.sp : 1) - 0.003 * Math.hypot(dx, dy)); o.tw = (o.tw || 0) + 0.006 * dx; }
      if (gdist(o.x, o.y, pn.x, pn.y) < CLEAN.mouth * ps) collect(t, T);
    }
    if (!S.demo) panAim(t);                                                  
    else if ((!C.act || C.act.done) && C.moved > 46) retarget(t, [x, y]);    
  }
  function collect(t, T) {               
    const C = S.clean, o = T.o, pn = panNow(t), ps = psAt(pn.y), c = Math.cos(pn.yaw), sn = Math.sin(pn.yaw);
    const inn = [pn.x - c * 0.42 * CLEAN.pan * ps, pn.y + sn * 0.42 * CLEAN.pan * ps * 0.5];          
    T.done = true; T.held = false; C.got++; C.moved = 0; C.actT = t; ev(t, 'inpan'); fx({ k: 'dust', t0: t, w: [pn.x, pn.y] });
    if (PROPS && PROPS.broom && PROPS.pan) {      
      C.inp.push({ t0: t, poop: !!T.poop, from: [o.x, o.y], sp: o.sp != null ? o.sp : 1, tw: o.tw || 0, items: T.poop ? null : o.items, img: o.img || 0, w: o.w || 0.42, gold: !!o.gold, slot: PAN_SLOT[C.inp.length % PAN_SLOT.length], n: C.inp.length });
      if (T.poop) BR.poops = (BR.poops || []).filter(q => q !== o); else BR.trash = (BR.trash || []).filter(q => q !== o);      
    } else if (T.poop) { BR.poops = (BR.poops || []).filter(q => q !== o); C.pg.push({ img: o.img || 0, w: o.w || 0.42, gold: !!o.gold, t0: t, from: [o.x, o.y], to: inn, y: o.y }); }      
    else { o.out = t; o.from = [o.x, o.y, o.sp != null ? o.sp : 1]; o.to = inn; }
    if (!S.demo) panAim(t);                                                  
    const nose = P('nose'), br = S.demo ? S.finger : [C.bro.x, C.bro.y];     
    if (!C.nibbled && !BR.stand && C.got === 2 && nose && br && Math.hypot(nose[0] - br[0], nose[1] - br[1]) < 300 && (S.demo && S.demo.nibble != null ? S.demo.nibble : T1('nibble', () => rnd() < 1 / 4))) {
      C.nibbled = true; at(t + 0.1, tt => { react('nibble', 1.6, tt, { side: sideToward(br[0], br[1]) }); ev(tt, 'nibble'); tagW(P('nose'), 'もぐっ？', tt + 0.3, { off: [0, -100], size: 34, dur: 1.3 }); });
    }
    cleanAdopt(t);                       
    if (C.tg.every(q => q.done) && !poopComing()) {       
      C.end = t;
      at(t + 0.45, tt => { C.foldT = tt; ev(tt, 'fold'); });
      at(t + 0.75, tt => { ev(tt, 'kira'); tagW([pn.x, pn.y], 'きれい！', tt, { off: [0, -130], size: 38, dur: 1.6 }); });      
      if (C.gold) at(t + 1.9, tt => { S.high = 5; S.highBump = tt; fx({ k: 'luck', t0: tt, dur: 2.6 }); ev(tt, 'luck'); });
      S.holdUntil = t + (C.gold ? 4.7 : 2.4); S.phase = 'cleanwait'; at(S.holdUntil - 0.01, tt => { if (S.phase === 'cleanwait') S.phase = 'cleandone'; });
    }
  }
  function cleanStep(t) {                
    const C = S.clean;
    if (BR) BR.poopHold = !!(C && C.end != null && S.mode === 'clean');      
    if (!C) return;
    cleanAdopt(t); cleanFrame(t);          
    if (BR.trash && BR.trash.length) {
      for (const o of BR.trash) if (o.out != null) { const u = clamp((t - o.out) / 0.3, 0, 1), e = easeOut(u); o.x = lerp(o.from[0], o.to[0], e); o.y = lerp(o.from[1], o.to[1], e); o.sp = lerp(o.from[2], 0.2, e); o.a = 1 - sm((u - 0.45) / 0.55); }
      if (BR.trash.some(o => o.out != null && t - o.out >= 0.3)) BR.trash = BR.trash.filter(o => !(o.out != null && t - o.out >= 0.3));
    }
    C.pg = C.pg.filter(q => t - q.t0 < 0.32);
    if (S.phase === 'clean' && !C.down && t - C.actT > CLEAN.idle) { const left = C.tg.filter(T => !T.done); C.actT = t; if (left.length) { const T = left[0]; aimPan(t, T, [T.o.x + 100, T.o.y], true); collect(t, T); if (S.phase === 'clean') C.actT = t - CLEAN.idle + 0.25; } }
  }
  function worldProp(P3, wx, wy, R, kpx, sh) {      
    const M = TCHorse.M, sH = TCHorse.scaleAt(HO, BR.y), x = (wx - BR.x) / sH, z = (wy - BR.y) / (sH * Math.sin(PITCH)), k = kpx / sH;
    const c = Math.cos(BR.dir), sn = Math.sin(BR.dir);
    return { P: P3, m: M.mul(M.ry(BR.dir), M.mul(M.tr(x, 0, z), M.mul(R, M.sc(k, k, k)))), sh: sh ? [c * x + sn * z, -sn * x + c * z, sh[0] * k, sh[1]] : null };
  }
  function broomPose(t) {                
    const C = S.clean, f = S.demo && C.down && S.finger ? S.finger : null;      
    if (f) { C.bro.x = f[0]; C.bro.y = f[1]; }
    C.sideS = C.sideS == null ? C.side : C.sideS + (C.side - C.sideS) * 0.22;
    return { x: C.bro.x, y: C.bro.y, yaw: Math.PI * (0.5 - 0.5 * C.sideS), wob: 0.1 * Math.sin((C.dist || 0) * 0.045) };
  }
  function tools3(t) {                   
    const C = S.clean; if (!C || C.toolT == null || !C.pan || !PROPS || !PROPS.broom || !PROPS.pan) return null;
    const ft = C.foldT != null ? sm((t - C.foldT) / 0.4) : 0, op = clamp(backOut((t - C.toolT) / 0.4), 0, 1.15) * (1 - ft); if (op <= 0.02) return null;
    const M = TCHorse.M, pn = panNow(t), b = broomPose(t), out = [];
    const pm = worldProp(PROPS.pan, pn.x, pn.y, M.ry(pn.yaw), CLEAN.pan * psAt(pn.y) * op, [0.95, 0.5 * Math.min(1, op)]); out.push(pm);          
    C.pm = { m: pm.m, op, py: pn.y };      
    out.push(worldProp(PROPS.broom, b.x, b.y, M.mul(M.rx(0.22), M.mul(M.ry(b.yaw), M.rz(b.wob))), CLEAN.broom * psAt(b.y) * op, [0.3, 0.42 * Math.min(1, op)]));      
    return out;
  }
  
  
  
  
  
  
  
  const PAN_SLOT = [[-0.45, 0], [-0.6, -0.2], [-0.6, 0.2], [-0.32, -0.18], [-0.32, 0.18], [-0.7, 0], [-0.46, -0.3], [-0.46, 0.3], [-0.22, 0]];      
  const panFloor = x => 0.075 + 0.055 * x + 0.022;      
  const IN = { dur: 0.32, hop: 0.12, s: 0.4, w: 0.5, p: 0.6 };      
  function inPan3(t) {                   
    const C = S.clean; if (!C || !C.inp || !C.inp.length || !C.pm || !HO) return null;
    const m = C.pm.m, op = C.pm.op, sH = TCHorse.scaleAt(HO, BR.y), cd = Math.cos(BR.dir), sd = Math.sin(BR.dir), sp = Math.sin(PITCH), cp = Math.cos(PITCH), out = [];
    const Mp = (x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];      
    const Mv = (x, y, z) => [m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z];      
    const Fv = (dx, dy, up) => { const x = dx / sH, z = dy / (sH * sp); return [cd * x + sd * z, (up || 0) / (sH * cp), -sd * x + cd * z]; };      
    const Fp = (fx, fy) => { const v = Fv(fx - BR.x, fy - BR.y); return v; };
    const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    const KY = 0.6, al = clamp(op * 1.4, 0, 1);      
    for (const e of C.inp) {
      const u = clamp((t - e.t0) / IN.dur, 0, 1), k = easeOut(u), hop = Math.sin(Math.PI * Math.min(1, u * 1.15)) * IN.hop * (1 - k * 0.4), ps0 = psAt(e.from[1]), lx = e.slot[0], lz = e.slot[1];
      const fl = (x, n) => panFloor(x) + 0.006 * n;      
      if (e.poop) {                        
        const w0 = e.w * ps0 / 2, w1 = e.w * IN.p * psAt(C.pm.py) * op / 2;
        const c0 = Fp(e.from[0], e.from[1]), c1 = Mp(lx, fl(lx, e.n), lz), c = mix(c0, c1, k); c[1] += hop;
        const uu = mix(Fv(w0, 0), Fv(w1, 0), k), vv = mix(Fv(0, 0, w0), Fv(0, 0, w1), k);
        out.push({ poop: true, k: e.img, c, u: uu, v: vv, cy: 0.92, a: al, gold: e.gold });
        continue;
      }
      e.items.forEach((it, j) => {         
        const r = it.r + e.tw * (it.k % 2 ? 1 : -1), c_ = Math.cos(r), s_ = Math.sin(r), kk = 0.55 + 0.45 * e.sp, w0 = it.w * ps0 * kk / 2;
        const c0 = Fp(e.from[0] + it.dx * e.sp * ps0, e.from[1] + it.dy * e.sp * KY * ps0);
        const u0 = Fv(c_ * w0, -s_ * w0 * KY), v0 = Fv(-s_ * w0, -c_ * w0 * KY);
        const x = lx + it.dx * IN.s / CLEAN.pan, z = lz + it.dy * IN.s / CLEAN.pan, hw = it.w * IN.w / CLEAN.pan / 2, sl = 0.055;      
        const c1 = Mp(x, fl(x, e.n * 4 + j), z), u1 = Mv(c_ * hw, sl * c_ * hw, s_ * hw), v1 = Mv(-s_ * hw, -sl * s_ * hw, c_ * hw);
        const c = mix(c0, c1, k); c[1] += hop;
        out.push({ poop: false, k: it.k, c, u: mix(u0, u1, k), v: mix(v0, v1, k), cy: 0, a: al });
      });
    }
    return out.length ? out : null;
  }

  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  const PUSHG = { x: 526, y: 1436, w: 360, ar: 646 / 660, depth: 12, m1: [894, 1386], mn: [894, 1492], mw: 270, mh: 92, tok: [158, 1392], tw: 270, th: 124, end: [894, 1598], ew: 220, eh: 84, tap: [526, 1232], dp: [158, 1556], dpw: 270, dph: 172, dpq: [318, 1490], dpqr: 25 };
  
  
  
  let pushCap = null, pushBase = null, dpIcon = null, dpqG = null;      
  const dropOk = () => !!(O.dropOk && O.dropOk());
  
  
  
  
  
  
  
  const shootOk = () => !!(O.shootOk && O.shootOk());
  const SWAP = { sw: [318, 1556], back: { x: -12, y: -30, a: -0.052 }, dur: 0.46, key: 'tengel.tcpick', hintKey: 'tengel.tcpickhint', lockKey: 'tengel.tcshlockhint' };
  let shIcon = null, ePick = 'drop', pickHint = true, lockHint = true, swapA = null;
  try { ePick = localStorage.getItem(SWAP.key) === 'shoot' ? 'shoot' : 'drop'; pickHint = localStorage.getItem(SWAP.hintKey) !== '0'; lockHint = localStorage.getItem(SWAP.lockKey) !== '0'; } catch (e) {   }
  
  
  
  const shootLk = () => !shootOk() && !!(O.shootLocked && O.shootLocked());
  const stackOn = () => dropOk() && (shootOk() || shootLk());       
  const frontKind = () => (stackOn() ? (shootLk() ? 'drop' : ePick) : shootOk() ? 'shoot' : 'drop');
  const entryOk = () => dropOk() || shootOk();
  const tokY = () => (stackOn() ? PUSHG.tok[1] - 26 : PUSHG.tok[1]);
  const DROP_WAIT = 0.4;      
  const pushLive = () => !!(S.push && S.push.hideT == null);
  function pushK(t) { const Pn = S.push; if (!Pn) return 0; const u = t - Pn.t0; return u < 0 ? 0 : sm(u / 0.2) * (Pn.hideT != null ? 1 - sm((t - Pn.hideT) / 0.22) : 1); }      
  function pushOpen(t) {
    if (pushLive()) return;
    if (O.drawLeft && O.drawLeft() < 1) return;      
    if (S.demo && !(S.demo.press || []).some(q => q[1] === 'push')) return;      
    if (S.stock < 1) return;
    S.push = { t0: t, n: 0, hitT: -9, hideT: null, lock: t + 0.1, res: null, modeT: -9, waitT: -9 };
    ev(t, 'pushin'); if (O.onPush) O.onPush(true);
  }
  function pushClose(t) { const Pn = S.push; if (!Pn || Pn.hideT != null) return; Pn.hideT = t; if (O.onPush) O.onPush(false); }
  function pushPress(t) {                
    const Pn = S.push; if (!Pn || Pn.hideT != null || t < Pn.lock || S.fxHold) return false;
    if (S.stock < 1) { pushClose(t); return false; }
    if (O.drawLeft && O.drawLeft() < 1) { pushClose(t); return false; }      
    S.stock -= 1; S.stockDrop = t; Pn.n++; Pn.hitT = t; S.lotT = t; ev(t, 'token');      
    const z = careLottery(), pz = z == null ? null : typeof z === 'object' ? z : { k: 'pt', v: z };
    Pn.res = pz ? (pz.k === 'pt' ? pz.v : pz.k) : 0;
    S.fx = S.fx.filter(f => f.k !== 'pointpop' && f.k !== 'rtcue');      
    if (!pz) ev(t, 'pfo');                                               
    else if (pz.k === 'pt') { fx({ k: 'pointpop', t0: t, v: pz.v, dur: 2.0 }); if (pz.v >= 200) ev(t, 'dedeen'); else ev(t, 'piron'); if (O.onPrize) O.onPrize(pz); }      
    else if (pz.k === 'rt' || pz.k === 'zn') { ev(t, 'kyuin'); fx({ k: 'rtcue', t0: t, dur: 1.1, txt: pz.k === 'zn' ? '特化ゾーン！' : null }); Pn.lock = t + 1.3; at(t + 1.0, tt => { if (O.onPrize) O.onPrize(pz); }); }      
    else { Pn.lock = t + 0.5; if (O.onPrize) O.onPrize(pz); }            
    if (!S.bulk || S.stock < 1 || (O.drawLeft && O.drawLeft() < 1)) pushClose(t + 0.3);      
    return true;
  }
  
  
  function dropUse(t) { if (S.stock < 1) return false; S.stock -= 1; S.stockDrop = t; S.lotT = t; if (S.push) S.push.n++; ev(t, 'token', { mute: true }); return true; }      
  function pushDone(t) { if (pushLive()) pushClose(t); }
  function pushMode(t, bulk) { const Pn = S.push; if (!pushLive() || S.bulk === !!bulk) return; S.bulk = !!bulk; Pn.modeT = t; ev(t, 'button'); if (O.onBulk) O.onBulk(S.bulk); }
  function pushEnd(t) { const Pn = S.push; if (!pushLive() || !S.bulk || Pn.n < 1) return; ev(t, 'fold'); pushClose(t); }      
  function pushWait(t) { const Pn = S.push; if (t - Pn.waitT < 1.2) return; Pn.waitT = t; fx({ k: 'tagUI', t0: t, x: PUSHG.x, y: PUSHG.y - 300, txt: '先にPUSHを押してね', size: 34, dur: 1.6 }); ev(t, 'wait'); }
  function chip(c, w, h, txt, on, size, pop, btn) {      
    g.save(); g.translate(c[0], c[1]); g.scale(pop, pop); g.lineWidth = 0.8; const k = 18;
    pf([[-w / 2 + 5, -h / 2 + 7], [w / 2 + 5, -h / 2 + 7], [w / 2 + 5, h / 2 + 7], [-w / 2 + 5, h / 2 + 7]], 'rgba(40,20,5,0.22)');
    pf([[-w / 2, -h / 2], [w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2, h / 2], [-w / 2, h / 2]], on ? '#f6c24a' : '#fff8ec');
    pf([[-w / 2, h * 0.08], [w / 2, h * 0.08], [w / 2, h / 2], [-w / 2, h / 2]], on ? '#eaae32' : '#f8ecd4');
    pf([[w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2 - k, -h / 2 + k]], on ? '#c98a1c' : '#e6cf9f');
    if (on) { g.strokeStyle = '#8a5a12'; g.lineWidth = 4; g.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6); }
    if (btn) { g.strokeStyle = '#d9b77c'; g.lineWidth = 3; g.strokeRect(-w / 2 + 2.5, -h / 2 + 2.5, w - 5, h - 5); }
    label(txt, 0, 2, size, on ? '#5b3412' : btn ? '#7a4520' : '#9a7a55', on ? '#fff3cf' : null, on ? 6 : 0);
    g.restore();
  }
  function drawPush(t) {
    const Pn = S.push; if (!Pn) return;
    const u = t - Pn.t0; if (u < 0) return;
    const G = PUSHG, out = Pn.hideT != null ? sm((t - Pn.hideT) / 0.22) : 0;
    Pn.cov = (Pn.cov || 0) + ((S.fxHold ? 1 : 0) - (Pn.cov || 0)) * 0.3;                      
    const a = sm(u / 0.16) * (1 - out) * (1 - Pn.cov); if (a <= 0.01) return;
    const hv = t - Pn.hitT, pd = hv < 0 || hv > 0.34 ? 0 : hv < 0.05 ? hv / 0.05 : hv < 0.12 ? 1 : Math.max(-0.12, 1 - backOut((hv - 0.12) / 0.22));      
    const uq = tq(t, 30) - Pn.t0;                      
    const s = backOut(u / 0.32) * (1 - 0.2 * out) * (1 + 0.018 * Math.sin(TAU * 0.7 * uq)) * (1 - 0.025 * Math.max(0, pd)), w = G.w, h = w * G.ar;
    g.save(); g.globalAlpha *= a;
    
    g.save(); g.translate(G.x, G.y + h * 0.36 * s); g.scale(1, 0.26); g.fillStyle = 'rgba(30,16,4,0.28)'; g.beginPath(); g.arc(0, 0, w * 0.47 * s, 0, TAU); g.fill(); g.restore();
    
    if (hv >= 0 && hv < 0.45) { const q = hv / 0.45; g.save(); g.strokeStyle = `rgba(255,255,255,${0.85 * (1 - q)})`; g.lineWidth = 10 * (1 - 0.6 * q); g.beginPath(); g.ellipse(G.x, G.y + 6, w * (0.5 + 0.2 * easeOut(q)), h * (0.49 + 0.19 * easeOut(q)), 0, 0, TAU); g.stroke(); g.restore(); }
    g.save(); g.translate(G.x, G.y); g.scale(s, s);
    if (pushCap && pushCap.naturalWidth && pushBase && pushBase.naturalWidth) {
      g.drawImage(pushCap, -w / 2, -h / 2 + Math.max(-1.6, pd * G.depth), w, h);            
      g.drawImage(pushBase, -w / 2, -h / 2, w, h);
    } else {                             
      const r = w * 0.44, dy = Math.max(0, pd) * G.depth; g.lineWidth = 1;
      g.fillStyle = '#3a3a3c'; g.beginPath(); g.ellipse(0, h * 0.2, r * 1.08, r * 0.62, 0, 0, TAU); g.fill();
      g.fillStyle = '#b3201b'; g.beginPath(); g.ellipse(0, h * 0.1 + dy * 0.4, r, r * 0.6, 0, 0, TAU); g.fill();
      g.fillStyle = '#e8302a'; g.beginPath(); g.ellipse(0, -h * 0.06 + dy, r, r * 0.6, 0, 0, TAU); g.fill();
    }
    g.restore();
    
    if (Pn.n === 0) { const k = sm((u - 0.3) / 0.25); if (k > 0) { g.save(); g.globalAlpha *= k; tag(G.tap[0], G.tap[1] + 5 * Math.sin(TAU * 0.9 * uq), 'タップ！', 40, 1, 1, 0, '#c2362b'); g.restore(); } }
    
    const pop = backOut(clamp((u - 0.08) / 0.3, 0, 1));
    if (pop > 0.01) {
      g.save(); g.translate(G.tok[0], tokY()); g.scale(pop, pop); panel(-G.tw / 2, -G.th / 2, G.tw, G.th, 20);
      label('お世話トークン', 0, -30, 27, '#7a4520');
      const bq = hv >= 0 && hv < 0.4 ? 1 + 0.16 * Math.sin(Math.PI * hv / 0.4) : 1;
      label('残り', -62, 22, 28, '#9a7a55'); g.save(); g.translate(34, 20); g.scale(bq, bq); label(String(S.stock), 0, 0, 52, '#3f7f3a', '#fff8ec', 6); g.restore(); label('こ', 96, 24, 26, '#9a7a55');
      g.restore();
      
      const mq = t - Pn.modeT, mp = mq >= 0 && mq < 0.3 ? 1 + 0.08 * Math.sin(Math.PI * mq / 0.3) : 1;
      chip(G.m1, G.mw, G.mh, '1個使う', !S.bulk, 36, pop * (!S.bulk ? mp : 1));
      chip(G.mn, G.mw, G.mh, 'まとめて使う', S.bulk, 36, pop * (S.bulk ? mp : 1));
      
      if (S.bulk && Pn.n >= 1) chip(G.end, G.ew, G.eh, '終わる', false, 36, pop, true);
      
      if (entryOk()) {
        const dq = t - (S.press.dp == null ? -9 : S.press.dp), ds = pop * (dq >= 0 && dq < 0.22 ? 0.95 : 1) * (1 + 0.012 * Math.sin(TAU * 0.6 * uq));
        const F = frontKind(), B = SWAP.back;
        if (stackOn()) {
          const back = F === 'drop' ? 'shoot' : 'drop';
          if (swapA) {
            const p = clamp((t - swapA.t) / SWAP.dur, 0, 1), e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2, sn = Math.sin(Math.PI * p);
            const out = { x: B.x * e - 46 * sn, y: B.y * e + 12 * sn, a: B.a * e - 0.06 * sn, s: 1 - 0.05 * sn, d: 0.16 * e };
            const inn = { x: B.x * (1 - e) + 24 * sn, y: B.y * (1 - e) - 6 * sn, a: B.a * (1 - e), s: 1 + 0.03 * sn, d: 0.16 * (1 - e) };
            const dOut = () => entryCard(swapA.from, G.dp[0] + out.x, G.dp[1] + out.y, out.a, pop * out.s, out.d), dIn = () => entryCard(F, G.dp[0] + inn.x, G.dp[1] + inn.y, inn.a, pop * inn.s, inn.d);
            if (p < 0.5) { dIn(); dOut(); } else { dOut(); dIn(); }
            if (p >= 1) swapA = null;
          } else {
            entryCard(back, G.dp[0] + B.x, G.dp[1] + B.y, B.a, pop, 0.16);
            entryCard(F, G.dp[0], G.dp[1], 0, ds, 0);
          }
        } else entryCard(F, G.dp[0], G.dp[1], 0, ds, 0);
        const helpFn = F === 'shoot' ? O.onShootHelp : O.onDropHelp;
        if (helpFn) {      
          const qq = t - (S.press.dpq == null ? -9 : S.press.dpq), qs = pop * (qq >= 0 && qq < 0.22 ? 0.9 : 1), r = G.dpqr;
          g.save(); g.translate(G.dpq[0], G.dpq[1]); g.scale(qs, qs);
          g.fillStyle = 'rgba(40,20,5,0.3)'; g.beginPath(); g.arc(3, 5, r + 3, 0, TAU); g.fill();
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, r + 3, 0, TAU); g.fill();
          if (!dpqG) { dpqG = g.createLinearGradient(0, -r, 0, r); dpqG.addColorStop(0, '#ffd76a'); dpqG.addColorStop(1, '#e2a23b'); }
          g.fillStyle = dpqG; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
          label('!', 0, 2, 34, '#3a2405');
          g.restore();
        }
        if (stackOn()) {   
          const sq = t - (S.press.sw == null ? -9 : S.press.sw), ss = pop * (sq >= 0 && sq < 0.22 ? 0.88 : 1), r = G.dpqr, c = SWAP.sw;
          const lk = shootLk(), hint = lk ? lockHint : pickHint;      
          if (hint && !swapA) { const hs = Math.sin(tq(t, 30) * 5); g.save(); g.translate(c[0], c[1]); g.strokeStyle = `rgba(255,215,106,${0.55 + 0.45 * hs})`; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r + 9 + 3 * hs, 0, TAU); g.stroke(); g.restore(); }      
          g.save(); g.translate(c[0], c[1]); g.scale(ss, ss);
          g.fillStyle = 'rgba(40,20,5,0.3)'; g.beginPath(); g.arc(3, 5, r + 3, 0, TAU); g.fill();
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, r + 3, 0, TAU); g.fill();
          if (!dpqG) { dpqG = g.createLinearGradient(0, -r, 0, r); dpqG.addColorStop(0, '#ffd76a'); dpqG.addColorStop(1, '#e2a23b'); }
          g.fillStyle = dpqG; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
          g.strokeStyle = '#3a2405'; g.fillStyle = '#3a2405'; g.lineWidth = 4.2; g.lineCap = 'round';
          if (lk) label('🔒', 0, 2, 28, '#3a2405');
          else {
            const ar = (y, dir) => { g.beginPath(); g.moveTo(-12 * dir, y); g.lineTo(8 * dir, y); g.stroke(); g.beginPath(); g.moveTo(14 * dir, y); g.lineTo(5 * dir, y - 7); g.lineTo(5 * dir, y + 7); g.closePath(); g.fill(); };
            ar(-7, 1); ar(7, -1);
          }
          g.restore();
          label(lk ? '射的抽選' : '入れ替え', c[0], c[1] + 44, 19, '#7a4520', '#fff8ec', 6);
          if (hint && !swapA && pop > 0.99) {
            const nm = F === 'drop' ? '射的抽選' : 'お世話チャレンジ', txt = lk ? 'タップでウルトラパックの案内' : `タップで${nm}と入れ替え`;      
            g.save(); g.font = `700 24px ${FONT}`; const tw = g.measureText(txt).width, w = tw + 32, h = 48, x = c[0] + 40, y = c[1], bob = Math.sin(tq(t, 30) * 4) * 3;
            g.translate(bob, 0);
            pf([[x + 8, y - h / 2], [x + 8 + w, y - h / 2], [x + 8 + w, y + h / 2], [x + 8, y + h / 2], [x + 8, y + 8], [x - 4, y], [x + 8, y - 8]], 'rgba(60,30,8,.92)');
            g.strokeStyle = '#ffd76a'; g.lineWidth = 2.5; g.stroke(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#ffe9a8'; g.fillText(txt, x + 24, y + 1); g.restore();
          }
        }
      }
    }
    g.restore();
  }
  
  function entryCard(kind, x, y, a, sc, dim) {
    const w = PUSHG.dpw, h = PUSHG.dph, k = 22, sh = kind === 'shoot';
    g.save(); g.translate(x, y); g.rotate(a); g.scale(sc, sc); g.lineWidth = 0.8;
    pf([[-w / 2 + 6, -h / 2 + 8], [w / 2 + 6, -h / 2 + 8], [w / 2 + 6, h / 2 + 8], [-w / 2 + 6, h / 2 + 8]], 'rgba(40,20,5,0.24)');
    pf([[-w / 2, -h / 2], [w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2, h / 2], [-w / 2, h / 2]], '#fff8ec');
    pf([[-w / 2, h * 0.16], [w / 2, h * 0.16], [w / 2, h / 2], [-w / 2, h / 2]], '#f8ecd4');
    pf([[w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2 - k, -h / 2 + k]], '#e6cf9f');
    g.strokeStyle = sh ? '#d0453a' : '#e0a21f'; g.lineWidth = 4; g.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);
    const ic = sh ? shIcon : dpIcon;
    if (ic && ic.naturalWidth) { const ih = h - 20, iw = ih * ic.naturalWidth / ic.naturalHeight; g.drawImage(ic, -w / 2 + 12, -ih / 2, iw, ih); }
    if (sh) { const lk = shootLk(); label('射的抽選', 46, -25, 33, '#7a4520'); label(lk ? '🔒 ウルトラパック' : '的を撃つ', 46, 44, lk ? 20 : 24, '#c2362b'); }      
    else {
      label('お世話', 46, -44, 31, '#7a4520'); label('チャレンジ', 46, -6, 31, '#7a4520');
      const lk = O.dropLock ? +O.dropLock() || 0 : 0; S.dpLock = lk; label(lk ? `🔒 解放 ${lk.toLocaleString('ja-JP')}P` : '玉を落とす', 46, 44, lk ? 22 : 24, '#c2362b');      
    }
    if (dim > 0.001) pf([[-w / 2, -h / 2], [w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2, h / 2], [-w / 2, h / 2]], `rgba(70,40,15,${dim})`);
    g.restore();
  }
  function lockTap(t) {                      
    S.press.sw = t; ev(t, 'button');
    if (lockHint) { lockHint = false; try { localStorage.setItem(SWAP.lockKey, '0'); } catch (e) {   } }
    if (O.onShootLocked) O.onShootLocked();
  }
  function swapPick(t) {                     
    if (!stackOn() || swapA) return;
    S.press.sw = t; const from = ePick; ePick = ePick === 'drop' ? 'shoot' : 'drop';
    let cm = false; try { cm = !!(window.TengelFx && window.TengelFx.calm && window.TengelFx.calm()) || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { cm = false; }
    swapA = cm ? null : { t, from };
    try { localStorage.setItem(SWAP.key, ePick); } catch (e) {   }
    if (pickHint) { pickHint = false; try { localStorage.setItem(SWAP.hintKey, '0'); } catch (e) {   } }
    ev(t, 'fold');
    fx({ k: 'tagUI', t0: t, x: PUSHG.dp[0] + 60, y: PUSHG.dp[1] - 140, txt: `${ePick === 'shoot' ? '射的抽選' : 'お世話チャレンジ'}にしたよ`, size: 30, dur: 1.4 });
  }
  function hitEntry(x, y, base) {            
    const G = PUSHG, cx = G.dp[0] + base.x, cy = G.dp[1] + base.y, c = Math.cos(-base.a), sn = Math.sin(-base.a), dx = x - cx, dy = y - cy;
    const u = dx * c - dy * sn, v = dx * sn + dy * c; return Math.abs(u) <= G.dpw / 2 && Math.abs(v) <= G.dph / 2;
  }

  
  function cancelAfter(t) {              
    if (S.phase !== 'after') return;
    S.afterSniff = false; S.mode = null; S.phase = 'idle'; BR.careHold = false; BR.forcedWalk = false; BR.hurry = 1; S.holdUntil = -1; mark('Z2', t);
    for (const r of (BR.reacts || [])) if ((r.k === 'sniff' || r.k === 'swish') && r.cut == null) r.cut = Math.max(t, r.t0);
    if (BR.mode === 'walk') { BR.mode = 'idle'; BR.until = t + 2; }
  }
  function pressPet(t) {
    if (pushLive()) { pushWait(t); return; }
    cancelAfter(t);
    S.press.pet = t; ev(t, 'button');
    if (S.busy || S.phase !== 'idle') return;
    if (t < S.coolUntil) { fx({ k: 'tagUI', t0: t, x: BTN.pet[0] + 40, y: BTN.pet[1] - 150, txt: `あと${Math.ceil(S.coolUntil - t)}秒`, size: 36, dur: 1.4 }); ev(t, 'wait'); return; }
    if (stockFull()) maxTag(t);          
    else if (lotWaiting() && !lotOK()) lotNote(t);      
    if (lotWaiting() && lotOK()) S.lotGo = true;        
    petStart(t);
  }
  function pressCall(t, kind) {
    if (pushLive()) { pushWait(t); return; }
    cancelAfter(t);
    S.press.call = t; ev(t, 'button');
    if (S.busy || S.phase !== 'idle' || BR.sl > 0.001) return;
    if (t < S.callCoolUntil) { fx({ k: 'tagUI', t0: t, x: BTN.call[0] - 40, y: BTN.call[1] - 150, txt: `あと${Math.ceil(S.callCoolUntil - t)}秒`, size: 36, dur: 1.4 }); ev(t, 'wait'); return; }
    if (t - S.callLast > RULE.cool) S.callN = 0;          
    S.callN++;
    kind = kind || T1('call', () => ['come', 'turn', 'amae'][Math.floor(rnd() * 3) % 3]);
    S.mode = 'call'; S.callKind = kind; BR.careHold = true; S.holdUntil = Infinity; ev(t, 'call', { kind });
    fx({ k: 'notes', t0: t });
    if (BR.stand) { BR.reacts = []; callArrive(t + 0.1); return; }       
    if (kind === 'turn') {             
      if (BR.mode === 'walk') BR.mode = 'idle';
      const want = Math.cos(BR.dir) >= 0 ? 0.6 : Math.PI - 0.6;
      if (Math.abs(angDiff(BR.dir, want)) > 0.25) { S.route = []; S.turnAfter = true; S.turnTarget = want; S.phase = 'approach'; BR.hurry = HURRY; }
      else callArrive(t + 0.1);
    } else approach(t);
  }
  function callArrive(t) {
    S.phase = 'callact'; BR.mode = 'idle'; BR.until = Math.max(BR.until, t + 6);
    const side = sideToward(BR.x, BR.y + 200);
    if (BR.stand) {                    
      if (S.callKind === 'come') { at(t, tt => { react('nod', 1.8, tt); react('happy', 2.2, tt); ev(tt, 'nod'); tagW(P('poll'), 'ぶるるっ', tt + 0.2, { off: [60, -60] }); }); S.holdUntil = t + 2.6; }
      else if (S.callKind === 'turn') { at(t, tt => { BR.want.look = [0.75, 0.05]; }); at(t + 0.9, tt => { BR.want.look = [0, 0.28]; ev(tt, 'turn'); tagW(P('poll'), '！', tt + 0.4, { off: [60, -60], size: 44 }); }); S.holdUntil = t + 3.6; }
      else { at(t, tt => { react('nuzzle', 3.4, tt, { side: 1 }); react('happy', 3.4, tt); ev(tt, 'amae'); tagW(P('poll'), 'すりすり', tt + 0.4, { off: [70, -60], dur: 2.0 }); });
        for (let k = 0; k < 4; k++) at(t + 0.5 + k * 0.62, tt => { const p = P('poll'); if (p) fx({ k: 'mini', t0: tt, w: [p[0] + (hash(tt * 3) - 0.5) * 90, p[1] - 10], r: 22, dx: (hash(tt * 7) - 0.5) * 60 }); ev(tt, 'heartpop'); });
        S.holdUntil = t + 4.0; }
      return;
    }
    if (S.callKind === 'come') {       
      at(t + 0.05, tt => { react('nod', 1.6, tt); react('swish', 2.0, tt + 0.3); ev(tt, 'nod'); tagW(P('poll'), 'ぶるるっ', tt + 0.2, { off: [30, -90] }); BR.want.look = [camYaw() * 0.5, 0.15]; });
      S.holdUntil = t + 2.6;
    } else if (S.callKind === 'turn') {  
      at(t, tt => { BR.want.look = [side * 1.0, 0.32]; ev(tt, 'turn'); });
      at(t + 0.7, tt => { tagW(P('poll'), '！', tt, { off: [20, -96], size: 44 }); react('swish', 1.8, tt); });
      S.holdUntil = t + 3.4;
    } else {                           
      at(t + 0.05, tt => { react('nuzzle', 3.4, tt, { side }); react('happy', 3.4, tt); BR.want.look = [camYaw() * 0.55, 0.05]; ev(tt, 'amae'); tagW(P('poll'), 'すりすり', tt + 0.4, { off: [30, -96], dur: 2.0 }); });
      for (let k = 0; k < 4; k++) at(t + 0.5 + k * 0.62, tt => { const p = P('poll'); if (p) fx({ k: 'mini', t0: tt, w: [p[0] + (hash(tt * 3) - 0.5) * 60, p[1] - 20], r: 22, dx: (hash(tt * 7) - 0.5) * 60 }); ev(tt, 'heartpop'); });
      S.holdUntil = t + 4.0;
    }
  }

  
  function startSession(t, x, y, z) {
    S.ses = { t0: t, n: 0, dist: 0, zone: z.zone, down: false, last: [x, y], upT: null };
    S.hand = { t0: t, hideT: null };
    ev(t, 'unfold');
    if (O.tod === 'morning' && !S.greeted) { S.greeted = true; at(t + 0.35, tt => { react('nod', 1.5, tt); ev(tt, 'nod'); }); }      
  }
  function stroke(t, x, y) {
    S.ses.n++; S.petIdle = t; ev(t, 'rub', { n: S.ses.n });
    fx({ k: 'mini', t0: t, w: [x + (hash(t * 7) - 0.5) * 24, y - 14], r: 19, dx: (hash(t * 3) - 0.5) * 40 });
    if (S.ses.n >= RULE.strokes) complete(t, x, y);
  }
  function cutReacts(t) {               
    for (const r of (BR.reacts || [])) if (r.cut == null && r.k !== 'look' && r.k !== 'deep' && t < r.t0 + r.dur) r.cut = Math.max(t, r.t0);
  }
  function complete(t, x, y) {
    const z = S.ses.zone, side = sideToward(x, y), slow = O.tod === 'evening' ? 1.35 : 1;
    const ZR = { head: ['nuzzle', 2.2, 'すりすり'], neck: ['swish', 2.0, 'ふりふり'], back: ['stretch', 3.8, 'ぐーっ'], nose: ['sneeze', 1.3, 'ぷしゅっ'] };
    let [rk, rd, rt] = ZR[z] || ZR.neck;
    const rare = S.demo && S.demo.rare != null ? S.demo.rare : T1('rare', () => rnd() < 1 / 20);
    if (rare) { rk = 'tilt'; rd = 1.7; rt = '？'; }
    rd *= slow;
    const gen = ++S.petGen, live = fn => tt => { if (S.petGen === gen) fn(tt); };      
    cutReacts(t);
    
    
    const full = S.heart >= RULE.max, first = !full && !S.petDraw, got = first ? (S.demo ? (S.demo.hearts != null ? S.demo.hearts : 3) : T1('hearts', petRoll)) : 0;
    const give = Math.min(got, RULE.max - S.heart), willLot = (full || give > 0 && S.heart + give >= RULE.max) && lotOK(); if (first) S.petDraw = true;
    at(t + 0.25, live(tt => {
      react(rk, rd, tt, { side }); ev(tt, rk);
      const hp = rk === 'sneeze' ? P('nose') : rk === 'swish' ? P('rump') : rk === 'stretch' ? P('withers') : P('poll');
      tagW(hp || [x, y], rt, tt, { off: rk === 'swish' ? [-40, -60] : [26, -96], dur: 1.5 * slow });
      if (rk === 'sneeze' && hp) fx({ k: 'bits', t0: tt + 0.54, w: hp.slice() });
    }));
    let end = t + 0.25 + rd;
    if (!willLot) {                      
      if (O.tod === 'evening') { at(end - 0.6, live(tt => { react('calm', 3.6, tt, { side }); ev(tt, 'calm'); tagW(P('poll'), 'ふぅ〜', tt + 0.4, { off: [36, -90], size: 34, dur: 2.0, rot: 0.06 }); })); end += 3.0; }
      if (O.stageNo <= 2) { at(end - 0.3, live(tt => { react('frisk', 2.2, tt, { side }); ev(tt, 'frisk'); tagW(P('poll'), 'るんっ', tt + 0.2, { off: [30, -96], dur: 1.4, rot: -0.08 }); })); end += 1.9; }
      if (O.tod === 'night') {
        at(end - 0.4, live(tt => { react('yawn', 2.0, tt); ev(tt, 'yawn'); tagW(P('poll'), 'ふわぁ…', tt + 0.3, { off: [36, -96], size: 34, dur: 1.8, rot: 0.05 }); }));
        end += 1.8;                      
      }
    }
    
    if (full) {                          
      if (willLot) { S.busy = true; at(Math.max(t + 1.45, end - 0.15), lottery); } else at(t + 0.5, lotNote);
    } else if (!give) { const txt = first ? '今回はハートが出なかったよ' : 'ハートは、開くたびに1回だけだよ'; at(t + 0.5, tt => { fx({ k: 'note', t0: tt, txt, dur: 2.4 }); ev(tt, 'nope'); }); }
    else {
      const q = toS([x, y - 24]), gap = 0.22;
      for (let k = 0; k < give; k++) {   
        const i = Math.min(S.heart + k, RULE.max - 1);
        fx({ k: 'fly', t0: t + 0.15 + gap * k, x: q[0] + (k - (give - 1) / 2) * 46, y: q[1] - (k % 2) * 18, i, dur: 0.8 }); ev(t + 0.15 + gap * k, 'heart');
        at(t + 0.95 + gap * k, tt => { S.heartShow = Math.max(S.heartShow, i + 1); ev(tt, 'slot', { n: i + 1 }); fx({ k: 'pop', t0: tt, x: SLOT(i)[0], y: SLOT(i)[1] }); });
      }
      S.heart = Math.min(RULE.max, S.heart + give); fx({ k: 'plusH', t0: plusAt(t + 0.95 + gap * (give - 1)), txt: '+' + give, dur: 1.8 });      
      if (S.heart >= RULE.max) {         
        const last = gap * (give - 1);   
        if (willLot) { S.busy = true; at(Math.max(t + 1.45 + last, end - 0.15), lottery); }      
        else at(t + 1.3 + last, lotNote);       
      }
    }
    
    if (t - S.petLast > RULE.cool) S.petN = 0;
    S.petN++; S.petLast = t;
    if (S.petN >= RULE.streak) { S.petN = 0; S.coolUntil = t + RULE.cool; S.coolFrom = t; S.readyT = S.coolUntil; }
    S.hand.hideT = t + 0.55; at(t + 0.55, tt => ev(tt, 'fold'));
    S.holdUntil = end + 0.5; S.ses.done = true;
  }
  
  function lottery(t) {
    const tr = S.lotKind === 'tr'; S.lotKind = null;      
    const win = S.demo && S.demo.win != null ? S.demo.win : T1(tr ? 'trWin' : 'win', () => rnd() < (tr ? RULE.tr.win : RULE.win)), drain = tt => { if (tr) S.trDrainT = tt; else S.drainT = tt; };
    S.lot = { t0: t, win, k: tr ? 'tr' : 'heart' }; ev(t, 'max'); S.holdUntil = Infinity; S.petGen++; cutReacts(t);
    at(t + 0.9, tt => { react('gather', 1.0, tt); ev(tt, 'gather'); });
    if (win) {
      at(t + 1.7, tt => { react('hop', 2.4, tt); for (let k = 0; k < 2; k++) ev(tt + 0.1 + 1.12 * k, 'frisk', { n: k }); fx({ k: 'burst', t0: tt + 0.35, w: (P('withers') || [BR.x, BR.y - 200]).slice() }); });      
      
      
      const room = () => Math.max(0, Math.min(RULE.unlock, (O.stockMax || RULE.stockMax) - S.stock));
      at(t + 4.1, tt => { const n = room(); fx({ k: 'unlock', t0: tt, dur: 2.6, n }); if (n > 0) ev(tt, 'unlock'); else ev(tt, 'wait'); });
      at(t + 4.6, tt => { const n = room(); S.stockBump = tt; if (n > 0) { S.stock += n; fx({ k: 'plus', t0: tt, txt: '+' + n }); ev(tt, 'stock'); } });
      at(t + 2.6, drain);
      at(t + 6.6, tt => { S.busy = false; S.lot = null; S.holdUntil = tt + 0.3; });
    } else {
      
      at(t + 1.7, tt => { react('calm', 2.8, tt); ev(tt, 'calm'); tagW(P('poll') || [BR.x, BR.y], 'ふぅ〜', tt + 0.4, { off: [36, -90], size: 36, dur: 2.0, rot: 0.06 }); });
      at(t + 3.3, drain);
      at(t + 5.0, tt => { S.busy = false; S.lot = null; S.holdUntil = tt + 0.2; });
    }
  }
  
  function input(kind, x, y, t) {
    if (S.mode === 'clean' && S.phase === 'clean' && !S.demo) {      
      const C = S.clean; S.finger = [x, y]; C.actT = t;
      if (kind === 'down') {
        C.grab = grabAt(t, x, y); C.down = !!C.grab; C.last = [x, y]; C.moved = 0;
        if (C.grab === 'broom') { C.goff = [C.bro.x - x, C.bro.y - y]; ev(t, 'pick'); }
        else if (C.grab === 'pan') { const q = C.pan, pn = panNow(t); q.fx = q.x = pn.x; q.fy = q.y = pn.y; q.fyaw = q.yaw = pn.yaw; q.t0 = t - 1; C.goff = [pn.x - x, pn.y - y]; ev(t, 'pick'); }
        else if (t - (C.hintT == null ? -9 : C.hintT) > 2.5) { C.hintT = t; tagW([x, y], 'ほうきかちりとりをつかんでね', t, { off: [0, -90], size: 30, dur: 1.7, rot: 0 }); ev(t, 'wait'); }
      } else if (kind === 'move' && C.grab === 'broom') {
        const nx = clamp(x + C.goff[0], GRAB.bx[0], GRAB.bx[1]), ny = clamp(y + C.goff[1], GRAB.by[0], GRAB.by[1]), dx = nx - C.bro.x, dy = ny - C.bro.y, d = Math.hypot(dx, dy * 2);
        C.bro.x = nx; C.bro.y = ny; C.last = [x, y]; C.moved += d; C.dist = (C.dist || 0) + d; if (Math.abs(dx) > 1.5) C.side = dx > 0 ? 1 : -1;
        sweepMove(t, nx, ny, dx, dy);
      } else if (kind === 'move' && C.grab === 'pan') {
        const q = C.pan; q.fx = q.x = clamp(x + C.goff[0], GRAB.px[0], GRAB.px[1]); q.fy = q.y = clamp(y + C.goff[1], GRAB.py[0], GRAB.py[1]); C.last = [x, y]; panAim(t);
      } else if (kind === 'up') { if (C.grab) panAim(t); C.grab = null; C.down = false; for (const T of C.tg) T.held = false; }
      return;
    }
    if (S.mode === 'clean' && S.phase === 'clean') {         
      const C = S.clean; S.finger = [x, y]; C.actT = t;
      if (kind === 'down') { C.down = true; C.last = [x, y]; C.moved = 0; retarget(t, [x, y], true); }
      else if (kind === 'move' && C.down) { const dx = x - C.last[0], dy = y - C.last[1]; C.last = [x, y]; const d = Math.hypot(dx, dy * 2); C.moved += d; C.dist = (C.dist || 0) + d; if (Math.abs(dx) > 1.5) C.side = dx > 0 ? 1 : -1; sweepMove(t, x, y, dx, dy); }
      else if (kind === 'up') { C.down = false; for (const T of C.tg) T.held = false; }
      return;
    }
    if (kind === 'down') {
      if (S.ses && !S.ses.done) { S.ses.down = true; S.ses.last = [x, y]; S.ses.dist = 0; S.ses.counted = false; S.ses.sdir = null; S.finger = [x, y]; return; }
      if (S.phase !== 'pet' || S.busy) return;
      if (t < S.coolUntil) {              
        if (zoneAt(x, y) && t - (S.coolTagT || -9) > 1.2) { S.coolTagT = t; fx({ k: 'tagUI', t0: t, x: BTN.pet[0] + 40, y: BTN.pet[1] - 150, txt: `あと${Math.ceil(S.coolUntil - t)}秒`, size: 36, dur: 1.4 }); ev(t, 'wait'); }
        return;
      }
      const z = zoneAt(x, y); if (!z) return;
      startSession(t, x, y, z); S.ses.down = true; S.finger = [x, y]; S.petIdle = t;
    } else if (kind === 'move') {
      S.finger = [x, y]; const s = S.ses; if (!s || s.done || !s.down) return;
      const dx = x - s.last[0], dy = y - s.last[1], d = Math.hypot(dx, dy); s.last = [x, y]; if (d < 0.01) return;
      
      if (s.sdir && (dx * s.sdir[0] + dy * s.sdir[1]) / d < -0.3) { s.dist = 0; s.counted = false; }
      s.sdir = [dx / d, dy / d];
      const z = zoneAt(x, y); if (z) { s.dist += d * S.zoom.z; s.zone = z.zone; }
      if (s.dist >= RULE.strokeLen && !s.counted) { s.counted = true; stroke(t, x, y); }
    } else if (kind === 'up') { if (S.ses) { S.ses.down = false; S.ses.upT = t; S.ses.dist = 0; S.ses.counted = false; S.ses.sdir = null; } }
  }

  
  
  const SPOT = {
    neckA: () => mixP(P('poll'), P('withers'), 0.3), neckB: () => mixP(P('poll'), P('withers'), 0.74),
    headA: () => mixP(P('poll'), P('eye'), 0.1), headB: () => mixP(P('eye'), P('nose'), 0.45),
    backA: () => mixP(P('withers'), P('rump'), 0.12), backB: () => mixP(P('withers'), P('rump'), 0.66),
    noseA: () => mixP(P('eye'), P('nose'), 0.3), noseB: () => mixP(P('eye'), P('nose'), 1.0),
    awayR: () => { const n = P('nose'), b = P('withers'); return toW(n && b && n[0] > b[0] ? [W * 0.2, H * 0.8] : [W * 0.8, H * 0.8]); },     
    brA: () => { const C = S.clean, T = C && (C.tg.find(q => !q.done && q.held) || C.tg.find(q => !q.done)); if (!T || !C.pan) return null; const o = T.o, q = C.pan, L = gdist(o.x, o.y, q.x, q.y) || 1; return [o.x + (o.x - q.x) / L * 120, o.y + (o.y - q.y) / L * 120]; },      
    brB: () => { const C = S.clean; return C && C.pan ? [C.pan.x, C.pan.y] : null; },
  };
  
  function strokes(u0, A, B, n, ds, dr) {
    ds = ds || 0.6; dr = dr || 0.34; const out = []; let u = u0;
    for (let i = 0; i < n; i++) { out.push([u, u + ds, A, B, true]); u += ds; if (i < n - 1) { out.push([u, u + dr, B, A, false]); u += dr; } }
    return out;
  }
  const PET3 = (A, B, ds, dr, u0) => { u0 = u0 || 0.25; const st = strokes(u0 + 0.7, A, B, 3, ds || 0.58, dr || 0.33), e = st[st.length - 1][1]; return [[u0, u0 + 0.7, 'awayR', A, false], ...st, [e + 0.1, e + 1.0, B, 'awayR', false]]; };
  const DEMOS = {
    
    pet_a: { press: [[1.0, 'pet'], ['Z+1.4', 'pet']], cap: [[0.2, 'A+0.3', '「撫でる」を押すとその場で横向きになるよ'], ['A+0.3', 'R+3.0', '近くでズーム → 指でなぞってね'], ['R+3.0', 'Z-0.2', '3回撫でると仲良しハート +1'], ['Z-0.2', 'Z+4.4', '続けて5回まで → 5回撫でたら7秒お休み']],
      path: [[0.25, 0.95, 'awayR', 'neckA', false], [0.95, 2.3, 'neckA', 'neckA', true], ...strokes(2.3, 'neckA', 'neckB', 3, 0.6, 0.34), [4.3, 5.3, 'neckB', 'awayR', false]], greeted: false, end: 'Z+4.6' },
    
    pet_b: { front: 1, heart: 1, greeted: true, cap: [[0.2, 'R+5.6', '頭を撫でると → すりすり']], path: PET3('headA', 'headB', 0.55, 0.32), end: 'R+5.8' },
    pet_d: { front: 1, heart: 2, greeted: true, cap: [[0.2, 'R+8.0', '背中を撫でると → ぐーっと伸び']], path: PET3('backA', 'backB', 0.6, 0.34), end: 'R+8.2' },
    pet_e: { front: 1, heart: 3, greeted: true, cap: [[0.2, 'R+5.0', '鼻を撫でると → ぷしゅっ']], path: PET3('noseA', 'noseB', 0.5, 0.3), end: 'R+5.2' },
    
    pet_f: { front: 1, heart: 6, hearts: 0, greeted: true, cap: [[0.2, 'R+6.0', 'ハートが出ないときもあるよ']], path: PET3('neckA', 'neckB'), end: 'R+6.2' },
    
    pet_g: { front: 1, heart: 9, greeted: true, win: false, cap: [[0.2, 'R+3.4', 'ハートが10個になると…'], ['R+3.4', 'R+9.6', '抽選（1/4）→ ハズレはふぅ〜']], path: PET3('neckA', 'neckB'), end: 'R+9.8' },
    pet_h: { front: 1, heart: 9, greeted: true, win: true, cap: [[0.2, 'R+3.4', 'ハートが10個になると…'], ['R+3.4', 'R+11.2', '当たり → ぴょん！お世話 5回解放']], path: PET3('neckA', 'neckB'), end: 'R+11.4' },
    
    pet_i: { front: 1, heart: 2, greeted: true, cap: [[0.2, 'R+9.6', '夕方はゆったり寄りかかる']], path: PET3('neckA', 'neckB', 0.7, 0.4), end: 'R+9.8' },
    pet_j: { front: 1, heart: 3, greeted: true, cap: [[0.2, 'R+8.2', '夜はあくび']], path: PET3('neckA', 'neckB', 0.7, 0.4), end: 'R+8.4' },
    pet_k: { front: 1, heart: 2, greeted: true, cap: [[0.2, 'R+7.2', '小さい頃ははしゃぐ']], path: PET3('neckA', 'neckB', 0.5, 0.3), end: 'R+7.4' },
    pet_l: { front: 1, heart: 2, greeted: true, rare: true, cap: [[0.2, 'R+5.4', 'たまに（1/20）首をかしげる']], path: PET3('headA', 'headB', 0.55, 0.32), end: 'R+5.6' },
    
    call_a: { press: [[0.9, 'call', 'come']], cap: [[0.2, 'Z+0.4', '呼ぶ：近づいてくる']], end: 'Z+0.6' },
    call_b: { press: [[0.9, 'call', 'turn']], cap: [[0.2, 'Z+0.4', '呼ぶ：振り向く']], end: 'Z+0.6' },
    call_c: { press: [[0.9, 'call', 'amae']], cap: [[0.2, 'Z+0.4', '呼ぶ：甘える']], end: 'Z+0.6' },
    
    feed_a: { press: [[0.8, 'feed'], [2.3, 'pick', 'esa']], pt: null, beg: false, cap: [[0.2, 2.7, 'ご飯：エサ・リンゴ・ニンジンから選ぶ'], [2.7, 'Z-0.2', 'エサ → バケツからもぐもぐ（3回で空っぽ）']], end: 'Z+0.6' },
    feed_b: { press: [[0.6, 'feed'], [1.9, 'pick', 'apple'], ['Z+1.3', 'push']], pt: 100, beg: false, cap: [[0.2, 'F+0.2', 'リンゴ・ニンジン → 手から3口'], ['F+0.2', 'F+3.8', 'シャクッ・シャクッ・シャクッ'], ['F+3.8', 'Z+0.1', '今日の好物だと大喜び'], ['Z+0.1', 'Z+1.3', 'お世話の後にPUSH！'], ['Z+1.3', 'Z+3.5', '押すと抽選 → 当たり → ピロン']], end: 'Z+3.6' },      
    feed_c: { heart: 2, press: [[0.6, 'feed'], [1.9, 'pick', 'carrot']], gold: true, pt: null, beg: true,      
      cap: [[0.2, 'F+0.4', 'エサ・リンゴ・ニンジンは1/30で金色'], ['F+0.4', 'B-0.2', '金のご飯 → 仲良し +3'], ['B-0.2', 'Z+0.6', '時々おかわりの目（こっちを見つめる）']], end: 'Z+1.6' },
    feed_d: { press: [[0.6, 'feed'], [1.9, 'pick', 'carrot']], gold: false, pt: null, beg: false, cap: [[0.2, 'F+0.2', 'ニンジン → 手から3口'], ['F+0.2', 'Z+0.2', '先からシャクッ・シャクッ・シャクッ']], end: 'Z+0.6' },
    ban_k: { rt: [6.4, 6.7], cap: [], end: 10.6 },          
    ban_m: { rt: [6.4, 6.7], cap: [], end: 10.6 },
    
    clean_a: { poop: [770, 1240, 0], nibble: true, pt: null, press: [[0.8, 'clean']], pathBase: 'C', path: [[0.15, 0.6, 'brA', 'brA', false], ...strokes(0.6, 'brA', 'brB', 3, 0.5, 0.36)],
      cap: [[0.2, 'C+0.5', 'お掃除：うんちをほうきで掃く'], ['C+0.5', 'C+3.5', 'ちりとりへ掃き入れる（時々かじられる）'], ['C+3.5', 'Z2+0.2', 'きれいになるとくんくんしに来る']], end: 'Z2+0.4' },
    clean_b: { pt: 200, trash: [[300, 1010], [760, 980], [520, 1160], [250, 1290], [800, 1300]], press: [[0.8, 'clean'], ['Z+1.3', 'push']], pathBase: 'C', path: [[0.15, 0.6, 'brA', 'brA', false], ...strokes(0.6, 'brA', 'brB', 5, 0.5, 0.36)],
      cap: [[0.2, 'C+4.6', '15分ごとにゴミが5か所に散らばる → ちりとりへ掃き入れる'], ['C+4.6', 'Z+0.1', 'きれい！'], ['Z+0.1', 'Z+1.3', 'お世話の後にPUSH！'], ['Z+1.3', 'Z+3.5', '押すと抽選 → 当たり → デデーン']], end: 'Z+3.6' },
    guide: { press: [[0.8, 'help']], guideEnd: 15.8, cap: [], end: 16.8 },
    clean_c: { poop: [700, 1250, 2, true], pt: null, press: [[0.8, 'clean']], pathBase: 'C', path: [[0.15, 0.6, 'brA', 'brA', false], ...strokes(0.6, 'brA', 'brB', 3, 0.5, 0.36)],
      cap: [[0.2, 'C+3.4', '金のうんち（うんちの1/20）'], ['C+3.4', 'Z2+0.2', '運がついた！高確ゾーン（お世話 5回）']], end: 'Z2+0.4' },
  };
  function tu(v) {                     
    if (typeof v === 'number') return v;
    const m = /^([A-Z][0-9]?)([+-][\d.]+)?$/.exec(v); const b = S.marks[m[1]]; return b == null ? Infinity : b + Number(m[2] || 0);
  }
  function demoFinger(u) {             
    const D = S.demo, R = S.marks[D.pathBase || 'R']; if (R == null || !D.path) return null; const v = u - R; let cur = null;
    for (const sg of D.path) if (v >= sg[0]) cur = sg;
    if (!cur) return null;
    const [u0, u1, A, B, down] = cur, k = clamp((v - u0) / (u1 - u0), 0, 1);
    if (v > u1 + 0.5) return null;                                       
    if (A === B) { if (cur.hold == null) cur.hold = SPOT[A](); return cur.hold ? { p: cur.hold.slice(), down: down && v < u1 } : null; }      
    const a = SPOT[A](), b = SPOT[B](); if (!a || !b) return null;
    const e = down ? easeIO(k) : easeOut(k), p = mixP(a, b, e);
    if (!down && k > 0 && k < 1) p[1] -= 22 / S.zoom.z * Math.sin(Math.PI * k);      
    return { p, down: down && v < u1 };
  }

  
  
  
  
  
  const B3 = { yaw: 0.31, rimK: 0.25, feedR: 0.88, feedH: 0.62, inner: [[1.0, 0.43], [1.2, 0.46], [1.4, 0.5], [1.6, 0.53], [1.8, 0.55], [2.0, 0.52], [2.15, 0.48]] };      
  function innerR(yp) { const T = B3.inner; if (yp <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (yp <= T[i][0]) { const [y0, r0] = T[i - 1], [y1, r1] = T[i]; return lerp(r0, r1, (yp - y0) / (y1 - y0)); } return T[T.length - 1][1]; }
  function place3(n0, e0, p0, n1, ds) {
    if (!n0 || !e0 || !p0 || !n1) return null;
    const R = n0[1] + B3.rimK * (e0[1] - n0[1]);
    return { cx: n0[0] * 0.86 + p0[0] * 0.14, cz: n0[2] * 0.86 + p0[2] * 0.14, R, sB: R / 2.15, top0: n0[1] + 0.012, top1: n1[1] + 0.012, ds };
  }
  function props3(t) {
    const F = S.feed, b = F && F.bucket, q = F && F.b3; if (!b || !q || !PROPS) return null;
    const op = b.hideT != null ? 1 - sm((t - b.hideT) / 0.45) : backOut((t - b.t0) / 0.45); if (op <= 0.01) return null;
    const M = TCHorse.M, ox = 0.86 + 0.14 * clamp(op, 0, 1.2), oy = Math.max(0.02, op);
    const mB = M.mul(M.tr(q.cx, 0, q.cz), M.mul(M.ry(B3.yaw), M.sc(q.sB * ox, q.sB * oy, q.sB * ox)));
    const GP = F.gold ? propsGold() : null, PB = (GP && GP.bucket) || PROPS.bucket, PF = (GP && GP.feed) || PROPS.feed;      
    const lift = GP ? GOLD_LIFT : 0;      
    const out = [{ P: PB, m: mB, sh: [q.cx, q.cz, 0.8 * q.sB * ox, 0.8 * clamp(op, 0, 1)], lift }];
    if (PF) {
      const d = q.ds.reduce((a, s) => a + sm((t - s) / 0.45), 0) / q.ds.length;          
      const top = lerp(q.top0, q.top1, d) * oy, rf0 = B3.feedR * innerR(1.75) * q.sB;      
      const hf = B3.feedH * rf0 * (1 - 0.6 * d) * oy, base = top - hf, rf = Math.min(rf0, B3.feedR * innerR(base / q.sB) * q.sB) * ox;
      out.push({ P: PF, m: M.mul(M.tr(q.cx, base, q.cz), M.mul(M.ry(0.7), M.sc(rf / 2.65, hf / 2.15, rf / 2.65))), lift });
    }
    return out;
  }
  async function loadProps() {          
    if (!HO || !HO.gl || typeof TCHorse === 'undefined' || !TCHorse.createProp) return null;
    const one = async nm => {
      const meta = await fetch(AP(`tc_items/${nm}.json`)).then(r => { if (!r.ok) throw new Error(nm); return r.json(); });
      const bin = TCHorse.unz(await fetch(AP(`tc_items/${meta.bin || nm + '.bin'}`)).then(r => { if (!r.ok) throw new Error(nm); return r.arrayBuffer(); }));
      const im = f => f ? new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = AP(`tc_items/${f}`); }) : Promise.resolve(null);
      const [texImg, nrmImg] = await Promise.all([im(meta.tex), im(meta.ntex)]);
      const pr = TCHorse.createProp(HO.gl, meta, bin, { texImg, nrmImg }); if (pr) pr.img = texImg; return pr;      
    };
    try { const [b3, f3, br, pn] = await Promise.all([one('tc_prop_bucket'), one('tc_prop_feed').catch(() => null), one('tc_prop_broom').catch(() => null), one('tc_prop_pan').catch(() => null)]); return { bucket: b3, feed: f3, broom: br, pan: pn }; } catch (e) { return null; }
  }
  
  
  
  
  const GOLD_STOPS = [[0, 110, 60, 0], [0.3, 165, 105, 2], [0.55, 205, 142, 12], [0.8, 245, 192, 42], [1, 255, 226, 110]];
  const GOLD_Y = { apple: [50, 161], bucket: [20, 175], feed: [60, 210] }, GOLD_LIFT = 0.3;      
  let GLUT = null;
  function goldLut() {
    if (GLUT) return GLUT; const L = new Uint8Array(768);
    for (let i = 0; i < 256; i++) { const x = i / 255; let j = 1; while (j < GOLD_STOPS.length - 1 && x > GOLD_STOPS[j][0]) j++; const a = GOLD_STOPS[j - 1], b = GOLD_STOPS[j], u = clamp((x - a[0]) / (b[0] - a[0]), 0, 1); for (let c = 0; c < 3; c++) L[i * 3 + c] = Math.round(a[c + 1] + (b[c + 1] - a[c + 1]) * u); }
    return (GLUT = L);
  }
  function goldify(src, y) {             
    const w = src && (src.naturalWidth || src.width), h = src && (src.naturalHeight || src.height); if (!w || !h || typeof document === 'undefined') return null;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); if (!q) return null; q.drawImage(src, 0, 0);
    try {
      const d = q.getImageData(0, 0, w, h), a = d.data, L = goldLut(), k = 255 / (y[1] - y[0]);
      for (let i = 0; i < a.length; i += 4) { const v = (0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2] - y[0]) * k, n = (v <= 0 ? 0 : v >= 255 ? 255 : Math.round(v)) * 3; a[i] = L[n]; a[i + 1] = L[n + 1]; a[i + 2] = L[n + 2]; }
      q.putImageData(d, 0, 0); c._how = 'lut';
    } catch (e) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(255,200,60,0.62)'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over'; c._how = 'tint'; }
    c._fix = true; return c;
  }
  function appleGold() { if (!appleG && apple && apple.naturalWidth) appleG = goldify(apple, GOLD_Y.apple); return appleG; }
  function propsGold() {                 
    if (PROPG || !PROPS || !PROPS.bucket || typeof TCHorse === 'undefined' || !TCHorse.propSkin) return PROPG;
    const sk = (P, y) => { try { const c = P && P.img ? goldify(P.img, y) : null; return c ? TCHorse.propSkin(P, c) : null; } catch (e) { return null; } };
    PROPG = { bucket: sk(PROPS.bucket, GOLD_Y.bucket), feed: sk(PROPS.feed, GOLD_Y.feed) };
    return PROPG;
  }
  function bucketArt(x, y, k, level, op, legH, gold) {      
    if (op <= 0.01) return;
    g.save(); g.translate(x, y); g.scale(1, op); g.lineWidth = 0.8;
    const sw = 0.5 * k, lh = (legH != null ? legH : 0.3) * k, bh = 0.42 * k, tw = 0.5 * k, bw = 0.38 * k;
    g.fillStyle = 'rgba(40,20,5,0.22)'; g.beginPath(); g.ellipse(0, 0, sw * 0.62, sw * 0.16, 0, 0, TAU); g.fill();
    for (const sx of [-1, 1]) { pf([[sx * sw * 0.36 - 4, -lh], [sx * sw * 0.36 + 4, -lh], [sx * sw * 0.42 + 4, 0], [sx * sw * 0.42 - 4, 0]], sx < 0 ? '#9c6a3c' : '#7e5330'); }      
    pf([[-sw / 2, -lh - 0.06 * k], [sw / 2, -lh - 0.06 * k], [sw / 2, -lh], [-sw / 2, -lh]], '#b98552'); pf([[-sw / 2, -lh], [sw / 2, -lh], [sw / 2, -lh + 6], [-sw / 2, -lh + 6]], '#8e6238');      
    const y0 = -lh - 0.06 * k, y1 = y0 - bh;
    pf([[-bw / 2, y0], [0, y0], [0, y1], [-tw / 2, y1]], gold ? '#f2c446' : '#d49a5c'); pf([[0, y0], [bw / 2, y0], [tw / 2, y1], [0, y1]], gold ? '#cf9a24' : '#b9793f');      
    for (const f of [0.2, 0.75]) { const yy = lerp(y0, y1, f), hw = lerp(bw, tw, f) / 2; pf([[-hw - 1, yy - 4], [hw + 1, yy - 4], [hw + 1, yy + 4], [-hw - 1, yy + 4]], gold ? '#b8841c' : '#8d8f96'); pf([[0, yy - 4], [hw + 1, yy - 4], [hw + 1, yy + 4], [0, yy + 4]], gold ? '#976812' : '#6f7178'); }
    g.lineWidth = 1.2; for (let q = -2; q <= 2; q++) line([q * bw / 6, y0], [q * tw / 6, y1], 'rgba(90,50,20,0.25)');
    g.fillStyle = '#7a4a22'; g.beginPath(); g.ellipse(0, y1, tw / 2, tw * 0.16, 0, 0, TAU); g.fill();       
    if (level > 0) {                                   
      const hh = [0, 0.05, 0.1, 0.16][level] * k;
      g.fillStyle = gold ? '#f5c93a' : '#e2b858'; g.beginPath(); g.ellipse(0, y1 - hh * 0.3, tw * 0.44, tw * 0.13, 0, 0, TAU); g.fill();
      pf([[-tw * 0.4, y1], [-tw * 0.15, y1 - hh], [tw * 0.12, y1 - hh * 0.8], [tw * 0.4, y1]], gold ? '#ffe27a' : '#f0cf73'); pf([[tw * 0.12, y1 - hh * 0.8], [tw * 0.4, y1], [0, y1 + 2]], gold ? '#e3ad2a' : '#d6aa4a');
      for (let i = 0; i < 9; i++) { const gx = (hash(i * 3.3) - 0.5) * tw * 0.7, gy = y1 - hh * (0.2 + 0.6 * hash(i * 7.7)); pf([[gx - 4, gy], [gx, gy - 3], [gx + 4, gy], [gx, gy + 3]], i % 2 ? '#fff0b8' : '#c99a3c'); }
    }
    g.restore();
  }
  const APPLE_C = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  function appleArt(x, y, r, bites, a, flip, gold) {   
    if (!apple || !apple.naturalWidth || a <= 0.01) return;
    const im = (gold && appleGold()) || apple;
    const w = r * 2, h = w * apple.naturalHeight / apple.naturalWidth, c = APPLE_C; c.width = Math.ceil(w) + 4; c.height = Math.ceil(h) + 4; const q = c.getContext('2d');
    q.clearRect(0, 0, c.width, c.height); q.drawImage(im, 2, 2, w, h);
    const nb = Math.min(3, bites | 0);
    if (nb > 0) {
      const B = [[1.0, 0.45, 0.13], [0.98, 0.66, 0.15], [0.86, 0.56, 0.19]];          
      q.globalCompositeOperation = 'source-atop'; q.fillStyle = gold ? '#fff0ad' : '#fff2d6';
      for (let i = 0; i < nb; i++) { const [bx, by, br] = B[i]; polyP(q, 2 + w * bx, 2 + h * by, w * (br + 0.035), 11, i * 0.8); q.fill(); }
      q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000';
      for (let i = 0; i < nb; i++) { const [bx, by, br] = B[i]; polyP(q, 2 + w * bx, 2 + h * by, w * br, 11, i * 0.8); q.fill(); }
      q.globalCompositeOperation = 'source-over';
    }
    g.save(); g.globalAlpha *= a; g.translate(x, y); if (flip) g.scale(-1, 1); g.drawImage(c, -w / 2 - 2, -h / 2 - 2); g.restore();
  }
  
  const CAR = { tip: [8.8, 498.9], u: [0.6852, -0.7283], len: 411.5, wp: [3.6, 26.2, 48.1, 68.6, 84.9, 102.6, 120.2, 133.7, 141.6, 129.4, 31.9] };     
  const carW = f => { const i = clamp(f, 0, 0.9999) * 10, k = Math.floor(i); return lerp(CAR.wp[k], CAR.wp[k + 1], i - k); };
  const CAR_C = {};
  function carrotCanvas(bites, gold) {
    const im = gold ? carrotG : carrot; if (!im || !im.naturalWidth) return null;
    const nb = Math.min(3, bites | 0), key = (gold ? 'g' : 'n') + nb; if (CAR_C[key]) return CAR_C[key];
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const q = c.getContext('2d'); q.drawImage(im, 0, 0);
    if (nb > 0) {
      const [ux, uy] = CAR.u, nx = -uy, ny = ux, dc = CAR.len * 0.27 * nb, w = carW(dc / CAR.len), rim = 9;
      const cut = (o, grow) => {           
        const bx = CAR.tip[0] + ux * (dc + o), by = CAR.tip[1] + uy * (dc + o);
        q.beginPath(); q.moveTo(bx + nx * 500, by + ny * 500); q.lineTo(bx + nx * 500 - ux * 1200, by + ny * 500 - uy * 1200); q.lineTo(bx - nx * 500 - ux * 1200, by - ny * 500 - uy * 1200); q.lineTo(bx - nx * 500, by - ny * 500); q.closePath(); q.fill();
        for (let j = -1; j <= 1; j++) { polyP(q, bx + nx * j * w * 0.32 + ux * w * 0.02, by + ny * j * w * 0.32 + uy * w * 0.02, w * 0.24 + grow, 9, j * 0.7 + nb); q.fill(); }
      };
      q.globalCompositeOperation = 'source-atop'; q.fillStyle = gold ? '#fff0ad' : '#ffc684'; cut(rim, rim * 0.6);
      q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; cut(0, 0);
      q.globalCompositeOperation = 'source-over';
    }
    c._fix = true;                                    
    return (CAR_C[key] = c);
  }
  function carrotHeld(qx, qy, side, L, bites, gold, a) {   
    const c = carrotCanvas(bites, gold); if (!c || a <= 0.01) return;
    const nb = Math.min(3, bites | 0), dc = CAR.len * 0.27 * nb, px = CAR.tip[0] + CAR.u[0] * dc, py = CAR.tip[1] + CAR.u[1] * dc;
    const s = L / CAR.len, th = Math.atan2(-0.27, 0.96) - Math.atan2(CAR.u[1], CAR.u[0]);
    g.save(); g.globalAlpha *= a; g.translate(qx, qy); g.scale(side, 1); g.rotate(th); g.scale(s, s); g.drawImage(c, -px, -py); g.restore();
  }
  function broomArt(x, y, k, rot, a) {                 
    if (a <= 0.01) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.lineWidth = 0.8;
    const bw = 0.34 * k, bh = 0.26 * k, hl = 0.95 * k;
    g.fillStyle = 'rgba(40,20,5,0.18)'; g.beginPath(); g.ellipse(4, 4, bw * 0.6, 7, 0, 0, TAU); g.fill();
    pf([[-4, -bh - hl], [4, -bh - hl], [5, -bh], [-5, -bh]], '#b07a46'); pf([[0, -bh - hl], [4, -bh - hl], [5, -bh], [0, -bh]], '#8c5c32');       
    pf([[-bw * 0.32, -bh], [bw * 0.32, -bh], [bw / 2, 0], [-bw / 2, 0]], '#f2cd62'); pf([[0, -bh], [bw * 0.32, -bh], [bw / 2, 0], [0, 0]], '#d9ad43');      
    pf([[-bw * 0.34, -bh - 6], [bw * 0.34, -bh - 6], [bw * 0.33, -bh + 6], [-bw * 0.33, -bh + 6]], '#d9534f');       
    g.lineWidth = 1.6; for (let q = -3; q <= 3; q++) line([q * bw * 0.08, -bh + 8], [q * bw * 0.14, -2], 'rgba(120,80,20,0.35)');
    g.restore();
  }
  function panArt(x, y, k, dirX, a, fold) {            
    if (a <= 0.01 || fold >= 0.999) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(dirX * (1 - fold), 1 - 0.3 * fold); g.lineWidth = 0.8;
    const w = 0.42 * k, d = 0.18 * k, hw = 0.2 * k;
    g.fillStyle = 'rgba(40,20,5,0.2)'; g.beginPath(); g.ellipse(0, 4, w * 0.62, 9, 0, 0, TAU); g.fill();
    pf([[-w * 0.1, -hw * 0.5], [w * 0.5, -d * 0.4], [w * 0.5, d * 0.4], [-w * 0.1, hw * 0.5]], '#7ec3d9');     
    pf([[-w * 0.5, -hw], [-w * 0.1, -hw * 0.5], [-w * 0.1, hw * 0.5], [-w * 0.5, hw * 0.2]], '#5aa7c4');     
    pf([[-w * 0.5, -hw], [-w * 0.1, -hw * 0.5], [w * 0.5, -d * 0.4], [w * 0.36, -d * 0.62]], '#9bd3e6');
    pf([[-w * 0.5, -hw * 0.3], [-w * 0.95, -hw * 0.75], [-w * 0.95, -hw * 0.55], [-w * 0.5, -hw * 0.1]], '#3f86a6');     
    g.restore();
  }
  function flowerArt(x, y, sz, c, a) {                 
    if (a <= 0.01 || sz <= 0.5) return;
    const col = ['#ff9cbc', '#ffd65c', '#ffffff', '#c9a8ff'][c % 4];
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.lineWidth = 0.6;
    pf([[0, 0], [-3, sz * 1.6], [3, sz * 1.6]], '#5fae5a');
    for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + i * TAU / 5; g.save(); g.rotate(an); pf([[0, 0], [sz * 0.5, -sz * 0.35], [sz, 0], [sz * 0.5, sz * 0.35]], i % 2 ? col : tone(col, 0.92)); g.restore(); }
    g.fillStyle = '#ffcf4a'; g.beginPath(); g.arc(0, 0, sz * 0.28, 0, TAU); g.fill();
    g.restore();
  }
  function poopArt(q, x, y, w, gold, a) {             
    const im = POOP[q % Math.max(1, POOP.length)]; if (!im || !im.naturalWidth || a <= 0.01) return;
    const h = w * im.naturalHeight / im.naturalWidth;
    g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(40,20,5,0.2)'; g.beginPath(); g.ellipse(x, y, w * 0.4, w * 0.12, 0, 0, TAU); g.fill();
    if (gold) {
      const c = APPLE_C; c.width = Math.ceil(w) + 2; c.height = Math.ceil(h) + 2; const q2 = c.getContext('2d'); q2.clearRect(0, 0, c.width, c.height); q2.drawImage(im, 1, 1, w, h);
      q2.globalCompositeOperation = 'source-atop'; q2.fillStyle = 'rgba(255,200,60,0.62)'; q2.fillRect(0, 0, c.width, c.height); q2.globalCompositeOperation = 'source-over';
      g.drawImage(c, x - w / 2 - 1, y - h * 0.9 - 1);
    } else g.drawImage(im, x - w / 2, y - h * 0.9, w, h);
    g.restore();
  }
  function drawCare(t) {
    const z = S.zoom.z;
    
    for (const q of (BR.poops || [])) if (q.gold) { const p = toS([q.x, q.y]); for (let i = 0; i < 3; i++) { const v = ((t * 0.6 + i / 3) % 1); star(p[0] + (hash(i * 3) - 0.5) * 60 * z, p[1] - 30 * z - 40 * z * v, 9 * z * Math.sin(Math.PI * v), v * 2, 0.9); } }
    
    const F = S.feed;
    if (F && F.bucket) { const b = F.bucket, p = toS([b.x, b.y]), k = TCHorse.scaleAt(HO, b.y) * z, op = b.hideT != null ? 1 - sm((t - b.hideT) / 0.45) : backOut((t - b.t0) / 0.45);
      paperSquare(p[0], p[1] - 0.3 * k, 30 * z * (b.hideT != null ? sm((t - b.hideT - 0.3) / 0.2) * (1 - sm((t - b.hideT - 0.5) / 0.2)) : (1 - sm((t - b.t0 - 0.25) / 0.2))), t, 1);
      if (!F.b3) bucketArt(p[0], p[1], k, b.level, Math.max(0, op), b.lh, F.gold); }
    if (F && F.handT != null && F.itemW) {
      const q = toS(F.itemW), k = TCHorse.scaleAt(HO, BR.y) * z, uo = (t - F.handT) / 0.5, uc = F.handHide != null ? (t - F.handHide) / 0.5 : -1;
      const open = uc >= 0 ? 1 - sm(uc / 0.6) : backOut((uo - 0.3) / 0.6), a = uc >= 0 ? 1 - sm((uc - 0.4) / 0.4) : 1;
      const n = P('nose'), w2 = P('withers'), side = n && w2 && n[0] > w2[0] ? 1 : -1;
      if (F.kind === 'apple') {         
        const ax = q[0] + side * 0.14 * k; hand(ax + side * 0.04 * k, q[1] + 0.16 * k, 62, side * 0.3, 1, a, Math.max(0, open)); appleArt(ax, q[1], 0.2 * k, F.bites, a * sm(uo / 0.6), side > 0, F.gold);
      } else {                         
        const L = 0.7 * k, len = L * (1 - 0.27 * Math.min(3, F.bites)), dx = side * 0.96, dy = -0.27, T = [q[0] + dx * len, q[1] + dy * len];
        const Hp = mixP(T, q, 0.3); hand(Hp[0], Hp[1] + 0.13 * k, 62, side * 0.25, 1, a, Math.max(0, open));
        carrotHeld(q[0], q[1], side, L, F.bites, F.gold, a * sm(uo / 0.6));
      }
    }
    
    const C = S.clean;
    if (C && C.toolT != null && C.pan) {
      const pn = panNow(t), pp = toS([pn.x, pn.y]), k = psAt(pn.y) * z, ft = C.foldT != null ? sm((t - C.foldT) / 0.5) : 0, op = backOut((t - C.toolT) / 0.45);
      paperSquare(pp[0], pp[1] - 20 * z, 26 * z * (1 - sm((t - C.toolT - 0.2) / 0.2)), t, 1);
      const d3 = PROPS && PROPS.broom && PROPS.pan, dirX = Math.cos(pn.yaw) >= 0 ? 1 : -1;
      if (!d3) panArt(pp[0], pp[1], k, dirX, Math.max(0, Math.min(1, op)), ft);
      for (const q of C.pg) {             
        const u = clamp((t - q.t0) / 0.3, 0, 1), e = easeOut(u), w = toS([lerp(q.from[0], q.to[0], e), lerp(q.from[1], q.to[1], e)]);
        poopArt(q.img, w[0], w[1], q.w * psAt(q.y) * z * (1 - 0.35 * e), q.gold, 1 - sm((u - 0.5) / 0.5));
      }
      if (!d3) { const b = broomPose(t), f = toS([b.x, b.y]); broomArt(f[0], f[1], k, -C.sideS * 0.45 + 0.05 * Math.sin(t * 3), Math.max(0, Math.min(1, op)) * (1 - ft)); }
    }
  }
  
  function coinArt(x, y, r) {
    const fc = ['#f6d47e', '#eec86a', '#e2b654', '#d8aa49', '#d3a344', '#dbad4e', '#e8bf5f', '#f2cc72'];
    for (let i = 0; i < 8; i++) { const a0 = -Math.PI / 2 - Math.PI / 8 + i * Math.PI / 4, a1 = a0 + Math.PI / 4; pf([[x, y], [x + Math.cos(a0) * r, y + Math.sin(a0) * r], [x + Math.cos(a1) * r, y + Math.sin(a1) * r]], fc[i]); }
    g.strokeStyle = 'rgba(140,90,30,0.5)'; g.lineWidth = 3; g.beginPath();
    for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 - Math.PI / 8 + i * Math.PI / 4, px = x + Math.cos(a) * r * 0.74, py = y + Math.sin(a) * r * 0.74; i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke(); label('P', x, y + 2, r * 1.05, '#fff6dc', '#8a5a1c', 7);
  }
  function pointPop(val, u) {
    const D = 2.0; if (u < 0 || u > D) return;
    const PX = W / 2, PY = 720, a = 1 - sm((u - D + 0.35) / 0.35), rise = 43 * (1 - Math.pow(1 - clamp(u / 1.6, 0, 1), 2)), F = 2.7;
    const n = val >= 300 ? 10 : val >= 200 ? 8 : 6, cols = ['#f2c24f', '#f4a39b', '#a6d58f', '#9cc6ec', '#f6dc8c'];
    for (let i = 0; i < n; i++) { const v = u - 0.04; if (v < 0 || v > 0.85) continue; const th = i * TAU / n + 0.35 + 0.3 * hash(i + val), sp = (120 + 60 * hash(i * 3 + val)) * F;
      const x = PX + Math.cos(th) * (40 * F + sp * v) * 1.25, y = PY - rise + Math.sin(th) * (24 * F + sp * v * 0.7) + 160 * F * v * v;
      g.save(); g.globalAlpha *= a * (1 - sm((v - 0.5) / 0.35)); g.translate(x, y); g.rotate(v * 7 + i); g.scale(F, F); pf([[-6, -4], [6, -4], [0, 6]], cols[i % cols.length]); pf([[0, -4], [6, -4], [0, 6]], 'rgba(0,0,0,0.14)'); g.restore(); }
    const s = backOut(u / 0.3), rot = -0.07 * Math.exp(-u * 6) * Math.cos(u * 18);
    g.save(); g.globalAlpha *= a * sm(u / 0.12); g.translate(PX, PY + 8 * F * (1 - sm(u / 0.3)) - rise); g.rotate(rot); g.scale(s * F, s * F); g.lineWidth = 0.4;
    const w = 182, h = 66, c = 15;
    pf([[-w / 2 + 5, -h / 2 + 7], [w / 2 + 5, -h / 2 + 7], [w / 2 + 5, h / 2 + 7], [-w / 2 + 5, h / 2 + 7]], 'rgba(0,0,0,0.22)');
    pf([[-w / 2, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2], [-w / 2, h / 2]], '#fff4d6');
    pf([[-w / 2, 0], [w / 2, 0], [w / 2, h / 2], [-w / 2, h / 2]], '#f7e6bf'); pf([[w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2 - c, -h / 2 + c]], '#e2c78e');
    g.scale(1 / F, 1 / F); coinArt((-w / 2 + 34) * F, 0, 20 * F);
    label(val + 'P', 22 * F, -10 * F, 30 * F, '#f3b631', '#5b3412', 7 * F); label('GET！', 22 * F, 18 * F, 18 * F, '#fffaf0', '#5b3412', 5 * F);
    g.restore();
  }
  
  function drawChooser(t) {
    const C = S.chooser; if (!C) return;
    const items = [['esa', 'エサ'], ['apple', 'リンゴ'], ['carrot', 'ニンジン']];
    items.forEach(([kd, txt], i) => {
      const v = (t - C.t0 - i * 0.07) / 0.35; if (v <= 0) return;
      const picked = C.pick === kd, gone = C.pick && !picked, pv = C.pickT != null ? (t - C.pickT) / 0.45 : 0;
      const x = 270 + i * 256, y = 1262, s = backOut(v) * (picked ? 1 + 0.12 * Math.sin(Math.PI * clamp(pv, 0, 1)) : 1) * (gone ? 1 - sm(pv) : 1), a = gone ? 1 - sm(pv) : picked ? 1 - sm((pv - 0.7) / 0.3) : 1;
      if (s <= 0.01 || a <= 0.01) return;
      g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
      panel(-108, -120, 216, 230, 22);
      if (picked) { g.strokeStyle = '#f2b63c'; g.lineWidth = 7; g.strokeRect(-104, -116, 208, 222); }
      if (kd === 'esa') { if (bucket && bucket.naturalWidth) g.drawImage(bucket, -64, -72, 128, 128 * bucket.naturalHeight / bucket.naturalWidth); else bucketArt(0, 52, 230, 3, 1); } else if (kd === 'apple') appleArt(0, -10, 56, 0, 1); else if (carrot && carrot.naturalWidth) g.drawImage(carrot, -58, -76, 116, 116 * carrot.naturalHeight / carrot.naturalWidth);
      label(txt, 0, 84, 34, '#7a4520');
      { const c = O.run && O.run.chip(); if (c) O.run.drawChip(DRAWH, kd, -62, -108, c > 1); }      
      if (kd === S.fav) { heart(80, -96, 22, 0.1, 1); label('好物', 60, -60, 24, '#c2456f', '#fff8ec', 6); }
      g.restore();
    });
    const v = (t - C.t0) / 0.3; if (v > 0 && !C.pick) { g.save(); g.globalAlpha *= sm(v); g.font = `700 34px ${FONT}`; const w = g.measureText('どれをあげる？').width + 50; g.fillStyle = 'rgba(40,24,10,0.6)'; g.beginPath(); g.roundRect(W / 2 - w / 2, 1080, w, 58, 29); g.fill(); label('どれをあげる？', W / 2, 1110, 34, '#fff8ea');
      
      const B = CHBACK, dn = S.uiDown === 'chback' ? 0.95 : 1;
      g.translate(B.x, B.y); g.scale(dn, dn);
      g.fillStyle = 'rgba(40,20,5,0.25)'; g.beginPath(); g.roundRect(-B.w / 2 + 3, -B.h / 2 + 5, B.w, B.h, B.h / 2); g.fill();
      g.fillStyle = '#fff8ec'; g.beginPath(); g.roundRect(-B.w / 2, -B.h / 2, B.w, B.h, B.h / 2); g.fill();
      g.strokeStyle = '#d9b77c'; g.lineWidth = 4; g.beginPath(); g.roundRect(-B.w / 2 + 2, -B.h / 2 + 2, B.w - 4, B.h - 4, B.h / 2 - 2); g.stroke();
      label('← 戻る', 0, 1, 32, '#7a4520');
      g.restore(); }
  }

  
  function drawAsk(t) {
    const A = S.ask || S.askOut; if (!A) return;
    const pv = A.pickT != null ? (t - A.pickT) / 0.25 : 0;
    if (pv >= 1) { if (S.askOut === A) S.askOut = null; return; }
    const G = ASKG, none = S.stock < 1;
    [['y', '抽選をする', none ? 'お世話トークンがないよ' : `トークン残り ${S.stock}個`, -1], ['n', '抽選をしない', 'お世話だけ（トークンそのまま）', 1]].forEach(([kd, main, sub, sx], i) => {
      const v = (t - A.t0 - i * 0.06) / 0.3; if (v <= 0) return;
      const picked = A.pick === kd, s = backOut(v) * (picked ? 1 + 0.07 * Math.sin(Math.PI * clamp(pv, 0, 1)) : 1) * (S.uiDown === 'ask:' + kd ? 0.96 : 1), a = (A.pick ? 1 - sm(picked ? (pv - 0.35) / 0.65 : pv / 0.6) : 1) * (kd === 'y' && none ? 0.55 : 1);
      if (s <= 0.01 || a <= 0.01) return;
      const gold = kd === 'y', w = G.w, h = G.h, k = 26;
      g.save(); g.globalAlpha *= a; g.translate(W / 2 + sx * G.dx, G.y); g.scale(s, s); g.lineWidth = 0.8;
      pf([[-w / 2 + 6, -h / 2 + 9], [w / 2 + 6, -h / 2 + 9], [w / 2 + 6, h / 2 + 9], [-w / 2 + 6, h / 2 + 9]], 'rgba(40,20,5,0.24)');
      pf([[-w / 2, -h / 2], [w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2, h / 2], [-w / 2, h / 2]], gold ? '#f6c24a' : '#fff8ec');
      pf([[-w / 2, h * 0.1], [w / 2, h * 0.1], [w / 2, h / 2], [-w / 2, h / 2]], gold ? '#eaae32' : '#f8ecd4');
      pf([[w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2 - k, -h / 2 + k]], gold ? '#c98a1c' : '#e6cf9f');
      g.strokeStyle = gold ? '#8a5a12' : '#d9b77c'; g.lineWidth = gold ? 5 : 4; g.strokeRect(-w / 2 + 3.5, -h / 2 + 3.5, w - 7, h - 7);
      if (picked) { g.strokeStyle = '#fffbe6'; g.lineWidth = 7; g.strokeRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18); }
      label(main, 0, -22, 52, gold ? '#5b3412' : '#7a4520', gold ? '#fff3cf' : null, gold ? 7 : 0);
      label(sub, 0, 48, 26, gold ? '#7a4a12' : '#9a7a55');
      g.restore();
    });
    const v = (t - A.t0) / 0.3; if (v > 0 && !A.pick) { g.save(); g.globalAlpha *= sm(v); g.font = `700 34px ${FONT}`; const ttl = 'お世話の後の抽選は？', w = g.measureText(ttl).width + 50; g.fillStyle = 'rgba(40,24,10,0.6)'; g.beginPath(); g.roundRect(W / 2 + 60 - w / 2, 1080, w, 58, 29); g.fill(); label(ttl, W / 2 + 60, 1110, 34, '#fff8ea');
      { const c = A.kind === 'clean' && O.run ? O.run.chip() : 0; if (c) O.run.drawChip(DRAWH, 'clean', W / 2 + 60 + w / 2 + 54, 1110, c > 1); }
      const B = CHBACK, dn = S.uiDown === 'askback' ? 0.95 : 1;      
      g.translate(B.x, B.y); g.scale(dn, dn);
      g.fillStyle = 'rgba(40,20,5,0.25)'; g.beginPath(); g.roundRect(-B.w / 2 + 3, -B.h / 2 + 5, B.w, B.h, B.h / 2); g.fill();
      g.fillStyle = '#fff8ec'; g.beginPath(); g.roundRect(-B.w / 2, -B.h / 2, B.w, B.h, B.h / 2); g.fill();
      g.strokeStyle = '#d9b77c'; g.lineWidth = 4; g.beginPath(); g.roundRect(-B.w / 2 + 2, -B.h / 2 + 2, B.w - 4, B.h - 4, B.h / 2 - 2); g.stroke();
      label('← 戻る', 0, 1, 32, '#7a4520');
      g.restore(); }
  }

  
  function pre(t, dt) {
    if (S.t0 == null) S.t0 = t;
    const u = t - S.t0;
    if (S.demo && S.demo.rt) { const R = S.demo.rt; if (u >= R[0] && !R.a) { R.a = 1; S.rtReq = true; S.fxHold = true; } if (u >= R[1] && !R.b) { R.b = 1; S.rtReq = false; S.fxHold = false; } }
    bannerStep(t);
    
    if (S.zB) {
      const k = easeIO((t - S.zT0) / S.zDur); S.zoom = { z: lerp(S.zA.z, S.zB.z, k), cx: lerp(S.zA.cx, S.zB.cx, k), cy: lerp(S.zA.cy, S.zB.cy, k) };
      if (k >= 1) { S.zB = null;
        if (S.phase === 'zoomin') { if (S.mode === 'feed') feedStart(t); else if (S.mode === 'clean') cleanStart(t); else { S.phase = 'pet'; S.petIdle = t; mark('R', t); ev(t, 'ready2'); } }
        else if (S.phase === 'zoomout') release(t); }
    }
    
    if (S.demo) {
      for (const pr of (S.demo.press || [])) if (!pr.done && u >= tu(pr[0])) { pr.done = true; if (pr[1] === 'help') { S.press.help = t; S.guide = { t0: t }; ev(t, 'button'); ev(t + 0.1, 'paper'); } else if (pr[1] === 'pet') pressPet(t); else if (pr[1] === 'feed') pressFeed(t); else if (pr[1] === 'pick') pick(t, pr[2]); else if (pr[1] === 'clean') pressClean(t); else if (pr[1] === 'push') pushPress(t); else pressCall(t, pr[2]); }
      const f = demoFinger(u), was = S.fdown || false;
      if (f) {
        if (f.down && !was) input('down', f.p[0], f.p[1], t); else if (f.down) input('move', f.p[0], f.p[1], t); else if (was) input('up', f.p[0], f.p[1], t);
        else S.finger = f.p;
        S.fdown = f.down;
      }
      if (S.demo.end && u >= tu(S.demo.end)) S.demoDone = true;
      if (S.guide && typeof TCGuide !== 'undefined') {          
        const D = S.demo, gu = t - S.guide.t0, end = (D.guideEnd || 16) - 0.6;
        if (!TCGuide.el) TCGuide.open(g.canvas.parentNode);
        TCGuide.set(gu < end ? sm(gu / 0.45) : 1 - sm((gu - end) / 0.4)); TCGuide.scroll(sm((gu - 1.6) / (end - 3.2)));
        if (gu >= end + 0.4 && !S.guide.closed) { S.guide.closed = true; ev(t, 'paper'); }
      }
    }
    S.sched.sort((a, b) => a.t - b.t);
    while (S.sched.length && S.sched[0].t <= t) S.sched.shift().fn(t);
    if (BR.careHold && !S.grazeOK) BR.want.graze = 0;          
    
    if (S.phase === 'approach' && BR.mode === 'walk' && S.route && S.route.length && BR.tgt && Math.hypot(BR.x - BR.tgt[0], (BR.y - BR.tgt[1]) / 0.5) < 80) nextLeg(t);      
    if (S.phase !== 'approach') S.apprT = null;
    else if (S.apprT == null) S.apprT = t;
    else if (t - S.apprT > 5 && !S.apprCut) { S.apprCut = true; S.route = []; if (BR.mode === 'walk') { BR.mode = 'idle'; BR.until = t + 30; } }      
    else if (t - S.apprT > 8) { S.route = []; S.turnAfter = false; BR.mode = 'idle'; BR.until = t + 30; }          
    if (S.phase !== 'approach') S.apprCut = false;
    if (S.phase === 'approach' && BR.mode === 'idle') {
      if (S.route && S.route.length) nextLeg(t);
      else if (S.turnAfter) {           
        S.turnAfter = false; const want = S.turnTarget != null ? S.turnTarget : (S.mode === 'pet' || S.mode === 'feed') && !front().big ? sideDir() : Math.cos(BR.dir) >= 0 ? 0.12 : Math.PI - 0.12; S.turnTarget = null;
        Object.assign(BR, { mode: 'turn', turnTo: want, until: t + 30 });
      } else arrived(t);
    }
    
    if (S.ses && !S.ses.done && S.finger) {
      const side = sideToward(S.finger[0], S.finger[1]), zone = S.ses.zone, mag = zone === 'head' || zone === 'nose' ? 0.35 : 0.85;
      BR.want.look = [side * mag, zone === 'back' ? 0.05 : 0.12];
    }
    if (S.ses && S.ses.done && S.hand && S.hand.hideT != null && t > S.hand.hideT + 0.7) { S.ses = null; S.hand = null; }
    if (S.ses && !S.ses.done && !S.ses.down && S.ses.upT != null && t - S.ses.upT > 2.2) { S.hand.hideT = t; ev(t, 'fold'); S.ses.done = true; S.holdUntil = t + 0.8; }      
    
    if (!S.busy && t > S.holdUntil && (S.phase === 'pet' && !S.ses || S.phase === 'callact' || S.phase === 'feeddone' || S.phase === 'cleandone')) { S.holdUntil = Infinity; endCare(t); }
    if (S.afterSniff && BR.mode === 'idle') { S.afterSniff = false; BR.hurry = 1; react('sniff', 2.2, t, { side: 0 }); react('swish', 2.2, t + 1.2); ev(t, 'sniff'); tagW(P('nose'), 'くんくん', t + 0.3, { off: [0, -100], size: 32, dur: 1.4 }); S.holdUntil = t + 2.6; }
    if (S.mode === 'after' && !S.afterSniff && t > S.holdUntil) { S.mode = null; S.phase = 'idle'; BR.careHold = false; BR.until = t + 2; mark('Z2', t); }
    if (S.phase === 'pet' && !S.ses && !S.busy && S.holdUntil === Infinity && t - S.petIdle > 6) endCare(t);
    if (S.readyT != null && t >= S.readyT) { ev(S.readyT, 'ready'); S.readyT = null; S.readyPop = t; }
    
    
    const lw = lotWaiting() ? 'heart' : trWaiting() ? 'tr' : null;
    if (u > 2.5 && t - (S.wakeT == null ? -9 : S.wakeT) > 2.5 && lw && lotOK() && S.phase === 'idle' && !S.mode && !S.chooser && !S.push && !S.fxHold && !S.demo && !S.guide && !(BR.sl > 0.001) && (!O.lotFree || O.lotFree())
      && !S.fx.some(f => (f.k === 'pointpop' || f.k === 'rtcue' || f.k === 'luck' || f.k === 'fly' && f.g === 'tr') && t - f.t0 < (f.dur || 2))) {
      if (S.lotIdleT == null) S.lotIdleT = t; else if (t - S.lotIdleT >= LOT_WAIT) { S.lotIdleT = null; lotAuto(t, lw); }
    } else S.lotIdleT = null;
    if (S.lotGo && S.phase === 'pet' && !S.busy && !S.lot) { S.lotGo = false; if ((S.lotKind ? trWaiting() : lotWaiting()) && lotOK()) { S.busy = true; at(t + 0.35, lottery); } else S.lotKind = null; }      
    if (S.lotGo && S.phase === 'idle' && !S.mode) { S.lotGo = false; S.lotKind = null; }
    if (S.drainT != null && t > S.drainT + RULE.max * 0.07 + 0.2) { S.heart = 0; S.heartShow = 0; S.drainT = null; }
    if (S.trDrainT != null && t > S.trDrainT + RULE.max * 0.07 + 0.2) { S.tr = 0; S.trShow = 0; S.trDrainT = null; }
    if (O.run) {                         
      const show = O.run.show() && !(S.ban && S.ban.hideT == null), idle = S.phase === 'idle' && !S.mode && !S.push && !S.ask && !S.chooser && !S.fxHold && !S.lot;
      S.fitK = clamp(S.fitK + (show ? dt : -dt) / 0.22, 0, 1); S.runK = clamp(S.runK + (show && idle ? dt : -dt) / 0.2, 0, 1);
    }
    S.stockShow += clamp(S.stock - S.stockShow, -dt * 6, dt * 6);
    if (S.push && S.push.hideT != null && t > S.push.hideT + 0.3) S.push = null;                              
    if (pushLive() && S.stock < 1 && !S.fxHold && t > S.push.hitT + 0.35) pushClose(t);                        
    cleanStep(t);
    const pp = props3(t) || tools3(t); if (pp) BR.props = pp; else if (BR.props) BR.props = null;      
    const ip = pp && S.mode === 'clean' ? inPan3(t) : null; if (ip) BR.inpan = ip; else if (BR.inpan) BR.inpan = null;      
  }
  
  
  
  
  
  
  
  
  
  
  
  function mkRec() {
    const C2 = typeof CanvasRenderingContext2D !== 'undefined' ? CanvasRenderingContext2D.prototype : null;
    const out = { ok: false, off: false, stat: { frames: 0, drawn: 0, same: 0, hidden: 0, forced: 0, bad: 0, notes: [] }, begin: null, end: null, dirty: () => { }, resync: () => { }, check: () => { }, last: () => null };
    if (!C2 || typeof document === 'undefined') return out;
    const KEEP = 60;
    const FN = [], FNAME = [], PN = [], rec = {}, V = [], V0 = [], A0 = [], used = [], isUsed = [], stack = [], pool = [], stat = out.stat;
    let real = null, base = null, sizeKey = '', mq = null, mqFont = null, iFont = -1, cDash = -1;
    let A = [], nA = -1, B = [], n = 0, flushed = 0, forced = false, hide = false, sync = false, since = 0, chk = null;
    const NUM = { globalAlpha: v => v >= 0 && v <= 1, lineWidth: v => v > 0 && isFinite(v), miterLimit: v => v > 0 && isFinite(v), shadowBlur: v => v >= 0 && isFinite(v), lineDashOffset: v => isFinite(v), shadowOffsetX: v => isFinite(v), shadowOffsetY: v => isFinite(v) };
    const QUERY = /^(getTransform|getLineDash|isPointInPath|isPointInStroke|getImageData|createImageData|getContextAttributes|isContextLost|drawFocusIfNeeded|scrollPathIntoView|putImageData|reset)$/;
    const MAKE = /^(createLinearGradient|createRadialGradient|createConicGradient|createPattern)$/;
    const mutable = src => !!src && !src._fix && (typeof src.getContext === 'function' || src.videoWidth !== undefined);      
    function run(from, to) {                           
      const q = real; let i = from;
      if (i === 0 && sync) { for (const j of used) q[PN[j]] = V0[j]; sync = false; }      
      while (i < to) {
        const c = B[i++];
        if (c < 0) { q[PN[-1 - c]] = B[i++]; continue; }
        const k = B[i++], f = FN[c];
        if (c === cDash) q.setLineDash(B.slice(i, i + k));
        else switch (k) {
          case 0: f.call(q); break;
          case 1: f.call(q, B[i]); break;
          case 2: f.call(q, B[i], B[i + 1]); break;
          case 3: f.call(q, B[i], B[i + 1], B[i + 2]); break;
          case 4: f.call(q, B[i], B[i + 1], B[i + 2], B[i + 3]); break;
          case 5: f.call(q, B[i], B[i + 1], B[i + 2], B[i + 3], B[i + 4]); break;
          case 6: f.call(q, B[i], B[i + 1], B[i + 2], B[i + 3], B[i + 4], B[i + 5]); break;
          default: f.apply(q, B.slice(i, i + k));
        }
        i += k;
      }
      flushed = to;
    }
    function flush() { forced = true; if (flushed < n) run(flushed, n); }
    for (const name of Object.getOwnPropertyNames(C2)) {
      const d = Object.getOwnPropertyDescriptor(C2, name);
      if (!d) continue;
      if (d.set) {                                     
        const i = PN.length, ok = NUM[name]; PN.push(name); if (name === 'font') iFont = i;
        Object.defineProperty(rec, name, { enumerable: true,
          get() { if (chk) chk.get(name, V[i]); return V[i]; },
          set(v) { if (chk) chk.set(name, v); if (ok) { v = +v; if (!ok(v)) return; } V[i] = v; if (!isUsed[i]) { isUsed[i] = true; used.push(i); } B[n++] = -1 - i; B[n++] = v; } });
      } else if (d.get) {                              
        Object.defineProperty(rec, name, { enumerable: true, get() { return real[name]; } });
      } else if (typeof d.value === 'function' && name !== 'constructor') {
        const c = FN.length, f = d.value; FN.push(f); FNAME.push(name);
        if (name === 'measureText') rec[name] = function (txt) {
          if (mqFont !== V[iFont]) { mq.font = V[iFont]; mqFont = V[iFont]; }
          const m = mq.measureText(txt); if (chk) chk.meas(txt, m); return m;
        };
        else if (MAKE.test(name)) rec[name] = function () { return f.apply(real, arguments); };      
        else if (QUERY.test(name)) rec[name] = function () { flush(); if (chk) f.apply(chk.q, arguments); return f.apply(real, arguments); };      
        else if (name === 'save') rec[name] = function () { const st = pool.pop() || []; for (let j = 0; j < PN.length; j++) st[j] = V[j]; stack.push(st); B[n++] = c; B[n++] = 0; if (chk) chk.q.save(); };
        else if (name === 'restore') rec[name] = function () { const st = stack.pop(); if (st) { for (let j = 0; j < PN.length; j++) V[j] = st[j]; pool.push(st); } B[n++] = c; B[n++] = 0; if (chk) chk.q.restore(); };
        else if (name === 'setLineDash') { cDash = c; rec[name] = function (a) { const k = a ? a.length : 0; B[n++] = c; B[n++] = k; for (let j = 0; j < k; j++) B[n++] = a[j]; if (chk) chk.q.setLineDash(a); }; }
        else if (name === 'drawImage') rec[name] = function (src) {
          const k = arguments.length; B[n++] = c; B[n++] = k; for (let j = 0; j < k; j++) B[n++] = arguments[j];
          if (chk) f.apply(chk.q, arguments);
          if (!hide && mutable(src)) flush();
        };
        else rec[name] = function () { const k = arguments.length; B[n++] = c; B[n++] = k; for (let j = 0; j < k; j++) B[n++] = arguments[j]; if (chk) f.apply(chk.q, arguments); };
      }
    }
    function reset(ctx) {                              
      base = ctx; sizeKey = ctx.canvas.width + 'x' + ctx.canvas.height; nA = -1; stack.length = 0; sync = false; since = 0;
      for (let j = 0; j < PN.length; j++) V[j] = ctx[PN[j]];
      if (!mq) mq = document.createElement('canvas').getContext('2d'); mqFont = null;
      if (chk) chk.size(ctx);
    }
    out.begin = (ctx, h) => {
      if (ctx !== base || sizeKey !== ctx.canvas.width + 'x' + ctx.canvas.height) reset(ctx);
      real = ctx; hide = !!h; n = 0; flushed = 0; forced = false;
      for (let j = 0; j < PN.length; j++) V0[j] = V[j];
      return rec;
    };
    out.end = () => {
      stat.frames++;
      let drew = false, skip = false;
      if (forced) { run(flushed, n); drew = true; stat.forced++; }
      else if (hide) { stat.hidden++; sync = true; }
      else {
        let same = n === nA && since < KEEP;
        if (same) for (let j = 0; j < PN.length; j++) if (V0[j] !== A0[j]) { same = false; break; }
        if (same) for (let j = 0; j < n; j++) if (B[j] !== A[j]) { same = false; break; }
        if (same) { stat.same++; since++; skip = true; } else { run(0, n); drew = true; }
      }
      if (chk) chk.frame(real, drew, skip, hide);
      if (drew) { const t = A; A = B; B = t; nA = n; since = 0; stat.drawn++; for (let j = 0; j < PN.length; j++) A0[j] = V0[j]; }
      real = null;
    };
    out.dirty = () => { nA = -1; };                    
    out.resync = () => { base = null; };               
    
    out.last = () => { const name = j => { const c = A[j]; return c < 0 ? PN[-1 - c] + '=' + A[j + 1] : FNAME[c] + '(' + A.slice(j + 2, j + 2 + A[j + 1]).map(x => typeof x === 'number' ? +x.toFixed(4) : typeof x === 'object' ? '{}' : x).join(',') + ')'; }; const o = []; let j = 0; while (j < nA) { o.push(name(j)); j += A[j] < 0 ? 2 : 2 + A[j + 1]; } return o; };
    
    out.check = on => {
      if (!on) { chk = null; return; }
      const cv = document.createElement('canvas'), bad = (why) => { stat.bad++; if (stat.notes.length < 12) stat.notes.push(why); };
      chk = { cv, q: cv.getContext('2d'), n: 0, cmp: 0,
        size(ctx) { cv.width = ctx.canvas.width; cv.height = ctx.canvas.height; chk.q = cv.getContext('2d'); for (const p of PN) { try { chk.q[p] = ctx[p]; } catch (e) {   } } },      
        set(name, v) { chk.q[name] = v; },
        get(name, v) { if (typeof v === 'number' && chk.q[name] !== v) bad('読んだ値 ' + name + ' ' + v + ' ≠ ' + chk.q[name]); },
        meas(txt, m) { const w = chk.q.measureText(txt).width; if (Math.abs(w - m.width) > 1e-6) bad('字の幅 ' + txt + ' ' + m.width + ' ≠ ' + w + '（' + V[iFont] + ' / ' + chk.q.font + '）'); },
        frame(ctx, drew, skip, hid) {
          chk.n++; if (hid) return;
          const w = cv.width, h = cv.height; if (!w || !h) return;
          const a = ctx.getImageData(0, 0, w, h).data, b = chk.q.getImageData(0, 0, w, h).data; let df = 0, mx = 0;
          for (let j = 0; j < a.length; j++) if (a[j] !== b[j]) { df++; const e = Math.abs(a[j] - b[j]); if (e > mx) mx = e; }
          chk.cmp++; if (df) bad('絵が違う（' + (skip ? '描かなかったコマ' : '描いたコマ') + '）：' + df + ' こ・一番大きい差 ' + mx + '・コマ ' + chk.n);
        } };
      if (base) { chk.size(base); nA = -1; base = null; }      
    };
    Object.defineProperty(out, 'checks', { get() { return chk ? chk.cmp : 0; } });
    out.ok = FN.length > 20 && iFont >= 0;
    return out;
  }
  
  
  
  
  const REC = mkRec(), REC2 = mkRec();
  
  function post(t, hide) {
    if (!G1 || ONE.on) { if (ONE.on && G1 && !ONE.clr) { ONE.clr = true; try { G1.setTransform(1, 0, 0, 1, 0, 0); G1.clearRect(0, 0, G1.canvas.width, G1.canvas.height); } catch (e) {   } REC2.dirty(); } layer(REC, G0, 0, t, hide); return; }
    ONE.clr = false; TOPC = coolTop();
    layer(REC, G0, 1, t, hide);
    layer(REC2, G1, 2, t, hide);
  }
  const ONE = { on: false, clr: false };             
  
  
  let TOPC = false;
  const coolTop = () => !!G1 && !ONE.on && !(S.push || S.chooser || S.ask || S.askOut);
  function layer(R, G, part, t, hide) {
    let rec = null;
    if (R.ok && !R.off && !REC.off && G) { try { rec = R.begin(G, hide); } catch (e) { R.ok = false; rec = null; } }      
    if (!rec) { g = G; R.resync(); try { paint(t, part); } finally { g = G0; } return; }      
    let bad = false;
    g = rec;
    try { paint(t, part); R.end(); } catch (e) { bad = true; }
    g = G0;
    if (bad) {                                         
      R.ok = false;
      try { for (let i = 0; i < 64; i++) G.restore(); } catch (e) {   }      
      g = G; try { paint(t, part); } finally { g = G0; }
    }
  }
  
  function paint(t, part) {
    const cs = S.cs || O.cs || 1; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.setTransform(cs, 0, 0, cs, 0, 0);      
    g.lineJoin = 'round'; g.lineCap = 'round';
    if (part !== 2) {
      drawBanner(t);
      drawCare(t);
      drawUI(t, part === 1 && TOPC);
      drawPush(t);
      drawVInfo(t);
      drawChooser(t);
      drawAsk(t);
    }
    if (part === 1) return;
    if (part === 2 && TOPC) drawCools(t);
    
    if (S.hand) {
      const hs = S.hand, f = toS(S.finger || [W / 2, H / 2]);
      const uo = (t - hs.t0) / 0.5, uc = hs.hideT != null ? (t - hs.hideT) / 0.5 : -1;
      let open = uc >= 0 ? 1 - sm(uc / 0.6) : backOut((uo - 0.38) / 0.62), sq = uc >= 0 ? sm((uc - 0.35) / 0.25) * (1 - sm((uc - 0.7) / 0.3)) : (1 - sm((uo - 0.45) / 0.3)) * backOut(uo / 0.4);
      if (uo < 0.38) open = 0;
      const press = S.ses && S.ses.down && !S.ses.done ? 1 : 0;
      hs.press = (hs.press == null ? 0 : hs.press) + (press - (hs.press || 0)) * 0.3;
      const n = P('nose'), b = P('withers'), rot = (n && b && n[0] > b[0] ? 0.5 : -0.5) + 0.06 * Math.sin(t * 1.3);      
      paperSquare(f[0] + 20 * Math.sign(-rot), f[1] + 32, 34 * sq, 0.8 * (1 - sq) + t * 0.5, Math.min(1, sq * 2));
      hand(f[0], f[1], 62 * (O.handK || 1), rot, hs.press, 1, Math.max(0, open));
    }
    drawFx(t);
    drawCaption(t);
  }
  
  
  
  async function special(kind) {        
    if (!kind) { if (S.ban) { if (S.ban.hideT == null) S.ban.hideT = S.lastT || 0; S.ban.gone = true; } return; }      
    BANNER = new Image(); BANNER.src = AP(`tc_items/tc_banner_${kind}.webp`); try { await BANNER.decode(); } catch (e) { }
    S.ban = { kind, showT: null, hideT: null, shown: false };
  }
  
  function roulette(on) { S.rtReq = !!on; S.fxHold = !!on; }
  function setHorse(horse, brain) {
    if (S.clean && brain) {              
      const gone = new Set(S.clean.tg.map(T => T.o)); brain.trash = (brain.trash || []).filter(o => !gone.has(o) && o.out == null); brain.poops = (brain.poops || []).filter(q => !gone.has(q) && !q.sw);
      if (S.clean.tg.some(T => !T.poop)) brain.trashDone = true;          
    }
    HO = horse; BR = brain; S.phase = 'idle'; S.mode = null; S.ses = null; S.hand = null; S.feed = null; S.clean = null; S.chooser = null; S.ask = null; S.askOut = null; S.zoom = { z: 1, cx: W / 2, cy: H / 2 }; S.zB = null; }
  
  function uiHit(x, y) {
    if (pushLive() && !S.fxHold) {       
      const G = PUSHG, inR = (c, w, h) => Math.abs(x - c[0]) < w / 2 && Math.abs(y - c[1]) < h / 2;
      if (((x - G.x) / (G.w * 0.5)) ** 2 + ((y - G.y) / (G.w * G.ar * 0.5)) ** 2 < 1) return 'push';
      if (inR(G.m1, G.mw, G.mh + 12)) return 'pm:1';
      if (inR(G.mn, G.mw, G.mh + 12)) return 'pm:n';
      if (S.bulk && S.push.n >= 1 && inR(G.end, G.ew, G.eh + 12)) return 'pend';
      const fk = frontKind(), hf = fk === 'shoot' ? O.onShootHelp : O.onDropHelp;
      if (entryOk() && hf && Math.hypot(x - G.dpq[0], y - G.dpq[1]) < G.dpqr + 8) return 'pdq';      
      if (stackOn() && Math.hypot(x - SWAP.sw[0], y - SWAP.sw[1]) < G.dpqr + 12) return 'pswap';      
      if (entryOk() && inR(G.dp, G.dpw, G.dph)) return fk === 'shoot' ? 'pshoot' : 'pdrop';
      if (stackOn() && hitEntry(x, y, SWAP.back)) return 'pswap';                                    
      if (Math.hypot(x - HELP[0], y - HELP[1]) < 48) return 'help';
      return null;                       
    }
    if (S.push && !S.fxHold) return 'pgone';      
    if (S.ask) {                         
      for (const [kd, sx] of [['y', -1], ['n', 1]]) if (Math.abs(x - (W / 2 + sx * ASKG.dx)) < ASKG.w / 2 && Math.abs(y - ASKG.y) < ASKG.h / 2) return 'ask:' + kd;
      if (Math.abs(x - CHBACK.x) < CHBACK.w / 2 + 10 && y > CHBACK.y - CHBACK.h / 2 - 14 && y < CHBACK.y + CHBACK.h / 2 + 1) return 'askback';
    }
    if (S.chooser && !S.chooser.pick) { const items = ['esa', 'apple', 'carrot']; for (let i = 0; i < 3; i++) { const cx = 270 + i * 256; if (Math.abs(x - cx) < 110 && y > 1262 - 122 && y < 1262 + 112) return 'pick:' + items[i]; }
      if (Math.abs(x - CHBACK.x) < CHBACK.w / 2 + 10 && y > CHBACK.y - CHBACK.h / 2 - 14 && y < CHBACK.y + CHBACK.h / 2 + 1) return 'chback'; }      
    if (Math.hypot(x - HELP[0], y - HELP[1]) < 48) return 'help';
    if (O.run && S.phase === 'idle' && !S.mode) {      
      if (x > GAUGE.x && x < GAUGE.x + GAUGE.w && y > GAUGE.y - 6 && y < GAUGE.y + GAUGE.h + 4) return 'gauge';
      if (S.fitK > 0.6 && O.run.hitFit(x, y)) return 'run:fit';
      if (S.runK > 0.6) { const r = O.run.hit(x, y); if (r) return 'run:' + r; }
    }
    for (const k of ['pet', 'feed', 'clean', 'call']) if (Math.hypot(x - BTN[k][0], y - BTN[k][1]) < BTN_R + 10) return k;
    if (O.onBuy && Math.hypot(x - BUYG.x, y - BUYG.y) < BTN_R + 10) return 'buy';      
    return null;
  }
  
  function pressBuy(t) {
    S.press.buy = t; ev(t, 'button');
    if (O.onBuy && O.onBuy() === false) { fx({ k: 'tagUI', t0: t, x: 800, y: BUYG.y - 150, txt: 'お世話が終わってから買えるよ', size: 30, dur: 1.8 }); ev(t, 'wait'); }
  }
  function press(t, what) {
    if (what === 'pet') pressPet(t); else if (what === 'feed') pressFeed(t); else if (what === 'clean') pressClean(t); else if (what === 'call') pressCall(t);
    else if (what === 'gauge') { if (gaugeTo(t, S.gs === 'tr' ? 'heart' : 'tr')) { ev(t, 'fold'); O.run.tap('gauge'); } }
    else if (what === 'run:train') pressTrain(t);
    else if (what === 'run:fit' || what === 'run:race') { const k = what.slice(4); O.run.press(k, t); ev(t, 'button'); O.run.tap(k); }
    else if (what === 'help') { S.press.help = t; ev(t, 'button'); ev(t + 0.05, 'paper'); if (O.onHelp) O.onHelp(); }
    else if (what && what.startsWith('pick:')) pick(t, what.slice(5));
    else if (what === 'chback') chooserBack(t);
    else if (what === 'ask:y') askPick(t, true); else if (what === 'ask:n') askPick(t, false); else if (what === 'askback') askBack(t);
    else if (what === 'push') pushPress(t);
    else if (what === 'pm:1') pushMode(t, false); else if (what === 'pm:n') pushMode(t, true);
    else if (what === 'pend') pushEnd(t);
    else if (what === 'pdrop') { if (pushLive() && !S.fxHold && dropOk() && t >= S.push.lock && t - S.push.t0 > DROP_WAIT) { S.press.dp = t; ev(t, 'button'); if (O.onDrop) O.onDrop(); } }      
    else if (what === 'buy') pressBuy(t);
    else if (what === 'pdq') { const hf = frontKind() === 'shoot' ? O.onShootHelp : O.onDropHelp; if (pushLive() && !S.fxHold && entryOk() && hf) { S.press.dpq = t; ev(t, 'button'); hf(); } }      
    else if (what === 'pswap') { if (pushLive() && !S.fxHold) { if (shootLk()) lockTap(t); else swapPick(t); } }      
    else if (what === 'pshoot') { if (pushLive() && !S.fxHold && shootOk() && t >= S.push.lock && t - S.push.t0 > DROP_WAIT) { S.press.dp = t; ev(t, 'button'); if (O.onShoot) O.onShoot(); } }      
  }
  function pointer(kind, x, y, t) {        
    if (kind === 'down') { const h = uiHit(x, y); if (h === 'push') { pushPress(t); S.uiDown = '-'; return; } S.uiDown = h; if (h) return; }      
    if (kind === 'up' && S.uiDown) { const h = uiHit(x, y); if (S.uiDown !== '-' && h === S.uiDown) press(t, h); S.uiDown = null; return; }
    if (S.uiDown) return;
    const w = toW([x, y]); input(kind, w[0], w[1], t);
  }
  function bannerStep(t) {
    const B = S.ban; if (!B) return;
    if (B.showT == null && B.hideT == null) B.showT = t + 0.6;
    if (S.rtReq != null) {
      if (S.rtReq && !S.rtOn) { S.rtOn = true; if (B.hideT == null) { B.hideT = t; ev(t, 'banout'); } }
      else if (!S.rtReq && S.rtOn) { S.rtOn = false; if (!B.gone) { B.showT = t + 0.3; B.hideT = null; B.shown = false; } }
      
      
      S.rtReq = null;
    }
    if (!B.shown && B.hideT == null && B.showT != null && t >= B.showT) { B.shown = true; ev(t, 'banin', { kind: B.kind }); }
  }
  const PTG = { x: 771, y: 250, w: 246, h: 56 };      
  const BAN_W = 860; let BAN_TOP = 172;      
  function bannerVisible() { const B = S.ban; return !!(B && B.hideT == null && B.showT != null); }
  function drawBanner(t) {
    const B = S.ban, im = BANNER; if (!B || !im || !im.naturalWidth || B.showT == null) return;
    const w = BAN_W, h = w * im.naturalHeight / im.naturalWidth, cx = W / 2, cy = BAN_TOP + h / 2, ui = t - B.showT;
    let k, a, dy;
    if (B.hideT != null) { const v = (t - B.hideT) / 0.38; if (v >= 1) return; k = 1 - 0.12 * sm(v); a = 1 - sm(v); dy = -70 * v * v; }
    else { if (ui < 0) return; const v = ui / 0.62; k = 0.72 + 0.28 * backOut(v); a = sm(v / 0.35); dy = -90 * (1 - easeOut(v)); }
    const uq = tq(t, 15) - B.showT, bob = 4 * Math.sin(TAU * uq / 3.4), sway = 0.007 * Math.sin(TAU * uq / 4.6);      
    g.save(); g.globalAlpha *= a; g.translate(cx, cy + dy + bob); g.rotate(sway); g.scale(k, k); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
    if (B.hideT == null && ui > 0.25 && ui < 2.4) {                 
      const col = B.kind === 'kamisama' ? '#fff2bf' : '#f6dcff';
      for (let i = 0; i < 7; i++) { const v = (ui - 0.25 - i * 0.16) / 1.0; if (v > 0 && v < 1) star(cx + (hash(i * 7.3 + 1) - 0.5) * w * 0.92, BAN_TOP + h * (0.1 + 0.8 * hash(i * 3.1 + 2)) + bob, 22 * Math.sin(Math.PI * v), v * 1.4, 0.95, col); }
    }
  }
  
  
  
  
  
  
  const mmss = v => { const n = Math.max(0, Math.ceil(v)); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); };
  const VI = { x: 26, y: 172, w: 420, row: 37, pad: 7, lab: 26, val: 29, small: 22 };
  
  
  function vinfoRows(V) {
    const rows = [['タイムリミット', mmss(V.left), V.left <= 60, VI.val]];
    if (V.max) rows.push(['抽選', `${V.draws}/${V.max}回`, V.draws >= V.max, VI.val]); else rows.push(['お世話', `${V.n}/${V.need}回`, false, VI.val]);
    if (!V.max || V.max > V.need) rows.push(['切り替わりタイマー', V.timer == null ? `${V.need}回でスタート` : mmss(V.timer), V.timer != null && V.timer <= 60, V.timer == null ? VI.small : VI.val]);
    return rows;
  }
  function vinfoRect() { const n = S.vinfo ? vinfoRows(S.vinfo).length : 3; return { x: VI.x, y: VI.y, w: VI.w, h: n * VI.row + 2 * VI.pad }; }
  function drawVInfo(t) {
    const B = S.ban, V = S.vinfo; if (!B || !V || B.showT == null) return;
    const ui = t - B.showT; let a;
    if (B.hideT != null) { const v = (t - B.hideT) / 0.3; if (v >= 1) return; a = 1 - sm(v); } else { if (ui < 0.5) return; a = sm((ui - 0.5) / 0.35); }
    const { x, y, w, h } = vinfoRect();
    g.save(); g.globalAlpha *= a; panel(x, y, w, h, 16);
    const rows = vinfoRows(V);
    rows.forEach(([lb, val, hot, size], i) => {
      const cy = y + VI.pad + VI.row * (i + 0.5) + 2;
      label(lb, x + 22, cy, VI.lab, '#7a4520', null, 0, 'left'); label(val, x + w - 22, cy, size, hot ? '#d0342c' : '#c2456f', null, 0, 'right');
      if (i < rows.length - 1) { g.save(); g.strokeStyle = 'rgba(122,69,32,0.28)'; g.lineWidth = 2; g.setLineDash([7, 7]); g.beginPath(); g.moveTo(x + 18, y + VI.pad + VI.row * (i + 1)); g.lineTo(x + w - 18, y + VI.pad + VI.row * (i + 1)); g.stroke(); g.restore(); }
    });
    g.restore();
  }
  function drawCaption(t) {
    if (!S.demo || !S.demo.cap) return; const u = t - S.t0;
    for (const [a0, b0, txt] of S.demo.cap) {
      const a = tu(a0), b = tu(b0); if (a === Infinity) continue;
      const k = sm((u - a) / 0.25) * (b === Infinity ? 1 : 1 - sm((u - b + 0.25) / 0.25)); if (k <= 0) continue;
      g.save(); g.globalAlpha *= k; g.font = `700 40px ${FONT}`; const w = g.measureText(txt).width + 64;
      const cy0 = bannerVisible() ? BAN_TOP + 262 : 186;      
      g.fillStyle = 'rgba(40,24,10,0.6)'; g.beginPath(); g.roundRect(W / 2 - w / 2, cy0, w, 74, 37); g.fill();
      label(txt, W / 2, cy0 + 38, 40, '#fff8ea'); g.restore();
    }
  }
  const GAUGE = { x: 26, y: 34, w: 600, h: 126, sw: [378, 70] };      
  
  const SHOE = [['#36b57b', [3, 21, 11, 4, 20, 9, 13, 21, 15, 30, 24, 35, 33, 30, 35, 21, 28, 9, 37, 4, 45, 21, 43, 33, 33, 43, 15, 43, 5, 33]], ['#a6e8c2', [3, 21, 11, 4, 14, 10, 9, 21, 11, 32, 5, 33]], ['#a6e8c2', [15, 43, 24, 35, 33, 43]], ['#8fdcb2', [28, 9, 37, 4, 35, 11]],
    ['#157a4e', [11, 4, 20, 9, 14, 10]], ['#1c8a59', [15, 43, 5, 33, 15, 30, 24, 35]], ['#157a4e', [45, 21, 33, 30, 35, 21, 37, 4]]].map(([c, a]) => [c, a.reduce((o, v, i) => { if (i % 2) o[o.length - 1].push((v - 24) / 21); else o.push([(v - 24) / 21]); return o; }, [])]);
  function shoe(x, y, r, rot, a) {
    if (a <= 0.003 || r <= 0.3) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot || 0); g.scale(r, r); g.lineWidth = 0.6 / r; g.lineJoin = 'round'; for (const [c, p] of SHOE) pf(p, c); g.restore();
  }
  function shoeSlot(x, y, r) {           
    g.save(); g.translate(x, y); g.scale(r, r); g.lineWidth = 2 / r; g.beginPath(); SHOE[0][1].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = '#e3f1e6'; g.fill(); g.strokeStyle = '#b7d8c1'; g.stroke(); g.restore();
  }
  function swapMark(t) {                 
    const [x, y] = GAUGE.sw; g.save(); g.translate(x, y); g.fillStyle = '#e2a23b'; g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fill(); g.fillStyle = '#ffdc86'; g.beginPath(); g.arc(0, 0, 15.5, 0, TAU); g.fill();
    g.strokeStyle = '#4a2c08'; g.fillStyle = '#4a2c08'; g.lineWidth = 2.9; g.lineCap = 'round';
    for (const [yy, d] of [[-5, 1], [5, -1]]) { g.beginPath(); g.moveTo(-8 * d, yy); g.lineTo(5 * d, yy); g.stroke(); g.beginPath(); g.moveTo(10 * d, yy); g.lineTo(3.6 * d, yy - 4.8); g.lineTo(3.6 * d, yy + 4.8); g.closePath(); g.fill(); }
    g.restore();
  }
  const plusOn = (t, g) => S.fx.some(f => f.k === 'plusH' && f.g === g && t > f.t0 - 0.05 && t < f.t0 + f.dur);      
  function gaugeTrain(t) {               
    const { x: gx, y: gy, w: gw, h: gh } = GAUGE, op = O.run.open(), im = O.run.icon(), L = S.lot && S.lot.k === 'tr' ? S.lot : null;
    panel(gx, gy, gw, gh, 24);
    const pulse = L ? 1 + 0.06 * Math.sin(TAU * 0.9 * (t - L.t0)) * (1 - sm((t - L.t0 - 2.2) / 0.6)) : 1;
    if (im) { const d = 92 * pulse; g.imageSmoothingQuality = 'high'; g.drawImage(im, gx + 62 - d / 2, gy + gh / 2 + 2 - d / 2, d, d); } else shoe(gx + 62, gy + gh / 2 + 4, 34 * pulse, 0, 1);
    label('トレーニング', gx + 128, gy + 36, 30, '#7a4520', null, 0, 'left');
    if (!op) { label('🔒', gx + gw - 42, gy + 36, 30, '#7a4520'); label(O.run.lockLine(), gx + 128, gy + 88, 24, '#8a6a48', null, 0, 'left'); return; }
    { const w = trWaiting() && S.trShow >= RULE.max && !plusOn(t, 'tr'); label(w ? `抽選待ち ${S.trShow}/10` : `${S.trShow}/10`, gx + gw - 30, gy + 36, w ? 26 : 32, '#15804f', null, 0, 'right'); }
    const dr = S.trDrainT != null ? t - S.trDrainT : -1;
    for (let i = 0; i < RULE.max; i++) {
      const [x, y] = SLOT(i); shoeSlot(x, y, 17);
      if (i < S.trShow) {
        let a = 1, r = 17;
        if (dr >= 0) { const q = (dr - (RULE.max - 1 - i) * 0.07) / 0.25; a = 1 - sm(q); r = 17 * (1 + 0.3 * Math.sin(Math.PI * clamp(q, 0, 1))); }
        if (L && dr < 0) r = 17 * (1 + 0.1 * Math.sin(TAU * 0.9 * (t - L.t0) - i * 0.5));
        shoe(x, y, r, 0, a);
      }
    }
  }
  function drawGauge(t) {
    if (!O.run) { gaugeHeart(t); return; }
    const p = (t - S.gsT) / 0.34, side = p < 0.5 && S.gsFrom ? S.gsFrom : S.gs, k = p >= 1 ? 1 : Math.max(0.02, Math.abs(Math.cos(Math.PI * clamp(p, 0, 1)))), cx = GAUGE.x + GAUGE.w / 2;
    if (k < 1) { g.save(); g.translate(cx, 0); g.scale(k, 1); g.translate(-cx, 0); }
    if (side === 'tr') gaugeTrain(t); else gaugeHeart(t);
    swapMark(t);
    if (k < 1) g.restore();
  }
  
  function gaugeHeart(t) {
    const gx = 26, gy = 34, gw = 600, gh = 126;
    panel(gx, gy, gw, gh, 24);
    const L = S.lot && S.lot.k !== 'tr' ? S.lot : null, pulse = L ? 1 + 0.06 * Math.sin(TAU * 0.9 * (t - L.t0)) * (1 - sm((t - L.t0 - 2.2) / 0.6)) : 1;
    heart(gx + 62, gy + gh / 2 + 4, 36 * pulse, -0.06, 1);
    label('仲良し', gx + 128, gy + 36, 32, '#7a4520', null, 0, 'left');
    { const w = lotWaiting() && S.heartShow >= RULE.max && !plusOn(t); label(w ? `抽選待ち ${S.heartShow}/10` : `${S.heartShow}/10`, gx + gw - 30, gy + 36, w && O.run ? 26 : 32, '#c2456f', null, 0, 'right'); }      
    const dr = S.drainT != null ? t - S.drainT : -1;
    for (let i = 0; i < RULE.max; i++) {
      const [x, y] = SLOT(i); heartSlot(x, y, 17);
      if (i < S.heartShow) {
        let a = 1, r = 17;
        if (dr >= 0) { const q = (dr - (RULE.max - 1 - i) * 0.07) / 0.25; a = 1 - sm(q); r = 17 * (1 + 0.3 * Math.sin(Math.PI * clamp(q, 0, 1))); }
        if (L && dr < 0) r = 17 * (1 + 0.1 * Math.sin(TAU * 0.9 * (t - L.t0) - i * 0.5));
        heart(x, y, r, 0, a);
      }
    }
  }
  
  const DRAWH = { get g() { return g; }, label, panel, star, sm, clamp };
  function drawUI(t, noCool) {      
    drawGauge(t);
    if (O.run && S.fitK > 0.01) { g.save(); g.globalAlpha *= sm(S.fitK); O.run.drawFit(t, DRAWH); g.restore(); }
    
    const sx = W - 26 - 296, sy = 44, sw = 296, shh = 106; panel(sx, sy, sw, shh, 20);
    const bu = S.stockBump != null ? (t - S.stockBump) / 0.5 : 2, bs = bu < 1 ? 1 + 0.12 * Math.sin(Math.PI * bu) : 1;
    label('お世話', sx + 24, sy + 36, 28, '#7a4520', null, 0, 'left');
    g.save(); g.translate(sx + sw - 118, sy + 70); g.scale(bs, bs); label(String(Math.round(S.stockShow)), 0, 0, 50, '#3f7f3a', '#fff8ec', 6); g.restore();
    label('/' + (O.stockMax || RULE.stockMax), sx + sw - 54, sy + 76, 28, '#9a7a55');
    
    
    if (S.stockDrop != null) { const v = (t - S.stockDrop) / 1.2; if (v < 1) label('−1', O.dropX || sx + sw - 60, sy + shh + 26 + 30 * easeOut(v), 40, '#b0445f', '#fff8ec', 7); }
    if (S.high > 0) {                  
      const hb = S.highBump != null ? (t - S.highBump) / 0.5 : 2, hs = hb < 1 ? 1 + 0.15 * Math.sin(Math.PI * hb) : 1;
      g.save(); g.translate(O.hiX || sx + sw / 2, O.hiY || sy + shh + 44); g.scale(hs, hs); panel(-130, -30, 260, 60, 14); label(`高確ゾーンあと${S.high}回`, 0, 2, 28, '#c2456f'); g.restore();
    }
    
    
    
    if (O.points) {
      const v = O.points();
      if (v != null && isFinite(v)) {
        const P = PTG; if (S.ptShow !== v) { if (S.ptShow != null) S.ptBump = t; S.ptShow = v; }
        const pb = S.ptBump != null ? (t - S.ptBump) / 0.5 : 2, ps = pb < 1 ? 1 + 0.1 * Math.sin(Math.PI * pb) : 1;
        g.save(); g.translate(P.x + P.w / 2, P.y + P.h / 2); g.scale(ps, ps);
        panel(-P.w / 2, -P.h / 2, P.w, P.h, 14);
        label('ポイント', -P.w / 2 + 14, 2, 21, '#7a4520', null, 0, 'left');
        const txt = Math.round(v).toLocaleString('ja-JP'); let fs = 33; g.font = `900 ${fs}px ${FONT}`; const room = P.w - 14 - 88 - 30 - 12, tw = g.measureText(txt).width; if (tw > room) fs *= room / tw;
        label(txt, P.w / 2 - 36, 2, fs, '#b06a12', '#fff8ec', 5, 'right'); label('P', P.w / 2 - 12, 5, 22, '#b06a12', null, 0, 'right');
        g.restore();
      }
    }
    
    { const [hx, hy] = HELP, pq = S.press.help != null ? (t - S.press.help) / 0.35 : 9, ps = pq < 1 ? 1 - 0.1 * Math.sin(Math.PI * pq) : 1;
      g.save(); g.translate(hx, hy); g.scale(ps, ps); g.fillStyle = 'rgba(40,20,5,0.22)'; g.beginPath(); g.arc(3, 5, 40, 0, TAU); g.fill();
      g.fillStyle = '#fff8ec'; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill(); g.strokeStyle = '#e5cfa8'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 38.5, 0, TAU); g.stroke();
      label('？', 0, 2, 44, '#8a5a2a'); g.restore(); }
    
    const pk = pushK(t); if (pk > 0.99) return;
    g.save(); g.globalAlpha *= 1 - pk;
    if (O.run && S.runK > 0.01) { g.save(); g.globalAlpha *= sm(S.runK); O.run.drawRun(t, DRAWH); g.restore(); }
    const items = [['pet', '撫でる'], ['feed', 'ご飯'], ['clean', 'お掃除'], ['call', '呼ぶ']];
    items.forEach(([k, txt]) => {
      const [x, y] = BTN[k], r = BTN_R, pq = S.press[k] != null ? (t - S.press[k]) / 0.35 : 9, ps = pq < 1 ? 1 - 0.1 * Math.sin(Math.PI * pq) : 1;
      g.save(); g.translate(x, y); g.scale(ps, ps); g.translate(-x, -y);
      g.fillStyle = 'rgba(40,20,5,0.22)'; g.beginPath(); g.arc(x + 4, y + 7, r, 0, TAU); g.fill();
      g.fillStyle = '#fff8ec'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#f6e8cf'; g.beginPath(); g.arc(x, y, r, 0.15 * Math.PI, 0.85 * Math.PI); g.fill();
      g.strokeStyle = '#e5cfa8'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r - 1.5, 0, TAU); g.stroke();
      if (k === 'pet') { handPath(); const [hx0, hy0, hx1, hy1] = HAND_BB, s_ = 34, r_ = -0.5, cx_ = (hx0 + hx1) / 2 * s_, cy_ = (hy0 + hy1) / 2 * s_;      
        hand(x - (Math.cos(r_) * cx_ - Math.sin(r_) * cy_), y - 4 - (Math.sin(r_) * cx_ + Math.cos(r_) * cy_), s_, r_, 1, 1, 1); }
      else if (k === 'feed') { const im_ = bucket && bucket.naturalWidth ? bucket : apple; if (im_ && im_.naturalWidth) { const w_ = 96, h_ = w_ * im_.naturalHeight / im_.naturalWidth; g.drawImage(im_, x - w_ / 2, y - 4 - h_ / 2, w_, h_); } }      
      else if (k === 'clean') { g.save(); g.translate(x, y); g.rotate(0.5); g.lineWidth = 0.8; pf([[-5, -50], [5, -50], [5, 8], [-5, 8]], '#c98d55'); pf([[-24, 8], [24, 8], [32, 42], [-32, 42]], '#f0c75e'); pf([[0, 8], [24, 8], [32, 42], [0, 42]], '#d9ad43'); g.lineWidth = 2; for (let q = -2; q <= 2; q++) line([q * 9, 14], [q * 12, 40], 'rgba(120,80,20,0.35)'); g.restore(); }
      else { g.save(); g.translate(x, y - 4); g.lineWidth = 0.8; pf([[-34, -26], [34, -26], [34, 18], [-6, 18], [-20, 34], [-18, 18], [-34, 18]], '#9fd0f0'); pf([[0, -26], [34, -26], [34, 18], [0, 18]], '#86c0e6'); label('♪', 0, -4, 40, '#ffffff'); g.restore(); }
      if (pq < 1.6) { const q = clamp(pq / 1.6, 0, 1); g.strokeStyle = `rgba(255,248,236,${0.75 * (1 - q)})`; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r + 6 + 30 * easeOut(q), 0, TAU); g.stroke(); }
      g.restore();
      label(txt, x, y + r + 34, 30, '#fff8ea', 'rgba(60,35,15,0.85)', 7);
      
      if (k === 'pet' && t < S.coolUntil && !noCool) coolRing(t, x, y, r, S.coolUntil, '#ff9cbc');
      if (k === 'clean' && S.phase === 'idle' && !S.demo) {          
        if (!canClean()) {
          g.save(); g.fillStyle = 'rgba(60,40,25,0.45)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
          if (S.trashIn > 0) label(`あと${Math.ceil(S.trashIn / 60)}分`, x, y + 2, 34, '#ffffff', 'rgba(60,35,15,0.9)', 7);
        } else { const bs = 1 + 0.07 * Math.sin(tq(t, 7.5) * 2.2); g.save(); g.translate(x + 48, y - 48); g.scale(bs, bs); g.fillStyle = '#e5484d'; g.beginPath(); g.arc(0, 0, 19, 0, TAU); g.fill(); g.strokeStyle = '#fff8ec'; g.lineWidth = 4; g.stroke(); g.restore(); label('！', x + 48, y - 47, 28, '#ffffff'); }
      }
      if (k === 'call' && t < S.callCoolUntil && !noCool) coolRing(t, x, y, r, S.callCoolUntil, '#8fd0ff');      
      if (k === 'pet' && S.readyPop != null) { const q = (t - S.readyPop) / 0.6; if (q < 1) { g.save(); g.strokeStyle = `rgba(255,156,188,${0.7 * (1 - q)})`; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r + 8 + 26 * easeOut(q), 0, TAU); g.stroke(); g.restore(); } }
    });
    
    if (O.onBuy) {
      const B = BUYG, r = BTN_R, pq = S.press.buy != null ? (t - S.press.buy) / 0.35 : 9, ps = pq < 1 ? 1 - 0.1 * Math.sin(Math.PI * pq) : 1;
      g.save(); g.translate(B.x, B.y); g.scale(ps, ps);
      g.fillStyle = 'rgba(40,20,5,0.22)'; g.beginPath(); g.arc(4, 7, r, 0, TAU); g.fill();      
      if (buyIm && buyIm.naturalWidth) { const h_ = B.d * buyIm.naturalHeight / buyIm.naturalWidth; g.imageSmoothingQuality = 'high'; g.drawImage(buyIm, -B.d / 2, -h_ / 2, B.d, h_); }
      else {                             
        g.fillStyle = '#e9f6e4'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.strokeStyle = '#e2b33c'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, r - 3, 0, TAU); g.stroke();
        label('＋', 0, 2, 76, '#3f9f5a');
      }
      if (pq < 1.6) { const q = clamp(pq / 1.6, 0, 1); g.strokeStyle = `rgba(255,248,236,${0.75 * (1 - q)})`; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, r + 6 + 30 * easeOut(q), 0, TAU); g.stroke(); }
      g.restore();
      label(B.name, B.x, B.y + r + 34, 30, '#fff8ea', 'rgba(60,35,15,0.85)', 7);
    }
    g.restore();
  }
  
  function coolRing(t, x, y, r, until, col) {
    const rem = (until - t) / RULE.cool;
    g.save(); g.fillStyle = 'rgba(60,40,25,0.45)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * rem); g.closePath(); g.fill();
    g.strokeStyle = col; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r + 8, -Math.PI / 2, -Math.PI / 2 + TAU * rem); g.stroke(); g.restore();
    label(String(Math.ceil(until - t)), x, y + 2, 54, '#ffffff', 'rgba(60,35,15,0.9)', 8);
  }
  
  function drawCools(t) {
    const pk = pushK(t); if (pk > 0.99) return;
    g.save(); g.globalAlpha *= 1 - pk;
    if (t < S.coolUntil) coolRing(t, BTN.pet[0], BTN.pet[1], BTN_R, S.coolUntil, '#ff9cbc');
    if (t < S.callCoolUntil) coolRing(t, BTN.call[0], BTN.call[1], BTN_R, S.callCoolUntil, '#8fd0ff');
    g.restore();
  }
  function drawFx(t) {
    S.fx = S.fx.filter(f => t - f.t0 < (f.dur || 3) + 1.5);
    const z = S.zoom.z;
    for (const f of S.fx) {
      const u = t - f.t0; if (u < 0) continue;
      if (f.k === 'mini') {            
        const d = 1.0; if (u > d) continue; const k = u / d, q = toS(f.w), s = Math.sqrt(z);
        heart(q[0] + f.dx * s * easeOut(k), q[1] - 70 * s * easeOut(k), f.r * s * backOut(k / 0.3), 0.12 * Math.sin(u * 6), 1 - sm((k - 0.6) / 0.4));
      } else if (f.k === 'fly') {       
        const d = f.dur, [tx, ty] = SLOT(f.i), k = u / d; if (k > 1) continue;
        const c = [lerp(f.x, tx, 0.5) + 120, Math.min(f.y, ty) - 160], e = easeIO(clamp((k - 0.25) / 0.75, 0, 1));
        const p = [(1 - e) * (1 - e) * f.x + 2 * (1 - e) * e * c[0] + e * e * tx, (1 - e) * (1 - e) * (f.y - 30) + 2 * (1 - e) * e * c[1] + e * e * ty];
        const r = k < 0.25 ? 34 * backOut(k / 0.25) : lerp(34, 17, e);
        (f.g === 'tr' ? shoe : heart)(p[0], p[1], f.g === 'tr' ? r * 1.25 : r, 0.2 * Math.sin(u * 9) * (1 - e), 1);
      } else if (f.k === 'pop') {      
        const d = 0.6; if (u > d) continue;
        for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3, rr = 18 + 30 * easeOut(u / d); star(f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr, 7 * (1 - u / d), u * 3, 1 - sm((u / d - 0.5) / 0.5), i % 2 ? (S.gs === 'tr' && f.y < 200 ? '#8fdcb2' : '#ffb3cb') : '#f5d06a'); }
      } else if (f.k === 'tag') {      
        const d = f.dur; if (u > d) continue; const q = toS(f.w), s = Math.sqrt(z), o = f.off || [0, -100], sz = f.size * Math.min(1.25, s);
        g.font = `700 ${sz}px ${FONT}`; const hw = (g.measureText(f.txt).width + sz * 1.0) / 2 + 14;      
        tag(clamp(q[0] + o[0] * s, hw, W - hw), Math.max(290, q[1] + o[1] * s - 26 * easeOut(u / d)), f.txt, sz, 1 - sm((u - d + 0.35) / 0.35), backOut(u / 0.28), f.rot, f.col);
      } else if (f.k === 'tagUI') {
        const d = f.dur; if (u > d) continue;
        tag(f.x, f.y - 26 * easeOut(u / d), f.txt, f.size, 1 - sm((u - d + 0.35) / 0.35), backOut(u / 0.28), 0);
      } else if (f.k === 'note') {     
        const d = f.dur; if (u > d) continue;
        tag(26 + 300, S.fitK > 0.3 ? O.run.noteY : 34 + 126 + 56, f.txt, 32, 1 - sm((u - d + 0.4) / 0.4), backOut(u / 0.28), 0, '#b0445f');
      } else if (f.k === 'bits') {     
        const d = 0.9; if (u > d) continue;
        const L = HO.last, zx = L ? L.V[0] * L.view.W : 1, zy = L ? -L.V[1] * L.view.H : 0, n = Math.hypot(zx, zy) || 1, fxv = zx / n, fyv = zy / n, q = toS(f.w), s = Math.sqrt(z);
        for (let i = 0; i < 7; i++) {
          const a = (hash(i * 5.1) - 0.5) * 1.3, vx = fxv * Math.cos(a) - fyv * Math.sin(a), vy = fxv * Math.sin(a) + fyv * Math.cos(a), sp = (70 + 70 * hash(i * 2.3)) * s;
          const x = q[0] + vx * sp * easeOut(u / d), y = q[1] + vy * sp * easeOut(u / d) + 30 * s * (u / d) * (u / d);
          g.save(); g.globalAlpha *= 1 - sm((u / d - 0.4) / 0.6); g.translate(x, y); g.rotate(u * 6 + i); g.scale(s, s); g.lineWidth = 0.6; pf([[-7, -5], [7, -5], [0, 7]], i % 2 ? '#ffffff' : '#f3e9d8'); g.restore();
        }
      } else if (f.k === 'burst') {    
        const d = 1.9; if (u > d) continue; const p = toS(f.w), s = Math.sqrt(z);
        for (let i = 0; i < 12; i++) {
          const a = -Math.PI / 2 + (i - 5.5) * 0.24 + (hash(i) - 0.5) * 0.2, sp = (260 + 120 * hash(i * 3.3)) * s, k = easeOut(u / d);
          const x = p[0] + Math.cos(a) * sp * k, y = p[1] - 40 + Math.sin(a) * sp * k + 120 * (u / d) * (u / d), al = 1 - sm((u / d - 0.55) / 0.45);
          if (i % 3 === 2) star(x, y, 14 * s * backOut(u / 0.3), u * 2 + i, al); else heart(x, y, (i % 2 ? 18 : 24) * s * backOut(u / 0.3), 0.3 * Math.sin(u * 5 + i), al);
        }
      } else if (f.k === 'notes') {    
        const d = 1.6; if (u > d) continue; const [bx, by] = BTN.call, tg = toS([BR.x, BR.y - 200]);
        for (let i = 0; i < 3; i++) {
          const v = clamp((u - i * 0.18) / (d - 0.4), 0, 1); if (v <= 0) continue; const e = easeOut(v);
          const x = lerp(bx, tg[0], e * 0.55) + 26 * Math.sin(v * 7 + i * 2), y = lerp(by - 70, tg[1], e * 0.55) - 30 * i;
          g.save(); g.globalAlpha *= 1 - sm((v - 0.6) / 0.4); label(i === 1 ? '♫' : '♪', x, y, 54 - i * 6, '#ffffff', 'rgba(60,110,160,0.85)', 7); g.restore();
        }
      } else if (f.k === 'unlock') {   
        const d = f.dur; if (u > d) continue; unlockTag(u, d, f.n);
      } else if (f.k === 'crumbs') {   
        const d = 0.8; if (u > d) continue; const q = toS(f.w), s2 = Math.sqrt(z);
        for (let i = 0; i < 8; i++) { const an = -Math.PI / 2 + (hash(i * 2.3 + f.t0) - 0.5) * 2.6, sp = (60 + 70 * hash(i * 4.1)) * s2, x = q[0] + Math.cos(an) * sp * easeOut(u / d), y = q[1] + Math.sin(an) * sp * easeOut(u / d) + 90 * s2 * (u / d) * (u / d);
          g.save(); g.globalAlpha *= 1 - sm((u / d - 0.5) / 0.5); g.translate(x, y); g.rotate(u * 8 + i); g.scale(s2, s2); g.lineWidth = 0.6; pf([[-5, -4], [5, -4], [0, 5]], f.col[i % f.col.length]); g.restore(); }
      } else if (f.k === 'dust') {     
        const d = 0.7; if (u > d) continue; const q = toS(f.w), s2 = z;
        for (let i = 0; i < 6; i++) { const x = q[0] - (20 + 60 * hash(i * 1.9)) * s2 * easeOut(u / d), y = q[1] - (6 + 30 * hash(i * 3.7)) * s2 * easeOut(u / d), r = (10 + 10 * hash(i)) * s2 * (0.6 + 0.6 * u / d);
          g.save(); g.globalAlpha *= 0.35 * (1 - u / d); g.fillStyle = '#e8d2a8'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); }
      } else if (f.k === 'kira') {     
        const d = 1.0; if (u > d) continue; const q = toS(f.w);
        for (let i = 0; i < 4; i++) { const v = (u - i * 0.12) / 0.7; if (v <= 0 || v >= 1) continue; star(q[0] + (hash(i * 5.1) - 0.5) * 140 * z, q[1] - (10 + 50 * hash(i * 2.2)) * z, 18 * z * Math.sin(Math.PI * v), v, 0.95, '#fff2bf'); }
      } else if (f.k === 'glint') {    
        const d = f.dur, w0 = S.feed && (S.feed.itemW || S.feed.glintW); if (u > d || !w0) continue; const q = toS(w0);
        for (let i = 0; i < 4; i++) { const v = ((u * 0.8 + i / 4) % 1); star(q[0] + (hash(i * 3.3) - 0.5) * 120 * z, q[1] + (hash(i * 7.1) - 0.5) * 120 * z, 12 * z * Math.sin(Math.PI * v), v * 2, 0.9 * (1 - sm((u - d + 0.4) / 0.4))); }
      } else if (f.k === 'luck') {     
        const d = f.dur; if (u > d) continue; const a = 1 - sm((u - d + 0.4) / 0.4), s2 = backOut(u / 0.3);
        g.save(); g.globalAlpha *= a; g.translate(W / 2, 640); g.scale(s2, s2);
        panel(-300, -110, 600, 220, 40); label('運がついた！', 0, -36, 70, '#f3b631', '#5b3412', 14); label('高確ゾーン（お世話 5回）', 0, 52, 40, '#c2456f', '#fff8ec', 8);
        g.restore();
        for (let i = 0; i < 6; i++) { const v = (u - i * 0.15) / 0.8; if (v > 0 && v < 1) star(W / 2 + (hash(i * 9.1) - 0.5) * 640, 640 + (hash(i * 4.4) - 0.5) * 260, 22 * Math.sin(Math.PI * v), v, a); }
      } else if (f.k === 'pointpop') {
        pointPop(f.v, u);
      } else if (f.k === 'rtcue') {    
        const d = f.dur; if (u > d) continue; const a = 1 - sm((u - d + 0.25) / 0.25);
        for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, rr = 150 + 190 * easeOut(u / 0.7); star(W / 2 + Math.cos(an) * rr * 1.15, 720 + Math.sin(an) * rr * 0.7, 20 * Math.sin(Math.PI * clamp(u / 0.8, 0, 1)), u * 2 + i, a, i % 2 ? '#fff2bf' : '#f5d06a'); }
        tag(W / 2, 720 - 20 * easeOut(u / d), f.txt || 'ルーレット！', f.txt ? 60 : 64, a, backOut(u / 0.28), -0.04, '#c2456f');
      } else if (f.k === 'plus') {
        const d = 1.6; if (u > d) continue;
        label(f.txt, W - 26 - 296 + 150, 44 + 140 + 30 - 40 * easeOut(u / d), 44, '#3f7f3a', '#fff8ec', 7);
      } else if (f.k === 'plusH') {    
        const d = f.dur; if (u > d || O.run && S.gs !== (f.g || 'heart')) continue; const s = backOut(u / 0.3);      
        g.save(); g.globalAlpha *= 1 - sm((u - d + 0.4) / 0.4); g.translate(26 + 430, 34 + 36 - 4 * easeOut(u / d)); g.scale(s, s); label(f.txt, 0, 0, 38, f.g === 'tr' ? '#15804f' : '#c2456f', '#fff8ec', 6); g.restore();
      }
    }
  }
  function unlockTag(u, d, n) {        
    const PX = W / 2, PY = 640, a = 1 - sm((u - d + 0.35) / 0.35), rise = 40 * (1 - Math.pow(1 - clamp(u / 1.6, 0, 1), 2));
    const s = backOut(u / 0.3), rot = -0.07 * Math.exp(-u * 6) * Math.cos(u * 18);
    for (const [sx, sy, d0] of [[-250, -80, 0.12], [262, 70, 0.24], [-180, 96, 0.36]]) { const v = (u - d0) / 0.6; if (v > 0 && v < 1) star(PX + sx, PY - rise + sy, 24 * Math.sin(Math.PI * v), v * 1.2, a); }
    g.save(); g.globalAlpha *= a * sm(u / 0.12); g.translate(PX, PY + 20 * (1 - sm(u / 0.3)) - rise); g.rotate(rot); g.scale(s, s);
    const w = 560, h = 190, c = 40; g.lineWidth = 0.8;
    pf([[-w / 2 + 12, -h / 2 + 18], [w / 2 + 12, -h / 2 + 18], [w / 2 + 12, h / 2 + 18], [-w / 2 + 12, h / 2 + 18]], 'rgba(0,0,0,0.22)');
    pf([[-w / 2, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2], [-w / 2, h / 2]], '#fff4d6');
    pf([[-w / 2, 0], [w / 2, 0], [w / 2, h / 2], [-w / 2, h / 2]], '#f7e6bf');
    pf([[w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2 - c, -h / 2 + c]], '#e2c78e');
    g.lineWidth = 2.5; line([-w / 2, 0], [w / 2, 0], 'rgba(160,110,50,0.3)');
    heart(-w / 2 + 96, 4, 58, -0.08, 1);
    if (n === 0) { label('お世話トークンが', 54, -30, 42, '#c2456f', '#5b3412', 10); label('最大だよ！', 54, 48, 56, '#fffaf0', '#5b3412', 12); }
    else { label('お世話 ' + (n == null ? RULE.unlock : n) + '回', 54, -30, 72, '#3f8f3a', '#5b3412', 14); label('解放！', 54, 48, 56, '#fffaf0', '#5b3412', 12); }
    g.restore();
  }

  async function init(o) {
    O = Object.assign({ cs: 1, tod: 'morning', stageNo: 5 }, o); HO = o.horse; BR = o.brain; rnd = o.rnd || Math.random;
    if (O.banTop) BAN_TOP = O.banTop;
    g = G0 = o.canvas.getContext('2d'); G1 = o.top ? o.top.getContext('2d') : null; S.on = true;      
    apple = new Image(); apple.src = AP('tc_items/tc_item_apple.webp'); try { await apple.decode(); } catch (e) { }
    bucket = new Image(); bucket.src = AP('tc_items/tc_item_bucket.webp'); try { await bucket.decode(); } catch (e) { }      
    PROPG = null; appleG = null;      
    if (o.props !== false) PROPS = await loadProps();      
    carrot = new Image(); carrot.src = AP('tc_items/tc_item_carrot.webp'); carrotG = new Image(); carrotG.src = AP('tc_items/tc_item_carrot_gold.webp');      
    try { await Promise.all([carrot.decode(), carrotG.decode()]); } catch (e) { }
    pushCap = new Image(); pushCap.src = AP('tc_push_cap.webp'); pushBase = new Image(); pushBase.src = AP('tc_push_base.webp');      
    if (o.dropOk) { dpIcon = new Image(); dpIcon.src = AP('tc_dp_icon.webp'); }      
    if (o.shootOk) { shIcon = new Image(); shIcon.src = AP('tc_sh_icon.webp'); }      
    try { await Promise.all([pushCap.decode(), pushBase.decode()]); } catch (e) { }
    if (O.onBuy) {                       
      for (const k in BTN_X5) BTN[k][0] = BTN_X5[k];
      buyIm = new Image(); buyIm.src = AP('tc_icon_buy2.webp'); try { await buyIm.decode(); } catch (e) { }      
    }
    S.bulk = !!o.bulk;
    const bk = O.bg === 'divine' ? 'kamisama' : O.bg === 'abyss' ? 'maboroshi' : null;      
    if (bk) await special(bk);
    for (const f of ['tc_poop1.webp', 'tc_poop2.webp', 'tc_poop3.webp']) { const im = new Image(); im.src = AP(f); try { await im.decode(); POOP.push(im); } catch (e) { } }
    try { await document.fonts.load(`700 40px ${FONT}`); } catch (e) { }
    if (o.demo && DEMOS[o.demo]) {
      const D = DEMOS[o.demo]; S.demo = D;
      S.heart = S.heartShow = D.heart || 0; S.greeted = !!D.greeted; S.stock = S.stockShow = D.stock != null ? D.stock : 3;      
      if (D.month) O.month = D.month;
      if (D.poop) { const [px, py, im, gold] = D.poop; BR.poops = [{ x: px, y: py, img: im, t0: -10, h0: 1.05, w: [0.3, 0.5, 0.42][im] * (HO.opt.stage || 1), gold: !!gold }]; }
      if (D.trash) BR.trash = D.trash.map(([x, y], i) => ({ x, y, sd: i, items: [0, 1, 2].map(j => ({ k: (i + j) % 4, dx: 0.2 * Math.cos(i + j * 2.1), dy: 0.2 * Math.sin(i + j * 2.1), r: i + j, w: 0.36, d: 0 })) }));
      if (D.front) {                   
        const cw = o.canvas.width, ch = o.canvas.height, k = cw / W; TCHorse.draw(HO, BR, 0, { W: cw, H: ch, k, ox: 0, oy: 0 });
        S.zoom = zoomFor(); S.mode = 'pet'; S.phase = 'pet'; BR.careHold = true; S.holdUntil = Infinity; S.marks.R = 0.35; S.marks.A = 0;
      }
    } else if (o.demo === 'free') {         
      const el = o.canvas; el.style.touchAction = 'none';
      const pos = e => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
      const hitBtn = q => Object.keys(BTN).find(k => Math.hypot(q[0] - BTN[k][0], q[1] - BTN[k][1]) < BTN_R + 10);
      el.addEventListener('pointerdown', e => { const q = pos(e), b = hitBtn(q); if (b === 'pet') return pressPet(S.lastT || 0); if (b === 'call') return pressCall(S.lastT || 0); const p = toW(q); el.setPointerCapture(e.pointerId); input('down', p[0], p[1], S.lastT || 0); });
      el.addEventListener('pointermove', e => { const p = toW(pos(e)); input('move', p[0], p[1], S.lastT || 0); });
      el.addEventListener('pointerup', e => { const p = toW(pos(e)); input('up', p[0], p[1], S.lastT || 0); });
    }
    window.__events = () => S.ev;
    window.__careDone = () => !!S.demoDone;
  }
  return { init, pre: (t, dt) => { if (S.lastT != null && t - S.lastT > 3) S.wakeT = t; S.lastT = t; pre(t, dt); }, post, input, pointer, press, pressPet, pressCall, get _hb() { return [HO, BR]; }, special, roulette, setHorse,
    trAuto: (n, t) => trAuto(t == null ? S.lastT || 0 : t, n), pressTrain, trWaiting, GAUGE, gaugeTo: side => gaugeTo(S.lastT || 0, side),      
    heartAuto: (n, t) => heartAuto(t == null ? S.lastT || 0 : t, n),      
    dropUse, pushDone, BTN, BTN_R, BUYG, PTG, CHBACK, ASKG, CLEAN, GRAB, grabAt: (x, y) => (S.clean && S.clean.pan ? grabAt(S.lastT || 0, x, y) : null), PUSHG, pushPress, pushShow: t => { if (!pushLive() && S.stock >= 1) { S.push = { t0: t, n: 0, hitT: -9, hideT: null, lock: t + 0.1, res: null, modeT: -9, waitT: -9 }; ev(t, 'pushin'); } },      
    
    
    
    lotFx: () => { const t = S.lastT || 0; return !!S.fxHold || (S.lotT != null && t - S.lotT < 1.4) || S.fx.some(f => (f.k === 'pointpop' || f.k === 'rtcue') && t - f.t0 < (f.dur || 0) + 0.2); },
    cheer: () => { const t = S.lastT || 0, w = (HO && P('withers')) || (BR ? [BR.x, BR.y - 160] : [W / 2, H / 2]), q = (HO && P('poll')) || w; fx({ k: 'burst', t0: t, w: [w[0], w[1]] }); fx({ k: 'kira', t0: t + 0.15, w: [q[0], q[1] - 30] }); },
    view: () => S.zoom, get on() { return S.on; }, S, DEMOS, RULE, REC, REC2, ONE, get layers() { return !!G1; }, _topc: () => TOPC, vinfoRows, vinfoBox: () => { const im = BANNER; if (!S.ban || !S.vinfo || !im || !im.naturalWidth || !bannerVisible()) return null; return Object.assign(vinfoRect(), { banTop: BAN_TOP, banH: BAN_W * im.naturalHeight / im.naturalWidth, banW: BAN_W, gauge: [26, 34, 600, 126] }); } };
})();

;




const TCGuide = (() => {
  const CSS = `
#tcg{position:absolute;inset:0;z-index:20;display:flex;align-items:flex-end;justify-content:center;pointer-events:auto;font-family:"BIZ UDPGothic",BIZ,"Hiragino Sans","Noto Sans CJK JP",sans-serif}
#tcg .bk{position:absolute;inset:0;background:rgba(30,18,6,.45);opacity:0;transition:none}
#tcg .sh{position:relative;width:calc(100% - 20px);height:86%;margin-bottom:10px;background:#fff8ec;border-radius:18px 18px 14px 14px;box-shadow:0 6px 18px rgba(0,0,0,.35);overflow:hidden;transform:translateY(105%)}
#tcg .hd{display:flex;align-items:center;justify-content:space-between;padding:12px 14px 10px;background:linear-gradient(#f6e3bf,#efd6a8);border-bottom:2px solid #e2c48e}
#tcg .hd b{font-size:17px;color:#6b3f1d;letter-spacing:.04em}
#tcg .x{width:30px;height:30px;border-radius:50%;background:#fff8ec;border:2px solid #d9b77c;color:#8a5a2a;font-size:17px;line-height:26px;text-align:center}
#tcg .bd{position:absolute;top:56px;left:0;right:0;bottom:0;overflow:hidden}
#tcg .in{padding:10px 14px 40px}
#tcg .sec{background:#fffdf7;border:1.5px solid #ead7b2;border-radius:12px;padding:10px 12px 9px;margin:0 0 10px;box-shadow:0 2px 0 #f0e2c4}
#tcg h3{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:15px;color:#6b3f1d}
#tcg h3 i{flex:none;width:24px;height:24px;border-radius:50%;font-style:normal;font-size:13px;line-height:24px;text-align:center;color:#fff;background:#d9a443}
#tcg p{margin:3px 0;font-size:12.5px;line-height:1.55;color:#5a3a1c}
#tcg p b{color:#c2456f}
#tcg table{width:100%;border-collapse:collapse;margin:4px 0 2px;font-size:12.5px;color:#5a3a1c}
#tcg td{padding:4px 6px;border-bottom:1px dashed #ead7b2}
#tcg td:first-child{width:86px;font-weight:700;color:#b06a12;text-align:center;background:#fff4dc;border-radius:6px;line-height:1.25;white-space:nowrap}
#tcg td:first-child small{display:block;font-size:10px;font-weight:400;color:#a8865a;letter-spacing:.02em}
#tcg tr:last-child td{border-bottom:0}
#tcg .pt{font-weight:700;color:#3f7f3a}
#tcg .rt{font-weight:700;color:#c2456f}
#tcg .tk{font-weight:700;color:#b07a10}
#tcg .zn{font-weight:700;color:#6a4fd0}
#tcg .gk{font-weight:700;color:#d8352c}
#tcg .note{font-size:11px;color:#8a6a48}
#tcg .hh{margin:8px 0 2px;font-weight:700;color:#6b3f1d}
`;
  
  
  
  const pc = (d, n) => {               
    const x = (n || 1) / d * 100, s = String(+x.toFixed(x >= 10 ? 1 : x >= 0.1 ? 2 : x >= 0.001 ? 3 : 5));      
    return (Math.abs(+s - x) > 1e-9 ? '約' : '') + s + '%';
  };
  const R = (d, html) => `<tr data-d="${d}"><td>${pc(d)}<small>1/${d}</small></td><td>${html}</td></tr>`;
  const PT = v => `<span class="pt">${v}P</span> GET`, RT = (a, b) => `<span class="rt">ルーレット</span>（${a}Pか${b}P）`;
  
  const TKO = (typeof window !== 'undefined' && window.TengelPoints && window.TengelPoints.TICKET_OFF) || 50;      
  const TKP = ((typeof window !== 'undefined' && window.TengelPoints && window.TengelPoints.TICKET_POINTS) || 7000).toLocaleString('ja-JP');
  const RS = { cares: 5, min: 5, limit: 30, draws: { maboroshi: 10, kamisama: 5 } };      
  
  
  
  
  
  
  
  
  const ZONE = { d: 1069, d0: 969, start: 1000, add: 2000, rate: 0.6, max: 12 };
  const ZV = n => ZONE.start + ZONE.add * n, ZP = n => (n < ZONE.max ? Math.pow(ZONE.rate, n) * (1 - ZONE.rate) : Math.pow(ZONE.rate, ZONE.max));      
  const ZAVG = Array.from({ length: ZONE.max + 1 }, (_, n) => ZV(n) * ZP(n)).reduce((a, b) => a + b, 0);
  const cm = v => Math.round(v).toLocaleString('ja-JP');
  const ZROW = R(ZONE.d, `<span class="zn">ポイント特化ゾーン</span>（最大${cm(ZV(ZONE.max))}P）`), ZROW0 = R(ZONE.d0, `<span class="zn">ポイント特化ゾーン</span>（最大${cm(ZV(ZONE.max))}P）`);      
  
  const GEKI = { d: 299999, v: 40000 };
  const GROW = R(GEKI.d, `<span class="gk">激馬熱馬</span>（${cm(GEKI.v)}P）`);
  
  
  
  
  
  const RTD = [475, 595, 749], TKD = 970, CTD = 669, RTD0 = [375, 495, 649], TKD0 = 870, HX = 4;
  const CARE = [15, 25, 55, 95, 99, 121, RTD[0], RTD[1], RTD[2], TKD, CTD, ZONE.d, GEKI.d];      
  
  
  const TOK = { every: 8, step: 5, max: 25 };
  const PACKS = ((typeof window !== 'undefined' && window.TengelPoints && window.TengelPoints.TOKEN_PACKS) || [[1, 100], [5, 500], [10, 1000], [15, 1500], [20, 2000], [25, 2500]]).map(x => x.slice());
  
  const DP = { name: 'お世話チャレンジ', balls: 5, tone: [['青', '#2f7fe0', '10P〜300P'], ['緑', '#2f9f4a', 'ルーレット（800Pか1600P）'], ['紫', '#8a4ad8', 'ルーレット（1600Pか3200P）'], ['赤', '#d8352c', 'ルーレット（3200Pか6400P）'],
    ['金', '#b8860b', '幻の馬のルーレット・ポイント特化ゾーン'], ['虹', '#c2456f', '神様馬のルーレット・チケット・コイン増幅チケット'], ['激馬熱馬', '#d8352c', '激馬熱馬（40,000P）']] };      
  const SEC = [
    
    
    
    ['ト', '#d9a443', 'お世話トークン', `<p>・<b>${TOK.every}分ごとに${TOK.step}つ</b>たまる（最大<b>${TOK.max}個</b>）</p><p>・「ご飯」「お掃除」の後に出る<b>PUSH</b>を1回押すと1つ使う</p><p>・「撫でる」「呼ぶ」はトークンなしでできる（ご飯・お掃除も<b>「抽選をしない」</b>ならトークンなし）</p><p>・ポイントで買うこともできる（下の「お世話トークンの購入」）</p>`],
    ['買', '#3f9f5a', 'お世話トークンの購入', `<p>・下の列の1番右の<b>「お世話トークン購入」</b>を押すと、ポイントで買えるよ</p>
      <table data-tab="packs">${PACKS.map(([n, c]) => `<tr data-n="${n}"><td>${n}個</td><td><span class="pt">${c.toLocaleString('ja-JP')}P</span></td></tr>`).join('')}</table>
      <p>・持てるのは<b>最大${TOK.max}個</b>まで（今の数と合わせて${TOK.max}個を超える数は、そのときは買えないよ）</p>
      <p>・「買う」→「○○Pで買う」と2回押すと決まり</p>
      <p class="note">買ったトークンはポイントに戻せないよ。当たりの確率は下の「お世話でポイントGETチャンス」「ポイント特化ゾーン」「幻の馬・神様馬がいる間」の表のとおり</p>`],
    
    ['選', '#c98a1c', '抽選をする／しない', `<p>・「ご飯」「お掃除」を押すと、先に<b>「抽選をする」「抽選をしない」</b>を選ぶよ</p>
      <p>　<b>抽選をする</b> → お世話が終わるとPUSHが出る（トークンを使って抽選）</p>
      <p>　<b>抽選をしない</b> → お世話だけ（PUSHは出ない・<b>トークンは使わない</b>・0個でもできる）</p>
      <p data-n="nolot" class="note">「抽選をしない」お世話は、お世話の回数（馬の育ち・馬のリセット・ミッション）には数えないよ。金のエサ・金のリンゴ・金のニンジンも出ないよ</p>`],
    ['押', '#d8352c', 'お世話の後のPUSH', `<p>・ご飯・お掃除（<b>「抽選をする」</b>を選んだとき）が終わると<b>PUSH</b>が出るよ。押すと<b>トークンを1つ</b>使って抽選！</p>
      <p>・当たりは押したときに出るよ（ハズレは「プフォ」の音だけ）</p>
      <p>・PUSHの横のスイッチで<b>「1個使う」「まとめて使う」</b>を選べる（前に選んだ方を覚えているよ）</p>
      <p>　<b>1個使う</b> → 1回押したらおしまい</p>
      <p>　<b>まとめて使う</b> → トークンがある間、続けて何回でも押せる（押した回数分トークンが減る）。やめるときは「終わる」</p>
      <p class="note">トークン1つがお世話1回（馬の育ちやミッションの回数も、押した回数分数えるよ）</p>`],
    
    
    
    
    ['玉', '#e2574c', DP.name, `<p>・PUSHが出たとき、左下の<b>「お世話チャレンジ」</b>を押すと、<b>玉を落とす台</b>で抽選できるよ</p>
      <p data-dp="toy">・初めに<b>3,000Pで解放</b>すると遊べるよ（入口の<b>「🔒 解放 3,000P」</b>を押すか、設定タブの「Pカスタム」の「おもちゃを購入」から。1回解放すれば、ずっと遊べるよ。PUSHの抽選は、解放しなくてもできるよ）</p>
      <p>・<b>「玉を落とす」</b>を押すたびに<b>トークンを1つ</b>使って、玉が1個落ちる（<b>「当選」のマスが${DP.balls}つたまるまで、トークンがあれば続けて落とせるよ</b>。前の玉が落ちている間も、次の玉を落とせるよ）</p>
      <p>・当たりやすさは<b>PUSHとまったく同じ</b>（下の表のとおり。どのコップに入っても同じ）</p>
      <p>・玉がコップに入ったとき、当たっていれば真ん中の<b>「馬バレ」</b>が光るよ。色で中身が分かる（青から虹へ、光が大きくなる）</p>
      <table data-tab="tone">${DP.tone.map(([nm, col, what]) => `<tr data-c="${nm}"><td><b style="color:${col}">${nm}</b></td><td>${what}</td></tr>`).join('')}</table>
      <p data-dp="miss">・外れのときは、馬バレが<b>白く</b>光るよ（薄く「ハズレ」の字）</p>
      <p data-dp="geki">・<b>激馬熱馬</b>のときは、馬バレが<b>プチュン！</b>と消えてから「激馬熱馬」が出るよ</p>
      <p>・当たりは<b>「当選」</b>のマスにたまる → ${DP.balls}つたまったら（トークンがなくなったときや、<b>「投入終了」</b>を押したときも）<b>「保留結果を見る」</b>で順に受け取ろう</p>
      <p data-dp="plus">・${DP.balls}つになったとき、まだ落ちている玉が当たったら、${DP.balls}つ目のマスの右上に<b>「＋1」</b>で足されるよ（結果でちゃんと受け取れる）</p>
      <p>・終わった後、トークンが<b>1個以上</b>残っていれば<b>「続けてやる」</b>か<b>「終わり」</b>を選べるよ</p>
      <p class="note">玉1個＝トークン1つ＝お世話1回（馬の育ちやミッションの回数も、玉の数ぶん数えるよ）</p>
      <p class="note">途中でアプリを閉じても、たまった当たりはなくならないよ（次に開いたときに「保留結果を見る」から）</p>`],
    ['P', '#e0a020', 'お世話でポイントGETチャンス', `<p>ご飯・お掃除の後の<b>PUSH</b>を押すたびに抽選！</p>
      <table data-tab="care">${R(15, PT(10))}${R(25, PT(20))}${R(55, PT(50))}${R(95, PT(100))}${R(99, PT(200))}${R(121, PT(300))}
      ${R(RTD[0], RT(800, 1600))}${R(RTD[1], RT(1600, 3200))}${R(RTD[2], RT(3200, 6400))}
      ${R(TKD, '<span class="tk">チケット</span>（壁紙' + TKO + '%オフ or ' + TKP + 'P・1〜3枚）')}${R(CTD, '<span class="tk">バトルコイン増幅チケット</span>（×2か×5・1枚）')}${ZROW}${GROW}</table>
      <p class="note" data-n="sum">全部合わせて${pc(1 / CARE.reduce((a, d) => a + 1 / d, 0))}（何か当たる）</p>
      <p class="note">ルーレットはどちらも50%</p>
      <p class="note">チケットは3枚 ${pc(8)}・2枚 ${pc(3)}・1枚 ${pc(24, 13)}</p>
      <p class="note">チケット1枚で、<b>鍵の壁紙1つを${TKO}%オフ</b>で解放するか、<b>${TKP}P</b>に変えるか、選べるよ（設定の「着せ替え」）</p>
      <p class="note" data-n="ct">バトルコイン増幅チケットは<b>×2か×5</b>（50%ずつ）。TENGERカードバトルの<b>コンピュータとの対戦・決戦調査の前</b>に使うと、勝ったとき（決戦調査は討伐したとき）のバトルコインが×2・×5になるよ（使うとチケットは1枚減って、負けたときは増幅なし。友達バトル・通信対戦では使えないよ）</p>
      <p class="note">ポイント特化ゾーン・激馬熱馬は下の項目を見てね</p>`],
    ['虹', '#7a5ad8', 'ポイント特化ゾーン', `<p>・PUSHを押したとき<b>${pc(ZONE.d)}</b>（1/${ZONE.d}）で突入！（高確ゾーン・幻の馬・神様馬の間は<b>${pc(ZONE.d0)}</b>・1/${ZONE.d0}）</p>
      <p>・スタートは<b>${cm(ZV(0))}P</b></p>
      <p>・<b>「レバーを押し込め！」</b>→ レバーをタップするたびに<b>${Math.round(ZONE.rate * 100)}%</b>で<b>＋${cm(ZONE.add)}P上乗せ</b>（虹色の光）</p>
      <p>・上乗せに失敗（${Math.round((1 - ZONE.rate) * 100)}%）したらそこでおしまい → それまでの合計をGET</p>
      <p>・<b>${ZONE.max}回続けて</b>上乗せすると<b>MAX ${cm(ZV(ZONE.max))}P</b></p>
      <p data-n="zavg" data-v="${Math.round(ZAVG)}">・ゾーン1回の平均は<b>約${cm(Math.round(ZAVG / 100) * 100)}P</b></p>
      <table data-tab="zone">${Array.from({ length: ZONE.max + 1 }, (_, n) => `<tr data-n="${n}"><td>${pc(1 / ZP(n))}</td><td>上乗せ <b>${n}回</b> → <span class="pt">${cm(ZV(n))}P</span>${n === ZONE.max ? '（MAX）' : ''}</td></tr>`).join('')}</table>
      <p class="note">上乗せできる回数は、ゾーンに入ったときに決まっているよ（途中でアプリを閉じても、次に開いたときに合計を受け取れるよ）</p>`],
    ['激', '#d8352c', '激馬熱馬', `<p>・抽選（PUSH・お世話チャレンジの玉）1回ごとに<b>${pc(GEKI.d)}</b>（1/${GEKI.d}）で当選！（いつもの馬・幻の馬・神様馬のどのときも）</p>
      <p data-n="gekiv">・<b>${cm(GEKI.v)}P</b> GET</p>
      <p>・<b>PUSH</b>で当たると、押したとたんに画面が<b>プチュン！</b>→ 真っ暗 → 天国 →「40000P獲得」</p>
      <p>・<b>お世話チャレンジ</b>で当たると、馬バレがプチュン！→「激馬熱馬」→<b>「保留結果を見る」</b>で天国へ</p>
      <p class="note">途中でアプリを閉じても、次に開いたときに受け取れるよ</p>`],
    
    
    
    
    ['撫', '#e86a92', '撫でる → 仲良しハート', `<p>・3回撫でると<b>ハートの抽選</b>（撫でるを開いて閉じるまでで<b>1回</b>）</p>
      <table data-tab="pet">${R(2, 'ハート <b>1個</b>')}${R(5, 'ハート <b>2個</b>')}${R(8, 'ハート <b>3個</b>')}</table>
      <p class="note">残りの17.5%は、ハートが出ないよ</p>
      <p>・<b>時間の制限はない</b>よ。閉じてからまた撫でれば、何回でも抽選できるよ</p><p>・何もしなくても、<b>3分ごとに3個</b>ずつ<b>自動でたまる</b>（自動は<b>7個</b>まで・アプリを閉じている間もたまるよ）</p><p>・続けて<b>5回</b>まで → 5回撫でたら<b>7秒</b>お休み</p>
      <p>・ハート<b>10個</b>で抽選（<b>${pc(4)}</b>・1/4）</p><p>　当たり → <b>ぴょん！</b>お世話トークン<b>×5</b></p><p>　ハズレ → ふぅ〜</p>
      <p>・抽選は<b>お世話トークンが20個未満</b>のときだけ。<b>20個以上</b>（最大の25個も）のときは、ハートが10個たまっても<b>抽選待ち</b> → PUSHを押してトークンが<b>20個を切ったら</b>抽選が始まるよ</p>
      <p class="note">トークンは最大25個まで。25個のときに撫でると「お世話トークンが最大だよ！」と出るよ</p>`],
    ['呼', '#5aa7c4', '呼ぶ', `<p>・「近づいてくる」「振り向く」「甘える」のどれか（${pc(3)}ずつ・1/3）</p><p>・続けて<b>5回</b>まで → 5回呼んだら<b>7秒</b>お休み</p>`],
    ['食', '#e07a3a', 'ご飯', `<p>・エサ・リンゴ・ニンジンから選ぶ</p><p>・<b>今日の好物</b>だと大喜び</p><p>・<b>金のエサ・金のリンゴ・金のニンジン</b>（それぞれ${pc(30)}・1/30）→ 仲良しハート<b>＋3</b></p>`],      
    
    ['掃', '#6aa86a', 'お掃除', `<p>・<b>15分ごと</b>にゴミが<b>5か所</b>に散らばる（片付けるまで次のゴミは出ない）</p><p>・うんちは2分ごとに<b>${pc(7)}</b>（1/7）で出る（アプリを閉じている間も。3個まで）</p><p>・お掃除できるのは<b>ゴミかうんちがあるとき</b>だけ</p><p>・<b>ほうき</b>と<b>ちりとり</b>は、指でつかんで好きな所へ運べるよ</p><p>・ほうきでゴミを押して、ちりとりへ掃き入れよう（1回で全部片付く）</p><p>・<b>金のうんち</b>（うんちの${pc(20)}・1/20）→ 運がついた！<b>高確ゾーン</b>（お世話5回）</p>`],
    
    ['知', '#d9883a', 'お知らせ', `<p>・<b>お世話トークンが25個</b>たまったとき →「お馬さんがお腹が減ってるよ！」</p><p>・アプリを閉じている間に<b>金のうんち</b>をしたとき →「何やらうんが良さそうだ！」</p>
      <p>・設定の<b>「トレーニングセンターのお知らせ」</b>でオン・オフを選べるよ</p><p>・通知がオフのときは、<b>アプリを開いたとき</b>に画面の上でお知らせするよ</p>
      <p class="note">夜11時から朝7時までの分は、朝7時に届くよ</p>`],
    ['★', '#8a62c8', '2分ごとのチャンス', `<p>・<b>高確ゾーン</b> ${pc(50)}（1/50・お世話5回の間当たりやすい）</p>
      <p class="hh">高確ゾーンの間（お世話5回）の当たり</p>
      <table data-tab="high">${[[15, PT(10)], [25, PT(20)], [55, PT(50)], [95, PT(100)], [99, PT(200)], [121, PT(300)], [RTD0[0], RT(800, 1600)], [RTD0[1], RT(1600, 3200)], [RTD0[2], RT(3200, 6400)],
        [TKD0, '<span class="tk">チケット</span>（壁紙' + TKO + '%オフ or ' + TKP + 'P・1〜3枚）'], [ZONE.d0, `<span class="zn">ポイント特化ゾーン</span>（最大${cm(ZV(ZONE.max))}P）`], [GEKI.d, `<span class="gk">激馬熱馬</span>（${cm(GEKI.v)}P）`]]
        .map(([d, html]) => `<tr data-d="${d}" data-x="${HX}"><td>${pc(d, HX)}<small>${HX}/${d}</small></td><td>${html}</td></tr>`).join('')}</table>
      <p class="note">高確ゾーンの間は、バトルコイン増幅チケットは出ないよ</p>`],      
    
    ['替', '#2f8f83', '馬のリセット（次の馬の抽選）', `<p>・お世話（ご飯・お掃除）を<b>${RS.cares}回</b>すると、リセットのタイマーがスタート</p>
      <p>・タイマーが<b>${RS.min}分</b>たつとリセット → 次の馬を抽選</p>
      <p>・<b>幻の馬</b> ${pc(245)}（1/245）・<b>神様馬</b> ${pc(399)}（1/399）がやってくる（それ以外はいつもの馬のまま）</p>
      <p class="note">お世話をしないと馬は変わらないよ（開いているだけでは抽選しないよ）</p>
      <p class="note">お世話の途中はリセットしないよ（終わってから）</p>
      <p class="note">抽選の演出の間も切り替わらないよ（終わってから）</p>`],
    ['降', '#7a4ab0', '幻の馬・神様馬がいる間', `<p>やってくるとフィールドが変わって、お世話の当たりが変わるよ</p>
      <p data-n="draws">・抽選（お世話の後のPUSH）は、<b>幻の馬は最大${RS.draws.maboroshi}回</b>・<b>神様馬は最大${RS.draws.kamisama}回</b>まで。使い切ると帰るよ</p>
      <p>・帰るのは、<b>抽選を使い切ったとき</b>・<b>お世話${RS.cares}回の後${RS.min}分</b>（リセット）・<b>来てから${RS.limit}分</b>（タイムリミット）の一番早いとき</p>
      <p>・左上の「仲良し」の下に「タイムリミット・抽選の回数・切り替わりタイマー」が出るよ</p>
      <p class="hh">🌙 幻の馬</p>
      <table data-tab="maboroshi">${R(15, RT(800, 1600))}${R(30, RT(1600, 3200))}${R(60, RT(3200, 6400))}${ZROW0}${GROW}</table>
      <p class="hh">✨ 神様馬</p>
      <table data-tab="kamisama">${R(8, RT(2000, 4000))}${R(16, RT(5000, 10000))}${R(32, RT(10000, 20000))}${ZROW0}${GROW}</table>
      <p class="note">いる間はこの表だけ（いつものポイント・チケットは出ないよ）</p>`],
    
    ['育', '#b07a46', '育つ・色が変わる', `<p>・お世話<b>50回ごと</b>に大きく育つ（50・100・150・200・250回。250回で一番大きいサイズ）</p><p>・一番大きくなってから<b>400回</b>（全部で650回）で次の色の子に（ブラウン → まだら → ブラック → ホワイト → 肌色）</p>
      <p>・PUSH・お世話チャレンジの<b>抽選の間は育たない</b>よ。抽選が全部終わってから「大きく育ったよ」（音つき）</p>
      <p class="note">次の色の子に変わるのも、抽選が終わってから</p>
      <p>・<b>200回</b>（5段階目の大きさ）になると、<b>「トレーニング」</b>と<b>「レースへ出走する」</b>が解放されるよ</p>`],
    
    ['脚', '#0c6b45', '脚質適性（逃げ・先行・差し・追込）', `<p>・お世話<b>50回ごと</b>に、脚質のメーターが<b>1つ</b>伸びるよ（<b>300回</b>まで・全部で<b>6回</b>。1つの脚質は<b>4つ</b>まで）</p>
      <p>・伸びる脚質は、<b>50回目のお世話</b>で選んだもので決まるよ</p>
      <table data-tab="style">${[['エサ', '逃げ', '1・2枠'], ['リンゴ', '先行', '3・4枠'], ['ニンジン', '差し', '5・6枠'], ['お掃除', '追込', '7・8枠']].map(([a, b, c]) => `<tr data-k="${a}"><td>${a}</td><td><b>${b}</b>（${c}）</td></tr>`).join('')}</table>
      <p>・左上の<b>「脚質適性」</b>を押すと、今のメーターと発動の確率が見られるよ</p>
      <p class="note">その脚質がもう4つのときは、次に選んだ別のお世話で伸びるよ</p>
      <p class="note">脚質はその馬だけのもの。次の色の子に変わると、初めからになるよ。幻の馬・神様馬がいる間は、脚質適性は出ないよ</p>`],
    ['練', '#2f9f6a', 'トレーニング → トレーニングトークン', `<p>・馬が<b>5段階目の大きさ</b>（お世話200回）になると、左下の<b>「トレーニング」</b>が解放されるよ（それまでは🔒）</p>
      <p>・1回押すと<b>トークンの抽選</b></p>
      <table data-tab="train">${R(2, 'トークン <b>1個</b>')}${R(5, 'トークン <b>2個</b>')}${R(8, 'トークン <b>3個</b>')}</table>
      <p class="note">残りの17.5%は、トークンが出ないよ。時間の制限はないから、何回でもできるよ（演出はタップでスキップ）</p>
      <p>・何もしなくても、<b>3分ごとに3個</b>ずつ<b>自動でたまる</b>（自動は<b>9個</b>まで・アプリを閉じている間もたまるよ）</p>
      <p>・トークン<b>10個</b>で抽選（<b>${pc(5)}</b>・1/5）→ 当たると<b>お世話トークン×5</b></p>
      <p>・左上の<b>「仲良し」</b>の欄を押すと、<b>「トレーニング」</b>と入れ替わるよ（⇄ の印）</p>
      <p class="note">抽選は、仲良しハートと同じで、お世話トークンが20個未満のときだけだよ</p>`],
    ['走', '#b3202a', 'レースへ出走する', `<p>・馬が<b>5段階目の大きさ</b>（お世話200回）になると、<b>出走権を6枚</b>もらえるよ。右下の<b>「レースへ出走する」</b>から、1枚で1レース走れるよ</p>
      <table data-tab="race">${[['暁の蹄賞', 5000], ['疾風カップ', 5000], ['雲海ステークス', 5000], ['銀翼記念', 10000], ['天空王冠', 15000], ['TENGERグランプリ', 20000]].map(([n, v], i) => `<tr data-v="${v}"><td>第${i + 1}戦</td><td>${n}　<span class="pt">${cm(v)}P</span></td></tr>`).join('')}</table>
      <p>・<b>1着</b>になるとポイントGET！（同着も1着だよ）</p>
      <p>・「抽選する」で枠番が決まる → 出走表 → 「出走する」でスタート</p>
      <p>・次の色の子に変わると、出走権もレースも<b>初めから</b>になるよ（残った出走権は持ち越せないよ）</p>
      <p class="note">途中で戻っても、出走権は減らないよ。もう一度「レースへ出走する」を押すと、続きが見られるよ</p>
      <p class="note">レースの馬の名前と毛の色は、トレーニングセンターの馬と同じだよ</p>
      <p class="note">アプリの中だけの遊びのレースだよ（本物の競馬とは関係ないよ）</p>`],
    
    ['応', '#c8551a', 'レース中の「応援する！」', `<p>・レース中に<b>「応援する！」</b>を押すと、馬に応援が届くよ</p>
      <p>・押せるのは、<b>3つの区間で1回ずつ</b></p>
      <table data-tab="cheer">${[['最初の直線', 4, 8], ['コーナー', 8, 20], ['最後の直線', 20, 24]].map(([n, a, b], i) => `<tr data-a="${a}" data-b="${b}"><td>${i + 1}回目</td><td><b>${n}</b>　${a}〜${b}秒</td></tr>`).join('')}</table>
      <table data-tab="cheerp"><tr data-d="15"><td>${pc(15)}<small>1/15</small></td><td><b>「応援発動！」</b></td></tr><tr data-d="3"><td>${pc(3)}<small>1/3</small></td><td>発動したら、さらに抽選 → <b>逆転の1着</b></td></tr></table>
      <p class="note">もう1着に決まっているレースは、応援してもそのまま1着だよ（ポイントは同じ）</p>
      <p class="note">「結果へ」で飛ばすと、残りの区間の応援はできないよ</p>`],
    ['枠', '#2f5fc0', '枠番抽選の「発動」', `<p>・枠番を引くときに、下の3つを一緒に抽選するよ。<b>発動した脚質</b>と<b>引いた枠</b>が合ったら大チャンス！</p>
      <p class="hh">本気スイッチ（仲良しハート10個を達成した回数）</p>
      <table data-tab="bond">${[[10, 6], [20, 4], [30, 2]].map(([n, d]) => `<tr data-n="${n}" data-d="${d}"><td>${n}回</td><td>発動 <b>${pc(d)}</b>（1/${d}）</td></tr>`).join('')}</table>
      <p>　発動 → 4つの脚質のどれかが強くなる → 枠が合えば<b>1着確定</b></p>
      <p class="hh">努力スイッチ（トレーニングトークン10個を達成した回数）</p>
      <table data-tab="effort">${[[5, 5], [10, 4], [15, 3]].map(([n, d]) => `<tr data-n="${n}" data-d="${d}"><td>${n}回</td><td>発動 <b>${pc(d)}</b>（1/${d}）</td></tr>`).join('')}</table>
      <p>　発動 → <b>一番メーターが高い脚質</b>が強くなる → 枠が合えば<b>1着確定</b></p>
      <p class="hh">脚質メーター（引いた枠の脚質）</p>
      <table data-tab="meter">${[[1, 10, 3], [2, 8, 3], [3, 6, 2], [4, 4, 2]].map(([n, d, w]) => `<tr data-n="${n}" data-d="${d}" data-w="${w}"><td>${n}つ</td><td>発動 <b>1/${d}</b> → 1着確定 <b>1/${w}</b></td></tr>`).join('')}</table>
      <p>・脚質と枠が合って1着が決まると、<b>特別な走り方</b>が見られるよ（脚質ごとに<b>5種類</b>・全部で<b>20種類</b>）</p>
      <p class="note">発動しなくても、枠が合わなくても、普通に1着になるチャンスはあるよ（16頭のレース）</p>
      <p>・達成した回数と、次のスイッチまであと何回かは、左上の<b>「仲良し回数」「トレーニング回数」</b>のカウンターで見られるよ</p>
      <p class="note">回数は、その馬の分だけ数えるよ（次の色の子に変わると0から）</p>`],
    
    ['戦', '#0e7a55', '馬バトル（友達・通信対戦）', `<p>・「レースへ出走する」→ <b>「馬バトル」</b>で、友達やネットの相手の馬と競走できるよ（馬が<b>5段階目の大きさ</b>の時）</p>
      <p>・2頭が<b>同じ16頭のレース</b>に出て、<b>先にゴールした方の勝ち</b></p>
      <p>・育てた<b>脚質メーター</b>と<b>本気スイッチ・努力スイッチ</b>は、そのまま引き継ぐよ</p>
      <p>・<b>出走権は使わない</b>よ。何回でも遊べる</p>
      <table data-tab="duel"><tr><td>友達と</td><td>近くのiPhoneと<b>部屋番号（4桁）</b>で</td></tr><tr data-tk="5"><td>すぐ対戦</td><td>ネットの誰かと。勝つと<b>お世話トークン5個チケット×1枚</b></td></tr><tr><td>番号</td><td>離れた友達と<b>番号（6桁）</b>で</td></tr></table>
      <p>・応援は<b>最初の直線</b>と<b>コーナー</b>で1回ずつ（<b>2回</b>）</p>
      <p>・チケットは、お世話トークン購入の窓の<b>「使う」</b>で、お世話トークン<b>5個</b>になるよ（好きな時に使える）</p>
      <p class="note">1着確定が1頭だけなら、その馬の勝ち。2頭とも・どちらもなしなら、抽選で決まるよ（応援の逆転もあるよ）</p>
      <p class="note">通信対戦では、馬の名前は相手に出ないよ。友達とのバトルは、ご褒美なしだよ</p>
      <p class="note">レースが始まった後にやめても、勝ち負けはそのまま決まるよ。すぐ対戦のチケットは、次にトレーニングセンターを開いた時に受け取れるよ</p>`],
    ['時', '#4a6aa8', '時間で変わるフィールド', `<p>・朝 7:00〜15:59・夕方 16:00〜18:59・夜 19:00〜6:59</p>`],
    
    ['看', '#a0612a', '牧場の看板', `<p>・上の<b>看板</b>を押すと、<b>牧場の名前</b>を決められるよ（<b>12文字</b>まで・何回でも変えられる）</p><p>・初めは<b>「テンゲル牧場」</b></p>
      <p class="note">名前はこの端末の中だけに残るよ</p>`],
    
    
    ['名', '#c2456f', '馬の名前', `<p>・厩舎の右（柵の前）の<b>看板</b>に、<b>馬の名前</b>が出るよ。看板を押すと、名前を決められるよ（<b>12文字</b>まで）</p><p>・初めは<b>「テンゲルのお馬さん」</b></p>
      <p>・看板の色は、フィールドの朝・夕方・夜と、幻の馬・神様馬が来た時の色に合わせて変わるよ</p>
      <p>・呼ぶ・撫でる・お世話・PUSH・抽選・お世話チャレンジの間は変えられないよ（押しても窓は出ない）</p>
      <p>・馬が切り替わると（次の色の子・幻の馬／神様馬が来る・帰る）<b>「テンゲルのお馬さん」</b>に戻るよ</p>
      <p>・幻の馬・神様馬がいる間は<b>「幻の馬」「神様馬」</b>（変えられない）</p>
      <p class="note">名前はこの端末の中だけに残るよ</p>`],
  ];
  let root = null, inner = null, body = null, t0 = null, withDrop = false;
  
  const dropReady = () => { try { return !!(typeof window !== 'undefined' && window.TCDrop && window.TCDrop.ready()); } catch (e) { return false; } };
  function build(el) {
    if (!document.getElementById('tcg-css')) { const st = document.createElement('style'); st.id = 'tcg-css'; st.textContent = CSS; document.head.appendChild(st); }
    root = document.createElement('div'); root.id = 'tcg'; withDrop = dropReady();
    root.innerHTML = `<div class="bk"></div><div class="sh"><div class="hd"><b>トレーニングセンターの説明書</b><div class="x">✕</div></div><div class="bd"><div class="in">` +
      SEC.filter(s => withDrop || s[2] !== DP.name).map(([ic, col, tt, html]) => `<div class="sec"><h3><i style="background:${col}">${ic}</i>${tt}</h3>${html}</div>`).join('') + `</div></div></div>`;
    el.appendChild(root); inner = root.querySelector('.in'); body = root.querySelector('.bd');
    
    
    
    
    const shut = () => { if (performance.now() - openedAt >= GUARD * 1000) close(true); };
    root.querySelector('.x').addEventListener('click', shut);
    root.querySelector('.bk').addEventListener('click', shut);
    body.style.overflowY = 'auto';
  }
  let anim = null, onClose = null, openedAt = -1e9;
  const GUARD = 0.45;                  
  function tween(a, b, dur, done) {           
    if (anim) cancelAnimationFrame(anim); const t0 = performance.now();
    const f = () => { const u = Math.min(1, (performance.now() - t0) / (dur * 1000)); set(a + (b - a) * u); if (u < 1) anim = requestAnimationFrame(f); else { anim = null; if (done) done(); } };
    anim = requestAnimationFrame(f);
  }
  function open(el, opt) {
    if (root && withDrop !== dropReady()) { root.remove(); root = null; }      
    if (!root) build(el); root.style.display = 'flex'; openedAt = performance.now();
    if (opt && opt.anim) { onClose = opt.onClose || null; body.scrollTop = 0; set(0.001); tween(0, 1, 0.35); } else set(1);
  }
  function set(k) {                    
    if (!root) return; const e = 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
    root.querySelector('.sh').style.transform = `translateY(${(1 - e) * 105}%)`; root.querySelector('.bk').style.opacity = String(e);
    root.style.display = k <= 0.001 ? 'none' : 'flex';
  }
  function scroll(f) { if (body) body.scrollTop = Math.max(0, Math.min(1, f)) * (body.scrollHeight - body.clientHeight); }
  function close(a) { if (a && root && root.style.display !== 'none') tween(1, 0, 0.3, () => { if (onClose) { const f = onClose; onClose = null; f(); } }); else set(0); }
  function isOpen() { return !!root && root.style.display !== 'none'; }
  return { open, set, scroll, close, isOpen, GUARD, get el() { return root; } };
})();

;















const TCFX = (() => {
  const W = 390, H = 614, TAU = Math.PI * 2;
  const AP = p => (typeof window.TC_ASSET === 'function' ? window.TC_ASSET(p) : p);
  const SANS = '"Hiragino Sans", "BIZ UDPGothic", "Noto Sans CJK JP", sans-serif', SERIF = '"Hiragino Mincho ProN", "Noto Serif CJK JP", serif';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const smoother = x => { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
  const backOut = x => { x = clamp(x, 0, 1); const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const easeOut = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const mod = (x, m) => ((x % m) + m) % m;
  function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  const IMC = {};
  
  const img = s => IMC[s] || (IMC[s] = new Promise(ok => { const i = new Image(); i.decoding = 'async'; i.onload = () => { if (i.decode) i.decode().then(() => ok(i), () => ok(i)); else ok(i); }; i.onerror = () => ok(null); i.src = AP(s); }));
  
  
  
  const SPR = new Map(), SPRMAX = 12e6; let SPRPX = 0;      
  function spr(key, w, h, paint) {
    let c = SPR.get(key);
    if (c) { SPR.delete(key); SPR.set(key, c); return c; }      
    c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
    const q = c.getContext('2d'), g0 = g; g = q;      
    try { paint(q, c.width, c.height); } finally { g = g0; }
    SPR.set(key, c); SPRPX += c.width * c.height;
    for (const [k2, c2] of SPR) {      
      if ((SPR.size <= 48 && SPRPX <= SPRMAX) || k2 === key) break;
      SPR.delete(k2); SPRPX -= c2.width * c2.height; c2.width = c2.height = 0;
    }
    return c;
  }
  
  function glowDot(rgb, stops, rgb1) {
    return spr('dot|' + rgb + '|' + (rgb1 || '') + '|' + stops.join(','), 64, 64, (q, w) => {
      const r = w / 2, gr = q.createRadialGradient(r, r, 0, r, r, r);
      stops.forEach(([t, a], i) => gr.addColorStop(t, `rgba(${i === stops.length - 1 && rgb1 ? rgb1 : rgb},${a})`));
      q.fillStyle = gr; q.fillRect(0, 0, w, w);
    });
  }
  let COVER = false;
  
  
  
  
  
  let CURT = 0;
  let g = null, PX = 1;
  function poly(pts, fill) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fillStyle = fill; g.fill(); }
  function line(x0, y0, x1, y1, col, lw) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  function label(txt, x, y, size, fill, edge, ew, font) {
    g.font = `900 ${size}px ${font || SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (edge) { g.lineJoin = 'round'; g.lineWidth = ew; g.strokeStyle = edge; g.strokeText(txt, x, y); }
    g.fillStyle = fill; g.fillText(txt, x, y);
  }
  
  
  const LSEEN = new Set();
  function labelS(txt, x, y, size, fill, edge, ew, font) {
    const m = g.getTransform(), sc = Math.hypot(m.a, m.b);
    if (!(sc > 0.01)) return;
    const rs = Math.max(PX * 0.5, Math.pow(2, Math.ceil(Math.log2(sc) * 4 - 1e-6) / 4)), key = ['lbl', txt, size, fill, edge || '', edge ? ew : 0, font || '', Math.round(rs * 1000)].join('|');
    let w = 0, h = 0;
    if (!SPR.has(key)) {
      if (!LSEEN.has(key)) { if (LSEEN.size > 400) LSEEN.clear(); LSEEN.add(key); label(txt, x, y, size, fill, edge, ew, font); return; }
      g.font = `900 ${size}px ${font || SANS}`; w = g.measureText(txt).width + (edge ? ew : 0) + 8; h = size * 1.7 + (edge ? ew : 0) + 8;
    }
    const c = spr(key, w * rs, h * rs, q => { q.scale(rs, rs); q.translate(w / 2, h / 2); label(txt, 0, 0, size, fill, edge, ew, font); });
    if (!c.lw) { c.lw = w; c.lh = h; }
    g.drawImage(c, x - c.lw / 2, y - c.lh / 2, c.lw, c.lh);
  }
  
  function play(cv, o, draw, sound) {
    return new Promise(done => {
      const q = cv.getContext('2d'); const st = { t0: performance.now(), tap: null, end: null, closeAt: null, last: 0 };
      const now = () => (performance.now() - st.t0) / 1000;
      const onTap = e => { if (e) { e.preventDefault(); e.stopPropagation(); } st.tapReq = true; };
      cv.classList.add('on'); cv.addEventListener('pointerdown', onTap);
      let raf = 0;
      const fr = () => {
        const u = now();
        if (st.tapReq) { st.tapReq = false; if (st.tap == null && u > (o.tapMin || 0.8)) st.tap = u; else if (st.end != null && u > st.end + 0.6 && st.closeAt == null) st.closeAt = u; }
        if (st.tap == null && u > 30) st.tap = u;                       
        if (st.end != null && st.closeAt == null && u > st.end + 3.0) st.closeAt = u;
        const fade = st.closeAt != null ? 1 - sm((u - st.closeAt) / 0.5) : 1;
        PX = cv.width / W; g = q; g.setTransform(1, 0, 0, 1, 0, 0); if (!(st.opq && fade >= 1 && st.cw === cv.width)) g.clearRect(0, 0, cv.width, cv.height); g.setTransform(PX, 0, 0, PX, 0, 0);      
        g.globalAlpha = fade; const r = draw(u, st); g.globalAlpha = 1; st.opq = !!(r && r.opq); st.cw = cv.width;
        COVER = !!(r && r.cover) && fade >= 1;      
        if (sound) sound(u, st, st.last);
        st.last = u;
        if (r && r.end != null && st.end == null) st.end = r.end;
        if (st.closeAt != null && u > st.closeAt + 0.52) { COVER = false; cv.removeEventListener('pointerdown', onTap); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); cv.classList.remove('on'); done(); return; }
        raf = requestAnimationFrame(fr);
      };
      raf = requestAnimationFrame(fr);
    });
  }
  const se = (o, name, gain, lag) => { try { if (o.se) o.se(name, gain, lag); } catch (e) {   } };
  const DIMR = { morning: 0.42, evening: 0.38, night: 0.26, abyss: 0.26, divine: 0.36 };      

  
  
  
  
  
  
  
  
  const PCH = { dark: 0.82, len: 1.02, calm: 0.4 };      
  
  
  
  
  
  const PV = { R: 2, H: H, OY: (844 - H) / 2, B: 0.3, W: 0.45, Z: 0.62, LY: 422 };      
  function bezier(x1, y1, x2, y2) {      
    const f = (a, b, s) => ((1 - 3 * b + 3 * a) * s + (3 * b - 6 * a)) * s * s + 3 * a * s, d = (a, b, s) => 3 * (1 - 3 * b + 3 * a) * s * s + 2 * (3 * b - 6 * a) * s + 3 * a;
    return x => { if (x <= 0) return 0; if (x >= 1) return 1; let s = x; for (let i = 0; i < 8; i++) { const k = d(x1, x2, s); if (Math.abs(k) < 1e-5) break; s = clamp(s - (f(x1, x2, s) - x) / k, 0, 1); }
      if (Math.abs(f(x1, x2, s) - x) > 1e-4) { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { s = (lo + hi) / 2; if (f(x1, x2, s) < x) lo = s; else hi = s; } } return f(y1, y2, s); };
  }
  const BZ_LINE = bezier(0.55, 0, 0.9, 0.45), BZ_IN = bezier(0.42, 0, 1, 1), BZ_DUST = bezier(0.2, 0.6, 0.4, 1);
  const col4 = c => { c = String(c).trim(); if (c[0] === '#') return [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)).concat(1); const n = (c.match(/[\d.]+/g) || []).map(Number); return [n[0] || 0, n[1] || 0, n[2] || 0, n.length > 3 ? n[3] : 1]; };
  const cssC = c => `rgba(${c[0]},${c[1]},${c[2]},${c[3]})`;
  function stops(gr, L) {                
    const Q = L.map(([p, c]) => [p, col4(c)]);
    for (let i = 0; i + 1 < Q.length; i++) {
      const p0 = Q[i][0], p1 = Q[i + 1][0]; let a = Q[i][1].slice(), b = Q[i + 1][1].slice(); if (!a[3]) a = [b[0], b[1], b[2], 0]; if (!b[3]) b = [a[0], a[1], a[2], 0];
      gr.addColorStop(p0, cssC(a));
      if (a[3] && b[3] && a[3] !== b[3]) for (let k = 1; k < 8; k++) { const f = k / 8, al = a[3] * (1 - f) + b[3] * f; gr.addColorStop(p0 + (p1 - p0) * f, cssC([0, 1, 2].map(j => (a[j] * a[3] * (1 - f) + b[j] * b[3] * f) / al).concat(al))); }
      gr.addColorStop(p1, cssC(b));
    }
    return gr;
  }
  let PCP;                               
  function pcParse() {
    if (PCP !== undefined) return PCP; if (!window.__FX) return null;      
    PCP = null;
    try {
      const A = window.__FX, h = A && A.reveal && A.reveal.sd, e = h && new DOMParser().parseFromString(h, 'text/html').querySelector('.pc'); if (!e) return null;
      const V = (x, k) => x.style.getPropertyValue('--' + k).trim(), N = (x, k) => parseFloat(V(x, k)) || 0, R = PV.R, P = { arcs: [] }, mk = (w, hh) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(hh)); return c; };
      const box = s => [...e.querySelectorAll(s)].map(x => ({ x: N(x, 'x'), y: N(x, 'y'), w: N(x, 'w'), h: N(x, 'h'), c: V(x, 'c'), d: N(x, 'd'), e: N(x, 'd') + N(x, 't') }));
      P.sm = box('.sm i'); P.nz = box('.nz i');
      P.dust = [...e.querySelectorAll('.pcd i')].map(x => ({ x: N(x, 'x'), y: N(x, 'y'), s: N(x, 's'), dx: N(x, 'dx'), dy: N(x, 'dy'), d: N(x, 'd'), t: N(x, 't') }));
      if (!P.nz.length || !P.dust.length) return null;
      
      const c0 = mk(1, 1), q = c0.getContext('2d'), v = L => stops(q.createLinearGradient(0, 0, 0, 844), L), a = 172 * Math.PI / 180, len = (Math.abs(390 * Math.sin(a)) + Math.abs(844 * Math.cos(a))) / 2, ux = Math.sin(a), uy = -Math.cos(a);
      P.p0 = stops(q.createLinearGradient(195 - ux * len, 422 - uy * len, 195 + ux * len, 422 + uy * len), [[0, '#FFFFFF'], [0.45, '#F6FEFF'], [1, '#E6FBFF']]);
      P.pa = v([[0, '#BFF2FF'], [0.32, '#ECFDFF'], [0.5, '#FFFFFF'], [0.68, '#E2FFF4'], [1, '#9CEBFF']]); P.pb = v([[0, '#7FDDFF'], [0.38, '#D5F8FF'], [0.52, '#FFFFFF'], [0.74, '#C9FFC2'], [1, '#6FE08E']]);
      P.p1 = v([[0, '#2F8BFF'], [0.3, '#5CC6FF'], [0.44, '#C6F4FF'], [0.5, '#FFFFFF'], [0.56, '#C6F4FF'], [0.7, '#5CC6FF'], [1, '#2F8BFF']]);
      P.p2 = stops(q.createRadialGradient(0, 0, 0, 0, 0, 1), [[0, '#3E7CFF'], [0.3, '#1A4BE0'], [0.62, '#0B2496'], [1, '#040B3E']]);
      P.p2b = v([[0.38, 'rgba(120,200,255,0)'], [0.47, 'rgba(190,235,255,.85)'], [0.496, '#FFFFFF'], [0.504, '#FFFFFF'], [0.53, 'rgba(190,235,255,.85)'], [0.62, 'rgba(120,200,255,0)']]);
      P.pfx = stops(q.createRadialGradient(0, 0, 0, 0, 0, 1), [[0, '#FFFFFF'], [0.16, '#FFFFFF'], [0.3, 'rgba(214,242,255,.95)'], [0.5, 'rgba(120,190,255,.5)'], [0.7, 'rgba(60,130,255,0)']]);
      P.f1 = stops(q.createRadialGradient(0, 0, 0, 0, 0, 1), [[0, '#FFFFFF'], [0.06, '#FFFFFF'], [0.14, 'rgba(190,225,255,.9)'], [0.38, 'rgba(70,130,255,.45)'], [0.7, 'rgba(40,90,255,0)']]);
      P.f2 = stops(q.createRadialGradient(0, 0, 0, 0, 0, 40 * Math.SQRT2), [[0, '#FFFFFF'], [0.12, '#FFFFFF'], [0.26, 'rgba(170,215,255,.85)'], [0.52, 'rgba(60,120,255,.3)'], [0.72, 'rgba(40,90,255,0)']]);
      P.f3 = stops(q.createLinearGradient(0, -30, 0, 30), [[0, 'rgba(255,255,255,0)'], [0.5, '#FFFFFF'], [1, 'rgba(255,255,255,0)']]);
      P.sm.forEach(b => { b.g = stops(q.createLinearGradient(b.x, 0, b.x + b.w, 0), [[0, 'rgba(255,255,255,0)'], [0.12, b.c], [0.78, b.c], [1, 'rgba(255,255,255,0)']]); });
      
      const pl = mk(R, 3 * R), ql = pl.getContext('2d'); ql.fillStyle = 'rgba(0,30,110,.26)'; ql.fillRect(0, 0, R, R); P.psl = q.createPattern(pl, 'repeat');
      
      const M = 48, ln = mk((390 + 2 * M) * R, (2 + 2 * M) * R), g2 = ln.getContext('2d'), far = 4000;
      [['#2A5CFF', 30], ['#4F96FF', 14], ['#BFE3FF', 6], ['#FFFFFF', 2]].forEach(([c, b]) => { g2.save(); g2.shadowColor = c; g2.shadowBlur = b * R; g2.shadowOffsetX = far; g2.fillStyle = '#000'; g2.fillRect(M * R - far, M * R, 390 * R, 2 * R); g2.restore(); });
      g2.clearRect(M * R, M * R, 390 * R, 2 * R); g2.fillStyle = stops(g2.createLinearGradient(M * R, 0, (M + 390) * R, 0), [[0, 'rgba(150,200,255,.25)'], [0.06, '#D8EEFF'], [0.5, '#FFFFFF'], [0.94, '#D8EEFF'], [1, 'rgba(150,200,255,.25)']]); g2.fillRect(M * R, M * R, 390 * R, 2 * R);
      P.line = { c: ln, M };
      
      P.dot = {}; P.dust.forEach(b => { const k = b.s.toFixed(1); if (P.dot[k]) return; const n = 8, c = mk(2 * n * R, 2 * n * R), g3 = c.getContext('2d'); g3.shadowColor = '#5EA8FF'; g3.shadowBlur = 3 * R; g3.fillStyle = '#D8F0FF'; g3.beginPath(); g3.arc(n * R, n * R, b.s / 2 * R, 0, TAU); g3.fill(); P.dot[k] = c; });
      
      const G = new Map(), T = [mk(1, 1), mk(1, 1)], m = 16;
      e.querySelectorAll('.pca path').forEach(p => {      
        const d = p.getAttribute('d') || '', n = (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number), k = V(p, 'd'); if (n.length < 4) return;
        let r = G.get(k); if (!r) G.set(k, r = { d: N(p, 'd'), e: N(p, 'd') + N(p, 't'), L: [], b: [1e9, 1e9, -1e9, -1e9] });
        let x = n[0], y = n[1]; const b = r.b, inb = () => { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }; inb();
        for (let i = 2; i + 1 < n.length; i += 2) { x += n[i]; y += n[i + 1]; inb(); }
        r.L.push([d, parseFloat(p.style.strokeWidth) || 1.6]);
      });
      G.forEach(r => {
        const x0 = Math.max(-m, Math.floor(r.b[0] / 2 - m)), y0 = Math.max(PV.OY - m, Math.floor(r.b[1] / 2 - m)), w = Math.min(390 + m, Math.ceil(r.b[2] / 2 + m)) - x0, hh = Math.min(PV.OY + PV.H + m, Math.ceil(r.b[3] / 2 + m)) - y0, c = mk(w * R, hh * R);
        T.forEach(z => { z.width = w * R; z.height = hh * R; });
        const g3 = T[0].getContext('2d'); g3.setTransform(R / 2, 0, 0, R / 2, -x0 * R, -y0 * R); g3.strokeStyle = '#F3FBFF'; g3.lineCap = g3.lineJoin = 'round'; r.L.forEach(([d, sw]) => { g3.lineWidth = sw; g3.stroke(new Path2D(d)); });
        [[T[0], T[1], '#CDEFFF', 1.2], [T[1], c, '#3D8DFF', 4]].forEach(([im, to, cl, sg]) => { const g4 = to.getContext('2d'); g4.shadowColor = cl; g4.shadowBlur = sg * 2 * R; g4.drawImage(im, 0, 0); });
        P.arcs.push({ d: r.d, e: r.e, c, x: x0, y: y0, w, h: hh });
      });
      T.forEach(z => { z.width = z.height = 0; });
      PCP = P;
    } catch (er) { PCP = null; }
    return PCP;
  }
  function pcPaint(cv, t) {              
    const P = PCP, q = cv.getContext('2d', { alpha: false }), R = PV.R, on = b => t >= b.d && t < b.e, full = f => { q.fillStyle = f; q.fillRect(0, PV.OY, 390, PV.H); }; if (!P || !q) return;
    q.setTransform(R, 0, 0, R, 0, -PV.OY * R); q.globalAlpha = 1; q.fillStyle = '#000'; q.fillRect(0, PV.OY, 390, PV.H); if (!(t < PCH.len)) return;
    if (t < 0.2) full(P.p0); if (t >= 0.0666 && t < 0.1333) full(P.pa); if (t >= 0.1333 && t < 0.2) full(P.pb);
    P.sm.forEach(b => { if (on(b)) { q.fillStyle = b.g; q.fillRect(b.x, b.y, b.w, b.h); } });
    if (t >= 0.2 && t < PV.B) full(P.p1);
    const f2 = t < PV.W ? 1 : 1 - (t - PV.W) / 0.07;
    if (t >= PV.B - 0.034 && f2 > 0) {
      q.globalAlpha = f2; q.save(); q.translate(195, 422); q.scale(507, 506.4); q.fillStyle = P.p2; q.fillRect(-0.4, -0.7, 0.8, 1.4); q.restore(); full(P.p2b); q.globalAlpha = 1;
    }
    const k = (t - PV.B) / (PV.W + 0.1 - PV.B);
    if (k >= 0 && k < 1) { const s = k < 0.3 ? [1, 1] : k < 0.56 ? [0.74, 0.66] : k < 0.8 ? [1.14, 0.94] : [0.8, 0.14]; q.save(); q.translate(195, PV.LY); q.scale(270 * s[0], 150 * s[1]); q.fillStyle = P.pfx; q.beginPath(); q.arc(0, 0, 1, 0, TAU); q.fill(); q.restore(); }
    P.nz.forEach(b => { if (on(b)) { q.fillStyle = b.c; q.fillRect(b.x, b.y, b.w, b.h); } });
    if (t < PV.W + 0.07) { q.save(); q.setTransform(1, 0, 0, 1, 0, -PV.OY * R); q.fillStyle = P.psl; q.fillRect(0, PV.OY * R, 390 * R, PV.H * R); q.restore(); }
    const u = t - PV.W;
    if (t >= 0.266 && t < PV.Z + 0.18) { const sx = 1 - BZ_LINE((t - PV.Z) / 0.18), L = P.line; if (sx > 0.001) { q.save(); q.globalAlpha = u >= 0 && u < 0.201 && (u % 0.067) >= 0.0335 ? 0.62 : 1; q.translate(195, PV.LY); q.scale(sx, 1); q.drawImage(L.c, -195 - L.M, -1 - L.M, 390 + 2 * L.M, 2 + 2 * L.M); q.restore(); } }
    if (u >= 0 && t < PV.Z + 0.25) {
      const p = clamp((t - PV.Z - 0.08) / 0.26, 0, 1), s = p < 0.55 ? 1 - 0.6 * BZ_IN(p / 0.55) : 0.4 * (1 - BZ_IN((p - 0.55) / 0.45)), o = 1 - BZ_IN(p);
      if (s > 0.002 && o > 0.002) {
        q.save(); q.translate(195, PV.LY); q.scale(s, s);
        q.save(); q.globalAlpha = o * (u < 0.268 && (u % 0.067) >= 0.0335 ? 0.72 : 1); q.scale(210, 10); q.fillStyle = P.f1; q.beginPath(); q.arc(0, 0, 1, 0, TAU); q.fill(); q.restore();
        q.globalAlpha = o; q.fillStyle = P.f2; q.beginPath(); q.arc(0, 0, 40, 0, TAU); q.fill(); q.fillStyle = P.f3; q.fillRect(-1, -30, 2, 60); q.restore();
      }
    }
    P.arcs.forEach(b => { if (on(b)) q.drawImage(b.c, b.x, b.y, b.w, b.h); });
    P.dust.forEach(b => { const v = (t - b.d) / b.t; if (v < 0 || v >= 1) return; const e = BZ_DUST(v); q.globalAlpha = 1 - e; q.drawImage(P.dot[b.s.toFixed(1)], b.x + b.dx * e - 8, b.y + b.dy * e - 8, 16, 16); }); q.globalAlpha = 1;
  }
  let PCV = null, PCW = false;           
  function pcSheet() { if (!PCV || PCV.isConnected) { PCV = document.createElement('canvas'); PCV.width = 390 * PV.R; PCV.height = PV.H * PV.R; PCV.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block'; } return PCV; }
  
  async function pcWarm(cv) {
    const st = cv && cv.parentNode; if (PCW || !st || pcCalm() || !pcParse()) return; PCW = true;
    const c = pcSheet(), el = document.createElement('div'); el.className = 'tcpw'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;opacity:0.01;pointer-events:none';
    el.appendChild(c); st.insertBefore(el, st.firstChild); for (const t of [0.02, 0.15, 0.25, 0.4, 0.5, 0.7]) { pcPaint(c, t); await tick(); } el.remove();
    for (const f of tkArts()) { const g0 = g; PX = cv.width / W; try { f(); } catch (e) {   } finally { g = g0; } await tick(); }      
  }
  const pcCalm = () => { try { return !!(window.TengelFx && window.TengelFx.calm && window.TengelFx.calm()); } catch (er) { return false; } };
  function pcOpen(cv, under) {         
    const st = cv.parentNode, calm = pcCalm(), h = calm ? null : pcParse(), el = document.createElement('div'), pc = { el, t0: 0, calm: !h, dark: h ? PCH.dark : PCH.calm };
    el.className = 'tcpc'; el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#000;pointer-events:none';
    let c = null; if (h) { c = pcSheet(); pcPaint(c, 0); el.appendChild(c); }
    st.insertBefore(el, under ? cv : cv.nextSibling); CURT++; pc.t0 = performance.now();
    if (c) { const f = () => { if (pc.gone) return; const t = (performance.now() - pc.t0) / 1000; pcPaint(c, t); if (t < PCH.len) requestAnimationFrame(f); }; requestAnimationFrame(f); }
    return pc;
  }
  function pcClose(pc, fade) {         
    if (!pc || !pc.el || pc.gone) return; pc.gone = true; CURT = Math.max(0, CURT - 1); const el = pc.el;
    if (!(fade > 0)) { el.remove(); return; }
    el.style.transition = `opacity ${fade}s linear`; el.style.opacity = '0'; setTimeout(() => el.remove(), fade * 1000 + 80);
  }
  const tick = () => new Promise(ok => requestAnimationFrame(ok));
  const until = ms => new Promise(ok => { const f = () => (performance.now() >= ms ? ok() : requestAnimationFrame(f)); f(); });
  
  async function puchun(cv, o) {
    o = o || {}; const pc = pcOpen(cv, !!o.under); if (!pc.calm) se(o, 'sfx_sdp4.m4a', PCH_GAIN, 0);
    await until(pc.t0 + pc.dark * 1000); setTimeout(() => pcClose(pc, 0.2), Math.max(0, (o.keep || 0) * 1000));
    return pc;
  }
  
  
  
  
  
  
  const PCH_GAIN = 0.85, BIG_GAIN = 0.5;      

  
  
  
  
  
  
  
  
  
  
  
  
  const BOOM = { src: 'tc_rt_boom.mp4', se: 'tc_se_boom.m4a', gain: 0.75, len: 2.6, telop: 0.6, late: 0.9, rise: 1.1, wait: 0.5 };
  function bmOpen(cv) {                 
    const st = cv.parentNode, el = document.createElement('div'), v = document.createElement('video'), bm = { el, v, dead: false, woke: false, tried: false, seen: false, off: false, gone: false };
    el.className = 'tcbm'; el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#060302;pointer-events:none;opacity:0';
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto'; v.loop = false;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;display:block;background:#060302';
    v.addEventListener('error', () => { bm.dead = true; });
    try { v.src = AP(BOOM.src); v.load(); } catch (e) { bm.dead = true; }
    el.appendChild(v); st.insertBefore(el, cv);
    return bm;
  }
  function bmWake(bm) {                 
    if (!bm || bm.woke || bm.dead) return; bm.woke = true;
    try { const q = bm.v.play(); if (q && q.catch) q.catch(() => {}); bm.v.pause(); } catch (e) {   }
  }
  function bmGo(bm) {                   
    if (!bm || bm.dead || bm.gone) return false;
    try { bm.v.currentTime = 0; } catch (e) {   }
    let q = null; try { q = bm.v.play(); } catch (e) { bm.dead = true; return false; }
    if (q && q.catch) q.catch(() => { bm.dead = true; });
    bm.el.style.opacity = '1'; return true;
  }
  const bmMoving = bm => !!bm && !bm.dead && bm.v.currentTime > 0.02;      
  function bmClose(bm) {
    if (!bm || bm.gone) return; bm.gone = true;
    try { bm.v.pause(); bm.v.removeAttribute('src'); bm.v.load(); } catch (e) {   }
    bm.el.remove();
  }

  
  const RT_STYLE = {
    normal: { glow: [255, 196, 92], hglow: null, chev: ['#e0434a', '#bf2f36', '#fff1d6'], n: 1, star: ['#f6d36e', '#d9a43c'], gem: '#d8333a', tap: ['#d23b30', '#b52f27', '#f0c25a'], card: ['#22603a', '#1a4f2f', '#f0c25a', '#c8922f'], conf: ['#f3c55a', '#d8333a', '#2f7a46', '#fff1c9'], line: 'rgba(255,248,230,0.55)' },
    maboroshi: { glow: [176, 98, 245], hglow: [440, 380], eye: [651.4, 286, 190, 120, 255], chev: ['#f3ecfa', '#cdb8e2', '#9a4fc8'], n: 2, star: ['#f2f0f6', '#a9a3b8'], gem: null, tap: ['#9a33bf', '#7f2a9f', '#e6e1ee'], card: ['#8e2db2', '#74229a', '#ebe7f2', '#a9a3b8'], conf: ['#d9b3f0', '#a63cc9', '#f0edf6', '#7f2a9f'], line: 'rgba(255,250,255,0.6)' },
    kamisama: { glow: [255, 212, 118], hglow: [440, 380], eye: [641, 271.9, 255, 206, 96], chev: ['#ffd85e', '#e3a83a', '#fff4cf'], n: 2, star: ['#f8d672', '#d4a03a'], gem: null, tap: ['#cd3030', '#ad2626', '#f3c95e'], card: ['#c93030', '#a82626', '#f3c95e', '#c8922f'], conf: ['#f6d06a', '#cd3030', '#fff3cf', '#e6a93a'], line: 'rgba(255,248,230,0.55)' },
  };
  const K = H / 1536, OX = (W - 1024 * K) / 2;            
  
  
  
  const PTR_K = { normal: 1.2 };
  let GEO = null;
  async function rtLoad(th) {
    if (!GEO) { try { GEO = await fetch(AP('tc_rt_geom.json')).then(r => r.json()); } catch (e) { GEO = null; } }
    
    
    const I = {}; await Promise.all(['plate', 'knob', 'stick', 'ptr'].map(async p => { I[p] = await img(`rt_${th}_${p}2.webp`) || await img(`rt_${th}_${p}.webp`); }));
    return I;
  }
  
  
  function drawEye(r, u) {
    const e = RT_STYLE[r.th].eye; if (!e) return;
    const [ex, ey, cr, cg, cb] = e, k = 0.5 + 0.5 * Math.sin(TAU * u / 2.4 - 1.2), R = 38 + 10 * k;
    
    g.save(); g.globalCompositeOperation = 'lighter'; const a0 = g.globalAlpha;
    g.globalAlpha = a0 * (0.3 + 0.3 * k); g.drawImage(glowDot(`${cr},${cg},${cb}`, [[0, 1], [0.4, 0.42], [1, 0]]), ex - R, ey - R, R * 2, R * 2);
    g.globalAlpha = a0 * (0.35 + 0.45 * k);
    const ln = spr('eyeln', 256, 8, (q, w, h) => { const lg = q.createLinearGradient(0, 0, w, 0); lg.addColorStop(0, 'rgba(255,252,240,0)'); lg.addColorStop(0.5, 'rgba(255,252,240,0.9)'); lg.addColorStop(1, 'rgba(255,252,240,0)'); q.fillStyle = lg; q.fillRect(0, 0, w, h); });
    for (const [dx, dy] of [[36 + 18 * k, 0], [0, 22 + 12 * k]]) {      
      const L = Math.hypot(dx, dy); g.save(); g.translate(ex, ey); g.rotate(Math.atan2(dy, dx)); g.drawImage(ln, -L, -0.85, 2 * L, 1.7); g.restore();
    }
    g.restore();
  }
  function rtAngle(r, u) {
    const off = (hash(r.a + r.b + r.win) - 0.5) * 0.9, fin = r.win * Math.PI + off;
    if (r.S0 == null || u < r.S0) return 0;
    const p = clamp((u - r.S0) / (r.S1 - r.S0), 0, 1), e = 1 - Math.pow(1 - p, 2.5);
    const turns = 2 + mod(fin, TAU) / TAU; return fin - turns * TAU * (1 - e);
  }
  function leverK(r, u) {
    let down = 0; const HIT = r.HIT;
    if (HIT != null && u >= HIT && u < HIT + 0.09) down = sm((u - HIT) / 0.09);
    else if (HIT != null && u >= HIT + 0.09) { const v = u - HIT - 0.09; down = Math.max(-0.3, Math.exp(-v * 7) * Math.cos(v * 14)); }
    const th = 1.1 * down; return { c: Math.cos(th), s: Math.sin(th) };
  }
  function drawSprite(im, P, sx, sy, ax, ay) { if (!im) return; g.save(); g.translate(ax, ay); g.scale(sx, sy); g.drawImage(im, P.x - ax, P.y - ay, P.w, P.h); g.restore(); }
  function drawLever(r, I, Gm, u) {
    const L = leverK(r, u), [px, py] = Gm.pivot, [kx, ky] = Gm.knob;
    drawSprite(I.stick, Gm.parts.stick, 1 + 0.1 * L.s, Math.max(0.35, L.c), px, py);
    const nx = px + (kx - px) * L.c, ny = py + (ky - py) * L.c, ks = 1 + 0.16 * L.s;
    if (!I.knob) return;
    const P = Gm.parts.knob; g.save(); g.translate(nx, ny); g.scale(ks, ks); g.drawImage(I.knob, P.x - kx, P.y - ky, P.w, P.h); g.restore();
    if (r.HIT != null && u > r.HIT && u < r.HIT + 0.3) {
      const q = (u - r.HIT) / 0.3, R = Gm.knob[2] * ks; g.save(); g.globalAlpha *= 1 - q; g.lineCap = 'round';
      for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, r0 = R + 18 + 22 * q; line(nx + Math.cos(a) * r0, ny + Math.sin(a) * r0, nx + Math.cos(a) * (r0 + 26), ny + Math.sin(a) * (r0 + 26), '#fff3c4', 7); }
      g.restore();
    }
  }
  function drawFace(r, Gm, ang, glowK) {
    const st = RT_STYLE[r.th], [cx, cy] = Gm.c, R = Gm.r;
    g.save(); g.translate(cx, cy);
    g.save(); g.beginPath(); g.arc(0, 0, R + 2, 0, TAU); g.clip();
    g.save(); g.rotate(ang);
    const N = 18;
    for (let i = 0; i < 2; i++) {
      const a0 = -Math.PI + i * Math.PI, cols = Gm.face[i];
      for (let j = 0; j < N; j++) { const s0 = a0 + j * Math.PI / N, s1 = s0 + Math.PI / N; g.fillStyle = cols[j % 2]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R + 4, s0 - 0.002, s1 + 0.002); g.closePath(); g.fill(); }
      for (let j = 1; j < N; j++) { const s = a0 + j * Math.PI / N; line(0, 0, Math.cos(s) * (R + 4), Math.sin(s) * (R + 4), j % 2 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.07)', 1.4); }
      if (i === r.win && glowK > 0) { g.save(); g.globalAlpha *= 0.32 * glowK; g.fillStyle = '#fffbe8'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R + 4, a0, a0 + Math.PI); g.closePath(); g.fill(); g.restore(); }
    }
    line(-R - 4, 0, R + 4, 0, st.line, 5); line(-R - 4, 2.5, R + 4, 2.5, 'rgba(0,0,0,0.12)', 2);
    g.restore();
    g.drawImage(faceShade(R), -R - 4, -R - 4, 2 * R + 8, 2 * R + 8);      
    g.restore();
    for (let i = 0; i < 2; i++) {                 
      const phi = -Math.PI / 2 + i * Math.PI + ang, v = Math.abs(Math.sin(phi));
      const d = R * (0.57 + 0.07 * (1 - v)); let fs = R * 0.37 * (0.68 + 0.32 * v);
      const x = Math.cos(phi) * d, y = Math.sin(phi) * d, txt = (i ? r.b : r.a) + 'P';
      g.font = `900 ${fs}px ${SERIF}`; const tw = g.measureText(txt).width, mw = R * 1.36; if (tw > mw) fs *= mw / tw;
      faceNum(txt, x, y, fs, Gm.edge, R);
    }
    g.save(); g.rotate(ang);                       
    const Ro = R * 0.27, Ri = R * 0.1;
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 4, al = a - Math.PI / 8, ar = a + Math.PI / 8;
      const T = [Math.cos(a) * Ro, Math.sin(a) * Ro], Lp = [Math.cos(al) * Ri, Math.sin(al) * Ri], Rp = [Math.cos(ar) * Ri, Math.sin(ar) * Ri];
      poly([[0, 0], Lp, T], st.star[0]); poly([[0, 0], T, Rp], st.star[1]);
    }
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + Math.PI / 8 + i * Math.PI / 4, al = a - Math.PI / 8, ar = a + Math.PI / 8, r2 = Ro * 0.55;
      poly([[0, 0], [Math.cos(al) * Ri, Math.sin(al) * Ri], [Math.cos(a) * r2, Math.sin(a) * r2]], st.star[1]); poly([[0, 0], [Math.cos(a) * r2, Math.sin(a) * r2], [Math.cos(ar) * Ri, Math.sin(ar) * Ri]], st.star[0]);
    }
    if (st.gem) { const q = Ri * 0.85; poly([[0, -q], [q * 0.8, 0], [0, q], [-q * 0.8, 0]], st.gem); poly([[0, -q], [q * 0.8, 0], [0, 0]], 'rgba(255,255,255,0.28)'); }
    g.restore();
    g.restore();
  }
  function faceShade(R) {                                  
    return spr('rtsh|' + Math.round(R), 512, 512, (q, w) => {
      const k = w / (2 * R + 8), m = w / 2, sh = q.createRadialGradient(m, m, R * 0.25 * k, m, m, (R + 2) * k);
      sh.addColorStop(0, 'rgba(255,250,235,0.07)'); sh.addColorStop(0.72, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(40,15,0,0.26)');
      q.fillStyle = sh; q.fillRect(0, 0, w, w);
    });
  }
  
  const NUMW = new Map();
  function faceNum(txt, x, y, fs, edge, R) {
    const qs = Math.max(0.2, K * PX), F = Math.round(R * 0.37), key = ['rtnum', txt, edge, F, Math.round(qs * 100)].join('|');
    let wh = NUMW.get(key);
    if (!wh) { g.font = `900 ${F}px ${SERIF}`; wh = [g.measureText(txt).width + F * 0.22 + 44, F * 1.8 + 44]; NUMW.set(key, wh); if (NUMW.size > 64) NUMW.delete(NUMW.keys().next().value); }
    const [pw, ph] = wh, im = spr(key, pw * qs, ph * qs, q => {
      q.scale(qs, qs); q.translate(pw / 2, ph / 2);
      q.save(); q.shadowColor = 'rgba(0,0,0,0.35)'; q.shadowOffsetY = 5 * qs; q.shadowBlur = 6 * qs;
      label(txt, 0, 0, F, '#fff4dc', edge, F * 0.22, SERIF); q.restore();
      label(txt, 0, 0, F, '#fff6e4', edge, F * 0.15, SERIF);
    });
    const k = fs / F; g.drawImage(im, x - pw / 2 * k, y - ph / 2 * k, pw * k, ph * k);
  }
  
  function drawGlow(r, Gm, u) {
    const st = RT_STYLE[r.th], [cx, cy] = Gm.c, R = Gm.r * 1.22, [cr, cg, cb] = st.glow, key = st.glow.join(',') + '|' + Math.round(R), c = `${cr},${cg},${cb}`;
    const core = spr('rtcore|' + key, 256, 256, (q, w) => {
      const m = w / 2, k = w / (R * 3.2), rg = q.createRadialGradient(m, m, R * 0.3 * k, m, m, R * 1.55 * k);
      rg.addColorStop(0, `rgba(${c},0.42)`); rg.addColorStop(0.5, `rgba(${c},0.2)`); rg.addColorStop(1, `rgba(${c},0)`); q.fillStyle = rg; q.fillRect(0, 0, w, w);
    });
    g.drawImage(core, cx - R * 1.6, cy - R * 1.6, R * 3.2, R * 3.2);
    const rays = spr('rtrays|' + key, 512, 512, (q, w) => {
      const k = w / (R * 3.4); q.translate(w / 2, w / 2); q.scale(k, k);
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16, ww = 0.07, lg = q.createRadialGradient(0, 0, R * 0.8, 0, 0, R * 1.7);
        lg.addColorStop(0, `rgba(${c},0.10)`); lg.addColorStop(1, `rgba(${c},0)`);
        q.fillStyle = lg; q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, R * 1.7, a - ww, a + ww); q.closePath(); q.fill();
      }
    });
    g.save(); g.translate(cx, cy); g.rotate(0.04 * u); g.drawImage(rays, -R * 1.7, -R * 1.7, R * 3.4, R * 3.4); g.restore();
    if (st.hglow) {
      const [hx, hy] = st.hglow, hr = 400;
      const hi = spr('rthg|' + c, 256, 256, (q, w) => { const m = w / 2, k = w / (hr * 2), hg = q.createRadialGradient(m, m, 40 * k, m, m, hr * k); hg.addColorStop(0, `rgba(${c},0.38)`); hg.addColorStop(1, `rgba(${c},0)`); q.fillStyle = hg; q.fillRect(0, 0, w, w); });
      g.drawImage(hi, hx - hr, hy - hr, hr * 2, hr * 2);
    }
  }
  function drawChev(r, Gm, u) {
    const k = sm(u / 0.5) * (r.HIT != null ? 1 - sm((u - r.HIT) / 0.2) : 1); if (k <= 0) return;
    const st = RT_STYLE[r.th], [cx, cy] = Gm.chev, bob = 7 * Math.sin((u - 0.5) * TAU * 1.0);
    g.save(); g.globalAlpha *= k;
    for (let i = 0; i < st.n; i++) {
      const y = cy + bob + (st.n === 2 ? (i - 0.5) * 36 : 0), q = st.n === 2 ? 0.95 : 1.25;
      const [ci, ox, oy, cw, ch] = chevArt(st, q); g.drawImage(ci, cx - ox, y - oy, cw, ch);      
    }
    g.restore();
  }
  function chevArt(st, q) {                               
    const qs = Math.max(0.2, K * PX * 1.05), x0 = -32 * q - 14, y0 = -28 * q - 14, x1 = 32 * q + 14, y1 = 12 * q + 22;
    const im = spr('chev|' + st.chev.join(',') + '|' + q + '|' + Math.round(qs * 100), (x1 - x0) * qs, (y1 - y0) * qs, c2 => {
      c2.scale(qs, qs); c2.translate(-x0, -y0);
      const V = [[-32, -16], [0, 12], [32, -16], [20, -28], [0, -10], [-20, -28]].map(([x, yy]) => [x * q, yy * q]);
      c2.save(); c2.shadowColor = 'rgba(0,0,0,0.3)'; c2.shadowBlur = 6 * qs; c2.shadowOffsetY = 3 * qs;
      c2.beginPath(); V.forEach((p, j) => j ? c2.lineTo(p[0], p[1]) : c2.moveTo(p[0], p[1])); c2.closePath(); c2.fillStyle = st.chev[2]; c2.fill(); c2.restore();
      const S = [[-32, -16], [0, 12], [32, -16], [20, -28], [0, -10], [-20, -28]].map(([x, yy]) => [x * q * 0.78, 2 + yy * q * 0.78]);
      poly([S[0], S[1], S[4], S[5]], st.chev[0]); poly([S[1], S[2], S[3], S[4]], st.chev[1]);
    });
    return [im, -x0, -y0, x1 - x0, y1 - y0];
  }
  function drawTap(r, Gm, u) {
    const k = sm((u - 1.0) / 0.3) * (r.HIT != null ? 1 - sm((u - r.HIT) / 0.15) : 1); if (k <= 0) return;
    const st = RT_STYLE[r.th], cx = Math.min(Gm.chev[0], 856), cy = Gm.chev[1], y = cy - (r.th === 'normal' ? 84 : 108) + 4 * Math.sin((u - 1.0) * 2 * Math.PI * 0.9);
    g.save(); g.globalAlpha *= k; g.translate(cx, y); const s = 1 + 0.03 * Math.sin((u - 1.0) * 5); g.scale(s, s);
    const [im, ox, oy, iw, ih] = rtTapArt(st); g.drawImage(im, -ox, -oy, iw, ih);      
    g.restore();
  }
  function rtTapArt(st) {
    const w = 250, h = 100, c = 22, M = 18, qs = Math.max(0.2, K * PX * 1.05), x0 = -w / 2 - M, y0 = -h / 2 - M, x1 = w / 2 + 8 + M, y1 = h / 2 + 12 + M;
    const im = spr('rttap|' + st.tap.join(',') + '|' + Math.round(qs * 100), (x1 - x0) * qs, (y1 - y0) * qs, q => {
      q.scale(qs, qs); q.translate(-x0, -y0);
      poly([[-w / 2 + 8, -h / 2 + 12], [w / 2 + 8, -h / 2 + 12], [w / 2 + 8, h / 2 + 12], [-w / 2 + 8, h / 2 + 12]], 'rgba(0,0,0,0.25)');
      poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], st.tap[2]);
      poly([[-w / 2 + 7, -h / 2 + 7], [w / 2 - 7, -h / 2 + 7], [w / 2 - 7, 0], [-w / 2 + 7, 0]], st.tap[0]);
      poly([[-w / 2 + 7, 0], [w / 2 - 7, 0], [w / 2 - 7, h / 2 - 7], [-w / 2 + 7, h / 2 - 7]], st.tap[1]);
      poly([[w / 2 - c - 7, -h / 2 + 7], [w / 2 - 7, -h / 2 + 7], [w / 2 - 7, -h / 2 + 7 + c]], 'rgba(255,255,255,0.3)');
      label('タップ', 0, 3, 66, '#fff6e2', '#3a160c', 15);
    });
    return [im, -x0, -y0, x1 - x0, y1 - y0];
  }
  function drawGet(r, Gm, val, k) {
    if (k <= 0) return;
    const st = RT_STYLE[r.th], [x0, y0, x1, y1] = Gm.bottom, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0, s = backOut(k);
    g.save(); g.globalAlpha *= sm(k * 2); g.translate(cx, cy); g.scale(s, s);
    const [im, ox, oy, iw, ih] = getArt(st, val, w, h); g.drawImage(im, -ox, -oy, iw, ih);      
    g.restore();
  }
  function getArt(st, val, w, h) {
    const M = 26, hh = h * 0.42, qs = Math.max(0.2, K * PX * 1.1), X0 = -w / 2 - M, Y0 = Math.min(-hh, -62) - M, X1 = w / 2 + M, Y1 = Math.max(hh + 18, 62) + M;
    const im = spr(['rtget', st.card.join(','), val, Math.round(w), Math.round(h), Math.round(qs * 100)].join('|'), (X1 - X0) * qs, (Y1 - Y0) * qs, q => {
      q.scale(qs, qs); q.translate(-X0, -Y0); getPaint(st, val, w, h);
    });
    return [im, -X0, -Y0, X1 - X0, Y1 - Y0];
  }
  function getPaint(st, val, w, h) {
    const e = 70, hh = h * 0.42;
    for (const sg of [-1, 1]) {
      const xa = sg * (w / 2 - e), xb = sg * (w / 2);
      poly([[xa, -hh + 18], [xb, -hh + 18], [xb - sg * 26, 18], [xb, hh + 18], [xa, hh + 18]], st.card[3]);
      poly([[sg * (w / 2 - e), hh], [sg * (w / 2 - e - 24), hh + 18], [sg * (w / 2 - e), hh + 18]], 'rgba(0,0,0,0.35)');
    }
    const pw = w - 2 * e + 10;
    poly([[-pw / 2 + 10, -hh + 12], [pw / 2 + 10, -hh + 12], [pw / 2 + 10, hh + 12], [-pw / 2 + 10, hh + 12]], 'rgba(0,0,0,0.25)');
    poly([[-pw / 2, -hh], [pw / 2, -hh], [pw / 2, hh], [-pw / 2, hh]], st.card[2]);
    poly([[-pw / 2 + 8, -hh + 8], [pw / 2 - 8, -hh + 8], [pw / 2 - 8, 0], [-pw / 2 + 8, 0]], st.card[0]);
    poly([[-pw / 2 + 8, 0], [pw / 2 - 8, 0], [pw / 2 - 8, hh - 8], [-pw / 2 + 8, hh - 8]], st.card[1]);
    g.font = `900 86px ${SERIF}`; const w1 = g.measureText(val + 'P').width; g.font = `900 58px ${SANS}`; const w2 = g.measureText('GET！！！').width;
    const gap = 16, tot = w1 + gap + w2, sc = Math.min(1, (pw - 50) / tot), xa = -tot / 2;
    g.save(); g.scale(sc, sc);
    label(val + 'P', xa + w1 / 2, 4, 86, '#ffd65c', '#3a1a08', 15, SERIF);
    label('GET！！！', xa + w1 + gap + w2 / 2, 8, 58, '#fff6e2', '#3a1a08', 12);
    g.restore();
  }
  function confetti(cols, t, k, w, h) {
    if (k <= 0) return;
    for (let i = 0; i < 46; i++) {
      const x0 = hash(i) * (w + 76) - 40, sp = 110 + 130 * hash(i + 7), y = -60 + (t * sp + hash(i + 3) * 420) % (h + 104), sw = 36 * Math.sin(t * (1 + hash(i + 5)) + i);
      g.save(); g.globalAlpha *= 0.9 * k; g.translate(x0 + sw, y); g.rotate(t * (1 + 2 * hash(i + 9)) + i);
      poly([[0, -15], [9, 0], [0, 15], [-9, 0]], cols[i % cols.length]); poly([[0, -15], [9, 0], [0, 0]], 'rgba(255,255,255,0.25)');
      g.restore();
    }
  }
  
  
  
  
  
  
  
  
  
  
  
  
  
  const TELOP = { src: 'tc_telop_big.webp', w: 372, ar: 742 / 1110, cx: W / 2, cy: 278, panel: [0.1532, 0.4555, 0.8405, 0.7925], slam: 0.24, z0: 1.9, fade: 0.24, rise: 0.4, num: 0.3, get: 0.55, hold: 1.2, spin: 0.14, sweep: [1.6, 3.2, 0.9] };
  const BIGCONF = ['#ffd65c', '#f6b73c', '#fff4cf', '#e8452e', '#ffe9a8'];
  const comma = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  let TSH = null;                       
  function bigCard(w, h) {
    const [x0, y0, x1, y1] = TELOP.panel, l = -w / 2 + x0 * w - 8, r = -w / 2 + x1 * w + 8, t = -h / 2 + y0 * h - 7, b = -h / 2 + y1 * h + 7;
    poly([[l - 8, t - 8], [r + 8, t - 8], [r + 8, b + 8], [l - 8, b + 8]], '#c8262b'); poly([[l - 3, t - 3], [r + 3, t - 3], [r + 3, b + 3], [l - 3, b + 3]], '#f3c33d'); poly([[l, t], [r, t], [r, b], [l, b]], '#fbe5c1');
    label('大量ポイント', 0, -h / 2 + h * 0.25, 52, '#ffd65c', '#a81818', 12);
  }
  
  const BIGRAYS = [[18, 0.085, 1, 0.42, 560], [9, 0.035, -0.7, 0.34, 620]];
  function bigBg() {
    return spr('bigbg', 512, 512, (q, w) => {
      const m = w / 2, k = w / 940, bg = q.createRadialGradient(m, m, 20 * k, m, m, 470 * k);
      bg.addColorStop(0, 'rgba(255,190,60,0.95)'); bg.addColorStop(0.3, 'rgba(224,82,20,0.85)'); bg.addColorStop(0.62, 'rgba(126,16,10,0.7)'); bg.addColorStop(1, 'rgba(36,4,4,0.5)');
      q.fillStyle = bg; q.beginPath(); q.arc(m, m, 470 * k, 0, TAU); q.fill();
    });
  }
  function bigRays(j) {
    const [n, half, , al, len] = BIGRAYS[j];
    return spr('bigrays|' + j, 768, 768, (q, w) => {
      const k = w / (2 * len); q.translate(w / 2, w / 2); q.scale(k, k);
      const gr = q.createRadialGradient(0, 0, 30, 0, 0, len);
      gr.addColorStop(0, `rgba(255,232,140,${al})`); gr.addColorStop(0.5, `rgba(255,200,90,${al * 0.55})`); gr.addColorStop(1, 'rgba(255,170,60,0)');
      q.fillStyle = gr; q.beginPath();
      for (let i = 0; i < n; i++) { const a = i / n * TAU; q.moveTo(0, 0); q.arc(0, 0, len, a - half, a + half); q.closePath(); }
      q.fill();
    });
  }
  function bigGlow() {
    return spr('bigglow', 256, 256, (q, w) => {
      const m = w / 2, k = w / 500, gl = q.createRadialGradient(m, m, 10 * k, m, m, 250 * k);
      gl.addColorStop(0, 'rgba(255,248,214,0.7)'); gl.addColorStop(0.5, 'rgba(255,214,120,0.34)'); gl.addColorStop(1, 'rgba(255,180,70,0)');
      q.fillStyle = gl; q.fillRect(0, 0, w, w);
    });
  }
  function drawBig(im, v, val, calm, ex) {
    const T = TELOP, cx = T.cx, cy = T.cy, w = T.w, h = w * T.ar, L = ex ? sm((v - ex.late) / ex.rise) : sm(v / (calm ? 0.8 : T.rise)), rot = 0.3 + (calm ? 0 : v * T.spin);
    
    
    g.save(); if (!(ex && ex.clear)) { g.fillStyle = '#060302'; g.fillRect(0, 0, W, H); }
    if (L > 0.001) {
      const a0 = g.globalAlpha;
      g.globalAlpha = a0 * L; g.drawImage(bigBg(), cx - 470, cy - 470, 940, 940);
      g.fillStyle = 'rgba(36,4,4,0.5)'; g.beginPath(); g.rect(0, 0, W, H); g.arc(cx, cy, 470, 0, TAU, true); g.fill('evenodd');
      
      g.globalCompositeOperation = 'lighter';
      BIGRAYS.forEach(([n, half, dir, al, len], j) => { g.save(); g.translate(cx, cy); g.rotate(rot * dir); g.drawImage(bigRays(j), -len, -len, len * 2, len * 2); g.restore(); });
      
      const br = calm ? 1 : 0.92 + 0.08 * Math.sin(TAU * v / 2.6);
      g.globalAlpha = a0 * L * br; g.save(); g.translate(cx, cy); g.scale(1.3, 0.82); g.drawImage(bigGlow(), -250, -250, 500, 500); g.restore();      
      g.globalAlpha = a0;
    }
    g.restore();
    if (!calm) confetti(BIGCONF, Math.max(0, v - 0.2), sm((v - 0.2) / 0.5), W, H);      
    
    const sl = T.slam; let s;
    if (calm) s = 1.04 - 0.04 * sm(v / 0.5);
    else if (v < sl) { const q = v / sl; s = T.z0 - (T.z0 - 1) * q * q; }
    else { const q = clamp((v - sl) / 0.32, 0, 1); s = 1 - 0.06 * Math.sin(Math.PI * q) * (1 - q); }
    if (!calm) { const q = (v - sl) / 0.55; if (q > 0 && q < 1) {      
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,236,170,${0.45 * (1 - q)})`; g.lineWidth = 7 - 5 * q;
      g.beginPath(); g.ellipse(cx, cy, 150 + 230 * easeOut(q), 100 + 150 * easeOut(q), 0, 0, TAU); g.stroke(); g.restore(); } }
    g.save(); g.globalAlpha *= calm ? sm(v / 0.5) : sm(v / T.fade); g.translate(cx, cy); g.scale(s, s);
    if (im) {
      const sw = calm || v < T.sweep[0] ? -1 : mod(v - T.sweep[0], T.sweep[1]) / T.sweep[2];      
      if (sw >= 0 && sw < 1) {
        const pw = Math.max(1, Math.round(w * PX)), ph = Math.max(1, Math.round(h * PX));
        if (!TSH) TSH = document.createElement('canvas');
        if (TSH.width !== pw || TSH.height !== ph) { TSH.width = pw; TSH.height = ph; }
        const q = TSH.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, pw, ph); q.drawImage(im, 0, 0, pw, ph);
        q.globalCompositeOperation = 'source-atop';
        const x = (-0.3 + 1.6 * sw) * pw, bw = 0.15 * pw, gs = q.createLinearGradient(x - bw, 0, x + bw, 0);
        gs.addColorStop(0, 'rgba(255,255,255,0)'); gs.addColorStop(0.5, 'rgba(255,255,236,0.5)'); gs.addColorStop(1, 'rgba(255,255,255,0)');
        q.save(); q.transform(1, 0, -0.35, 1, 0.35 * ph / 2, 0); q.fillStyle = gs; q.fillRect(x - bw, -ph, 2 * bw, 3 * ph); q.restore();
        g.drawImage(TSH, -w / 2, -h / 2, w, h);
      } else g.drawImage(im, -w / 2, -h / 2, w, h);
    } else bigCard(w, h);
    
    const nv = v - T.num;
    if (nv > 0) {
      const [px0, py0, px1, py1] = T.panel, bx = -w / 2 + (px0 + px1) / 2 * w, by = -h / 2 + (py0 + py1) / 2 * h, bw = (px1 - px0) * w, bh = (py1 - py0) * h;
      
      const N = bigNum(comma(val), bw, bh), sc = N.base * (calm ? 1 : 0.6 + 0.4 * backOut(nv / 0.28));
      g.save(); g.globalAlpha *= sm(nv / 0.12); g.translate(bx, by); g.scale(sc, sc); g.drawImage(N.im, N.x0, N.y0, N.w, N.h);      
      g.restore();
    }
    g.restore();
    
    for (let i = 0; i < 12; i++) {
      const ang = i / 12 * TAU + 0.4 * hash(i + 2), x = cx + Math.cos(ang) * w * (0.5 + 0.1 * hash(i + 5)), y = cy + Math.sin(ang) * h * (0.6 + 0.16 * hash(i + 8));
      const q = calm ? 0.5 : 0.5 + 0.5 * Math.sin(TAU * (v / (1.6 + 0.9 * hash(i + 11)) + hash(i + 3)));
      sparkle(x, y, (7 + 9 * hash(i + 13)) * (0.35 + 0.65 * q), 0.9 * L * (0.3 + 0.7 * q));
    }
    
    const gv = v - T.get;
    if (gv > 0) {
      g.save(); g.globalAlpha *= sm(gv / 0.12); g.translate(cx, cy + h / 2 + 44); const k = calm ? 1 : backOut(gv / 0.3); g.scale(k, k);
      const qs = Math.max(0.2, PX * 1.15), M = 60, bw = 220, gi = spr('bigget|' + Math.round(qs * 100), bw * qs, 2 * M * qs, q => {      
        q.scale(qs, qs); q.translate(bw / 2, M);
        const gf = q.createLinearGradient(0, -24, 0, 24); gf.addColorStop(0, '#fffbe6'); gf.addColorStop(0.55, '#ffe27a'); gf.addColorStop(1, '#f5a623');
        label('GET!!', 0, 0, 58, gf, '#3a1206', 13);
      });
      g.drawImage(gi, -bw / 2, -M, bw, 2 * M); g.restore();
    }
  }

  
  
  const BIGN = new Map();
  function bigNum(txt, bw, bh) {
    const key = txt + '|' + Math.round(bw) + '|' + Math.round(bh) + '|' + Math.round(PX * 100); let N = BIGN.get(key);
    if (!N) {
      const S1 = 64, S2 = 46, gap = 4, EW = 13;
      g.save(); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      g.font = `900 ${S1}px ${SERIF}`; const m1 = g.measureText(txt), w1 = m1.width, asc = m1.actualBoundingBoxAscent > 0 ? m1.actualBoundingBoxAscent : S1 * 0.74, dsc = Math.max(0, m1.actualBoundingBoxDescent || 0);
      g.font = `900 ${S2}px ${SERIF}`; const w2 = g.measureText('P').width; g.restore();
      const tot = w1 + gap + w2, base = Math.min(bw * 0.92 / (tot + EW), bh * 0.94 / (asc + dsc + EW)), yb = (asc - dsc) / 2;
      const x0 = -tot / 2 - EW - 6, x1 = tot / 2 + EW + 6, y0 = yb - asc - S1 * 0.25 - EW - 6, y1 = yb + dsc + S1 * 0.25 + EW + 6, qs = Math.max(0.2, PX * base * 1.1);
      N = { x0, y0, w: x1 - x0, h: y1 - y0, base, txt, qs };
      N.im = spr('bign|' + key, N.w * qs, N.h * qs, q => {
        q.scale(qs, qs); q.translate(-x0, -y0); q.textAlign = 'left'; q.textBaseline = 'alphabetic'; q.lineJoin = 'round'; q.strokeStyle = '#4a1a06';
        const gf = q.createLinearGradient(0, yb - asc, 0, yb); gf.addColorStop(0, '#fff3a6'); gf.addColorStop(0.5, '#ffd034'); gf.addColorStop(1, '#f08c12');
        for (const [t, x, size, ew] of [[txt, -tot / 2, S1, EW], ['P', -tot / 2 + w1 + gap, S2, 11]]) { q.font = `900 ${size}px ${SERIF}`; q.lineWidth = ew; q.strokeText(t, x, yb); q.fillStyle = gf; q.fillText(t, x, yb); }
      });
      BIGN.set(key, N); if (BIGN.size > 16) BIGN.delete(BIGN.keys().next().value);
    }
    if (!SPR.has('bign|' + key)) { BIGN.delete(key); return bigNum(txt, bw, bh); }      
    SPR.delete('bign|' + key); SPR.set('bign|' + key, N.im);      
    return N;
  }
  
  
  async function bigFrame(cv, v, val, calm, noImg, ex) {
    const im = noImg ? null : await img(TELOP.src);
    PX = cv.width / W; g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.setTransform(PX, 0, 0, PX, 0, 0);
    drawBig(im, v, val, !!calm, ex || null); g.setTransform(1, 0, 0, 1, 0, 0);
    return !!im;
  }

  async function roulette(cv, o) {
    const th = RT_STYLE[o.th] ? o.th : 'normal', I = await rtLoad(th);
    if (!GEO || !GEO[th]) return;
    const Gm = GEO[th], r = { th, a: o.a, b: o.b, win: o.win ? 1 : 0, HIT: null, S0: null, S1: null }, dim = DIMR[o.bg] != null ? DIMR[o.bg] : 0.4;
    
    
    
    const val = r.win ? r.b : r.a, high = val >= Math.max(r.a, r.b), calm = pcCalm(), P0 = 0.25, PD = calm || !pcParse() ? PCH.calm : PCH.dark;
    
    
    
    const big = high && th !== 'normal';
    let telop = null; if (big) img(TELOP.src).then(i => { telop = i; });      
    
    const bm = big && !calm ? bmOpen(cv) : null, wk = () => bmWake(bm), EXL = { clear: false, late: BOOM.late - BOOM.telop, rise: BOOM.rise };
    if (bm) cv.addEventListener('pointerdown', wk);
    let pc = null, RV = null, EX = false;
    let tickIdx = null;
    se(o, 'tc_se_unfold.m4a', 1, 0);
    await play(cv, o, (u, st) => {
      if (st.tap != null && r.HIT == null) { r.HIT = st.tap; r.S0 = r.HIT + 0.05; r.S1 = r.S0 + 3.5; if (!big) RV = r.S1 + 0.4; }
      if (big && RV != null && u >= RV) {                    
        const v = u - RV;
        if (bm && !bm.tried) { bm.tried = true; EX = bmGo(bm); }      
        if (pc) { pcClose(pc, EX ? 0 : 0.2); pc = null; }
        if (!EX) { drawBig(telop, v, val, calm); return { end: RV + TELOP.hold, cover: true }; }      
        
        if (bmMoving(bm)) bm.seen = true;
        if (!bm.off && ((!bm.seen && (bm.dead || v > BOOM.wait)) || v >= BOOM.len + 0.1)) { bm.off = true; bmClose(bm); }      
        EXL.clear = !bm.off;
        if (EXL.clear) bm.el.style.opacity = st.closeAt != null ? String(1 - sm((u - st.closeAt) / 0.5)) : '1';
        if (v >= BOOM.telop) drawBig(telop, v - BOOM.telop, val, false, EXL);
        else if (!EXL.clear) { g.fillStyle = '#060302'; g.fillRect(0, 0, W, H); }
        return { end: RV + BOOM.telop + TELOP.hold, cover: true };      
      }
      if (pc) return { end: RV + TELOP.hold };      
      const app = sm(u / 0.45);
      g.save(); g.globalAlpha *= app; g.fillStyle = `rgba(16,10,6,${dim})`; g.fillRect(0, 0, W, H); g.restore();
      g.save(); g.globalAlpha *= app;
      const z = 1 + 0.03 * (1 - sm(u / 0.6)); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
      g.translate(OX, 0); g.scale(K, K);
      drawGlow(r, Gm, u);
      if (I.plate) { g.drawImage(I.plate, 0, 0, 1024, 1536); drawEye(r, u); }
      const ang = rtAngle(r, u);
      drawFace(r, Gm, ang, r.S1 != null ? sm((u - r.S1 - 0.1) / 0.4) : 0);
      const P = Gm.parts.ptr, pk = PTR_K[th] || 1; if (I.ptr) g.drawImage(I.ptr, P.x + P.w / 2 - P.w * pk / 2, P.y, P.w * pk, P.h * pk);      
      drawLever(r, I, Gm, u); drawChev(r, Gm, u); drawTap(r, Gm, u);
      if (RV != null && u > RV) {                             
        const v = u - RV; g.save(); g.setTransform(PX, 0, 0, PX, 0, 0); g.globalAlpha = app * (st.closeAt != null ? 1 - sm((u - st.closeAt) / 0.5) : 1); confetti(RT_STYLE[th].conf, v, sm(v / 0.4), W, H); g.restore();
        drawGet(r, Gm, val, v / 0.45);
      }
      g.restore();
      if (big && r.S1 != null && RV == null && u >= r.S1 + P0) { pc = pcOpen(cv, false); RV = u + PD; try { if (o.onCut) o.onCut(); } catch (e) {   } }      
      return { end: RV != null ? RV + (big ? TELOP.hold : 0.8) : null };
    }, (u, st, last) => {
      if (r.HIT != null && last < r.HIT && u >= r.HIT) se(o, 'tc_se_rt_lever.m4a', 1, 0);
      if (r.S0 != null && u >= r.S0 && u <= r.S1 + 0.05) {          
        const steps = 6, a0 = Math.max(r.S0, last);
        for (let k = 1; k <= steps; k++) {
          const uu = a0 + (u - a0) * k / steps, idx = Math.floor((rtAngle(r, uu) + Math.PI / 2) / (Math.PI / 8));
          if (tickIdx != null && idx !== tickIdx) se(o, 'tc_se_rt_tick.m4a', 0.9, Math.max(0, uu - u + 1 / 30));
          tickIdx = idx;
        }
      }
      if (r.S1 != null && last < r.S1 + 0.02 && u >= r.S1 + 0.02) se(o, 'tc_se_rt_stop.m4a', 1, 0);
      if (big && r.S1 != null && last < r.S1 + P0 && u >= r.S1 + P0 && !calm) se(o, 'sfx_sdp4.m4a', PCH_GAIN, 0);    
      if (RV != null && last < RV && u >= RV) {
        if (EX) { se(o, BOOM.se, BOOM.gain, 0); se(o, 'tc_se_doon.m4a', 1, BOOM.telop); }      
        else se(o, big ? 'tc_se_doon.m4a' : high ? 'tc_se_dedeen.m4a' : 'sfx_big.m4a', big || high ? 1 : BIG_GAIN, 0);
      }      
    });
    pcClose(pc, 0); if (bm) { cv.removeEventListener('pointerdown', wk); bmClose(bm); }
  }

  
  const IW = 1086, IH = 1448, TKK = Math.max(W / IW, H / IH), TOX = (W - IW * TKK) / 2, TOY = (H - IH * TKK) / 2;
  const FALL0 = 0.35, FALL = 0.26, OPEN = 1.25, HOLD = 0.35, REVEAL = 0.95;      
  const TKPOS = { 1: [[0, 0, 0, 1.0]], 2: [[-168, -0.1, 14, 0.78], [168, 0.1, 14, 0.78]], 3: [[-248, -0.2, 50, 0.66], [0, 0, 0, 0.7], [248, 0.2, 50, 0.66]] };
  
  
  const GL_L = 1300;
  function glRays() {                                       
    return spr('glrays', 1024, 1024, (q, w) => {
      const k = w / (2 * GL_L); q.translate(w / 2, w / 2); q.scale(k, k);
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * TAU, ww = 0.06 + 0.04 * hash(i), gr = q.createRadialGradient(0, 0, 40, 0, 0, GL_L);
        gr.addColorStop(0, 'rgba(255,220,120,0.16)'); gr.addColorStop(1, 'rgba(255,200,90,0)');
        q.fillStyle = gr; q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, GL_L, a - ww, a + ww); q.closePath(); q.fill();
      }
    });
  }
  function glBeam() {                                       
    return spr('glbeam', 256, 4, (q, w, h) => {
      const gb = q.createLinearGradient(0, 0, w, 0);
      gb.addColorStop(0, 'rgba(255,190,80,0)'); gb.addColorStop(0.32, 'rgba(255,210,110,0.28)'); gb.addColorStop(0.5, 'rgba(255,250,225,0.75)'); gb.addColorStop(0.68, 'rgba(255,210,110,0.28)'); gb.addColorStop(1, 'rgba(255,190,80,0)');
      q.fillStyle = gb; q.fillRect(0, 0, w, h);
    });
  }
  function glCore() {                                       
    return spr('glcore', 256, 256, (q, w) => {
      const r = w / 2, gc = q.createRadialGradient(r, r, 0, r, r, r);
      gc.addColorStop(0, 'rgba(255,248,215,0.55)'); gc.addColorStop(0.4, 'rgba(255,214,120,0.22)'); gc.addColorStop(1, 'rgba(255,190,80,0)');
      q.fillStyle = gc; q.fillRect(0, 0, w, w);
    });
  }
  
  
  const SOFT = {}, LQ_LIGHT = 1 / 3, LQ_DUST = 1 / 4;
  function soft(name, q, y0, op, paint) {            
    const main = g, m = main.getTransform(), cw = main.canvas.width, ch = main.canvas.height, w = Math.max(2, Math.ceil(cw * q)), h = Math.max(2, Math.ceil(ch * q));
    let c = SOFT[name]; if (!c) c = SOFT[name] = document.createElement('canvas');
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const o = c.getContext('2d'), kx = w / cw, ky = h / ch, a0 = main.globalAlpha;
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, w, h);
    o.setTransform(m.a * kx, m.b * ky, m.c * kx, m.d * ky, m.e * kx, m.f * ky); o.globalCompositeOperation = op; o.imageSmoothingEnabled = true;
    g = o; try { paint(); } finally { g = main; }
    const ys = clamp(Math.floor((m.d * y0 + m.f) * ky), 0, h - 1);      
    main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = a0; main.globalCompositeOperation = op; main.imageSmoothingEnabled = true;
    main.drawImage(c, 0, ys, w, h - ys, 0, ys / ky, cw, (h - ys) / ky); main.restore();
  }
  function softFree() { for (const k in SOFT) { SOFT[k].width = SOFT[k].height = 0; delete SOFT[k]; } }
  function goldLight(u, k, beamW, open) {
    if (k <= 0) return;
    const cx = IW / 2, cy = 700, br = (0.86 + 0.14 * Math.sin(TAU * u / 2.4)) * k, a0 = g.globalAlpha;
    soft('light', LQ_LIGHT, -1e4, 'lighter', () => {
      g.globalAlpha = br; g.save(); g.translate(cx, cy); g.rotate(u * 0.05); g.drawImage(glRays(), -GL_L, -GL_L, GL_L * 2, GL_L * 2); g.restore();
      const bw = beamW; g.drawImage(glBeam(), cx - bw * 2.2, 180 - open * 300, bw * 4.4, 1100 + open * 600);
      const R = 420 + 600 * open; g.drawImage(glCore(), cx - R, cy - R, R * 2, R * 2);
    });
    g.save(); g.globalCompositeOperation = 'lighter';
    const dot = glowDot('255,240,190', [[0, 1], [1, 0]], '255,200,90');
    for (let i = 0; i < 34; i++) {
      const sp = 40 + 60 * hash(i + 3), x = 120 + hash(i) * 846 + 30 * Math.sin(u * 0.7 + i), y = IH + 40 - ((u * sp + hash(i + 9) * IH) % (IH + 80));
      const tw = 0.55 + 0.45 * Math.sin(u * (0.8 + hash(i + 5)) + i), rr = (3 + 4 * hash(i + 7)) * 4;
      g.globalAlpha = a0 * 0.85 * tw * k; g.drawImage(dot, x - rr, y - rr, rr * 2, rr * 2);
    }
    g.restore();
  }
  function dust(v) {
    if (v < 0 || v > 2.2) return;
    g.save();
    soft('dust', LQ_DUST, 620, 'source-over', () => { for (let i = 0; i < 44; i++) {
      const s = i % 2 ? 1 : -1, base = i < 26 ? 1185 : IH - 10;
      const x0 = IW / 2 + s * (20 + hash(i) * (i < 26 ? 470 : 560)), vx = s * (90 + 280 * hash(i + 4)), up = 80 + 220 * hash(i + 8);
      const e = 1 - Math.pow(1 - Math.min(1, v / 1.8), 3.0), x = x0 + vx * e, y = base - up * e - 18 * hash(i + 6);
      const rr = (55 + 90 * hash(i + 2)) * (0.4 + 1.1 * e), a = 0.78 * Math.min(1, v / 0.06) * (1 - sm((v - 0.5) / 1.6));
      const c = i % 3 === 0 ? '168,132,88' : i % 3 === 1 ? '140,104,64' : '196,166,122';
      if (a <= 0.002) continue;
      g.globalAlpha = a; g.drawImage(glowDot(c, [[0, 1], [0.55, 0.55], [1, 0]]), x - rr, y - rr, rr * 2, rr * 2);      
    } });
    for (let i = 0; i < 18; i++) {
      const s = i % 2 ? 1 : -1, x = IW / 2 + s * (80 + hash(i + 30) * 420) + s * (120 + 200 * hash(i + 31)) * Math.min(1, v / 0.9), y = 1190 - (260 * hash(i + 32)) * Math.min(1, v / 0.9) + 520 * Math.pow(Math.min(1, v / 0.9), 2);
      const a = 1 - sm((v - 0.6) / 0.4); if (a <= 0) continue;
      g.save(); g.globalAlpha *= a * 0.85; g.translate(x, y); g.rotate(v * 6 + i); poly([[-7, -5], [6, -6], [8, 4], [-5, 6]], i % 2 ? '#8a6a44' : '#b08a5c'); g.restore();
    }
    g.restore();
  }
  
  const tkQ = sc => Math.max(0.2, TKK * PX * (sc || 1.15));      
  function tkTapArt() {
    const w = 340, h = 132, c = 28, M = 24, qs = tkQ(1.12);
    return [spr('tktap|' + Math.round(qs * 100), (w + 2 * M) * qs, (h + 2 * M) * qs, q => {
      q.scale(qs, qs); q.translate(M + w / 2, M + h / 2);
      poly([[-w / 2 + 9, -h / 2 + 14], [w / 2 + 9, -h / 2 + 14], [w / 2 + 9, h / 2 + 14], [-w / 2 + 9, h / 2 + 14]], 'rgba(0,0,0,0.3)');
      poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], '#7a4a12');
      poly([[-w / 2 + 8, -h / 2 + 8], [w / 2 - 8, -h / 2 + 8], [w / 2 - 8, 0], [-w / 2 + 8, 0]], '#e9b13a');
      poly([[-w / 2 + 8, 0], [w / 2 - 8, 0], [w / 2 - 8, h / 2 - 8], [-w / 2 + 8, h / 2 - 8]], '#d1952a');
      poly([[w / 2 - c - 8, -h / 2 + 8], [w / 2 - 8, -h / 2 + 8], [w / 2 - 8, -h / 2 + 8 + c]], 'rgba(255,255,255,0.3)');
      label('タップ', 0, 4, 88, '#fff6e2', '#3a1a08', 17);
    }), w / 2 + M, h / 2 + M];
  }
  function tkTap(u, k) {
    if (k <= 0) return;
    g.save(); g.globalAlpha *= k; g.translate(IW / 2, 1268 + 8 * Math.sin(u * TAU * 0.9)); const s = (1 + 0.03 * Math.sin(u * 5)) * (0.7 + 0.3 * backOut(k)); g.scale(s, s);
    const [im, hx, hy] = tkTapArt(); g.drawImage(im, -hx, -hy, hx * 2, hy * 2);
    g.restore();
  }
  const TBACKS = new Map();      
  
  function coinStamp(x, w, h) {
    const r = h * 0.36, cx = w / 2 - r * 0.62, cy = h / 2 - r * 0.42;
    g.save(); g.translate(cx, cy); g.rotate(-0.18);
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = x === 5 ? '#c8102e' : '#1f6fd1'; g.fill();
    g.lineWidth = r * 0.12; g.strokeStyle = '#ffe08a'; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.8, 0, TAU); g.lineWidth = r * 0.05; g.strokeStyle = 'rgba(255,236,170,0.85)'; g.stroke();
    g.restore();
    label('×' + x, cx, cy + r * 0.05, r * 1.05, '#fff6d8', '#5a0f0f', r * 0.16);
  }
  function tkBack(im) {                                  
    let TBACK = TBACKS.get(im);
    if (!TBACK) { TBACK = document.createElement('canvas'); TBACKS.set(im, TBACK); TBACK.width = im.naturalWidth; TBACK.height = im.naturalHeight; const q = TBACK.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(214,150,40,0.92)'; q.fillRect(0, 0, TBACK.width, TBACK.height); }
    return TBACK;
  }
  function ticketFront(im, coin) {                        
    const w = 430, h = w * im.naturalHeight / im.naturalWidth, M = 44, qs = tkQ(1.15);
    return [spr('tkf|' + im.src + '|' + (coin || 0) + '|' + Math.round(qs * 100), (w + 2 * M) * qs, (h + 2 * M) * qs, q => {
      q.scale(qs, qs); q.translate(M + w / 2, M + h / 2);
      q.save(); q.shadowColor = 'rgba(40,20,0,0.35)'; q.shadowBlur = 12 * qs; q.shadowOffsetX = 10 * qs; q.shadowOffsetY = 16 * qs; q.drawImage(im, -w / 2, -h / 2, w, h); q.restore();
      if (coin) coinStamp(coin, w, h);
    }), w / 2 + M, h / 2 + M];
  }
  function ticketArt(im, x, y, s, rot, sx, a, coin) {
    if (a <= 0 || s <= 0.01 || !im) return;
    const w = 430, h = w * im.naturalHeight / im.naturalWidth;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(s * Math.abs(sx), s);
    if (sx >= 0) { const [fi, hx, hy] = ticketFront(im, coin); g.drawImage(fi, -hx, -hy, hx * 2, hy * 2); }
    else {
      g.drawImage(tkBack(im), -w / 2, -h / 2, w, h);
    }
    g.restore();
  }
  function getTag(n, v, coin) {
    if (v <= 0) return;
    const s = backOut(v / 0.3), rot = -0.05 * Math.exp(-v * 6) * Math.cos(v * 18);
    g.save(); g.globalAlpha *= sm(v / 0.12); g.translate(IW / 2, 1110); g.rotate(rot); g.scale(s, s);
    const [ti, hx, hy] = tagArt(n, coin); g.drawImage(ti, -hx, -hy, hx * 2, hy * 2);
    g.restore();
  }
  function tagArt(n, coin) {                              
    const w = 760, h = 230, M = 30, qs = tkQ(1.15);
    return [spr('tktag|' + n + '|' + (coin || 0) + '|' + Math.round(qs * 100), (w + 2 * M) * qs, (h + 2 * M) * qs, q => { q.scale(qs, qs); q.translate(M + w / 2, M + h / 2); tagPaint(n, coin); }), w / 2 + M, h / 2 + M];
  }
  function tagPaint(n, coin) {
    const w = 760, h = 230, c = 46;
    poly([[-w / 2 + 14, -h / 2 + 20], [w / 2 + 14, -h / 2 + 20], [w / 2 + 14, h / 2 + 20], [-w / 2 + 14, h / 2 + 20]], 'rgba(0,0,0,0.25)');
    poly([[-w / 2, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2], [-w / 2, h / 2]], '#fff4d6');
    poly([[-w / 2, 0], [w / 2, 0], [w / 2, h / 2], [-w / 2, h / 2]], '#f7e6bf');
    poly([[w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2 - c, -h / 2 + c]], '#e2c78e');
    g.strokeStyle = 'rgba(160,110,50,0.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.stroke();
    if (coin) { label('バトルコイン増幅チケット', 0, -40, 58, '#f3b631', '#5b3412', 13); label(`×${coin} GET！`, 0, 56, 74, '#fffaf0', '#5b3412', 14); }      
    else { label(`チケット ×${n}`, 0, -40, 84, '#f3b631', '#5b3412', 16); label('GET！', 0, 56, 70, '#fffaf0', '#5b3412', 14); }
  }
  function sparkle(x, y, r, a) {
    if (a <= 0 || r <= 0) return;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.translate(x, y);
    const k = 0.22; poly([[0, -r], [r * k, -r * k], [r, 0], [r * k, r * k], [0, r], [-r * k, r * k], [-r, 0], [-r * k, -r * k]], 'rgba(255,240,190,0.9)');
    g.restore();
  }
  
  
  let DOORS = null;
  function doorArt(k, im, cw, ch) {
    if (!im || !cw || !ch) return null;
    if (!DOORS || DOORS.w !== cw || DOORS.h !== ch) { doorFree(); DOORS = { w: cw, h: ch }; }
    if (!DOORS[k]) {
      const c = document.createElement('canvas'); c.width = cw; c.height = ch; const q = c.getContext('2d'), px = cw / W, py = ch / H;
      q.imageSmoothingEnabled = true; q.drawImage(im, TOX * px, TOY * py, IW * TKK * px, IH * TKK * py); DOORS[k] = c;
    }
    return DOORS[k];
  }
  function doorFree() { if (DOORS) for (const k of ['closed', 'open']) if (DOORS[k]) DOORS[k].width = DOORS[k].height = 0; DOORS = null; }
  
  const tkArts = () => [
    () => { glRays(); },
    () => { glBeam(); glCore(); glowDot('255,240,190', [[0, 1], [1, 0]], '255,200,90'); ['168,132,88', '140,104,64', '196,166,122'].forEach(c => glowDot(c, [[0, 1], [0.55, 0.55], [1, 0]])); },
    () => { tkTapArt(); },
  ];
  function tkSteps(cv, n, coin, im) {
    const cw = cv.width, ch = cv.height;
    return [
      () => { doorArt('closed', im.closed, cw, ch); },
      ...tkArts(),
      () => { doorArt('open', im.open, cw, ch); },
      () => { tagArt(n, coin); },
      () => { if (im.tk) ticketFront(im.tk, coin); },
      () => { if (im.tk) tkBack(im.tk); },
      () => {      
        const q = cv.getContext('2d'); if (cv.classList.contains('on')) return;
        g = q; q.save(); q.setTransform(PX, 0, 0, PX, 0, 0); q.globalAlpha = 1;
        try { const d = doorArt('closed', im.closed, cw, ch); if (d) q.drawImage(d, 0, 0, W, H); q.save(); q.translate(TOX, TOY); q.scale(TKK, TKK); goldLight(0.5, 0.6, 34, 0); dust(0.2); q.restore(); } finally { q.restore(); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, cw, ch); }
      },
    ];
  }
  async function ticket(cv, o) {
    
    
    
    let pc = null;
    if (o.puchun) { pc = pcOpen(cv, true); if (!pc.calm) se(o, 'sfx_sdp4.m4a', PCH_GAIN, 0); }
    try {
    if (pc) { cv.style.pointerEvents = 'none'; cv.style.display = 'block'; }      
    
    const coin = +o.coin === 5 || +o.coin === 2 ? +o.coin : 0;
    const n = coin ? 1 : Math.max(1, Math.min(3, o.n | 0));
    const [closed, open_, tk] = await Promise.all([img('tk_door_closed.webp'), img('tk_door_open.webp'), img(coin ? 'tk_coin.webp' : 'tk_ticket.webp')]);
    const pos = TKPOS[n], dim = (DIMR[o.bg] != null ? DIMR[o.bg] : 0.4) + 0.08;
    const T = { tap: null, get0: null };
    
    
    const dark = pc ? pc.t0 + pc.dark * 1000 : 0;
    for (const f of tkSteps(cv, n, coin, { closed, open: open_, tk })) {
      await tick(); if (performance.now() < dark - 40) await tick();
      const g0 = g; PX = cv.width / W; try { f(); } catch (e) {   } finally { g = g0; }
    }
    if (pc) await until(dark);
    cv.style.pointerEvents = cv.style.display = '';      
    const F0 = pc ? 0.03 : FALL0, LD = F0 + FALL, TS = LD + 0.7;      
    await play(cv, Object.assign({ tapMin: TS }, o), (u, st) => {
      if (pc && u > LD + 0.34) { pcClose(pc, 0); pc = null; }
      if (st.tap != null && T.tap == null) T.tap = Math.max(st.tap, TS);
      const uo = T.tap != null ? u - T.tap : -1, get0 = T.tap != null ? T.tap + OPEN + HOLD + 0.55 : null;
      const p = clamp((u - F0) / FALL, 0, 1), q = (u - LD) / 0.3, full = u >= LD + 0.3 && st.closeAt == null && !!closed && !!open_;      
      if (!full) { g.fillStyle = `rgba(18,10,4,${dim * sm(u / 0.45)})`; g.fillRect(0, 0, W, H); }
      const yOff = u < LD ? -H * (1 - p * p) : -10 * Math.sin(Math.PI * clamp(q, 0, 1)) * (1 - clamp(q, 0, 1));
      const zoom = uo > 0 ? (uo < OPEN + HOLD ? 1 + 0.08 * smoother(uo / (OPEN + HOLD)) : 1 + 0.08 * (1 - smoother((uo - OPEN - HOLD) / REVEAL))) : 1;
      const opened = uo >= OPEN + HOLD * 0.5;
      const wh = uo < 0 ? 0 : uo < OPEN ? Math.pow(smoother(uo / OPEN), 1.6) : uo < OPEN + HOLD ? 1 : 1 - smoother((uo - OPEN - HOLD) / REVEAL), endAt = get0 != null ? get0 + 0.75 + 0.28 * (pos.length - 1) + 0.6 : null;
      if (wh >= 1 && full) { g.fillStyle = 'rgb(255,251,236)'; g.fillRect(0, 0, W, H); if (opened) doorArt('open', open_, cv.width, cv.height); return { end: endAt, cover: true, opq: true }; }      
      if (u >= F0) {
        g.save(); g.translate(W / 2, H / 2 + yOff); g.scale(zoom, zoom); g.translate(-W / 2, -H / 2);
        const im = opened ? doorArt('open', open_, cv.width, cv.height) : doorArt('closed', closed, cv.width, cv.height); if (im) g.drawImage(im, 0, 0, W, H);      
        g.save(); g.translate(TOX, TOY); g.scale(TKK, TKK);
        const lk = opened ? 0.75 + 0.25 * sm((uo - OPEN - HOLD - REVEAL * 0.3) / 0.8) : sm((u - LD - 0.1) / 0.6);
        const ow = uo > 0 && !opened ? smoother(uo / OPEN) : 0;
        goldLight(u, lk, 34 + 520 * Math.pow(ow, 2.2), ow);
        if (u >= LD) dust(u - LD);
        g.restore(); g.restore();
      }
      g.save(); g.translate(TOX, TOY); g.scale(TKK, TKK);
      tkTap(u - TS, sm((u - TS) / 0.3) * (uo >= 0 ? 1 - sm(uo / 0.18) : 1));
      if (uo >= 0 && uo < 0.6) { g.save(); g.strokeStyle = `rgba(255,246,210,${0.8 * (1 - uo / 0.6)})`; g.lineWidth = 10; g.beginPath(); g.arc(IW / 2, 1268, 60 + 260 * easeOut(uo / 0.6), 0, TAU); g.stroke(); g.restore(); }
      g.restore();
      if (wh > 0) { g.fillStyle = `rgba(255,251,236,${wh})`; g.fillRect(0, 0, W, H); }
      if (get0 != null) {
        const gu = u - get0;
        if (gu > -0.2) {
          g.save(); g.translate(TOX, TOY); g.scale(TKK, TKK);
          confettiTk(gu, sm(gu / 0.5));
          pos.forEach(([dx, rot, dy, sc], i) => {
            const v = gu - i * 0.28; if (v < 0) return;
            const e = easeOut(v / 0.75), x = IW / 2 + dx * e, y = 760 - 60 * e + dy * e, s = (0.15 + 0.85 * backOut(v / 0.75)) * sc, sx = Math.cos(Math.max(0, 1 - v / 0.75) * Math.PI * 2);
            ticketArt(tk, x, y + 6 * Math.sin((v - 0.75) * 2.2), s, rot * e, sx, sm(v / 0.15), coin);
            for (let j = 0; j < 4; j++) { const w2 = v - 0.75 - j * 0.45; if (w2 > 0 && w2 < 0.9) sparkle(x + (hash(i * 7 + j) - 0.5) * 300 * sc, y + (hash(i * 3 + j + 1) - 0.5) * 170 * sc, 22 * Math.sin(Math.PI * w2 / 0.9), 0.9); }
          });
          getTag(n, gu - 0.75 - 0.28 * (pos.length - 1), coin);
          g.restore();
        }
      }
      return { end: endAt, cover: !!pc || u >= LD + 0.3, opq: full };      
    }, (u, st, last) => {
      const cross = x => last < x && u >= x;
      if (cross(F0)) se(o, 'tc_se_tk_fall.m4a', 1, 0);
      if (cross(LD)) se(o, 'tc_se_tk_land.m4a', 1, 0);
      if (cross(TS)) se(o, 'tc_se_tk_tapshow.m4a', 1, 0);
      if (T.tap != null) {
        const tt = T.tap, get0 = tt + OPEN + HOLD + 0.55;
        if (cross(tt)) { se(o, 'tc_se_tk_tap.m4a', 1, 0); se(o, 'tc_se_tk_open.m4a', 1, 0); }
        if (cross(tt + OPEN)) se(o, 'tc_se_tk_white.m4a', 1, 0);
        if (cross(tt + OPEN + HOLD)) se(o, 'tc_se_tk_reveal.m4a', 1, 0);
        pos.forEach((_, i) => { if (cross(get0 + i * 0.28)) se(o, 'tc_se_tk_ticket.m4a', 1, 0); });
        if (cross(get0 + 0.75 + 0.28 * (pos.length - 1))) se(o, 'tc_se_tk_get.m4a', 1, 0);
      }
    });
    } finally { cv.style.pointerEvents = cv.style.display = ''; pcClose(pc, 0); doorFree(); softFree(); }
  }
  function confettiTk(t, k) {
    if (k <= 0) return; const cols = ['#ffd65c', '#fff2bf', '#f4a39b', '#f2c24f', '#ffe9a8'];
    for (let i = 0; i < 40; i++) {
      const x0 = hash(i) * (IW + 80) - 40, sp = 90 + 110 * hash(i + 7), y = -60 + (t * sp + hash(i + 3) * 420) % (IH + 120), sw = 30 * Math.sin(t * (1 + hash(i + 5)) + i);
      g.save(); g.globalAlpha *= 0.9 * k; g.translate(x0 + sw, y); g.rotate(t * (1 + 2 * hash(i + 9)) + i);
      poly([[0, -15], [9, 0], [0, 15], [-9, 0]], cols[i % cols.length]); poly([[0, -15], [9, 0], [0, 0]], 'rgba(255,255,255,0.25)');
      g.restore();
    }
  }
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  const ZN = { ready: 1.3, cyc: 1.5, buf: 0.3, r0: 0.16, cnt: [0.5, 0.55], fail: 1.9, maxEnd: 1.75, auto: 20, hold: 1.0, close: 3.2, artW: 338, artY: 300, totalY: 136, lampY: 205, msgY: 262, spin: 0.22 };
  const ZFB = { w: 1066, h: 726, push: 51, parts: { back: { x: 4, y: 154, w: 1058, h: 568 }, ball: { x: 393, y: 145, w: 280, h: 247 }, arrow: { x: 423, y: 4, w: 221, h: 116 } }, ball: [532.6, 269.2, 137.5] };      
  const ZHUE = i => (i * 30 + 350) % 360;      
  const ZCONF = ['#ff5a5a', '#ffb23c', '#ffe34d', '#58d86a', '#4db8ff', '#b06cff', '#fff4cf'];
  let ZIM = null, ZOFF = null;         
  async function znLoad(noImg) {
    if (noImg) return { G: ZFB, I: {} };
    if (!ZIM) {
      let G = null; try { G = await fetch(AP('tc_zn_geom.json')).then(r => (r.ok ? r.json() : null)); } catch (e) { G = null; }
      const I = {}; await Promise.all(['back', 'ball', 'arrow'].map(async k => { I[k] = await img(`tc_zn_${k}.webp`); }));
      ZIM = G && G.parts && I.back && I.ball && I.arrow ? { G, I } : { G: ZFB, I: {} };
    }
    return ZIM;
  }
  const znNeed = Z => (Z.n < Z.max ? Z.n + 1 : Z.n);      
  const znEnd = (Z, taps) => { const m = znNeed(Z); return m > 0 && taps.length >= m ? taps[m - 1] + (Z.n < Z.max ? ZN.fail : ZN.maxEnd) : null; };      
  
  function znArt(G, I, pk, bob, drop) {
    const P = G.parts, dy = pk * G.push, [bx, by, br] = G.ball;
    if (I.back) g.drawImage(I.back, P.back.x, P.back.y, P.back.w, P.back.h);
    else {                               
      poly([[150, 330], [916, 330], [960, 560], [106, 560]], '#b8862a'); poly([[176, 350], [890, 350], [926, 540], [140, 540]], '#5a3a1c');
      g.fillStyle = '#e9bd45'; g.beginPath(); g.ellipse(bx, 468, 150, 58, 0, 0, TAU); g.fill(); g.fillStyle = '#3a2410'; g.beginPath(); g.ellipse(bx, 462, 104, 36, 0, 0, TAU); g.fill();
      poly([[bx - 34, 300], [bx + 34, 300], [bx + 34, 470], [bx - 34, 470]], '#d9a93a');
      poly([[20, 560], [1046, 560], [1010, 640], [1046, 716], [20, 716], [56, 640]], '#c8262b'); poly([[70, 548], [996, 548], [996, 700], [70, 700]], '#fbe9c4');
      label('レバーを押し込め！', G.w / 2, 628, 96, '#d8262b', '#f3c33d', 16);
    }
    if (I.ball) g.drawImage(I.ball, P.ball.x, P.ball.y + dy, P.ball.w, P.ball.h);
    else { const rg = g.createRadialGradient(bx - 40, by + dy - 50, 10, bx, by + dy, br); rg.addColorStop(0, '#ff8a7a'); rg.addColorStop(0.6, '#e8302a'); rg.addColorStop(1, '#a8181a'); g.fillStyle = rg; g.beginPath(); g.arc(bx, by + dy, br * 0.92, 0, TAU); g.fill(); }
    const aa = 1 - drop; if (aa <= 0.01) return;
    g.save(); g.globalAlpha *= aa; const ay = -14 * bob + dy * 0.75 + 30 * drop;
    if (I.arrow) g.drawImage(I.arrow, P.arrow.x, P.arrow.y + ay, P.arrow.w, P.arrow.h);
    else { const cx = P.arrow.x + P.arrow.w / 2, y0 = P.arrow.y + ay; poly([[cx - 100, y0 + 10], [cx, y0 + 110], [cx + 100, y0 + 10], [cx + 56, y0 + 6], [cx, y0 + 56], [cx - 56, y0 + 6]], '#f0c040'); }
    g.restore();
  }
  
  function znCore() {
    return spr('zncore', 256, 256, (q, w) => {
      const m = w / 2, rg = q.createRadialGradient(m, m, 0, m, m, m);
      rg.addColorStop(0, 'rgba(255,250,235,0.5)'); rg.addColorStop(0.45, 'rgba(255,222,165,0.2)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); q.fillStyle = rg; q.fillRect(0, 0, w, w);
    });
  }
  function znRays() {                                     
    return spr('znrays', 768, 768, (q, w) => {
      const m = w / 2, hw = 0.088;
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12, h = ZHUE(i), x1 = m + Math.cos(a) * m, y1 = m + Math.sin(a) * m, lg = q.createLinearGradient(m, m, x1, y1);
        lg.addColorStop(0, `hsla(${h},100%,70%,0)`); lg.addColorStop(0.14, `hsla(${h},100%,66%,0.46)`); lg.addColorStop(1, `hsla(${h},100%,60%,0)`);
        q.fillStyle = lg; q.beginPath(); q.moveTo(m, m); q.lineTo(m + Math.cos(a - hw) * m, m + Math.sin(a - hw) * m); q.lineTo(m + Math.cos(a + hw) * m, m + Math.sin(a + hw) * m); q.closePath(); q.fill();
      }
    });
  }
  function znRainbow(cx, cy, k, v, calm) {
    if (k <= 0.003) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    
    const R0 = 150 + 60 * k, a0 = g.globalAlpha;
    g.globalAlpha = a0 * k; g.drawImage(znCore(), cx - R0, cy - R0, R0 * 2, R0 * 2);
    if (!calm) {
      const rot = 0.3 + ZN.spin * v, R = 130 + 520 * easeOut(v / 0.5);
      g.save(); g.translate(cx, cy); g.rotate(rot); g.drawImage(znRays(), -R, -R, R * 2, R * 2); g.restore();
      g.globalAlpha = a0;
      const q = v / 0.9;
      if (q < 1) {                       
        const rr = 46 + 250 * easeOut(q), ka = 0.65 * (1 - q) * Math.min(1, k * 3); g.lineWidth = 9 * (1 - 0.5 * q);
        for (let i = 0; i < 12; i++) { g.strokeStyle = `hsla(${ZHUE(i)},100%,66%,${ka})`; g.beginPath(); g.arc(cx, cy, rr, i * TAU / 12, (i + 1) * TAU / 12 + 0.012); g.stroke(); }
      }
      g.restore(); g.save();
      for (let i = 0; i < 14; i++) {     
        const a = hash(i + 3) * TAU, d = 62 + 200 * hash(i + 11) * easeOut(v / 0.8), tw = Math.sin(Math.PI * clamp((v - 0.1 - 0.5 * hash(i + 5)) / 0.6, 0, 1));
        sparkle(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8 - 18 * v, 8 + 8 * hash(i + 7), tw * Math.min(1, k * 2));
      }
    }
    g.restore();
  }
  
  function znCard(Z, w, calm, total) {
    const k = sm(w / 0.3), mx = Z.n >= Z.max, cx = W / 2, cy = 226, pw = 336, ph = mx ? 206 : 190, sc = calm ? 1 : backOut(clamp(w / 0.34, 0, 1));
    if (mx) {      
      const L = sm(w / 0.5), mi = spr('znmax', 512, 512, (q, w2) => { const m = w2 / 2, k = w2 / 600, rg = q.createRadialGradient(m, m, 10 * k, m, m, 300 * k); rg.addColorStop(0, 'rgba(255,236,170,0.34)'); rg.addColorStop(1, 'rgba(255,200,90,0)'); q.fillStyle = rg; q.fillRect(0, 0, w2, w2); });
      if (L > 0.001) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= L; g.drawImage(mi, cx - 300, cy - 300, 600, 600); g.restore(); }
    }
    if (!calm) { g.save(); g.globalAlpha *= k; confetti(ZCONF, w, sm(w / 0.4), W, H); g.restore(); }
    g.save(); g.globalAlpha *= k; g.translate(cx, cy); g.scale(sc, sc);
    poly([[-pw / 2 + 7, -ph / 2 + 10], [pw / 2 + 7, -ph / 2 + 10], [pw / 2 + 7, ph / 2 + 10], [-pw / 2 + 7, ph / 2 + 10]], 'rgba(0,0,0,0.35)');
    poly([[-pw / 2, -ph / 2], [pw / 2, -ph / 2], [pw / 2, ph / 2], [-pw / 2, ph / 2]], '#f3c95e');
    poly([[-pw / 2 + 6, -ph / 2 + 6], [pw / 2 - 6, -ph / 2 + 6], [pw / 2 - 6, 0], [-pw / 2 + 6, 0]], '#3b2a6e'); poly([[-pw / 2 + 6, 0], [pw / 2 - 6, 0], [pw / 2 - 6, ph / 2 - 6], [-pw / 2 + 6, ph / 2 - 6]], '#2c1f57');
    for (let i = 0; i < 12; i++) { const x = -pw / 2 + 6 + (pw - 12) * i / 12; g.fillStyle = `hsl(${ZHUE(i)},95%,62%)`; g.fillRect(x, -ph / 2 + 6, (pw - 12) / 12 + 0.5, 6); }      
    labelS(mx ? 'MAX達成！！' : 'ポイント特化ゾーン', 0, -ph / 2 + 38, mx ? 30 : 22, mx ? '#ffe34d' : '#f6e7ff', '#1a0f3a', 7);
    g.font = `900 64px ${SERIF}`; const tx = comma(total) + 'P', tw = g.measureText(tx).width, fs = Math.min(64, 64 * (pw - 44) / tw);
    labelS(tx, 0, mx ? 6 : 0, fs, '#ffd65c', '#3a1a08', 12, SERIF);
    labelS('GET！！！', 0, ph / 2 - 32, 28, '#fff6e2', '#3a1a08', 9);
    g.restore();
    if (w > ZN.hold) { g.save(); g.globalAlpha *= sm((w - ZN.hold) / 0.3) * (0.7 + 0.3 * Math.sin(TAU * 0.5 * (w - ZN.hold))); labelS('タップで閉じる', W / 2, H - 34, 15, '#fff6e2', 'rgba(20,10,40,0.8)', 5); g.restore(); }
  }
  
  function znDraw(A, Z, taps, u, calm, dim) {
    taps = taps.filter(p => p <= u);                                     
    const G = A.G, I = A.I, need = znNeed(Z), E = znEnd(Z, taps), np = Math.min(taps.length, need);
    const li = np - 1, lv = li >= 0 ? u - taps[li] : -1, lok = li >= 0 && li < Z.n, failed = li >= 0 && !lok;      
    const app = sm(u / 0.45), rd = np === 0 ? ZN.ready : taps[np - 1] + ZN.cyc, waiting = np < need && u >= rd;
    const rv = lv >= 0 ? lv - ZN.r0 : -1;                                
    const drop = failed && rv >= 0 ? sm(rv / 0.8) : 0;                   
    const cw = E != null ? u - E : -1, card = cw >= 0 ? sm(cw / 0.3) : 0, top = app * (1 - card);
    g.save(); g.globalAlpha *= app; g.fillStyle = `rgba(12,7,24,${Math.min(0.93, Math.max(dim, 0.8) + 0.07 * drop + 0.06 * card)})`; g.fillRect(0, 0, W, H); g.restore();      
    const s = ZN.artW / G.w, ax = (W - ZN.artW) / 2, ay = ZN.artY, bx = ax + G.ball[0] * s, by = ay + G.ball[1] * s;
    const rk = lok && rv >= 0 ? sm(rv / 0.3) * (1 - sm((rv - 0.8) / 0.6)) : 0;
    g.save(); g.globalAlpha *= app; znRainbow(bx, by, rk, rv, calm); g.restore();
    
    const ia = sm((u - 0.2) / 0.3), iz = calm ? 1 : backOut(clamp((u - 0.2) / 0.5, 0, 1));
    const pk = lv < 0 ? 0 : lv < 0.09 ? sm(lv / 0.09) : lok ? 1 - sm((lv - 0.55) / 0.3) : 1;
    if (ia > 0.003) {
      if (waiting || (np === 0 && u > 0.8)) {                            
        const hb = 0.5 + 0.5 * Math.sin(TAU * (u - rd) / 1.4 - 1.2), R = G.ball[2] * s * (1.5 + 0.2 * hb), A = (0.26 + 0.16 * hb) * app * (waiting ? sm((u - rd) / 0.3) : sm((u - 0.8) / 0.4));
        if (A > 0.002) {      
          const hi = spr('znhalo', 256, 256, (q, w) => { const m = w / 2, gr = q.createRadialGradient(m, m, m * 0.375, m, m, m); gr.addColorStop(0, 'rgba(255,214,120,1)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, w); });
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= A; g.drawImage(hi, bx - R, by - R, R * 2, R * 2); g.restore();
        }
      }
      
      const pt = 26, ow = Math.ceil(ZN.artW * PX), oh = Math.ceil((G.h + pt) * s * PX), g0 = g;
      if (!ZOFF) ZOFF = document.createElement('canvas'); if (ZOFF.width !== ow || ZOFF.height !== oh) { ZOFF.width = ow; ZOFF.height = oh; }
      const og = ZOFF.getContext('2d'); og.setTransform(1, 0, 0, 1, 0, 0); og.globalAlpha = 1; og.globalCompositeOperation = 'source-over'; og.clearRect(0, 0, ow, oh); og.setTransform(s * PX, 0, 0, s * PX, 0, pt * s * PX);
      g = og; try { znArt(G, I, pk, waiting ? Math.sin(TAU * 1.1 * (u - rd)) : 0, drop); } finally { g = g0; }
      if (drop > 0) { og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-atop'; og.fillStyle = `rgba(14,10,38,${0.55 * drop})`; og.fillRect(0, 0, ow, oh); }
      g.save(); g.globalAlpha *= app * ia * (1 - 0.3 * card);
      const fy = ay + G.h * s; g.translate(W / 2, fy); g.scale(iz, iz); g.translate(-W / 2, -fy);
      g.drawImage(ZOFF, ax, ay - pt * s, ZN.artW, (G.h + pt) * s);
      g.restore();
      if (lv >= 0 && lv < 0.32) { const q = lv / 0.32; g.save(); g.globalAlpha *= app * (1 - q); g.strokeStyle = 'rgba(255,246,220,0.9)'; g.lineWidth = 3; g.beginPath(); g.arc(bx, by + pk * G.push * s, G.ball[2] * s * (0.9 + 0.5 * easeOut(q)), 0, TAU); g.stroke(); g.restore(); }      
      if (failed && rv >= 0 && !calm) for (let i = 0; i < 9; i++) {      
        const q = clamp((rv - 0.06 * i) / 0.9, 0, 1); if (q <= 0 || q >= 1) continue;
        g.save(); g.globalAlpha *= app * 0.7 * (1 - q); g.fillStyle = '#9fb4e8'; g.beginPath(); g.arc(bx + (hash(i + 21) - 0.5) * 120, by - 20 + 150 * q * q + 30 * hash(i + 31), 3.2 * (1 - 0.5 * q), 0, TAU); g.fill(); g.restore();
      }
    }
    
    if (top > 0.003) {
      g.save(); g.globalAlpha *= top;
      const tk = sm((u - 0.1) / 0.35), ts = calm ? 1 : backOut(clamp((u - 0.1) / 0.4, 0, 1));
      g.save(); g.globalAlpha *= tk; g.translate(W / 2, 46); g.scale(ts, ts);
      labelS('ポイント特化ゾーン', 0, 0, 29, '#ffe9a8', '#3a1408', 9);
      g.restore();
      g.save(); g.globalAlpha *= sm((u - 0.35) / 0.3);
      labelS(`上乗せ ＋${comma(Z.add)}P（${Math.round(Z.rate * 100)}%）・MAX ${comma(Z.start + Z.add * Z.max)}P`, W / 2, 78, 12.5, '#f6e7ff', 'rgba(20,10,40,0.85)', 4);
      let tot = Z.start, bump = 1;
      
      for (let i = 0; i < np && i < Z.n; i++) { const v = u - taps[i] - ZN.r0 - ZN.cnt[0], c = i < np - 1 ? 1 : calm ? (v >= 0 ? 1 : 0) : sm(v / ZN.cnt[1]); tot += Z.add * c; if (!calm && i === np - 1 && v > 0 && v < 0.7) bump = 1 + 0.14 * Math.sin(Math.PI * v / 0.7); }
      g.save(); g.translate(W / 2, ZN.totalY); g.scale(bump, bump);
      g.font = `900 62px ${SERIF}`; const tx = comma(tot) + 'P', fs = Math.min(62, 62 * 330 / g.measureText(tx).width);
      labelS(tx, 0, 0, fs, drop > 0 ? `rgb(${Math.round(255 - 60 * drop)},${Math.round(214 - 40 * drop)},${Math.round(92 + 60 * drop)})` : '#ffd65c', '#3a1a08', 12, SERIF);
      g.restore();
      for (let i = 0; i < Z.max; i++) {                                  
        const x = W / 2 + (i - (Z.max - 1) / 2) * 27, v = i < np && i < Z.n ? u - taps[i] - ZN.r0 - ZN.cnt[0] : -1, on = v >= 0, pp = on && v < 0.4 ? 1 + 0.5 * Math.sin(Math.PI * v / 0.4) : 1;
        g.fillStyle = 'rgba(20,10,40,0.7)'; g.beginPath(); g.arc(x, ZN.lampY, 10.5, 0, TAU); g.fill();
        g.fillStyle = on ? `hsl(${ZHUE(i)},95%,${62 - 14 * drop}%)` : '#4a3f66'; g.beginPath(); g.arc(x, ZN.lampY, 8 * pp, 0, TAU); g.fill();
        if (on) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.arc(x - 2.4, ZN.lampY - 2.6, 2.4, 0, TAU); g.fill(); }
      }
      const cnt = Math.min(np, Z.n) - (lok && rv < ZN.cnt[0] ? 1 : 0);
      labelS(`上乗せ ${Math.max(0, cnt)}／${Z.max}回`, W / 2, ZN.lampY + 24, 12.5, '#f6e7ff', 'rgba(20,10,40,0.85)', 4);
      g.restore();
      
      if (lok && rv >= 0.36 && rv < 1.3) { const q = rv - 0.36, a = sm(q / 0.12) * (1 - sm((q - 0.7) / 0.24)), z = calm ? 1 : backOut(clamp(q / 0.26, 0, 1)); g.save(); g.globalAlpha *= a; g.translate(W / 2, ZN.msgY - 6 * easeOut(q / 0.9)); g.scale(z, z); labelS(`＋${comma(Z.add)}P上乗せ！`, 0, 0, 31, '#fff2b8', '#b0281e', 9); g.restore(); }
      else if (failed && rv >= 0.3) { g.save(); g.globalAlpha *= sm((rv - 0.3) / 0.3); labelS('上乗せならず…', W / 2, ZN.msgY, 25, '#c9d2ee', 'rgba(20,10,40,0.9)', 7); g.restore(); }
      else if (waiting) { g.save(); g.globalAlpha *= sm((u - rd) / 0.25); labelS(np === 0 ? 'レバーを押して上乗せ！' : np >= Z.max - 1 ? 'あと1回でMAX！' : '続けて押しこめ！', W / 2, ZN.msgY, 21, '#fff6e2', 'rgba(20,10,40,0.9)', 7); g.restore(); }
      
      if (waiting) {
        const k = sm((u - rd) / 0.25), y = H - 44 + 3 * Math.sin(TAU * 0.9 * (u - rd)), tw = 118, th = 44;
        g.save(); g.globalAlpha *= k; g.translate(W / 2, y);
        poly([[-tw / 2 + 4, -th / 2 + 6], [tw / 2 + 4, -th / 2 + 6], [tw / 2 + 4, th / 2 + 6], [-tw / 2 + 4, th / 2 + 6]], 'rgba(0,0,0,0.3)');
        poly([[-tw / 2, -th / 2], [tw / 2, -th / 2], [tw / 2, th / 2], [-tw / 2, th / 2]], '#f0c25a');
        poly([[-tw / 2 + 4, -th / 2 + 4], [tw / 2 - 4, -th / 2 + 4], [tw / 2 - 4, 0], [-tw / 2 + 4, 0]], '#d23b30'); poly([[-tw / 2 + 4, 0], [tw / 2 - 4, 0], [tw / 2 - 4, th / 2 - 4], [-tw / 2 + 4, th / 2 - 4]], '#b52f27');
        labelS('タップ', 0, 1.5, 27, '#fff6e2', '#3a160c', 7);
        g.restore();
      }
      g.restore();
    }
    if (card > 0) znCard(Z, cw, calm, Z.start + Z.add * Z.n);
  }
  const znZ = o => { const max = Math.max(1, Math.round(+o.max || 12)); return { n: clamp(Math.round(+o.n || 0), 0, max), start: +o.start || 1000, add: +o.add || 2000, max, rate: +o.rate || 0.6 }; };
  
  async function zoneFrame(cv, o, taps, u, calm, noImg) {
    const A = await znLoad(noImg), Z = znZ(o);
    PX = cv.width / W; g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.setTransform(PX, 0, 0, PX, 0, 0);
    znDraw(A, Z, taps, u, !!calm, o.dim != null ? o.dim : 0.4); g.setTransform(1, 0, 0, 1, 0, 0);
    return !!A.I.back;
  }
  async function zone(cv, o) {
    const A = await znLoad(false), Z = znZ(o), calm = pcCalm(), dim = DIMR[o.bg] != null ? DIMR[o.bg] : 0.4, need = znNeed(Z), taps = [];
    se(o, 'tc_se_luck.m4a', 1, 0);
    await new Promise(done => {
      const q = cv.getContext('2d'), t0 = performance.now(); let tapAt = null, closeAt = null, last = 0;
      const onTap = e => { if (e) { e.preventDefault(); e.stopPropagation(); } tapAt = (performance.now() - t0) / 1000; };
      cv.classList.add('on'); cv.addEventListener('pointerdown', onTap);
      const fr = () => {
        const u = (performance.now() - t0) / 1000, nx = taps.length, rd = nx === 0 ? ZN.ready : taps[nx - 1] + ZN.cyc, E = znEnd(Z, taps);
        if (nx < need) { if (u >= rd && ((tapAt != null && tapAt >= rd - ZN.buf) || u >= rd + ZN.auto)) { taps.push(u); tapAt = null; } }      
        else if (E != null && closeAt == null && ((tapAt != null && tapAt > E + ZN.hold) || u > E + ZN.hold + ZN.close)) closeAt = u;
        if (tapAt != null && u - tapAt > ZN.buf) tapAt = null;
        PX = cv.width / W; g = q; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(PX, 0, 0, PX, 0, 0);
        g.globalAlpha = closeAt != null ? 1 - sm((u - closeAt) / 0.5) : 1; znDraw(A, Z, taps, u, calm, dim); g.globalAlpha = 1;
        taps.forEach((p, i) => {                                         
          if (last < p && u >= p) se(o, 'tc_se_rt_lever.m4a', 0.9, 0);
          if (last < p + ZN.r0 && u >= p + ZN.r0) se(o, i < Z.n ? 'tc_se_zn_up.m4a' : 'tc_se_zn_down.m4a', 1, 0);
        });
        if (E != null && last < E && u >= E) se(o, Z.n >= Z.max ? 'tc_se_doon.m4a' : 'sfx_big.m4a', Z.n >= Z.max ? 1 : BIG_GAIN, 0);      
        last = u;
        if (closeAt != null && u > closeAt + 0.52) { cv.removeEventListener('pointerdown', onTap); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); cv.classList.remove('on'); done(); return; }
        requestAnimationFrame(fr);
      };
      requestAnimationFrame(fr);
    });
    return { taps: taps.slice(), total: Z.start + Z.add * Z.n };
  }
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  const GK = { film: 'tc_gk_film2.mp4', end: 'tc_gk_end2.webp', sePc: 'tc_se_gk_pchun3.m4a', seHv: 'tc_se_gk_heaven.m4a', seTd: 'tc_se_gk_tedeen.m4a', v: 40000,
    line: 0.243, dim: 0.043, dark: 1.67, darkNo: 0.3, calm: 0.4, fade: 0.12, len: 2.4, text: 59 / 30, land: 0.17, wait: 1.0, stall: 0.8, still: 0.6, hold: 0.5 };
  
  const GKL = [[0, 48, 81, 1, 50], [0.043, 28, 55, 0.98, 33], [0.077, 11, 31, 0.83, 22], [0.110, 9, 26, 0.66, 18], [0.143, 9, 24, 0.56, 15], [0.177, 9, 18, 0.38, 11], [0.210, 9, 14, 0.16, 6], [0.243, 9, 12, 0, 3]];
  function gkAt(u) {                    
    if (!(u >= 0) || u >= GK.line) return null;
    let i = 0; while (i + 2 < GKL.length && u >= GKL[i + 1][0]) i++;
    const a = GKL[i], b = GKL[i + 1], q = clamp((u - a[0]) / (b[0] - a[0]), 0, 1);
    return [1, 2, 3, 4].map(j => a[j] + (b[j] - a[j]) * q);
  }
  
  
  function gkLine(q, cx, cy, hw, u) {
    const L = gkAt(u); if (!L) return 0;
    const k = hw * 2 / 582, I = L[2], ht = Math.max(1.5, L[1] * k * 0.58), a = clamp(L[0] / (L[1] * 1.16), 0.05, 0.9) / 2, r = Math.max(1, L[3] * k);
    q.save(); q.globalCompositeOperation = 'lighter';
    let gr = q.createLinearGradient(0, cy - ht, 0, cy + ht);      
    gr.addColorStop(0, 'rgba(255,24,16,0)'); gr.addColorStop(0.5 - a, `rgba(255,44,24,${0.55 * I})`); gr.addColorStop(0.5 - a * 0.5, `rgba(255,176,48,${0.9 * I})`); gr.addColorStop(0.5, `rgba(255,246,206,${I})`);
    gr.addColorStop(0.5 + a * 0.5, `rgba(255,176,48,${0.9 * I})`); gr.addColorStop(0.5 + a, `rgba(255,44,24,${0.55 * I})`); gr.addColorStop(1, 'rgba(255,24,16,0)');
    q.fillStyle = gr; q.fillRect(cx - hw, cy - ht, hw * 2, ht * 2);
    const F = Math.min(1, I * 1.6);      
    gr = q.createRadialGradient(cx, cy, 0, cx, cy, r * 2.3);
    gr.addColorStop(0, `rgba(255,252,236,${F})`); gr.addColorStop(0.3, `rgba(255,214,110,${0.85 * F})`); gr.addColorStop(0.62, `rgba(255,70,30,${0.4 * F})`); gr.addColorStop(1, 'rgba(255,30,16,0)');
    q.fillStyle = gr; q.beginPath(); q.arc(cx, cy, r * 2.3, 0, TAU); q.fill();
    for (const [rot, len, wd, al] of [[0, 6.4, 0.36, 0.9], [Math.PI / 2, 2.4, 0.3, 0.8], [-0.62, 3.4, 0.24, 0.6]]) {
      q.save(); q.translate(cx, cy); q.rotate(rot); q.scale(len, wd);
      const sg = q.createRadialGradient(0, 0, 0, 0, 0, r); sg.addColorStop(0, `rgba(255,250,224,${al * F})`); sg.addColorStop(0.5, `rgba(255,190,70,${0.5 * al * F})`); sg.addColorStop(1, 'rgba(255,60,24,0)');
      q.fillStyle = sg; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); q.restore();
    }
    q.restore(); return I;
  }
  function gkOpen(cv) {                 
    const st = cv.parentNode, el = document.createElement('div'), v = document.createElement('video'), im = new Image(), gk = { el, v, im, dead: false, woke: false, gone: false, imOk: false };
    el.className = 'tcgk'; el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#000;pointer-events:none;opacity:0';
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto'; v.loop = false;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('aria-hidden', 'true');
    const fill = 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;display:block';
    v.style.cssText = fill + ';background:#000'; im.style.cssText = fill + ';opacity:0'; im.alt = '';
    v.addEventListener('error', () => { gk.dead = true; });
    im.onload = () => { gk.imOk = true; }; im.onerror = () => { gk.imOk = false; };
    try { v.src = AP(GK.film); v.load(); } catch (e) { gk.dead = true; }
    im.src = AP(GK.end);
    el.appendChild(v); el.appendChild(im); st.insertBefore(el, cv);
    return gk;
  }
  function gkWake(gk) {                 
    if (!gk || gk.woke || gk.dead) return; gk.woke = true;
    try { const q = gk.v.play(); if (q && q.catch) q.catch(() => {}); gk.v.pause(); } catch (e) {   }
  }
  function gkGo(gk) {                   
    if (!gk || gk.dead || gk.gone) return false;
    try { gk.v.currentTime = 0; } catch (e) {   }
    let q = null; try { q = gk.v.play(); } catch (e) { gk.dead = true; return false; }
    if (q && q.catch) q.catch(() => { gk.dead = true; });
    return true;
  }
  function gkClose(gk) {
    if (!gk || gk.gone) return; gk.gone = true;
    try { gk.v.pause(); gk.v.removeAttribute('src'); gk.v.load(); } catch (e) {   }
    gk.el.remove();
  }
  function gkWord(txt, x, y, size) {     
    g.font = `900 ${size}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(96,16,0,0.5)'; g.lineWidth = size * 0.34; g.strokeText(txt, x, y + size * 0.06);
    g.strokeStyle = '#fffdf2'; g.lineWidth = size * 0.27; g.strokeText(txt, x, y);
    g.strokeStyle = '#9a0f0c'; g.lineWidth = size * 0.155; g.strokeText(txt, x, y);
    const gf = g.createLinearGradient(0, y - size * 0.46, 0, y + size * 0.46); gf.addColorStop(0, '#fffbe2'); gf.addColorStop(0.5, '#ffe060'); gf.addColorStop(1, '#ffa51a');
    g.fillStyle = gf; g.fillText(txt, x, y);
  }
  function gkWordsArt(txt) {             
    const X0 = -215, X1 = 215, Y0 = -125, Y1 = 135, qs = Math.max(0.2, PX * 1.25);
    const im = spr('gkw|' + txt + '|' + Math.round(qs * 100), (X1 - X0) * qs, (Y1 - Y0) * qs, q => {
      q.scale(qs, qs); q.translate(-X0, -Y0);
      q.font = `900 80px ${SANS}`; const w1 = q.measureText(txt).width, k1 = Math.min(1, 330 / Math.max(1, w1));
      q.save(); q.translate(0, -44); q.scale(k1, k1); gkWord(txt, 0, 0, 80); q.restore();
      gkWord('獲得', 0, 44, 88);
    });
    return [im, -X0, -Y0, X1 - X0, Y1 - Y0];
  }
  const GKCONF = ['#ffd65c', '#ff6a5c', '#fff4cf', '#6ad8ff', '#b98cff', '#7be08a'];
  function gkTelop(v, val, calm) {       
    if (v < 0) return;
    const cx = W / 2, cy = 512, T = GK.land;
    let s, a;
    if (calm) { s = 1; a = sm(v / 0.4); }
    else if (v < T) { const q = v / T, r = 1 - q; s = 1 + 0.6 * r * r * r; a = sm((q - 0.15) / 0.75); }      
    else { const q = clamp((v - T) / 0.26, 0, 1); s = 1 + 0.03 * Math.sin(Math.PI * q) * (1 - q); a = 1; }      
    const L = calm ? sm(v / 0.6) : sm((v - T * 0.6) / 0.35);      
    if (L > 0.001) {      
      const gi = spr('gkglow', 512, 512, (q, w) => { const m = w / 2, k = w / 600, gl = q.createRadialGradient(m, m, 10 * k, m, m, 300 * k);
        gl.addColorStop(0, 'rgba(255,246,210,0.5)'); gl.addColorStop(0.5, 'rgba(255,214,120,0.22)'); gl.addColorStop(1, 'rgba(255,190,80,0)'); q.fillStyle = gl; q.fillRect(0, 0, w, w); });
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= L; g.drawImage(gi, cx - 300, cy - 300, 600, 600); g.restore();
    }
    if (!calm) {
      confetti(GKCONF, Math.max(0, v - T), sm((v - T) / 0.5), W, H);      
      const q = (v - T) / 0.6; if (q > 0 && q < 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,240,180,${0.5 * (1 - q)})`; g.lineWidth = 8 - 6 * q;
        g.beginPath(); g.ellipse(cx, cy, 150 + 240 * easeOut(q), 90 + 150 * easeOut(q), 0, 0, TAU); g.stroke(); g.restore(); }      
    }
    const [wi, ox, oy, iw, ih] = gkWordsArt(String(Math.round(val)) + 'P');      
    g.save(); g.globalAlpha *= a; g.translate(cx, cy); g.scale(s, s); g.drawImage(wi, -ox, -oy, iw, ih);
    g.restore();
    for (let i = 0; i < 10; i++) {       
      const ang = i / 10 * TAU + 0.5 * hash(i + 21), x = cx + Math.cos(ang) * (170 + 22 * hash(i + 25)), y = cy + Math.sin(ang) * (84 + 16 * hash(i + 28));
      const q = calm ? 0.5 : 0.5 + 0.5 * Math.sin(TAU * (v / (1.6 + 0.9 * hash(i + 31)) + hash(i + 23)));
      sparkle(x, y, (8 + 10 * hash(i + 33)) * (0.35 + 0.65 * q), 0.9 * L * (0.3 + 0.7 * q));
    }
  }
  
  function gkFrame(cv, part, v, calm) {
    PX = cv.width / W; g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.setTransform(PX, 0, 0, PX, 0, 0);
    if (part === 'pc') { g.fillStyle = `rgba(0,0,0,${v < GK.dim ? 0.45 : 1})`; g.fillRect(0, 0, W, H); gkLine(g, W / 2, H / 2, W / 2, v); }
    else gkTelop(v, GK.v, !!calm);
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  async function geki(cv, o) {
    o = o || {};
    const calm = pcCalm(), pcOn = !!o.puchun && !calm, val = +o.v > 0 ? +o.v : GK.v, gk = gkOpen(cv);
    const T0 = pcOn ? GK.dark : calm ? GK.calm : GK.darkNo, FD = calm ? 0.4 : GK.fade;      
    if (pcOn) se(o, GK.sePc, 1, 0);
    if (!calm) gkWake(gk);      
    let hv = null, mode = null, textAt = null, hvSe = false, mv = null;      
    const R = { calm, puchun: pcOn, mode: null, hv: null, mv: null, textAt: null };      
    GKS = R;
    try {
      await play(cv, Object.assign({}, o, { tapMin: 1e9 }), (u, st) => {
        
        let black = pcOn ? (u < GK.dim ? 0.45 : 1) : sm(u / (T0 * 0.8));
        if (hv != null) black *= 1 - sm((u - hv) / FD);
        if (black > 0.003) { g.fillStyle = `rgba(0,0,0,${black})`; g.fillRect(0, 0, W, H); }
        if (pcOn) gkLine(g, W / 2, H / 2, W / 2, u);
        
        if (hv == null && u >= T0) {
          hv = u; R.hv = u;
          if (!calm && gkGo(gk)) mode = 'film'; else { mode = 'still'; gk.im.style.opacity = '1'; }
          gk.el.style.opacity = '1';
        }
        if (mode === 'film' && !hvSe && gk.v.currentTime > 0) { hvSe = true; se(o, GK.seHv, 1, 0); }      
        if (mode === 'film' && mv == null && gk.v.currentTime > 0.02) { mv = u; R.mv = u; }
        if (mode === 'film' && mv == null && (gk.dead || u > hv + GK.wait)) { mode = 'still'; gk.im.style.opacity = '1'; }      
        if (mode === 'film' && mv != null && textAt == null && u > mv + GK.text + GK.stall) { mode = 'still'; gk.im.style.opacity = '1'; }      
        if (mode === 'film' && gk.v.ended && gk.imOk) gk.im.style.opacity = '1';      
        R.mode = mode;
        
        if (textAt == null && hv != null && (mode === 'film' ? (gk.v.currentTime >= GK.text - 0.02 || gk.v.ended) : u >= hv + (calm ? 0.5 : GK.still))) { textAt = u; R.textAt = u; se(o, GK.seTd, 1, 0); }
        if (textAt != null) gkTelop(u - textAt, val, calm);
        if (st.closeAt != null) gk.el.style.opacity = String(Math.max(0, 1 - sm((u - st.closeAt) / 0.5)));      
        return { end: textAt != null ? textAt + GK.land + GK.hold : null, cover: black >= 0.999 || hv != null };      
      });
    } finally { gkClose(gk); }
    return val;
  }
  let GKS = null;
  function preload(th) { rtLoad(th || 'normal'); ['tk_door_closed.webp', 'tk_door_open.webp', 'tk_ticket.webp', 'tk_coin.webp', TELOP.src].forEach(img); }
  
  function warm(z) {
    if (!z) return;
    try {
      if (z.k === 'rt') { rtLoad(z.tier || 'normal'); if (z.tier && z.tier !== 'normal') img(TELOP.src); }
      else if (z.k === 'tk' || z.k === 'ct') { ['tk_door_closed.webp', 'tk_door_open.webp', z.k === 'ct' ? 'tk_coin.webp' : 'tk_ticket.webp'].forEach(img); pcParse(); }
      else if (z.k === 'zn') znLoad();
    } catch (e) {   }
  }
  return { roulette, ticket, zone, zoneFrame, puchun, preload, warm, idle: pcWarm, covers: cv => CURT > 0 || (COVER && (!cv || cv.classList.contains('on'))), _spr: SPR, _pc: { parse: pcParse, paint: pcPaint, PV }, PCH, TELOP, BOOM, bigFrame, ZN, geki, GK, GKL, gkLine, gkFrame, get gkState() { return GKS; }, zoneInfo: (o, taps) => { const Z = znZ(o); return { need: znNeed(Z), end: znEnd(Z, taps || []), total: Z.start + Z.add * Z.n }; } };
})();
window.TCFX = TCFX;

;

















const TCPlan = (() => {
  const PK = 'tengel.plan', SEEN = 'tengel.planseen', MINS = [20, 15, 10, 8, 5], MEMO_MAX = 300;
  
  const memoClean = v => { let t = String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, MEMO_MAX); if (/[\uD800-\uDBFF]$/.test(t)) t = t.slice(0, -1); return t; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const jaDate = s => { const [y, m, d] = String(s).split('-').map(Number); return `${y}年${m}月${d}日`; };
  const WD = ['日', '月', '火', '水', '木', '金', '土'];
  const raceHead = r => (r && r.venue ? String(r.venue) : '') + (r && r.r ? r.r + 'R' : '');      
  const wday = s => { const [y, m, d] = String(s).split('-').map(Number); return WD[new Date(y, m - 1, d).getDay()]; };
  let P = null, root = null, edit = null, auth = '', host = null, delAsk = null;      
  
  const OS = () => (typeof window !== 'undefined' && window.TCOshi) || null;
  const PED_LB = ['父', '母', '父の父', '父の母', '母の父', '母の母', '父の父の父', '父の父の母', '父の母の父', '父の母の母', '母の父の父', '母の父の母', '母の母の父', '母の母の母'];      
  let OL = [], editO = null, delAskO = null, openO = {};
  const oLoad = () => { const o = OS(); OL = o ? o.load() : []; };
  const oSave = () => { const o = OS(); if (o) OL = o.save(OL); };
  function load() {
    try { P = JSON.parse(localStorage.getItem(PK) || 'null'); } catch (e) { P = null; }
    if (!P || !Array.isArray(P.races)) P = { v: 1, on: false, races: [] };
    const td = today(), n0 = P.races.length;
    P.races = P.races.filter(r => r && r.date && r.date >= td);          
    if (P.races.length !== n0) save(true);
  }
  function save(quiet) {
    try { localStorage.setItem(PK, JSON.stringify(P)); } catch (e) {   }
    if (!quiet) resync();
    ping();
  }
  
  function ping() { try { document.dispatchEvent(new CustomEvent('tengel:plan')); } catch (e) {   } }
  function seen() { try { localStorage.setItem(SEEN, String(Date.now())); } catch (e) {   } ping(); }
  
  const startAt = r => { if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(r.date || '') || !/^\d{1,2}:\d{2}$/.test(r.time || '')) return 0; const d = r.date.split('-'), hm = r.time.split(':'); return new Date(+d[0], +d[1] - 1, +d[2], +hm[0], +hm[1], 0).getTime(); };
  
  const soonR = (r, now) => { const s = startAt(r); return !!(P && P.on && s && now < s && (r.notify || []).some(m => s - (+m) * 60000 <= now)); };
  function resync() { try { if (typeof window.syncNotify === 'function') window.syncNotify(); } catch (e) {   } }
  const N = () => window.TengelNative && window.TengelNative.notify ? window.TengelNative : null;
  async function authState() { try { const n = N(); if (!n) return ''; const r = await n.notify('status'); return (r && r.auth) || ''; } catch (e) { return ''; } }
  
  
  
  const css = `
#tcPlan{--tcpf:"BIZ UDPGothic","Hiragino Sans",sans-serif;position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;background:rgba(30,18,6,.55);padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif;color:#5a3a1c;touch-action:pan-y}
#tcPlan .pp{position:relative;margin:8px auto;width:calc(100% - 16px);max-width:540px;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;background:#fff8ec;border-radius:18px;box-shadow:0 8px 24px rgba(0,0,0,.4);overflow:hidden}
#tcPlan .ph{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px 8px 12px;background:linear-gradient(#f6e3bf,#efd6a8);border-bottom:2px solid #e2c48e}
#tcPlan .ph img{height:40px;max-width:60%;object-fit:contain}
#tcPlan .ph .sp{flex:1}
#tcPlan .bx{flex:none;height:36px;padding:0 14px;border-radius:18px;border:2px solid #d9b77c;background:#fff8ec;color:#7a4520;font:700 14px/1 var(--tcpf)}
#tcPlan .pb{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 12px 24px}
#tcPlan .board{background:#7a5232;border-radius:14px;padding:10px;box-shadow:inset 0 0 0 3px #5e3d22,inset 0 0 0 6px #9a6a40}
#tcPlan .cork{background:#e9d3a4 repeating-linear-gradient(45deg,rgba(150,110,60,.07) 0 6px,transparent 6px 12px);border-radius:8px;padding:12px 10px 14px;min-height:120px}
#tcPlan .bdt{text-align:center;font-size:22px;font-weight:700;color:#5b3412;letter-spacing:.04em;margin:2px 0 2px}
#tcPlan .bsub{text-align:center;font-size:14px;font-weight:700;color:#8a5a2a;margin:0 0 10px}
#tcPlan .dh{margin:14px 2px 6px;font-size:14px;font-weight:700;color:#5b3412;border-bottom:2px dashed rgba(91,52,18,.35);padding-bottom:3px}
#tcPlan .rc{position:relative;background:#fffdf7;border-radius:6px;padding:10px 10px 9px 12px;margin:0 0 10px;box-shadow:0 3px 0 rgba(90,55,20,.25);border-left:6px solid #e0a020}
#tcPlan .rc::before{content:"";position:absolute;top:-6px;left:50%;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff9cbc,#c2456f);box-shadow:0 1px 2px rgba(0,0,0,.35)}
#tcPlan .rt{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
#tcPlan .tm{font-size:22px;font-weight:700;color:#c2456f;font-variant-numeric:tabular-nums}
#tcPlan .nm{font-size:16px;font-weight:700;color:#5a3a1c;word-break:break-all}
#tcPlan .mt{font-size:12.5px;color:#8a6a48;margin-top:2px}
#tcPlan .ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;align-items:center}
#tcPlan .ch .lb{flex:none;white-space:nowrap;font:700 12px/1.2 var(--tcpf);color:#8a6a48;margin-right:2px}
#tcPlan .nb{min-width:52px;height:30px;border-radius:15px;border:2px solid #d9b77c;background:#fff;color:#8a5a2a;font:700 12.5px/1 var(--tcpf);padding:0 8px}
#tcPlan .nb[aria-pressed="true"]{background:#e0a020;border-color:#c98a10;color:#fff}
#tcPlan .nb:disabled{opacity:.45}
#tcPlan .ra{display:flex;gap:8px;justify-content:flex-end;margin-top:8px}
#tcPlan .sb{height:30px;padding:0 12px;border-radius:15px;border:2px solid #d9b77c;background:#fff8ec;color:#7a4520;font:700 12.5px/1 var(--tcpf)}
#tcPlan .sb.del{border-color:#e7a3b4;color:#b0445f}
#tcPlan .add{display:block;width:100%;height:46px;margin:12px 0 0;border-radius:23px;border:0;background:#c2456f;color:#fff;font:700 16px/1 var(--tcpf);box-shadow:0 3px 0 #8f2f4f}
#tcPlan .empty{text-align:center;color:#8a6a48;font-size:13.5px;padding:18px 6px 8px;line-height:1.6}
#tcPlan .olk .bdt{color:#8a6a48}
#tcPlan .onew{margin:8px 0 4px;padding:8px 10px;border-radius:10px;background:#fff3c4;border:1.5px solid #e2b33c;color:#5b3412;font:700 13.5px/1.5 var(--tcpf);text-align:center}
#tcPlan .nt{display:flex;align-items:center;gap:10px;background:#fffdf7;border:1.5px solid #ead7b2;border-radius:12px;padding:10px 12px;margin:0 0 12px}
#tcPlan .nt .tx{flex:1;font-size:13px;line-height:1.5}
#tcPlan .nt .tx b{display:block;font-size:15px;color:#5b3412}
#tcPlan .sw{flex:none;width:58px;height:32px;border-radius:16px;border:0;background:#cdbb9a;position:relative;padding:0}
#tcPlan .sw::after{content:"";position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3);transition:left .15s}
#tcPlan .sw[aria-checked="true"]{background:#3f9f5a}#tcPlan .sw[aria-checked="true"]::after{left:29px}
#tcPlan .warn{font-size:12px;color:#b0445f;margin-top:4px}
#tcPlan .sb.del.ask{background:#c2456f;color:#fff;border-color:#c2456f}
#tcPlan .fm{background:#fffdf7;border:1.5px solid #ead7b2;border-radius:12px;padding:12px}
#tcPlan .fm h3{margin:0 0 8px;font-size:16px;color:#5b3412}
#tcPlan .fm label{display:block;font-size:12.5px;color:#8a6a48;margin:10px 0 4px}
#tcPlan .fm input{display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;height:42px;margin:0;border-radius:10px;border:1.5px solid #d9b77c;background:#fff;color:#5a3a1c;font:700 16px/1 var(--tcpf);padding:0 10px;-webkit-appearance:none;appearance:none}
#tcPlan .fm .row2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
#tcPlan .fm .row2>div{min-width:0}
#tcPlan .fm input[type=date],#tcPlan .fm input[type=time]{text-align:left;padding:0 8px}
#tcPlan .fm input::-webkit-date-and-time-value{text-align:left;margin:0}
#tcPlan .fm input::-webkit-calendar-picker-indicator{margin:0 0 0 2px;padding:0}
#tcPlan .ocr{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;height:44px;border-radius:12px;border:2px dashed #c98a10;background:#fff4d6;color:#8a5a12;font:700 15px/1 var(--tcpf)}
#tcPlan .ocrh{margin:7px 2px 0;font-size:12.5px;line-height:1.6;color:#8a6a48}
#tcPlan .ocw{display:flex;align-items:center;gap:8px}
#tcPlan .ocw .ocr{flex:1 1 auto;min-width:0;width:auto}
#tcPlan .ocq{flex:none;display:grid;place-items:center;width:40px;height:40px;padding:0;margin:0;border-radius:50%;border:2px solid #fff;background:linear-gradient(180deg,#ffd76a,#e2a23b);color:#3a2405;font:900 21px/1 "Hiragino Sans","Hiragino Kaku Gothic ProN",system-ui,sans-serif;box-shadow:0 2px 7px rgba(90,58,28,.35);-webkit-appearance:none;appearance:none}
#tcPlan .ocq:active{transform:translateY(1px)}
#tcPlan .ocrh b{color:#b8650f}
#tcPlan .om{font-size:12.5px;color:#3f7f3a;margin-top:6px;min-height:1em}
#tcPlan .mm{display:block;width:100%;box-sizing:border-box;margin:8px 0 0;min-height:42px;border-radius:8px;border:1.5px dashed #d9b77c;background:#fff9dc;color:#5a3a1c;font:400 16px/1.45 var(--tcpf);padding:8px 10px;resize:none;overflow:hidden;-webkit-appearance:none;appearance:none}
#tcPlan .mm::placeholder,#tcPlan .fm textarea::placeholder{color:#b39a72}
#tcPlan input,#tcPlan textarea{-webkit-user-select:text;user-select:text}
#tcPlan .mm:focus{outline:0;border-style:solid;border-color:#e0a020;background:#fffdf2}
#tcPlan .fm textarea{display:block;width:100%;box-sizing:border-box;min-height:66px;border-radius:10px;border:1.5px solid #d9b77c;background:#fff;color:#5a3a1c;font:400 16px/1.45 var(--tcpf);padding:8px 10px;resize:none;overflow:hidden;-webkit-appearance:none;appearance:none}
#tcPlan .fa{display:flex;gap:10px;margin-top:14px}
#tcPlan .pj{flex:none;display:flex;gap:8px;padding:8px 12px;background:#fff8ec;border-bottom:1.5px solid #ead7b2}
#tcPlan .pj[hidden]{display:none}
#tcPlan .pj button{flex:1 1 0;min-width:0;height:34px;border-radius:17px;border:2px solid #d9b77c;background:#fff8ec;color:#7a4520;font:700 13px/1 var(--tcpf);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;-webkit-tap-highlight-color:transparent}
#tcPlan .pj button[aria-pressed="true"]{background:#7a4520;border-color:#7a4520;color:#fff8ec}
#tcPlan .sn{flex:none;align-self:center;font-size:12px;font-weight:700;line-height:1.2;color:#fff;background:#c2456f;border-radius:10px;padding:3px 8px;white-space:nowrap}
#tcPlan .sn[hidden]{display:none}
#tcPlan .oboard{margin-top:14px}
#tcPlan .oc{position:relative;background:#fffdf7;border-radius:6px;padding:9px 10px 9px 12px;margin:0 0 10px;box-shadow:0 3px 0 rgba(90,55,20,.25);border-left:6px solid #5aa7c4}
#tcPlan .oc::before{content:"";position:absolute;top:-6px;left:50%;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#9fd8f0,#3f8fb0);box-shadow:0 1px 2px rgba(0,0,0,.35)}
#tcPlan .oh{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;padding:0;margin:0;text-align:left;color:inherit;font:inherit;-webkit-tap-highlight-color:transparent}
#tcPlan .onm{flex:1 1 auto;min-width:0;font-size:17px;font-weight:700;color:#5a3a1c;word-break:break-all}
#tcPlan .otg{flex:none;font-size:12px;font-weight:700;color:#8a5a2a;border:2px solid #d9b77c;border-radius:14px;padding:5px 9px;background:#fff8ec;white-space:nowrap}
#tcPlan .osum{font-size:12.5px;color:#8a6a48;margin-top:3px;word-break:break-all}
#tcPlan .pedh{display:grid;grid-template-columns:30fr 33fr 37fr;gap:3px;margin:8px 0 3px;font-size:10.5px;font-weight:700;color:#8a6a48;text-align:center}
#tcPlan .ped{display:grid;grid-template-columns:30fr 33fr 37fr;grid-auto-rows:minmax(31px,auto);gap:3px}
#tcPlan .pc{display:flex;flex-direction:column;justify-content:center;min-width:0;border-radius:6px;padding:3px 4px;border:1px solid #cfe0ee;background:#eef5fb}
#tcPlan .pc.f{border-color:#f0cfd8;background:#fdeff3}
#tcPlan .pc small{font-size:9.5px;line-height:1.2;color:#8a7a68}
#tcPlan .pc b{font-size:11.5px;line-height:1.25;letter-spacing:-.02em;color:#5a3a1c;word-break:break-all}
#tcPlan .pc.e b{color:#c9b89c;font-weight:400}
#tcPlan .add.oadd{background:#3f8fb0;box-shadow:0 3px 0 #2c6a85}
#tcPlan .add:disabled{background:#cdbb9a;box-shadow:none}
#tcPlan .fm h4{margin:16px 0 0;font-size:13.5px;color:#5b3412;border-bottom:2px dashed rgba(91,52,18,.3);padding-bottom:2px}
#tcPlan .fa button{flex:1;height:44px;border-radius:22px;font:700 15px/1 var(--tcpf)}
#tcPlan .fa .ok{border:0;background:#c2456f;color:#fff;box-shadow:0 3px 0 #8f2f4f}
#tcPlan .fa .ng{border:2px solid #d9b77c;background:#fff8ec;color:#7a4520}
#tcPlan .okt{display:inline-flex;align-items:center;gap:4px;margin-right:auto;align-self:center;padding:4px 10px 4px 7px;border-radius:13px;background:#e3f4e8;color:#17703f;font:700 12.5px/1.2 var(--tcpf);white-space:nowrap}
#tcPlan .okt svg{flex:none;width:15px;height:15px}
#tcPlan .nw .okt{background:#1fa463;color:#fff}
#tcPlan .nw{animation:tcpNew 1.6s ease-out 2 both}
@keyframes tcpNew{0%{box-shadow:0 3px 0 rgba(90,55,20,.25),0 0 0 0 rgba(31,164,99,0)}25%{box-shadow:0 3px 0 rgba(90,55,20,.25),0 0 0 5px rgba(31,164,99,.75),0 0 22px 4px rgba(31,164,99,.45)}100%{box-shadow:0 3px 0 rgba(90,55,20,.25),0 0 0 0 rgba(31,164,99,0)}}
@media (prefers-reduced-motion:reduce){#tcPlan .nw{animation:none;box-shadow:0 0 0 4px #1fa463}}
`;
  function build(el) {
    if (!document.getElementById('tcPlanCss')) { const s = document.createElement('style'); s.id = 'tcPlanCss'; s.textContent = css; document.head.appendChild(s); }
    root = document.createElement('div'); root.id = 'tcPlan'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', '作戦会議');
    root.innerHTML = `<div class="pp"><div class="ph"><img src="tc_icon_plan.webp" alt="作戦会議"><span class="sp"></span><button type="button" class="bx" data-p="close">閉じる</button></div><div class="pj" role="group" aria-label="行き先" hidden></div><div class="pb"></div></div><input type="file" accept="image/*" multiple hidden data-p="file">`;
    el.appendChild(root);
    root.querySelector('.pb').addEventListener('scroll', pjSync, { passive: true });      
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.querySelector('[data-p=file]').addEventListener('change', onFile);
  }
  
  
  
  
  
  const OKI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const NEW_MS = 6000;
  let fresh = null, freshT = 0;      
  const isNw = id => !!(fresh && fresh.id === id && !fresh.wait);
  const okTag = (id, base) => { const t = isNw(id) ? fresh.t : base; return t ? `<span class="okt">${OKI}${esc(t)}</span>` : ''; };
  const cardOf = id => (root && [...root.querySelectorAll('.rc[data-rid],.oc[data-oid]')].find(e => (e.dataset.rid || e.dataset.oid) === id)) || null;
  function freshOff() { clearTimeout(freshT); freshT = 0; fresh = null; }
  
  function freshGo() {
    if (!fresh) return; fresh.wait = false; const f = fresh, el = cardOf(f.id); clearTimeout(freshT);
    if (el) { el.classList.remove('nw'); void el.offsetWidth; el.classList.add('nw'); freshTag(el, f.t); }
    freshT = setTimeout(() => { if (fresh !== f) return; const e2 = cardOf(f.id); freshOff(); if (e2) { e2.classList.remove('nw'); freshTag(e2, e2.classList.contains('rc') ? '予約済み' : ''); } }, NEW_MS);
  }
  function freshTag(el, t) { const ra = el.querySelector('.ra'); if (!ra) return; const o = ra.querySelector('.okt'); if (o) o.remove(); if (t) ra.insertAdjacentHTML('afterbegin', `<span class="okt">${OKI}${esc(t)}</span>`); }
  function intoView(id) { const pb = root && root.querySelector('.pb'), el = cardOf(id); if (!pb || !el) return; const y = yIn(pb, el), h = el.offsetHeight; if (y < pb.scrollTop + 8 || y + h > pb.scrollTop + pb.clientHeight - 8) pb.scrollTop = Math.max(0, y - Math.max(8, (pb.clientHeight - h) / 2)); }
  
  function bellOf(r) {
    if (!r.time) return ['🔕', '発走時間を入れると、発走の前にお知らせできるよ（「直す」から入れられるよ）'];
    if (startAt(r) <= Date.now()) return ['🔕', '発走時間を過ぎているから、お知らせは出ないよ'];
    if (!P.on) return ['🔕', '通知はオフだよ。アプリを開いたときに画面の上でお知らせするね（一覧の上の「通知」をオンにすると、閉じていても届くよ）'];
    if (auth === 'denied') return ['🔕', 'iPhoneの設定で通知がオフになっているよ。アプリを開いたときに画面の上でお知らせするね'];
    if (!(r.notify || []).length) return ['🔔', 'お知らせの時間は、一覧の「20分前」などを押して選んでね'];
    return ['🔔', `発走の${r.notify.join('・')}分前にお知らせするよ`];
  }
  function doneShow(r, unlocked) {
    const W = window.TengelRsv; if (!W) { freshGo(); return; }
    const hd = raceHead(r), dup = !!hd && String(r.name || '').replace(/\s/g, '').startsWith(hd), d = r.date.split('-');
    if (fresh) fresh.wait = true;
    W.show({ key: r.id, date: `${+d[1]}/${+d[2]}（${wday(r.date)}）${r.time ? ` ${r.time}発走` : ''}`, head: dup ? r.name : hd || r.name || 'レース', name: dup || !hd ? '' : r.name,
      rows: [r.n || r.dist ? [[r.n ? r.n + '頭' : '', r.dist ? r.dist + 'm' : ''].filter(Boolean).join('・'), ''] : null], bell: bellOf(r), unlock: unlocked ? '🔓 推し馬も使えるようになったよ！' : '',
      foot: 'この一覧と、上の「やりたいレースを予約！」からいつでも見られるよ', to: () => cardOf(r.id), land: freshGo });
  }
  function chipRow(r) {
    return `<div class="ch"><span class="lb">通知</span>` + MINS.map(m => `<button type="button" class="nb" data-p="nt" data-id="${esc(r.id)}" data-m="${m}" aria-pressed="${(r.notify || []).includes(m)}"${P.on ? '' : ' disabled'}>${m}分前</button>`).join('') + '</div>';
  }
  
  const memoBox = r => `<textarea class="mm" data-p="memo" data-id="${esc(r.id)}" rows="1" maxlength="${MEMO_MAX}" placeholder="📝 メモを書く（作戦など）" aria-label="メモ" autocomplete="off" autocapitalize="off" spellcheck="false">\n${esc(r.memo || '')}</textarea>`;
  
  function fit(t) { if (!t) return; t.style.height = 'auto'; t.style.height = (t.scrollHeight + 3) + 'px'; }
  function fitAll() { if (root) root.querySelectorAll('textarea').forEach(fit); }
  
  function onInput(e) {
    const t = e.target; if (!t || t.tagName !== 'TEXTAREA') return;
    fit(t);
    if (t.dataset.p === 'omemo') {      
      const o = OL.find(x => x.id === t.dataset.id), os = OS(); if (!o || !os) return;
      const v = os.str(t.value, os.MEMO_MAX, true); if ((o.memo || '') === v) return;
      o.memo = v; oSave(); return;
    }
    if (t.dataset.p !== 'memo' || !P) return;
    const r = P.races.find(x => x.id === t.dataset.id); if (!r) return;
    const v = memoClean(t.value); if ((r.memo || '') === v) return;
    r.memo = v; save(true);
  }
  function paint() {
    if (!root) return; const b = root.querySelector('.pb');
    if (edit) { pjPaint(false); b.innerHTML = formHtml(); fitAll(); return; }
    if (editO) { pjPaint(false); b.innerHTML = oFormHtml(); fitAll(); return; }
    const td = today(), list = P.races.slice().sort((a, c) => (a.date + a.time).localeCompare(c.date + c.time));
    const off = auth === 'denied';
    let h = '';      
    h += `<div class="nt"><div class="tx"><b>通知 ${P.on ? 'オン' : 'オフ'}</b>オンにすると、レースごとに選んだ時間（20・15・10・8・5分前）にお知らせするよ。オフのときは、アプリを開いたときに画面の上でお知らせするよ${off && P.on ? '<div class="warn">iPhoneの通知がオフになってるよ。iPhoneの「設定」→「通知」→「テンゲル」で通知を許可してね</div>' : ''}</div>`
      + `<button type="button" class="sw" role="switch" aria-checked="${!!P.on}" aria-label="通知" data-p="on"></button></div>`;
    h += `<div class="board"><div class="cork"><div class="bdt">${jaDate(td)}（${wday(td)}）</div><div class="bsub">お気に入りレース一覧</div>`;
    if (!list.length) h += '<div class="empty">まだ予約したレースはないよ<br>下の「＋ レースを予約」から入れてね</div>';
    let cur = '';
    list.forEach(r => {
      if (r.date !== cur) { cur = r.date; if (r.date !== td) h += `<div class="dh">${jaDate(r.date)}（${wday(r.date)}）</div>`; }
      
      const hd = raceHead(r), ttl = r.name || hd || 'レース', dup = !!hd && String(ttl).replace(/\s/g, '').startsWith(hd);
      const meta = [!dup && r.venue ? esc(r.venue) : '', !dup && r.r ? esc(r.r) + 'R' : '', r.n ? esc(r.n) + '頭' : '', r.dist ? esc(r.dist) + 'm' : ''].filter(Boolean).join('・');
      h += `<div class="rc${isNw(r.id) ? ' nw' : ''}" data-rid="${esc(r.id)}"><div class="rt"><span class="tm">${esc(r.time || '--:--')}</span><span class="nm">${esc(ttl)}</span><span class="sn" data-sn="${esc(r.id)}" hidden>🔔 まもなく発走</span></div>${meta ? `<div class="mt">${meta}</div>` : ''}${memoBox(r)}${chipRow(r)}`
        + `<div class="ra">${okTag(r.id, '予約済み')}<button type="button" class="sb" data-p="edit" data-id="${esc(r.id)}">直す</button><button type="button" class="sb del${delAsk === r.id ? ' ask' : ''}" data-p="del" data-id="${esc(r.id)}">${delAsk === r.id ? '本当に消す？' : '消す'}</button></div></div>`;
    });
    h += `<button type="button" class="add" data-p="add">＋ レースを予約</button></div></div>`;
    h += oBoardHtml();
    const y0 = b.scrollTop;
    b.innerHTML = h; fitAll(); oPad();
    if (oshiMode && b.scrollTop !== y0) b.scrollTop = y0;      
    pjPaint(true); soonPaint();
  }
  
  
  function pjPaint(on) {
    const pj = root && root.querySelector('.pj'); if (!pj) return;
    const os = OS(), show = !!(on && os);
    if (pj.hidden !== !show) pj.hidden = !show;
    if (!show) return;
    pj.innerHTML = `<button type="button" data-p="jr" aria-pressed="false">📋 作戦会議<span class="jb" hidden> 🔔</span></button><button type="button" data-p="jo" aria-pressed="false">${oLocked() ? '🔒 推し馬' : `🐴 推し馬 ${OL.length}/${os.MAX}`}</button>`;      
    pjMark();
  }
  
  function pjMark() {
    const pj = root && root.querySelector('.pj'); if (!pj || pj.hidden) return;
    const pb = root.querySelector('.pb'), ob = root.querySelector('.oboard');
    const o = !!ob && ob.getBoundingClientRect().top - pb.getBoundingClientRect().top <= Math.min(120, pb.clientHeight * 0.35);
    pj.querySelectorAll('button').forEach(x => { const v = String((x.dataset.p === 'jo') === o); if (x.getAttribute('aria-pressed') !== v) x.setAttribute('aria-pressed', v); });
  }
  let pjRaf = 0;
  function pjSync() { if (!pjRaf) pjRaf = requestAnimationFrame(() => { pjRaf = 0; pjMark(); }); }
  
  let snT = 0;
  function soonPaint() {
    if (!root || !P) return; const now = Date.now();
    root.querySelectorAll('.sn[data-sn]').forEach(e => { const on = soonR(P.races.find(x => x.id === e.dataset.sn), now); if (e.hidden !== !on) e.hidden = !on; });
    const jb = root.querySelector('.pj .jb'), any = P.races.some(r => soonR(r, now)); if (jb && jb.hidden !== !any) jb.hidden = !any;
  }
  
  const oMemoBox = o => `<textarea class="mm" data-p="omemo" data-id="${esc(o.id)}" rows="1" maxlength="${OS().MEMO_MAX}" placeholder="📝 備考を書く（特徴・狙い目など）" aria-label="備考" autocomplete="off" autocapitalize="off" spellcheck="false">\n${esc(o.memo || '')}</textarea>`;
  
  function pedTable(o) {
    const cell = (i, r0, span, col) => `<div class="pc ${i % 2 ? 'f' : 'm'}${o.ped[i] ? '' : ' e'}" data-i="${i}" style="grid-column:${col};grid-row:${r0} / span ${span}"><small>${PED_LB[i]}</small><b>${o.ped[i] ? esc(o.ped[i]) : '—'}</b></div>`;
    let h = '<div class="pedh"><span>親</span><span>おじいちゃん</span><span>ひいおじいちゃん</span></div><div class="ped">' + cell(0, 1, 4, 1) + cell(1, 5, 4, 1);
    for (let k = 0; k < 4; k++) h += cell(2 + k, 1 + k * 2, 2, 2);
    for (let k = 0; k < 8; k++) h += cell(6 + k, 1 + k, 1, 3);
    return h + '</div>';
  }
  
  
  const oLocked = () => { const F = window.TengelFirst; return !!F && !F.has('oshi'); };
  let oNew = false;      
  function oBoardHtml() {
    const os = OS(); if (!os) return '';
    if (oLocked()) return `<div class="board oboard olk"><div class="cork"><div class="bdt">🔒 推し馬</div><div class="bsub">まだ使えないよ</div>`
      + `<div class="empty">上の「＋ レースを予約」でやりたいレースを1回予約すると、推し馬が解放されるよ<br>推し馬は${os.MAX}頭まで登録できるよ（名前・血統・備考）</div></div></div>`;
    let h = `<div class="board oboard"><div class="cork"><div class="bdt">推し馬</div><div class="bsub">${OL.length}頭（${os.MAX}頭まで登録できるよ）</div>`;
    if (oNew) h += '<div class="onew">🔓 推し馬が解放されたよ！好きな馬を登録してね</div>';
    if (!OL.length) h += '<div class="empty">まだ推し馬はいないよ<br>下の「＋ 推し馬を登録」から入れてね</div>';
    OL.forEach(o => {
      const open = !!openO[o.id], sum = [o.ped[0] ? '父：' + esc(o.ped[0]) : '', o.ped[1] ? '母：' + esc(o.ped[1]) : ''].filter(Boolean).join('　');
      h += `<div class="oc${isNw(o.id) ? ' nw' : ''}" data-oid="${esc(o.id)}"><button type="button" class="oh" data-p="otog" data-id="${esc(o.id)}" aria-expanded="${open}"><span class="onm">🐴 ${esc(o.name)}</span><span class="otg">${open ? '閉じる ▲' : '血統を見る ▼'}</span></button>`
        + (open ? pedTable(o) : (sum ? `<div class="osum">${sum}</div>` : '')) + oMemoBox(o)
        + `<div class="ra">${okTag(o.id, '')}<button type="button" class="sb" data-p="oedit" data-id="${esc(o.id)}">直す</button><button type="button" class="sb del${delAskO === o.id ? ' ask' : ''}" data-p="odel" data-id="${esc(o.id)}">${delAskO === o.id ? '本当に消す？' : 'この推し馬を消す'}</button></div></div>`;
    });
    const full = OL.length >= os.MAX;
    return h + `<button type="button" class="add oadd" data-p="oadd"${full ? ' disabled' : ''}>${full ? `推し馬は${os.MAX}頭まで（いっぱいだよ）` : '＋ 推し馬を登録'}</button></div></div>`;
  }
  function oFormHtml() {
    const o = editO, os = OS();
    const inp = i => `<div><label>${PED_LB[i]}</label><input data-o="p${i}" type="text" maxlength="${os.NAME_MAX}" value="${esc(o.ped[i] || '')}" autocomplete="off" autocapitalize="off" spellcheck="false"></div>`;
    return `<div class="fm ofm"><h3>${o._new ? '推し馬を登録' : '推し馬を直す'}</h3><div class="om" aria-live="polite">${esc(o._msg || '')}</div>`
      + `<label>名前</label><input data-o="name" type="text" maxlength="${os.NAME_MAX}" value="${esc(o.name || '')}" placeholder="推し馬の名前" autocomplete="off" autocapitalize="off" spellcheck="false">`
      + `<h4>親（2頭）</h4><div class="row2">${inp(0)}${inp(1)}</div>`
      + `<h4>おじいちゃん（4頭）</h4><div class="row2">${inp(2)}${inp(3)}</div><div class="row2">${inp(4)}${inp(5)}</div>`
      + `<h4>ひいおじいちゃん（8頭）</h4>` + [6, 8, 10, 12].map(i => `<div class="row2">${inp(i)}${inp(i + 1)}</div>`).join('')
      + `<label>備考</label><textarea data-o="memo" rows="2" maxlength="${os.MEMO_MAX}" placeholder="例）得意な距離・気になるところ" aria-label="備考" autocomplete="off" autocapitalize="off" spellcheck="false">\n${esc(o.memo || '')}</textarea>`
      + `<div class="fa"><button type="button" class="ng" data-p="ocancel">やめる</button><button type="button" class="ok" data-p="osave">保存</button></div></div>`;
  }
  function oReadForm() {
    if (!root || !editO) return; const os = OS(), q = k => root.querySelector(`[data-o="${k}"]`);
    editO.name = os.str(q('name') ? q('name').value : '', os.NAME_MAX);
    for (let i = 0; i < os.PED; i++) { const el = q('p' + i); editO.ped[i] = os.str(el ? el.value : '', os.NAME_MAX); }
    const m = q('memo'); if (m) editO.memo = os.str(m.value, os.MEMO_MAX, true);
  }
  
  
  
  let oshiMode = false;
  function oPad() {
    if (!root) return; const pb = root.querySelector('.pb'), ob = root.querySelector('.oboard'); let sp = pb.querySelector('.osp');
    if (!oshiMode || !ob) { if (sp) sp.remove(); return; }
    if (!sp) { sp = document.createElement('div'); sp.className = 'osp'; sp.setAttribute('aria-hidden', 'true'); pb.appendChild(sp); }
    sp.style.height = '0px';
    const end = yIn(pb, sp) + (parseFloat(getComputedStyle(pb).paddingBottom) || 0);      
    const need = pb.clientHeight - 8 - (end - yIn(pb, ob));
    sp.style.height = Math.max(0, Math.ceil(need)) + 'px';
  }
  
  const yIn = (pb, el) => el.getBoundingClientRect().top - pb.getBoundingClientRect().top + pb.scrollTop;
  const oJump = id => { const pb = root.querySelector('.pb'), el = id ? root.querySelector(`.oc[data-oid="${id}"]`) : root.querySelector('.oboard'); if (pb && el) pb.scrollTop = Math.max(0, yIn(pb, el) - 8); };
  function formHtml() {
    const r = edit;
    return `<div class="fm"><h3>${r._new ? 'レースを予約' : 'レースを直す'}</h3>`
      
      
      + `<div class="ocw"><button type="button" class="ocr" data-p="ocr">📷 画像から読み取る（3枚まで）</button>${window.TengelHelp ? '<button type="button" class="ocq" data-p="help" aria-label="画像の読み込みと作戦会議の使い方" title="使い方">!</button>' : ''}</div>`
      
      + `<div class="ocrh"><b>📸 レースの画像を送ってね！</b>出走表やオッズの画面のスクショを1〜3枚選ぶと、開催場・R・レース名・出走頭数・距離・発走時間を読み取るよ（ポイントは使わないよ）</div>`
      + `<div class="om" aria-live="polite">${esc(r._msg || '')}</div>`
      + `<label>レース名</label><input data-f="name" type="text" maxlength="40" value="${esc(r.name || '')}" placeholder="例）〇〇11R 〇〇特別" autocomplete="off">`
      + `<div class="row2"><div><label>日付</label><input data-f="date" type="date" value="${esc(r.date || today())}"></div><div><label>発走時間</label><input data-f="time" type="time" value="${esc(r.time || '')}"></div></div>`
      + `<div class="row2"><div><label>出走頭数</label><input data-f="n" type="number" inputmode="numeric" min="2" max="18" value="${esc(r.n || '')}" placeholder="例）12"></div><div><label>距離（m）</label><input data-f="dist" type="number" inputmode="numeric" min="800" max="4000" step="100" value="${esc(r.dist || '')}" placeholder="例）1600"></div></div>`
      + `<label>メモ</label><textarea data-f="memo" rows="2" maxlength="${MEMO_MAX}" placeholder="例）パドックを見てから決める" aria-label="メモ" autocomplete="off" autocapitalize="off" spellcheck="false">\n${esc(r.memo || '')}</textarea>`
      + `<div class="fa"><button type="button" class="ng" data-p="cancel">やめる</button><button type="button" class="ok" data-p="save">${r._new ? '予約する' : '保存'}</button></div></div>`;
  }
  function readForm() {
    if (!root || !edit) return; const v = k => { const i = root.querySelector(`[data-f="${k}"]`); return i ? i.value.trim() : ''; };
    edit.name = v('name'); edit.date = v('date') || today(); edit.time = v('time'); edit.n = v('n') ? Math.round(+v('n')) : ''; edit.dist = v('dist') ? Math.round(+v('dist')) : '';
    const m = root.querySelector('[data-f="memo"]'); if (m) edit.memo = memoClean(m.value);
  }
  
  
  
  
  async function onFile(e) {
    const fs = Array.from((e.target.files) || []).slice(0, 3); e.target.value = ''; if (!fs.length || !edit) return;
    readForm(); edit._msg = `${fs.length}枚の画像を読み取り中…`; paint();
    try {
      const s = window.claude && window.claude.use ? await window.claude.use('sample') : null;
      if (!s || !s.json) throw new Error('none');
      const d = await s.json('', { images: fs });
      const got = [];
      
      
      
      const vn = d.venue ? String(d.venue).trim().slice(0, 8) : '', rn = +d.r >= 1 && +d.r <= 12 ? Math.round(+d.r) : 0, nm = d.rname ? String(d.rname).trim() : '';
      if (vn) got.push('開催場'); if (rn) got.push('R'); if (nm) got.push('レース名');
      if (vn || rn || nm) edit.name = [vn + (rn ? rn + 'R' : ''), nm].filter(Boolean).join(' ').slice(0, 40);
      if (vn) edit.venue = vn; if (rn) edit.r = rn;
      let n = +d.n || 0, nBy = '';
      if (!n && d.names && typeof d.names === 'object') {
        const ks = Object.keys(d.names).map(Number).filter(x => x >= 1 && x <= 18).sort((x, y) => x - y);
        if (ks.length >= 4 && ks[ks.length - 1] === ks.length) { n = ks.length; nBy = '（写っていた馬の数）'; }
      }
      if (n >= 2 && n <= 18) { edit.n = n; got.push('頭数' + nBy); }
      if (d.dist) { edit.dist = +d.dist; got.push('距離'); }
      if (d.start) { edit.time = String(d.start).padStart(5, '0'); got.push('発走時間'); }
      if (d.date && /^\d{4}-\d{2}-\d{2}$/.test(d.date) && d.date >= today()) edit.date = d.date;
      const miss = ['開催場', 'R', 'レース名', '頭数', '距離', '発走時間'].filter(x => !got.some(g => g.startsWith(x)));
      edit._msg = got.length ? `読み取ったよ（${got.join('・')}）。${miss.length ? `読めなかった：${miss.join('・')} → 手で入れてね。` : ''}違う所は直してね` : '読み取れなかったよ。手で入れてね';
    } catch (er) { edit._msg = '読み取れなかったよ。手で入れてね'; }
    paint();
  }
  async function onClick(e) {
    const a = e.target.closest('[data-p]'); if (!a) { if (delAsk || delAskO) { delAsk = null; delAskO = null; paint(); } if (e.target === root) close(); return; }
    const k = a.dataset.p;
    
    if (k === 'memo' || k === 'omemo') { if (delAsk || delAskO) { delAsk = null; delAskO = null; const d = root.querySelector('.sb.del.ask'); if (d) { d.classList.remove('ask'); d.textContent = d.dataset.p === 'odel' ? 'この推し馬を消す' : '消す'; } } return; }
    if (k !== 'del') delAsk = null;
    if (k !== 'odel') delAskO = null;
    
    if (k === 'jr') { oshiMode = false; oPad(); root.querySelector('.pb').scrollTop = 0; pjMark(); return; }
    if (k === 'jo') { oshiMode = true; oPad(); oJump(null); pjMark(); return; }
    if (k === 'otog') { const id = a.dataset.id; if (openO[id]) delete openO[id]; else openO[id] = 1; paint(); return; }
    if (k === 'oadd') { const os = OS(); if (!os || OL.length >= os.MAX) return; editO = { _new: true, id: 'o' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), name: '', ped: Array(os.PED).fill(''), memo: '' }; paint(); root.querySelector('.pb').scrollTop = 0; return; }
    if (k === 'oedit') { const o = OL.find(x => x.id === a.dataset.id); if (!o) return; editO = { id: o.id, name: o.name, ped: o.ped.slice(), memo: o.memo || '', at: o.at || '' }; paint(); root.querySelector('.pb').scrollTop = 0; return; }
    if (k === 'odel') {      
      const o = OL.find(x => x.id === a.dataset.id); if (!o) return;
      if (delAskO !== o.id) { delAskO = o.id; paint(); return; }
      delAskO = null; OL = OL.filter(x => x.id !== o.id); delete openO[o.id]; oSave(); paint(); return;
    }
    if (k === 'ocancel') { editO = null; paint(); oJump(null); return; }
    if (k === 'osave') {
      oReadForm(); const o = editO, os = OS(); if (!os) return;
      if (!o.name) { o._msg = '名前を入れてね'; paint(); root.querySelector('.pb').scrollTop = 0; return; }
      const i = OL.findIndex(x => x.id === o.id);
      if (i < 0 && OL.length >= os.MAX) { o._msg = `推し馬は${os.MAX}頭までだよ`; paint(); root.querySelector('.pb').scrollTop = 0; return; }
      const out = { id: o.id, name: o.name, ped: o.ped.slice(0, os.PED), memo: o.memo || '', at: o.at || new Date().toISOString() };
      if (i >= 0) OL[i] = out; else OL.push(out);
      freshOff(); fresh = { id: out.id, t: i >= 0 ? '直したよ' : '登録したよ' };      
      oSave(); editO = null; paint(); oJump(out.id); freshGo(); return;
    }
    if (k === 'close') { close(); return; }
    if (k === 'on') {
      if (!P.on) {
        const n = N(); let ok = true;
        if (n) { try { const r = await n.notify('permission'); auth = (r && r.auth) || auth; ok = !!(r && (r.granted || r.auth === 'authorized' || r.auth === 'provisional')); } catch (er) { ok = false; } }
        P.on = true; save(); if (!ok) auth = 'denied';
      } else { P.on = false; save(); }
      paint(); return;
    }
    if (k === 'nt') {
      const r = P.races.find(x => x.id === a.dataset.id); if (!r) return; const m = +a.dataset.m;
      r.notify = (r.notify || []).includes(m) ? r.notify.filter(x => x !== m) : (r.notify || []).concat(m).sort((x, y) => y - x);
      save(); paint(); return;
    }
    if (k === 'add') { addNew(); return; }
    if (k === 'edit') { const r = P.races.find(x => x.id === a.dataset.id); if (!r) return; edit = Object.assign({}, r); paint(); root.querySelector('.pb').scrollTop = 0; return; }
    if (k === 'del') {
      const r = P.races.find(x => x.id === a.dataset.id); if (!r) return;
      
      
      if (delAsk !== r.id) { delAsk = r.id; paint(); return; }
      delAsk = null; P.races = P.races.filter(x => x.id !== r.id); save(); paint(); return;
    }
    if (k === 'cancel') { edit = null; paint(); return; }
    if (k === 'ocr') { readForm(); root.querySelector('[data-p=file]').click(); return; }
    if (k === 'help') { readForm(); if (window.TengelHelp) window.TengelHelp.open('plan', a); return; }      
    if (k === 'save') {
      readForm(); const r = edit;
      if (!r.name && !r.time) { r._msg = 'レース名か発走時間を入れてね'; paint(); return; }
      if (r.date < today()) { r._msg = '今日より前の日は入れられないよ'; paint(); return; }
      const out = { id: r.id, date: r.date, time: r.time, name: r.name, n: r.n || '', dist: r.dist || '', venue: r.venue || '', r: r.r || '', memo: memoClean(r.memo || '').trim(), notify: r.notify || [] };
      const i = P.races.findIndex(x => x.id === r.id); if (i >= 0) P.races[i] = out; else P.races.push(out);
      const lk0 = oLocked();
      freshOff(); fresh = { id: out.id, t: i >= 0 ? '直したよ' : '予約できたよ', wait: i < 0 };      
      edit = null; save(); const un = lk0 && !oLocked(); if (un) oNew = true; paint();      
      intoView(out.id); if (i >= 0) freshGo(); else doneShow(out, un); return;
    }
  }
  function addNew() { edit = { _new: true, id: 'p' + Date.now().toString(36), date: today(), time: '', name: '', n: '', dist: '', memo: '', notify: [] }; paint(); root.querySelector('.pb').scrollTop = 0; }      
  
  
  async function open(el, opt) {
    host = el; load(); oLoad();
    if (!root) build(el); else if (root.parentNode !== el) el.appendChild(root);
    edit = null; editO = null; delAskO = null; root.style.display = 'flex'; paint();
    const pb = root.querySelector('.pb'), oshi = !!(opt && opt.oshi && OS());
    oshiMode = oshi; oPad();
    if (oshi) oJump(null); else pb.scrollTop = 0;      
    if (!oshi && opt && opt.add) addNew();      
    const y0 = pb.scrollTop;
    seen(); clearInterval(snT); snT = setInterval(soonPaint, 15000);      
    auth = await authState(); paint();
    if (oshi && Math.abs(pb.scrollTop - y0) < 2) oJump(null);      
    pjMark();
  }
  function close() {
    try { const f = document.activeElement; if (root && f && root.contains(f) && f.blur) f.blur(); } catch (e) {   }      
    const was = isOpen();
    if (root) root.style.display = 'none'; edit = null; delAsk = null; editO = null; delAskO = null; oshiMode = false; oNew = false;
    clearInterval(snT); snT = 0; freshOff();
    if (was) seen();      
  }
  function isOpen() { return !!root && root.style.display !== 'none'; }
  return { open, close, isOpen };
})();
window.TCPlan = TCPlan;

;












const TCBuy = (() => {
  
  const CSS = `
#tcb{position:absolute;inset:0;z-index:22;display:none;align-items:center;justify-content:center;pointer-events:auto;touch-action:manipulation;font-family:"BIZ UDPGothic",BIZ,"Hiragino Sans","Noto Sans CJK JP",sans-serif}
#tcb .bbk{position:absolute;inset:0;background:rgba(30,18,6,.5)}
#tcb .bsh{position:relative;width:calc(100% - 24px);max-width:420px;max-height:calc(100% - 16px);background:#fff8ec;border-radius:18px;box-shadow:0 6px 18px rgba(0,0,0,.35);overflow:hidden;display:flex;flex-direction:column}
#tcb .bhd{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px 6px 14px;background:linear-gradient(#f6e3bf,#efd6a8);border-bottom:2px solid #e2c48e}
#tcb .bhd b{font-size:16px;color:#6b3f1d;letter-spacing:.03em}
#tcb .bx{flex:none;width:34px;height:34px;border-radius:50%;background:#fff8ec;border:2px solid #d9b77c;color:#8a5a2a;font:400 17px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;padding:0}
#tcb .bbd{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:8px 12px 9px}
#tcb .bnow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin:0 0 6px}
#tcb .bnow div{background:#fffdf7;border:1.5px solid #ead7b2;border-radius:10px;padding:5px 6px 6px;text-align:center}
#tcb .bnow small{display:block;font-size:11px;line-height:1.4;color:#8a6a48}
#tcb .bnow b{font-size:20px;line-height:1.25;white-space:nowrap}
#tcb .bnow b i{font-style:normal;font-size:12.5px;font-weight:400;color:#9a7a55}
#tcb .bnow .tk{color:#3f7f3a}
#tcb .bnow .pt{color:#b06a12}
#tcb .bmsg{min-height:18px;margin:0 0 2px;font-size:13px;line-height:18px;font-weight:700;color:#3f7f3a;text-align:center}
#tcb .bmsg.ng{color:#b0445f}
#tcb .brow{display:flex;align-items:center;gap:8px;min-height:42px;background:#fffdf7;border:1.5px solid #ead7b2;border-radius:12px;padding:4px 7px 4px 12px;margin:0 0 3px}
#tcb .brow.cf{border-color:#3f9f5a;background:#f1faee}
#tcb .brow.tkr{border-color:#f0b93a;background:#fff4d2}
#tcb .brow.cf .bc{display:none}
#tcb .brow.cf .bb.no{margin-left:auto}
#tcb .brow.off .bn,#tcb .brow.off .bc{opacity:.5}
#tcb .bn{flex:none;min-width:56px;font-size:21px;font-weight:700;color:#3f7f3a;white-space:nowrap}
#tcb .bn i{font-style:normal;font-size:13px}
#tcb .bc{flex:1 1 auto;min-width:0;font-size:15.5px;font-weight:700;color:#b06a12;white-space:nowrap}
#tcb .bb{flex:none;min-width:80px;height:40px;padding:0 12px;border-radius:20px;border:0;background:#c2456f;color:#fff;font:700 15px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;box-shadow:0 3px 0 #8f2f4f;white-space:nowrap;-webkit-tap-highlight-color:transparent}
#tcb .bb:active{transform:translateY(2px);box-shadow:0 1px 0 #8f2f4f}
#tcb .bb:disabled{opacity:.6}
#tcb .bb.go{background:#3f9f5a;box-shadow:0 3px 0 #2c7240}
#tcb .bb.go:active{box-shadow:0 1px 0 #2c7240}
#tcb .bb.no{min-width:62px;background:#fff8ec;color:#7a4520;border:2px solid #d9b77c;box-shadow:none}
#tcb .bwhy{flex:none;font-size:12px;font-weight:700;color:#b0445f;white-space:nowrap;padding-right:5px}
#tcb .bnote{margin:3px 0 0;font-size:11.5px;line-height:1.5;color:#7a5a3a}
#tcb .bnote b{color:#c2456f}
#tcb .bft{flex:none;padding:7px 12px 9px;border-top:1.5px solid #ead7b2}
#tcb .bg{display:block;width:100%;height:36px;margin:0;border-radius:18px;border:2px solid #d9b77c;background:#fff8ec;color:#7a4520;font:700 13px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;-webkit-tap-highlight-color:transparent}
@media (max-width:340px){#tcb .tkr .bc{font-size:12.5px;letter-spacing:-.02em}}
`;
  const P = v => Number(v).toLocaleString('ja-JP') + 'P';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const GUARD = 0.35;                  
  let root = null, api = null, conf = 0, busy = false, note = null, openedAt = -1e9, timer = 0, last = '';
  function style() { if (!document.getElementById('tcb-css')) { const st = document.createElement('style'); st.id = 'tcb-css'; st.textContent = CSS; document.head.appendChild(st); } }
  function build(el) {
    style();
    root = document.createElement('div'); root.id = 'tcb'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'お世話トークン購入');
    root.innerHTML = `<div class="bbk"></div><div class="bsh"><div class="bhd"><b>お世話トークン購入</b><button type="button" class="bx" aria-label="閉じる">✕</button></div><div class="bbd"></div><div class="bft"><button type="button" class="bg" data-b="guide">説明書を見る（当たりの確率）</button></div></div>`;      
    el.appendChild(root);
    const shut = () => { if (!busy && performance.now() - openedAt >= GUARD * 1000) close(); };
    root.querySelector('.bx').addEventListener('click', shut);
    root.querySelector('.bbk').addEventListener('click', shut);
    for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) root.addEventListener(ev, e => e.stopPropagation());      
    
    
    root.addEventListener('click', e => { if (performance.now() - openedAt < GUARD * 1000) return; const b = e.target.closest('[data-b]'); if (b && !b.disabled) act(b.dataset.b, +b.dataset.n || 0); });
  }
  const WHY = (r, i) => r.why === 'full' ? `今はあと${r.room != null ? r.room : i.room}個まで買えるよ（持てるのは${i.max}個まで）`
    : r.why === 'short' ? `ポイントが足りないよ${r.need > 0 ? `（あと${P(r.need)}）` : ''}`
    : r.why === 'busy' ? 'ちょっと待ってね' : 'うまく買えなかったよ。もう一度試してね';
  function paint() {
    if (!root || !api) return;
    const i = api.info(); last = JSON.stringify(i);
    let h = `<div class="bnow"><div><small>今のお世話トークン</small><b class="tk" data-v="stock">${i.stock}<i> / ${i.max}個</i></b></div><div><small>使えるポイント</small><b class="pt" data-v="points">${P(i.points)}</b></div></div>`
      + `<p class="bmsg${note && note.ng ? ' ng' : ''}" aria-live="polite">${note ? esc(note.t) : ''}</p>`;
    
    if (i.tickets > 0) h += `<div class="brow tkr${i.room < i.ticketN ? ' off' : ''}" data-s="ticket"><span class="bn">${i.ticketN}<i>個</i></span><span class="bc">チケット ×${i.tickets}枚</span>${i.room < i.ticketN ? `<span class="bwhy">${i.max}個を超える</span>` : `<button type="button" class="bb go" data-b="tk"${busy ? ' disabled' : ''}>使う</button>`}</div>`;
    i.packs.forEach(pk => {
      const ok = pk.state === 'ok', head = `<span class="bn">${pk.n}<i>個</i></span><span class="bc">${P(pk.cost)}</span>`;
      if (ok && conf === pk.n) h += `<div class="brow cf" data-n="${pk.n}" data-s="confirm">${head}<button type="button" class="bb no" data-b="no"${busy ? ' disabled' : ''}>やめる</button><button type="button" class="bb go" data-b="go" data-n="${pk.n}"${busy ? ' disabled' : ''}>${busy ? '…' : P(pk.cost) + 'で買う'}</button></div>`;
      else if (ok) h += `<div class="brow" data-n="${pk.n}" data-s="ok">${head}<button type="button" class="bb" data-b="ask" data-n="${pk.n}"${busy ? ' disabled' : ''}>買う</button></div>`;
      else h += `<div class="brow off" data-n="${pk.n}" data-s="${pk.state}">${head}<span class="bwhy">${pk.state === 'full' ? `${i.max}個を超える` : 'ポイントが足りない'}</span></div>`;
    });
    h += `<p class="bnote">・持てるのは<b>${i.max}個</b>まで。今はあと<b>${i.room}個</b>買えるよ</p>`
      + `<p class="bnote">・時間でもたまるよ（<b>${i.every}分ごとに${i.step}つ</b>）</p>`
      + `<p class="bnote">・ご飯・お掃除の後の<b>PUSH</b>で使うよ</p>`
      + `<p class="bnote">・買ったトークンはポイントに戻せないよ</p>`;
    root.querySelector('.bbd').innerHTML = h;
  }
  async function act(a, n) {
    if (busy) return;
    if (a === 'ask') { conf = n; note = null; try { api.se('button'); } catch (e) {   } paint(); return; }
    if (a === 'no') { conf = 0; paint(); return; }
    if (a === 'tk') { conf = 0; const r = api.useTicket(); note = r && r.ok ? { t: `🎫 チケットを1枚使ったよ！（お世話トークン＋${r.n}個）` } : { ng: true, t: WHY(r || {}, api.info()) }; paint(); return; }
    if (a === 'guide') { close(); try { api.guide(); } catch (e) {   } return; }
    if (a !== 'go' || conf !== n) return;
    busy = true; paint();
    let r;
    try { r = await api.buy(n); } catch (e) { r = { ok: false, why: 'err' }; }
    busy = false; conf = 0;
    note = r && r.ok ? { t: `✅ お世話トークン ${r.n}個買ったよ！（${P(r.cost)}）` } : { ng: true, t: WHY(r || {}, api.info()) };
    paint();
  }
  function open(el, a) {
    api = a; if (!root) build(el); else if (root.parentNode !== el) el.appendChild(root);
    conf = 0; busy = false; note = null; openedAt = performance.now(); paint();
    root.querySelector('.bbd').scrollTop = 0; root.style.display = 'flex';
    clearInterval(timer); timer = setInterval(() => { if (!isOpen()) { clearInterval(timer); return; } if (!busy && api && JSON.stringify(api.info()) !== last) paint(); }, 500);      
  }
  function close() { clearInterval(timer); if (root) root.style.display = 'none'; conf = 0; }
  function isOpen() { return !!root && root.style.display !== 'none'; }
  return { open, close, isOpen, GUARD, get el() { return root; } };
})();

;





























































const TCDrop = (() => {
  const W = 1052, H = 1657, TAU = Math.PI * 2;
  const FONT = '"BIZ UDPGothic", BIZ, "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
  const AP = p => (typeof window !== 'undefined' && typeof window.TC_ASSET === 'function' ? window.TC_ASSET(p) : p);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const backOut = x => { x = clamp(x, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const easeOut = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const BALLS = 5;                                    
  const IMG_H = 1632;                                 
  
  
  
  
  const TONE = [
    { rgb: [255, 255, 255], R: 1.6, a: 0.55, dim: 0.1, rays: 0, nt: 0, tl: 0, len: 0.36, keep: 0.5, hold: 0, lock: 0.5, pip: 1, long: 1, lo: 0.91 },
    { rgb: [60, 150, 255], R: 2.0, a: 0.62, dim: 0.14, rays: 0, nt: 14, tl: 0.62, len: 1.0, keep: 0.50, hold: 0.50, lock: 0.95, pip: 2, long: 1, lo: 0.66 },
    { rgb: [50, 220, 100], R: 2.5, a: 0.68, dim: 0.18, rays: 0, nt: 18, tl: 0.88, len: 1.15, keep: 0.50, hold: 0.55, lock: 1.05, pip: 3, long: 1, lo: 0.62 },
    { rgb: [180, 95, 255], R: 3.1, a: 0.74, dim: 0.23, rays: 10, nt: 22, tl: 1.18, len: 1.3, keep: 0.52, hold: 0.62, lock: 1.2, pip: 4, long: 1, lo: 0.58 },
    { rgb: [255, 62, 52], R: 3.8, a: 0.82, dim: 0.29, rays: 12, nt: 28, tl: 1.55, len: 1.5, keep: 0.54, hold: 0.72, lock: 1.35, pip: 5, long: 1, lo: 0.52, ring: [0.4] },
    { rgb: [255, 196, 48], R: 4.7, a: 0.90, dim: 0.37, rays: 16, nt: 34, tl: 2.05, len: 2.1, keep: 0.56, hold: 1.05, lock: 2.0, pip: 7, long: 1, lo: 0.5, ring: [0, 0.6] },
    { rgb: [255, 255, 255], R: 6.0, a: 1.0, dim: 0.46, rays: 20, nt: 44, tl: 2.7, len: 2.5, keep: 0.60, hold: 1.35, lock: 2.4, pip: 8, long: 2, lo: 0.48, ring: [0, 0.6, 0.9] },
    { rgb: [255, 255, 255], R: 6.6, a: 1.0, dim: 0.5, rays: 24, nt: 48, tl: 2.9, len: 2.5, keep: 0.62, hold: 1.35, lock: 2.4, pip: 8, long: 2, lo: 0.48, ring: [0, 0.6, 0.9] }];
  const HUES = [[255, 70, 70], [255, 160, 50], [255, 232, 70], [80, 235, 110], [70, 170, 255], [150, 110, 255], [240, 110, 230]];      
  const NAME = ['白', '青', '緑', '紫', '赤', '金', '虹', '激馬熱馬'];
  const RB = c => c >= 6;                             
  const FLY = 0.36;                                   
  
  
  
  const RATE = 1.4, FPS = 60 * RATE;                  
  const BEAT = 0.1, LONG_GAP = 0.3;                   
  const BEAT_ON = 0.06, WEAK = 0.1;                   
  const WIN_AT = 0.05, LEAD = 0.1;                    
  const MISS_AT = 0.16, MISS_ON = 0.36;               
  
  
  const PC_LINE = 0.243, PC_DARK = 1.67, PC_DIM = 0.043, PC_CALM = 0.4;
  
  const GAP = 0.42, NEXT_AT = 0.18, BUF = 0.22, FREE = 54;
  
  const SEE = { pre: 0.12, show: 0.1, pop: 0.5, big: 0.75, done: 0.06, cue: 0.55, back: 0.2, end: 0.2 };

  let D = null, IM = null, loading = null, GLOW = null;
  let cv = null, g = null, K = 1, MS = 1, MX = 0, MY = 0, cache = null, cacheKey = '';
  
  
  
  
  
  let stillCv = null;
  let S = null, API = null, stageEl = null, raf = 0, lastNow = 0, done = null, T = { speed: 1, path: null, log: [] };
  const calm = () => { try { return !!(window.TengelFx && window.TengelFx.calm && window.TengelFx.calm()); } catch (e) { return false; } };

  
  function img(src) {                                 
    return new Promise(ok => { const i = new Image(); i.onload = () => { const d = i.decode ? i.decode().catch(() => { }) : null; if (d && d.then) d.then(() => ok(i)); else ok(i); }; i.onerror = () => ok(null); i.src = AP(src); });
  }
  function load() {
    if (loading) return loading;
    loading = (async () => {
      let d = null;
      try { const r = await fetch(AP('tc_dp.json')); if (!r.ok) throw new Error('no data'); d = await r.json(); } catch (e) { return false; }
      if (!d || d.v !== 1 || !Array.isArray(d.paths) || !d.paths.length) return false;
      const names = ['tc_dp_base.webp', 'tc_dp_front.webp', 'tc_dp_see.webp', 'tc_dp_ball.webp'];
      for (let c = 1; c <= 6; c++) names.push('tc_dp_uma' + c + '.webp', 'tc_dp_hold' + c + '.webp');
      const [ims, gk] = await Promise.all([Promise.all(names.map(img)), Promise.all(['tc_dp_uma7.webp', 'tc_dp_hold7.webp'].map(img))]);
      if (ims.some(i => !i)) return false;
      IM = { base: ims[0], front: ims[1], see: ims[2], ball: ims[3], uma: [null], hold: [null] };
      for (let c = 1; c <= 6; c++) { IM.uma.push(ims[2 + 2 * c]); IM.hold.push(ims[3 + 2 * c]); }
      IM.uma.push(gk[0] || IM.uma[6]); IM.hold.push(gk[1] || IM.hold[6]); IM.gk = !!(gk[0] && gk[1]);      
      D = d; MS = IMG_H / d.img[1]; MX = (W - d.img[0] * MS) / 2; MY = 19;
      return true;
    })();
    loading.then(ok => { if (!ok) loading = null; });      
    return loading;
  }
  const ready = () => !!(D && IM);
  function glows() {                                  
    if (GLOW) return GLOW;
    const lite = (rgb, k) => rgb.map(v => Math.round(v + (255 - v) * k));
    const mk = rgb => { const c = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d'), gr = q.createRadialGradient(48, 48, 0, 48, 48, 48), l = lite(rgb, 0.7);
      gr.addColorStop(0, `rgba(${l[0]},${l[1]},${l[2]},0.95)`); gr.addColorStop(0.25, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.75)`); gr.addColorStop(0.6, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.22)`); gr.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
      q.fillStyle = gr; q.fillRect(0, 0, 96, 96); return c; };
    const mt = rgb => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const q = c.getContext('2d'), l = lite(rgb, 0.45);
      q.translate(0, 32); q.scale(1, 0.25); const gr = q.createRadialGradient(0, 0, 0, 0, 0, 128);
      gr.addColorStop(0, `rgba(${l[0]},${l[1]},${l[2]},0.9)`); gr.addColorStop(0.3, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.62)`); gr.addColorStop(0.7, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.2)`); gr.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
      q.fillStyle = gr; q.beginPath(); q.arc(0, 0, 128, 0, TAU); q.fill(); return c; };
    const gold = [255, 214, 90];
    GLOW = { tone: [mk(TONE[0].rgb)], hue: HUES.map(mk), tong: [mt(TONE[0].rgb)], thue: HUES.map(mt), white: lens() };
    for (let c = 1; c <= 7; c++) { const rgb = RB(c) ? gold : TONE[c].rgb; GLOW.tone.push(mk(rgb)); GLOW.tong.push(mt(rgb)); }
    return GLOW;
  }
  function lens() {                                   
    const c = document.createElement('canvas'); c.width = c.height = 344; const q = c.getContext('2d'), R0 = 170;
    q.translate(172, 172); q.beginPath(); q.arc(0, 0, R0, 0, TAU); q.clip();
    const gr = q.createRadialGradient(0, -R0 * 0.08, R0 * 0.05, 0, 0, R0);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#f6f8ff'); gr.addColorStop(0.86, '#e0e7f6'); gr.addColorStop(1, '#b6c2de');
    q.fillStyle = gr; q.fillRect(-R0, -R0, R0 * 2, R0 * 2);
    q.strokeStyle = 'rgba(255,255,255,0.92)'; q.lineWidth = 3.5; q.beginPath(); q.arc(0, 0, R0 * 0.93, 0, TAU); q.stroke();
    q.strokeStyle = 'rgba(140,156,200,0.45)'; q.lineWidth = 7; q.beginPath(); q.arc(0, 0, R0 - 3, 0, TAU); q.stroke();
    return c;
  }

  
  const now = () => S.t;
  const later = (dt, fn) => { S.sched.push({ t: S.t + dt, fn }); };
  const wait = dt => new Promise(ok => later(dt, ok));
  const se = (name, gain) => { T.log.push(name); if (T.log.length > 200) T.log.splice(0, 100); if (T.rec) T.rec.push([S ? +S.t.toFixed(4) : 0, name, gain == null ? 1 : gain]); try { if (API && API.se) API.se(name, gain == null ? 1 : gain); } catch (e) {   } };

  
  function roundMax() { return Math.max(0, Math.min(API.stock(), API.left())); }      
  const cell = i => (i < BALLS ? [D.hold.x[i], D.hold.y] : [D.hold.x[BALLS - 1] + 57, D.hold.y - 50]);      
  const canMore = () => S.holds.length + S.q.length < BALLS && !S.quit && API.stock() >= 1 && API.left() >= 1;      
  const idle = () => S.balls.every(b => b.st === 'end') && !S.q.length && S.t >= S.busy - 1e-6 && !S.holds.some(h => h.state === 'fly');      
  function newRound() {
    S.max = roundMax(); S.n = 0; S.holds = []; S.balls = []; S.q = []; S.busy = 0; S.want = null; S.quit = false; S.geki = 0; S.endAt = 0; S.next = S.max > 0 ? { t0: S.t } : null; S.lcd = null; S.unlockT = null; S.endT = null; S.none = null; S.sum = 0; S.tk = 0; S.ct = 0; S.roundT = S.t;
    S.phase = S.max > 0 ? 'ready' : 'end';
    if (S.phase === 'end') endChoice();
  }
  function nearest(i) {                                
    const p = D.paths[i]; let m = 1e12;
    for (const b of S.balls) {
      const q = b.p, k0 = (S.t - b.t0) * FPS, e = Math.min(p.tin + 8, q.tin + 12 - k0);
      for (let f = 0; f <= e; f++) { const j = 3 * Math.round(k0 + f), n = 3 * f; if (j + 1 >= q.f.length || n + 1 >= p.f.length) break; const dx = p.f[n] - q.f[j], dy = p.f[n + 1] - q.f[j + 1], d = dx * dx + dy * dy; if (d < m) m = d; }
    }
    return Math.sqrt(m) / 10;
  }
  function pickPath() {                                
    if (T.path != null) { const i = T.path; T.path = null; return i % D.paths.length; }
    if (!S.deck || !S.deck.length) {
      const d = D.paths.map((_, i) => i);
      for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
      if (d.length > 1 && d[d.length - 1] === S.lastPath) [d[0], d[d.length - 1]] = [d[d.length - 1], d[0]];
      S.deck = d;
    }
    let at = S.deck.length - 1;
    if (S.balls.length) {                              
      at = -1; for (let k = S.deck.length - 1; k >= 0 && at < 0; k--) if (nearest(S.deck[k]) >= FREE) at = k;
      if (at < 0) {
        const fly = S.balls.map(b => b.pi), all = D.paths.map((_, i) => i).filter(i => fly.indexOf(i) < 0).map(i => [nearest(i), i]).sort((a, b) => b[0] - a[0]), best = all.length ? all[Math.floor(Math.random() * Math.max(1, all.filter(q => q[0] >= FREE).length))][1] : S.deck[S.deck.length - 1];
        const k = S.deck.indexOf(best); if (k >= 0) S.deck.splice(k, 1); S.lastPath = best; return best;
      }
    }
    const i = S.deck.splice(at, 1)[0]; S.lastPath = i; return i;
  }
  function pressGo() {                                 
    if (S.phase !== 'ready' && S.phase !== 'fall') return false;
    if (S.t < S.lock - 1e-6) {                         
      if (S.n && !S.geki && S.t >= S.lock - BUF && S.t - S.press.go > 0.12 && canMore()) S.want = S.t;
      return false;
    }
    S.want = null;
    if (!canMore()) { if (idle()) finishDrops(); return false; }      
    const r = API.drop();
    if (!r || !r.ok) { S.quit = true; S.next = null; if (idle()) finishDrops(); return false; }      
    S.n++; S.used++; S.press.go = S.t; S.lock = S.t + GAP;
    if (S.lcd && S.lcd.c) { const o = Math.max(S.t, S.busy); if (S.lcd.off == null || S.lcd.off > o) S.lcd.off = o; }      
    const pi = pickPath();
    S.balls.push({ p: D.paths[pi], pi, t0: S.t, hi: 0, inT: null, st: 'air', z: r.z || null, c: r.z ? (r.c || 1) : 0 });
    S.next = canMore() ? { t0: S.t + NEXT_AT } : null;
    S.phase = 'fall'; se('dp_out');
    return true;
  }
  function ballIn(b) {                                 
    b.inT = S.t; b.st = 'cup'; if (!S.geki) se('dp_cup', 0.9);      
    S.fx.push({ k: 'cup', t0: S.t, cup: b.p.cup });
    if (b.z) later(WIN_AT, () => { S.q.push(b); runQ(); });      
    else {                                             
      later(MISS_AT, () => {
        b.st = 'end'; S.endAt = S.t + 0.3;
        if (S.geki) return;                            
        const L = S.lcd, on = S.t < S.busy || (!!L && L.c > 0 && (L.off == null || L.off > S.t));      
        se('dp_miss', on ? 0.45 : 0.8);
        if (!on) S.lcd = { c: 0, t0: S.t, off: S.t + MISS_ON };
      });
    }
  }
  function runQ() {                                    
    if (!S.q.length || S.t < S.busy - 1e-6) return;
    if (S.q[0].c === 7 && S.holds.some(h => h.state === 'fly')) return;      
    const b = S.q.shift(); b.st = 'end'; if (b.c === 7) gekiPc(b); else reveal(b);
  }
  function gekiPc(b) {                                 
    const cm = calm(), dark = cm ? PC_CALM : PC_DARK;
    if (!cm) se('gk_pchun3');      
    S.pc = { t0: S.t, dark, calm: cm };
    if (S.lcd && (S.lcd.off == null || S.lcd.off > S.t)) S.lcd.off = S.t;      
    if (API.quiet) { try { API.quiet(true); S.quiet = true; } catch (e) {   } }      
    S.lock = S.busy = S.geki = S.t + dark + LEAD + TONE[7].lock; S.want = null;
    later(dark, () => reveal(b));
  }
  function unquiet() { if (S && S.quiet && API && API.quiet) { S.quiet = false; try { API.quiet(false); } catch (e) {   } } }
  function reveal(b) {                                 
    const c = b.c, tn = TONE[c];
    se('dp_umb' + Math.min(c, 6));                     
    const slot = S.holds.length;
    const h = { z: b.z, c, slot, t: null, fly: S.t + LEAD + tn.hold, state: 'fly' };
    S.holds.push(h);
    later(LEAD, () => { S.lcd = { c, t0: S.t, off: null }; });
    later(LEAD + tn.hold + FLY, () => { h.t = S.t; h.state = 'in'; se('dp_hold', 0.9); });
    S.busy = S.t + LEAD + (c >= 5 ? tn.lock : tn.hold + (c >= 3 ? FLY : 0.05));      
    if (c === 7) S.lock = S.geki = S.busy;             
  }
  function turn() {                                    
    if (S.phase !== 'ready' && S.phase !== 'fall') return;
    if (S.geki && S.t >= S.geki - 1e-6) { S.geki = 0; unquiet(); }      
    runQ();
    S.phase = idle() ? 'ready' : 'fall';
    const more = canMore();
    if (S.phase === 'ready' && S.n > 0 && !more) { if (S.t >= S.endAt) finishDrops(); else S.next = null; return; }      
    if (!more) S.next = null; else if (!S.next) S.next = { t0: S.t };
    if (S.want != null && S.t >= S.lock - 1e-6) { S.want = null; if (more) pressGo(); }
  }
  function finishDrops() {                             
    S.next = null; S.want = null;
    if (S.lcd && (S.lcd.off == null || S.lcd.off > S.t + 0.5)) S.lcd.off = S.t + 0.5;      
    if (S.holds.length) { S.phase = 'wait'; S.unlockT = S.t; se('dp_open'); }
    else { S.phase = 'none'; S.none = S.t; later(1.5, endChoice); }
  }
  function pressSee() {                                
    if (S.phase !== 'wait' || S.t < S.unlockT + 0.25) return false;
    S.phase = 'res'; S.press.see = S.t; se('button');
    runSee(S.gen).catch(() => { });
    return true;
  }
  async function runSee(gen) {                         
    const live = () => !!S && S.gen === gen;
    await wait(SEE.pre);
    for (const h of S.holds) {
      if (!live()) return;
      if (h.slot >= BALLS) {                           
        S.holds.filter(e => e.slot >= BALLS).forEach((e, k) => { e.slot = k % BALLS; e.t = S.t; });
        se('dp_hold', 0.9); await wait(0.3); if (!live()) return;
      }
      h.state = 'show'; h.showT = S.t; S.cur = h;
      await wait(SEE.show); if (!live()) return;
      const z = h.z;
      if (z.k === 'pt') {
        const len = z.v >= 200 ? SEE.big : SEE.pop;
        S.pop = { v: z.v, t0: S.t, c: h.c, len }; se(z.v >= 200 ? 'dedeen' : 'piron');
        try { await API.show(z); } catch (e) {   }
        if (!live()) return;
        S.sum += +z.v || 0;
        await wait(len);
      } else {
        if (z.k === 'rt' || z.k === 'zn') { S.cue = { t0: S.t, txt: z.k === 'zn' ? '特化ゾーン！' : 'ルーレット！' }; se('kyuin'); await wait(SEE.cue); if (!live()) return; }
        S.hold = true; S.holdT = S.t;                  
        let v = 0; try { v = await API.show(z); } catch (e) {   }
        if (!live()) return;
        S.hold = false; S.holdT = S.t; S.sum += +v || 0; if (z.k === 'tk') S.tk += z.n || 1; if (z.k === 'ct') S.ct += 1;
        await wait(SEE.back);
      }
      if (!live()) return;
      h.state = 'done'; h.doneT = S.t; S.cur = null;
      await wait(SEE.done);
    }
    if (!live()) return;
    await wait(SEE.end); if (!live()) return;
    endChoice();
  }
  function endChoice() {                               
    S.phase = 'end'; S.endT = S.t; S.more = API.stock() >= 1 && API.left() >= 1;      
  }
  function pressMore() { if (S.phase !== 'end' || !S.more || S.t < S.endT + 0.35) return false; se('button'); S.press.more = S.t; newRound(); return true; }
  function pressEnd() { if (S.phase !== 'end' || S.t < S.endT + 0.35) return false; se('fold'); finish(); return true; }
  function pressQuit() {                               
    if (S.phase === 'fall' && !S.quit && !S.geki) { se('button'); S.press.quit = S.t; S.quit = true; S.next = null; S.want = null; return true; }      
    if (S.phase !== 'ready' || (S.n === 0 && S.t < S.lock)) return false;
    se('button'); S.press.quit = S.t;
    if (S.n === 0 && !S.holds.length) finish(); else finishDrops();
    return true;
  }
  
  
  
  const canHelp = () => !!(S && API && API.help && !S.hold && ((S.phase === 'ready' && S.t >= S.lock) || S.phase === 'wait'));
  function pressHelp() {
    if (!canHelp()) return false;
    se('button'); S.press.help = S.t;
    try { API.help(); } catch (e) {   }
    return true;
  }
  function finish(aborted) {
    unquiet();                                         
    const r = { used: S ? S.used : 0, aborted: !!aborted };
    stop();
    const d = done; done = null; S = null;
    if (d) d(r);
  }

  
  function open(stage, api, opt) {
    opt = opt || {};
    if (!ready() || S) return Promise.resolve({ used: 0, aborted: true });
    stageEl = stage; API = api;
    cv = stage.querySelector('canvas.tcdp');
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'tcdp'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'お世話チャレンジ'); stage.insertBefore(cv, stage.querySelector('canvas.tcfx')); }
    cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:none;opacity:1';      
    g = cv.getContext('2d'); glows();
    S = { t: 0, gen: (T.gen = (T.gen || 0) + 1), phase: 'ready', max: 0, n: 0, used: 0, holds: [], balls: [], q: [], busy: 0, want: null, quit: false, geki: 0, endAt: 0, next: null, lcd: null, lock: 0.45, fx: [], sched: [], press: {}, lastPath: -1, sum: 0, openT: 0, hold: false, cur: null, pop: null, cue: null, unlockT: null, endT: null, none: null, more: false, roundT: 0, deck: null, tk: 0, holdT: -9, op: 1 };
    Object.defineProperty(S, 'ball', { get: () => (S && S.balls.filter(b => b.st !== 'end').pop()) || null });      
    T.log.length = 0;
    const pend = opt.resume && api.holds ? api.holds() : [];
    if (pend.length) {                                 
      S.holds = pend.slice(0, BALLS * 2).map((z, i) => ({ z, c: z.c || 1, slot: i, t: -9, fly: -9, state: 'in' }));      
      S.phase = 'wait'; S.unlockT = 0.2;
    } else newRound();
    cv.addEventListener('pointerdown', onDown);
    document.addEventListener('visibilitychange', onVis);
    lastNow = 0; raf = requestAnimationFrame(frame);
    return new Promise(ok => { done = ok; });
  }
  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    if (cv) { cv.removeEventListener('pointerdown', onDown); cv.style.display = 'none'; try { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); } catch (e) {   } }
    document.removeEventListener('visibilitychange', onVis);
  }
  function close() { if (S) finish(true); }           
  const isOpen = () => !!S;
  
  
  const covers = () => !!S && !S.hold && S.op === 1 && S.t >= 0.34;
  function onVis() { if (!S) return; if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { lastNow = 0; raf = requestAnimationFrame(frame); } }

  
  const inBox = (b, x, y, pad) => x >= b[0] - pad && x <= b[2] + pad && y >= b[1] - pad && y <= b[3] + pad;
  const QUIT = { x: 122, y: 62, w: 204, h: 84 }, HELPC = { x: 343, y: 62, w: 170, h: 84 }, ENDC = { y: 960, w: 880, h: 600 }, ENDB = { y: 1146, w: 380, h: 150, gap: 36 };      
  function hit(xd, yd) {                               
    const xi = (xd - MX) / MS, yi = (yd - MY) / MS;
    if (S.phase === 'end') {
      const cx = S.more ? [W / 2 - ENDB.w / 2 - ENDB.gap / 2, W / 2 + ENDB.w / 2 + ENDB.gap / 2] : [null, W / 2];
      if (S.more && Math.abs(xd - cx[0]) < ENDB.w / 2 && Math.abs(yd - ENDB.y) < ENDB.h / 2) return 'more';
      if (Math.abs(xd - cx[1]) < ENDB.w / 2 && Math.abs(yd - ENDB.y) < ENDB.h / 2) return 'end';
      return null;
    }
    if ((S.phase === 'ready' || S.phase === 'fall') && Math.abs(xd - (QUIT.x + 22)) < QUIT.w / 2 + 8 && Math.abs(yd - QUIT.y) < QUIT.h / 2 + 8) return 'quit';
    if (API && API.help && (S.phase === 'ready' || S.phase === 'wait') && Math.abs(xd - HELPC.x) < HELPC.w / 2 + 6 && Math.abs(yd - HELPC.y) < HELPC.h / 2 + 8) return 'help';      
    if (inBox(D.go.box, xi, yi, 10)) return 'go';
    if (inBox(D.see.box, xi, yi, 6)) return 'see';
    return null;
  }
  function act(what) {
    if (!S || S.hold) return false;
    if (what === 'go') return pressGo();
    if (what === 'see') return pressSee();
    if (what === 'more') return pressMore();
    if (what === 'end') return pressEnd();
    if (what === 'quit') return pressQuit();
    if (what === 'help') return pressHelp();
    return false;
  }
  function onDown(e) {
    if (!S) return; e.preventDefault(); e.stopPropagation();
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const what = hit((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H);
    if (S.phase === 'res' && S.pop && !S.hold) { S.skip = S.t; }      
    if (what) act(what);
  }

  
  function pf(pts, fill) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = fill; g.stroke(); }
  function label(txt, x, y, size, fill, edge, ew, align) {
    g.font = `700 ${size}px ${FONT}`; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    if (edge) { g.lineJoin = 'round'; g.lineWidth = ew; g.strokeStyle = edge; g.strokeText(txt, x, y); }
    g.fillStyle = fill; g.fillText(txt, x, y);
  }
  function chip(cx, cy, w, h, txt, size, o) {          
    o = o || {}; const k = 22;
    g.save(); g.globalAlpha *= o.a == null ? 1 : o.a; g.translate(cx, cy); g.scale(o.s || 1, o.s || 1); g.lineWidth = 0.8;
    pf([[-w / 2 + 6, -h / 2 + 8], [w / 2 + 6, -h / 2 + 8], [w / 2 + 6, h / 2 + 8], [-w / 2 + 6, h / 2 + 8]], 'rgba(40,20,5,0.26)');
    pf([[-w / 2, -h / 2], [w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2, h / 2], [-w / 2, h / 2]], o.gold ? '#f6c24a' : '#fff8ec');
    pf([[-w / 2, h * 0.08], [w / 2, h * 0.08], [w / 2, h / 2], [-w / 2, h / 2]], o.gold ? '#eaae32' : '#f8ecd4');
    pf([[w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2 - k, -h / 2 + k]], o.gold ? '#c98a1c' : '#e6cf9f');
    g.strokeStyle = o.gold ? '#8a5a12' : '#d9b77c'; g.lineWidth = o.gold ? 4 : 3; g.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);
    label(txt, o.dx || 0, o.sub ? -size * 0.36 : 2, size, o.gold ? '#5b3412' : '#7a4520', o.gold ? '#fff3cf' : null, o.gold ? 6 : 0);
    if (o.sub) label(o.sub, 0, size * 0.62, Math.round(size * 0.52), o.gold ? '#7a4a12' : '#9a7a55');
    g.restore();
  }
  function tag(x, y, txt, size, a, sc, col) {          
    if (a <= 0.003 || sc <= 0.01) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(sc, sc);
    g.font = `700 ${size}px ${FONT}`; const w = g.measureText(txt).width + size * 1.0, h = size * 1.55, c = size * 0.38; g.lineWidth = 0.8;
    pf([[-w / 2 + 4, -h / 2 + 6], [w / 2 + 4, -h / 2 + 6], [w / 2 + 4, h / 2 + 6], [-w / 2 + 4, h / 2 + 6]], 'rgba(40,20,5,0.18)');
    pf([[-w / 2, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2], [-w / 2, h / 2]], '#fff8ea');
    pf([[-w / 2, 0.06 * h], [w / 2, 0.06 * h], [w / 2, h / 2], [-w / 2, h / 2]], '#f6e8cc');
    pf([[w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2 - c, -h / 2 + c]], '#e3c993');
    label(txt, 0, 1, size, col || '#7a4520');
    g.restore();
  }
  function star(x, y, r, a) {                          
    if (a <= 0.01 || r <= 0.2) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.fillStyle = '#fff'; g.beginPath();
    for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.22 : r, an = i * TAU / 8; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
    g.closePath(); g.fill(); g.restore();
  }
  function polyPath(p) { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); }

  
  function ballAt(b, u) {                              
    const p = b.p, f = u * FPS, i = Math.floor(f);
    if (i >= p.n - 1) return null;
    const q = f - i, a = p.f, j = 3 * i;
    return { x: lerp(a[j], a[j + 3], q) / 10, y: lerp(a[j + 1], a[j + 4], q) / 10, r: lerp(a[j + 2], a[j + 5], q), f };
  }
  function drawBall(x, y, deg, sc, a) {
    const r = D.ball.r * sc, n = 32, fi = ((Math.round(deg / 360 * n) % n) + n) % n, cs = 96, d = r * 2 * cs / 88;
    g.save(); g.globalAlpha *= a == null ? 1 : a;
    g.fillStyle = 'rgba(30,45,40,0.22)'; g.beginPath(); g.ellipse(x + r * 0.42, y + r * 0.62, r * 0.92, r * 0.8, 0, 0, TAU); g.fill();      
    g.drawImage(IM.ball, (fi % 8) * cs, Math.floor(fi / 8) * cs, cs, cs, x - d / 2, y - d / 2, d, d);
    g.restore();
  }
  function drawFront(x, y, r) {                        
    const F = D.front, x0 = Math.max(F[0], Math.floor(x - r - 3)), y0 = Math.max(F[1], Math.floor(y - r - 3)), x1 = Math.min(F[0] + F[2], Math.ceil(x + r + 3)), y1 = Math.min(F[1] + F[3], Math.ceil(y + r + 3));
    if (x1 <= x0 || y1 <= y0) return;
    g.drawImage(IM.front, x0 - F[0], y0 - F[1], x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
  }

  
  
  
  
  function beatList(tn) {                              
    if (!tn.bt) { const ns = tn.pip - tn.long; tn.bt = []; for (let i = 0; i < ns; i++) tn.bt.push([+(i * BEAT).toFixed(3), false]); for (let j = 0; j < tn.long; j++) tn.bt.push([+(ns * BEAT + j * LONG_GAP).toFixed(3), true]); }
    return tn.bt;
  }
  const beatAt = (tn, u) => { const B = beatList(tn); let i = 0; while (i + 1 < B.length && u >= B[i + 1][0] - 1e-6) i++; return i; };      
  const lastPip = tn => { const B = beatList(tn); return B[B.length - 1][0]; };      
  const settle = tn => lastPip(tn) + 0.12;                                           
  function pipAt(tn, u) {                              
    const B = beatList(tn), i = beatAt(tn, u), v = u - B[i][0];
    if (i === B.length - 1) return lerp(1, 0.91, sm(v / 0.12));
    if (B[i][1]) { const on = B[i + 1][0] - B[i][0] - (BEAT - BEAT_ON); return v < on - 1e-6 ? lerp(1, 0.86, v / on) : WEAK; }      
    return v < BEAT_ON - 1e-6 ? 1 : WEAK;
  }
  function waveAt(v, lo) {                             
    if (v < 0.5) return lerp(0.91, lo, Math.pow(v / 0.5, 1.8));
    const ph = ((v - 0.5) / 0.5) % 1;
    return lo + (1 - lo) * Math.min(sm(ph / 0.34), 1 - Math.pow(clamp((ph - 0.55) / 0.45, 0, 1), 1.6));
  }
  const loAt = (tn, u) => lerp(tn.lo, 0.86, sm((u - tn.len) / 0.7));                 
  function lampRaw(L) {                                
    const tn = TONE[L.c], u = S.t - L.t0; if (u < 0) return 0;
    if (calm()) return sm(u / 0.2);                    
    const ts = settle(tn);
    return u < ts ? pipAt(tn, u) : waveAt(u - ts, loAt(tn, u));
  }
  const offK = L => (L.off != null ? 1 - sm((S.t - L.off) / 0.3) : 1);
  const lampI = L => lampRaw(L) * offK(L);
  function auraK(L) {                                  
    const tn = TONE[L.c], u = S.t - L.t0; let k = 0;
    if (calm()) k = sm(u / 0.14);
    else { const B = beatList(tn); for (const q of B) k += sm((u - q[0]) / 0.07); k /= B.length; }
    return k * (u < tn.len ? 1 : lerp(1, tn.keep, sm((u - tn.len) / 0.7))) * offK(L);
  }
  function auraBr(L) {                                 
    if (calm()) return 1;
    const tn = TONE[L.c], u = S.t - L.t0, ts = settle(tn);
    return u < ts ? 1 : 1 - 0.4 * (0.91 - waveAt(u - ts, loAt(tn, u))) / 0.91;      
  }
  const lampCol = (L, u) => (RB(L.c) ? (!calm() && u < lastPip(TONE[L.c]) ? HUES[(beatAt(TONE[L.c], u) * 3) % 7] : hueAt(u * 0.9)) : TONE[L.c].rgb);      
  const auraStrong = L => { const tn = TONE[L.c], u = S.t - L.t0; return u < tn.len ? 1 : 1 - sm((u - tn.len) / 0.7); };      
  function auraDim(L) {                                
    const tn = TONE[L.c], st = auraStrong(L), k = auraK(L) * (0.3 + 0.7 * st); if (k <= 0.004) return;
    g.fillStyle = `rgba(14,8,26,${tn.dim * k})`; g.fillRect(0, 0, D.img[0], D.img[1]);
  }
  function hueAt(x) { const i = Math.floor(x), q = sm(x - i), a = HUES[((i % 7) + 7) % 7], b = HUES[(((i + 1) % 7) + 7) % 7]; return [0, 1, 2].map(j => Math.round(lerp(a[j], b[j], q))); }      
  function drawAura(L) {
    const c = L.c, tn = TONE[c], u = S.t - L.t0, k = auraK(L); if (k <= 0.004) return;
    const [cx, cy, , rr] = D.lcd, cm = calm(), st = auraStrong(L), G = glows();
    const br = auraBr(L);                              
    const R = rr * (1 + (tn.R - 1) * (0.62 + 0.38 * st)) * (cm ? 0.9 : 1);
    const col = RB(c) ? [255, 250, 240] : tn.rgb, ka = RB(c) ? 0.45 : 1;
    g.save();
    
    let gr = g.createRadialGradient(cx, cy, rr * 0.75, cx, cy, R);
    gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${0.78 * ka * tn.a * k * br})`); gr.addColorStop(0.4, `rgba(${col[0]},${col[1]},${col[2]},${0.4 * ka * tn.a * k * br})`); gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
    if (RB(c)) for (let pass = 0; pass < 2; pass++) {      
      g.globalCompositeOperation = pass ? 'lighter' : 'source-over';
      for (let i = 0; i < 7; i++) {
        const an = i * TAU / 7 + (cm ? 0 : u * 0.3), d = rr + (R - rr) * 0.36, sz = (R - rr) * 0.6 + rr * 0.55;
        g.globalAlpha = (pass ? 0.34 : 0.62) * k * br;
        g.drawImage(G.hue[i], cx + Math.cos(an) * d - sz, cy + Math.sin(an) * d - sz, sz * 2, sz * 2);
      }
      g.globalAlpha = 1;
    }
    g.globalCompositeOperation = 'lighter';
    gr = g.createRadialGradient(cx, cy, rr * 0.8, cx, cy, rr + (R - rr) * 0.7);
    gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${0.5 * ka * tn.a * k * br})`); gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
    
    if (tn.rays && !cm) {
      const rot = u * 0.055 * TAU, len = R * 1.12;
      for (let i = 0; i < tn.rays; i++) {
        const an = rot + i * TAU / tn.rays, w = TAU / tn.rays * 0.22, rc = RB(c) ? HUES[i % 7] : tn.rgb, al = (i % 2 ? 0.22 : 0.4) * tn.a * k * (0.3 + 0.7 * st);
        const lg = g.createLinearGradient(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, cx + Math.cos(an) * len, cy + Math.sin(an) * len);
        lg.addColorStop(0, `rgba(${rc[0]},${rc[1]},${rc[2]},${al})`); lg.addColorStop(1, `rgba(${rc[0]},${rc[1]},${rc[2]},0)`);
        g.fillStyle = lg; g.beginPath(); g.moveTo(cx + Math.cos(an - w * 0.3) * rr * 0.96, cy + Math.sin(an - w * 0.3) * rr * 0.96);
        g.lineTo(cx + Math.cos(an - w) * len, cy + Math.sin(an - w) * len); g.lineTo(cx + Math.cos(an + w) * len, cy + Math.sin(an + w) * len); g.lineTo(cx + Math.cos(an + w * 0.3) * rr * 0.96, cy + Math.sin(an + w * 0.3) * rr * 0.96); g.closePath(); g.fill();
      }
    }
    
    const nt = cm ? Math.ceil(tn.nt * 0.6) : tn.nt, base = rr * tn.tl * (0.5 + 0.5 * st) * (0.55 + 0.45 * sm(u / 0.3));
    for (let pass = 0; pass < 2; pass++) {             
      g.globalCompositeOperation = pass ? 'lighter' : 'source-over';
      for (let i = 0; i < nt; i++) {
        const h1 = hash(i * 3.71 + c * 1.3), h2 = hash(i * 7.13 + c * 0.7), h3 = hash(i * 1.37 + c * 2.9);
        const an = i * TAU / nt + (cm ? 0 : 0.16 * Math.sin(TAU * (0.21 + 0.17 * h1) * u + TAU * h2)), up = (1 - Math.sin(an)) / 2;
        const wob = cm ? 0.75 : 0.5 + 0.5 * Math.sin(TAU * (0.5 + 0.42 * h2) * u + TAU * h3);
        const len = base * (0.5 + 0.5 * wob) * (0.62 + 0.9 * up * up) * (0.75 + 0.5 * h1) + rr * 0.35, wd = rr * (0.36 + 0.07 * c) * (0.75 + 0.5 * h3);
        g.globalAlpha = Math.min(1, (pass ? 0.42 : 0.5) * tn.a * k * (0.6 + 0.4 * wob));
        g.save(); g.translate(cx + Math.cos(an) * rr * 0.7, cy + Math.sin(an) * rr * 0.7); g.rotate(an);
        g.drawImage(RB(c) ? G.thue[(i + Math.floor(u * 0.6)) % 7] : G.tong[c], 0, -wd / 2, len, wd);
        g.restore();
      }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
    
    const np = cm || !c ? 0 : 4 + c * 3;
    for (let i = 0; i < np; i++) {
      const per = 1.1 + 0.9 * hash(i * 3.1 + c), x0 = u / per + hash(i * 7.7 + c * 1.3), ph = x0 % 1, cyc = Math.floor(x0);
      const an = TAU * hash(i * 1.9 + c * 0.7 + cyc * 0.37), d0 = rr * (0.95 + 0.5 * hash(i * 5.3 + cyc)), rise = ph * rr * (0.7 + 0.28 * c) * (0.5 + 0.5 * st);
      const sz = rr * (0.16 + 0.03 * c) * (1 - 0.5 * ph), al = Math.sin(Math.PI * ph) * 0.8 * k;
      if (al <= 0.01) continue;
      g.globalAlpha = Math.min(1, al);
      g.drawImage(RB(c) ? G.hue[(i + cyc) % 7] : G.tone[c], cx + Math.cos(an) * d0 - sz, cy + Math.sin(an) * d0 * 0.9 - rise - sz, sz * 2, sz * 2);
    }
    g.globalAlpha = 1;
    
    if (tn.ring && !cm) for (let j = 0; j < tn.ring.length; j++) {
      const v = (u - tn.ring[j]) / 0.8; if (v <= 0 || v >= 1) continue;
      const rc = RB(c) ? HUES[(j * 3 + 1) % 7] : tn.rgb;
      g.strokeStyle = `rgba(${rc[0]},${rc[1]},${rc[2]},${0.75 * (1 - v) * tn.a})`; g.lineWidth = rr * 0.22 * (1 - 0.6 * v);
      g.beginPath(); g.arc(cx, cy, rr * (1 + (tn.R * 1.1 - 1) * easeOut(v)), 0, TAU); g.stroke();
    }
    g.restore();
  }
  function drawRim(L) {                                
    const k = auraK(L), I = lampI(L); if (k <= 0.004 && I <= 0.004) return;
    const [cx, cy, r, rr] = D.lcd, u = S.t - L.t0, col = lampCol(L, u), x0 = Math.floor(cx - rr - 2), y0 = Math.floor(cy - rr - 2), w = Math.ceil(rr * 2 + 4);
    g.save(); g.globalAlpha = Math.min(1, k * 1.4); g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.clip(); g.drawImage(IM.base, x0, y0, w, w, x0, y0, w, w); g.restore();
    if (I <= 0.004) return;
    
    g.save(); g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.arc(cx, cy, r, 0, TAU, true); g.clip();
    let gr = g.createRadialGradient(cx, cy, r, cx, cy, rr);
    gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${0.5 * I})`); gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},${0.06 * I})`);
    g.fillStyle = gr; g.fillRect(x0, y0, w, w); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter';
    gr = g.createRadialGradient(cx, cy, rr * 0.74, cx, cy, rr * 1.2);
    gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},0)`); gr.addColorStop(0.5, `rgba(${col[0]},${col[1]},${col[2]},${0.46 * I})`); gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rr * 1.2, 0, TAU); g.fill(); g.restore();
  }
  function drawSpark(L) {                              
    const c = L.c, tn = TONE[c], u = S.t - L.t0, k = auraK(L); if (c < 3 || k <= 0.004) return;
    const [cx, cy, , rr] = D.lcd, cm = calm();
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (cm ? 4 : 5 + (c - 3) * 6); i++) {
      const per = 1.2 + 0.8 * hash(i * 4.1 + 9), x0 = u / per + hash(i * 6.3 + 2), ph = x0 % 1, cyc = Math.floor(x0);
      const an = TAU * hash(i * 2.7 + cyc * 0.61 + c), d = rr * (1.2 + (tn.R * 0.8 - 1.2) * hash(i * 3.3 + cyc * 0.17));
      star(cx + Math.cos(an) * d, cy + Math.sin(an) * d * 0.92, rr * (0.16 + 0.05 * c) * Math.sin(Math.PI * ph), Math.sin(Math.PI * ph) * 0.9 * k);
    }
    g.restore();
  }
  function drawLcd(L) {                                
    const [cx, cy, r] = D.lcd, I = lampI(L); if (I <= 0.004) return;
    const c = L.c, u = S.t - L.t0, G = glows(), col = lampCol(L, u), im = c ? IM.uma[c] : G.white, d = r * 2 * (im.width / (im.width - 4));
    g.save(); g.beginPath(); g.arc(cx, cy, r + 1.5, 0, TAU); g.clip();
    g.globalAlpha = I; g.drawImage(im, cx - d / 2, cy - d / 2, d, d);
    if (!c) label('ハズレ', cx, cy + 3, r * 0.52, 'rgba(96,112,160,0.17)');      
    g.globalCompositeOperation = 'lighter';
    if (c) { g.globalAlpha = 0.3 * I; g.drawImage(im, cx - d / 2, cy - d / 2, d, d); }      
    g.globalAlpha = 1;
    const E = I * (1 + 0.55 * (1 - I)), ek = c ? 1 : 0.5;      
    const gr = g.createRadialGradient(cx, cy, r * 0.5, cx, cy, r);
    gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},0)`); gr.addColorStop(0.78, `rgba(${col[0]},${col[1]},${col[2]},${0.2 * E * ek})`); gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},${0.62 * E * ek})`);
    g.fillStyle = gr; g.fillRect(cx - r - 2, cy - r - 2, r * 2 + 4, r * 2 + 4);
    const N = c ? 14 : 0, hot = RB(c) ? null : G.tone[c];      
    for (let i = 0; i < N; i++) {                      
      const an = i * TAU / N + 0.22, sz = r * (0.24 + 0.07 * hash(i * 3.3 + 1));
      g.globalAlpha = Math.min(1, E * ek * (0.62 + 0.38 * hash(i * 5.7 + 2)));
      g.drawImage(hot || G.hue[(i + Math.floor(u * 2)) % 7], cx + Math.cos(an) * r * 0.94 - sz, cy + Math.sin(an) * r * 0.94 - sz, sz * 2, sz * 2);
    }
    g.restore();
  }

  
  
  
  function drawPc(P) {
    const [cx, cy, r] = D.lcd, u = S.t - P.t0, on = P.dark + LEAD;      
    if (u > on + 0.3) { S.pc = null; return; }
    const k = (P.calm ? sm(u / 0.2) : 1) * (1 - sm((u - on) / 0.14));
    g.save(); g.beginPath(); g.arc(cx, cy, r + 1.5, 0, TAU); g.clip();
    if (!P.calm && u < PC_DIM) { g.fillStyle = 'rgba(255,238,196,0.4)'; g.fillRect(cx - r - 2, cy - r - 2, r * 2 + 4, r * 2 + 4); }
    else { g.fillStyle = `rgba(4,2,6,${0.92 * k})`; g.fillRect(cx - r - 2, cy - r - 2, r * 2 + 4, r * 2 + 4); }
    if (!P.calm && u < PC_LINE && window.TCFX && TCFX.gkLine) TCFX.gkLine(g, cx, cy, r + 2, u);
    g.restore();
  }

  
  function sizeUp() {
    const ref = stageEl.querySelector('canvas.tco'), w = ref ? ref.width : Math.round(stageEl.clientWidth * Math.min(window.devicePixelRatio || 1, 3)), h = Math.round(w * H / W);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    K = cv.width / W;
    const key = cv.width + 'x' + cv.height;
    if (cacheKey !== key || !cache) {                  
      cache = document.createElement('canvas'); cache.width = cv.width; cache.height = cv.height; cacheKey = key;
      const q = cache.getContext('2d'); q.imageSmoothingQuality = 'high';
      q.drawImage(IM.base, K * MX, K * MY, K * D.img[0] * MS, K * D.img[1] * MS);
      
      if (!stillCv) stillCv = document.createElement('canvas');
      stillCv.width = cv.width; stillCv.height = cv.height;
      const s2 = stillCv.getContext('2d'); veilFill(s2, 1); s2.drawImage(cache, 0, 0);
    }
  }
  
  function veilFill(q, veil) {
    const vg = q.createLinearGradient(0, 0, 0, cv.height);
    vg.addColorStop(0, `rgba(22,13,8,${0.96 * veil})`); vg.addColorStop(0.2, `rgba(22,13,8,${0.93 * veil})`); vg.addColorStop(0.5, `rgba(24,14,8,${0.88 * veil})`); vg.addColorStop(1, `rgba(24,14,8,${0.9 * veil})`);
    q.fillStyle = vg; q.fillRect(0, 0, cv.width, cv.height);
  }
  function step(dt) {
    S.t += dt;
    for (let pass = 0; pass < 4; pass++) {             
      const due = S.sched.filter(q => q.t <= S.t); if (!due.length) break;
      S.sched = S.sched.filter(q => q.t > S.t);
      for (const q of due.sort((a, b) => a.t - b.t)) { try { q.fn(); } catch (e) {   } if (!S) return; }
    }
    if (S.skip != null && S.pop) {                     
      for (const q of S.sched) q.t = Math.min(q.t, S.t + 0.05);
      S.skip = null;
    }
    for (const b of S.balls) {
      const u = S.t - b.t0, f = u * FPS, p = b.p;
      while (b.hi < p.h.length && p.h[b.hi][0] <= f) {                              
        const hh = p.h[b.hi++], gain = clamp(0.22 + hh[3] / 95, 0.22, 1);
        if (hh[1] === 0) { if (!S.geki) se('dp_peg' + (1 + hh[2] % 3), gain); S.fx.push({ k: 'peg', t0: S.t, i: hh[2], a: gain }); }
        else if (b.inT == null && !S.geki) se('dp_peg1', gain * 0.5);
      }
      if (b.inT == null && f >= p.tin) ballIn(b);
    }
    S.balls = S.balls.filter(b => b.st !== 'end' || (S.t - b.t0) * FPS < b.p.n - 1);      
    turn();
    S.fx = S.fx.filter(q => S.t - q.t0 < 0.7);
    if (S.lcd && S.lcd.off != null && S.t - S.lcd.off > 0.4) S.lcd = null;
  }
  function draw() {
    const t = S.t, cm = calm();
    const hk = S.hold ? sm((t - S.holdT) / 0.25) : 1 - sm((t - S.holdT) / 0.3), op = +(1 - hk).toFixed(3);      
    if (op !== S.op) { S.op = op; cv.style.opacity = String(op); }
    if (op === 0) {                                    
      if (S.cue && t - S.cue.t0 > SEE.cue + 0.3) S.cue = null;   
      if (S.pop && t - S.pop.t0 > S.pop.len + 0.2) S.pop = null;
      return;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    const veil = sm(t / 0.3), ba = sm(t / 0.25);       
    
    const rise = cm ? 0 : (1 - easeOut(t / 0.4)) * 90 * K;
    if (veil >= 1 && ba >= 1 && rise === 0) {          
      g.globalCompositeOperation = 'copy'; g.drawImage(stillCv, 0, 0); g.globalCompositeOperation = 'source-over';
    } else {                                           
      g.clearRect(0, 0, cv.width, cv.height);
      veilFill(g, veil);
      g.globalAlpha = ba; g.drawImage(cache, 0, rise); g.globalAlpha = 1;
    }
    const TI = () => g.setTransform(K * MS, 0, 0, K * MS, K * MX, K * MY + rise), TS = () => g.setTransform(K, 0, 0, K, 0, rise);      
    TI(); g.lineJoin = 'round';
    
    const L = S.lcd;
    if (L) auraDim(L);
    
    const canGo = (S.phase === 'ready' || S.phase === 'fall') && !S.geki && canMore() && (S.n > 0 || t >= S.lock);      
    if (!canGo) { polyPath(D.go.poly); g.fillStyle = 'rgba(60,34,40,0.36)'; g.fill(); }
    const pg = t - (S.press.go == null ? -9 : S.press.go);
    if (pg >= 0 && pg < 0.3) { polyPath(D.go.poly); g.fillStyle = `rgba(255,255,255,${(S.n > 1 ? 0.32 : 0.55) * (1 - pg / 0.3)})`; g.fill(); }      
    if (canGo) { const u = t - Math.max(S.lock, S.roundT + 0.45), a = sm(u / 0.25), pu = cm ? 0.6 : 0.5 + 0.5 * Math.sin(TAU * 0.8 * u); polyPath(D.go.poly); g.strokeStyle = `rgba(255,244,190,${a * (0.35 + 0.55 * pu)})`; g.lineWidth = 9; g.stroke(); }      
    if (S.phase === 'wait' || S.phase === 'res') {     
      const o = D.see.open, a = sm((t - S.unlockT) / 0.2);
      g.globalAlpha = a; g.drawImage(IM.see, o[0], o[1], o[2], o[3]); g.globalAlpha = 1;
      if (S.phase === 'wait') { const pu = cm ? 0.6 : 0.5 + 0.5 * Math.sin(TAU * 0.8 * (t - S.unlockT)); polyPath(D.see.poly); g.strokeStyle = `rgba(255,236,150,${a * (0.45 + 0.5 * pu)})`; g.lineWidth = 9; g.stroke(); g.fillStyle = `rgba(255,255,255,${a * 0.1 * pu})`; g.fill(); }
      const ps = t - (S.press.see == null ? -9 : S.press.see);
      if (ps >= 0 && ps < 0.3) { polyPath(D.see.poly); g.fillStyle = `rgba(255,255,255,${0.5 * (1 - ps / 0.3)})`; g.fill(); }
    } else { polyPath(D.see.poly); g.fillStyle = 'rgba(40,60,54,0.26)'; g.fill(); }
    
    for (const h of S.holds) {
      const x = D.hold.x[h.slot], y = D.hold.y, w = D.hold.w;
      if (h.state === 'fly' || h.slot >= BALLS) continue;
      let s = h.t != null && h.t > -5 ? backOut((t - h.t) / 0.32) : 1, a = 1;
      if (h.state === 'show') s *= cm ? 1.06 : 1.08 + 0.06 * Math.sin(TAU * 1.2 * (t - h.showT));
      if (h.state === 'done') { const v = sm((t - h.doneT) / 0.28); s *= 1 - 0.5 * v; a = 1 - v; }
      if (a <= 0.01) continue;
      if (h.state === 'show') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75; const G = glows(); g.drawImage(RB(h.c) ? G.hue[Math.floor(t * 3) % 7] : G.tone[h.c], x - w * 1.1, y - w * 1.1, w * 2.2, w * 2.2); g.restore(); }
      g.globalAlpha = a; g.drawImage(IM.hold[h.c], x - w * s / 2, y - w * s / 2, w * s, w * s); g.globalAlpha = 1;
    }
    
    const ex = S.holds.filter(h => h.slot >= BALLS && h.state === 'in');
    if (ex.length) {
      const [x, y] = cell(BALLS), t0 = Math.max(...ex.map(h => h.t)), s = t0 > -5 ? Math.max(0.01, backOut((t - t0) / 0.32)) : 1, w = 78 * s;
      g.fillStyle = 'rgba(60,30,10,0.3)'; g.beginPath(); g.arc(x + 3, y + 5, w * 0.47, 0, TAU); g.fill();
      g.drawImage(IM.hold[Math.max(...ex.map(h => h.c))], x - w / 2, y - w / 2, w, w); label('＋' + ex.length, x - 2 * s, y + 2 * s, 42 * s, '#ffffff', '#5a2a12', 10 * s);
    }
    
    if (S.next && t >= S.next.t0 && canMore()) { const u = t - S.next.t0, v = backOut(u / 0.3); drawBall(D.ball.start[0], D.ball.start[1] - (1 - Math.min(1, v)) * 46, 0, 0.6 + 0.4 * Math.min(1, v), sm(u / 0.12)); }
    
    for (const b of S.balls) {
      const q = ballAt(b, t - b.t0);
      if (q) {
        const u = t - b.t0, hop = 1 + 0.1 * Math.sin(Math.PI * clamp(u * RATE / 0.34, 0, 1));      
        drawBall(q.x, q.y, q.r, hop, 1); drawFront(q.x, q.y, D.ball.r * hop + 8);
      }
    }
    
    for (const f of S.fx) {
      const u = t - f.t0;
      if (f.k === 'peg' && u < 0.16) { const p = D.pegs[f.i]; if (p) star(p[0], p[1], 20 * (0.6 + 0.6 * f.a) * (1 - u / 0.16), 0.85 * (1 - u / 0.16)); }
      if (f.k === 'cup' && u < 0.45) { const p = D.cups[f.cup], v = u / 0.45; g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - v)})`; g.lineWidth = 7 * (1 - 0.5 * v); g.beginPath(); g.ellipse(p[0], p[1] - 4, 44 + 46 * easeOut(v), 14 + 14 * easeOut(v), 0, 0, TAU); g.stroke(); }
    }
    
    if (S.max > 0 && (S.phase === 'ready' || S.phase === 'fall')) {
      const bx = D.go.box[2] - 26, by = D.go.box[1] + 4, left = Math.max(0, Math.min(API.stock(), API.left())), pb = t - (S.press.go == null ? -9 : S.press.go), sc = pb >= 0 && pb < 0.3 ? 1 + 0.18 * Math.sin(Math.PI * pb / 0.3) : 1;
      g.save(); g.translate(bx, by); g.scale(sc, sc);
      g.fillStyle = 'rgba(60,30,10,0.28)'; g.beginPath(); g.arc(3, 5, 47, 0, TAU); g.fill();
      g.fillStyle = '#fff8ec'; g.beginPath(); g.arc(0, 0, 47, 0, TAU); g.fill(); g.strokeStyle = '#e0a21f'; g.lineWidth = 6; g.stroke();
      label('あと', 0, -24, 22, '#9a6a1c'); label(String(left), left >= 10 ? -10 : -8, 10, left >= 10 ? 38 : 46, left > 0 ? '#c2362b' : '#a89a88'); label('こ', 25, 16, 22, '#9a6a1c');      
      g.restore();
    }
    
    if (L) { drawAura(L); drawRim(L); drawLcd(L); drawSpark(L); }
    if (S.pc) drawPc(S.pc);                            
    for (const h of S.holds) if (h.state === 'fly' && t >= h.fly) {
      const v = clamp((t - h.fly) / FLY, 0, 1), e = sm(v), x0 = D.lcd[0], y0 = D.lcd[1], [x1, y1] = cell(h.slot);
      const x = lerp(x0, x1, e), y = lerp(y0, y1, e) - Math.sin(Math.PI * e) * 70, G = glows(), sz = 70 - 22 * e;
      g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(RB(h.c) ? G.hue[Math.floor(t * 12) % 7] : G.tone[h.c], x - sz, y - sz, sz * 2, sz * 2); g.restore();
    }
    
    TS();
    const ia = sm((t - 0.25) / 0.3);
    
    const canQuit = (S.phase === 'ready' && (S.n > 0 || t >= S.lock)) || (S.phase === 'fall' && !S.quit && !S.geki), qa = S.phase === 'ready' || S.phase === 'fall' ? ia * (canQuit ? 1 : 0.4) : 0;      
    const early = S.n > 0 || S.holds.length > 0;      
    if (qa > 0.01) chip(QUIT.x + 22, QUIT.y, QUIT.w, QUIT.h, early ? '投入終了' : 'やめる', early ? 36 : 34, { a: qa, dx: early ? 0 : 20 });
    
    if (API.help && (S.phase === 'ready' || S.phase === 'fall' || S.phase === 'wait')) {
      const ha = ia * (canHelp() ? 1 : 0.4), hb = t - (S.press.help == null ? -9 : S.press.help), hs = hb >= 0 && hb < 0.22 ? 0.94 : 1;
      if (ha > 0.01) {
        chip(HELPC.x, HELPC.y, HELPC.w, HELPC.h, '遊び方', 34, { a: ha, dx: 30, s: hs });
        g.save(); g.globalAlpha *= ha; g.translate(HELPC.x - 56 * hs, HELPC.y + 2); g.scale(hs, hs);
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fill();
        const qg = g.createLinearGradient(0, -22, 0, 22); qg.addColorStop(0, '#ffd76a'); qg.addColorStop(1, '#e2a23b');
        g.fillStyle = qg; g.beginPath(); g.arc(0, 0, 22, 0, TAU); g.fill();
        label('!', 0, 2, 30, '#3a2405');
        g.restore();
      }
    }
    if (!early) { g.save(); g.globalAlpha *= qa; g.strokeStyle = '#7a4520'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath();      
      g.moveTo(QUIT.x - 62, QUIT.y - 12); g.lineTo(QUIT.x - 38, QUIT.y + 14); g.moveTo(QUIT.x - 38, QUIT.y - 12); g.lineTo(QUIT.x - 62, QUIT.y + 14); g.stroke(); g.restore(); }
    
    g.save(); g.globalAlpha *= ia; g.translate(W - 148, 74); g.lineWidth = 0.8;
    pf([[-125, -52], [135, -52], [135, 66], [-125, 66]], 'rgba(40,20,5,0.2)');
    pf([[-130, -58], [108, -58], [130, -36], [130, 58], [-130, 58]], '#fff8ec'); pf([[-130, 6], [130, 6], [130, 58], [-130, 58]], '#f8ecd4'); pf([[108, -58], [130, -36], [108, -36]], '#e6cf9f');
    label('お世話トークン', 0, -30, 27, '#7a4520');
    const stock = API.stock(); label('残り', -62, 22, 28, '#9a7a55'); label(String(stock), 34, 20, 52, '#3f7f3a', '#fff8ec', 6); label('こ', 96, 24, 26, '#9a7a55');
    g.restore();
    const hi = API.high ? API.high() : 0;
    if (hi > 0) tag(W - 148, 168, `高確ゾーンあと${hi}回`, 26, ia, 1, '#c2362b');
    
    if (S.phase === 'wait') { const u = t - S.unlockT - 0.35, k2 = sm(u / 0.25); if (k2 > 0) { const p = [MX + (D.see.box[0] + D.see.box[2]) / 2 * MS, MY + D.see.box[1] * MS - 30]; tag(p[0], p[1] + (cm ? 0 : 5 * Math.sin(TAU * 0.9 * u)), 'タップ！', 40, k2, 1, '#2f7f5f'); } }
    
    if (S.phase === 'none' && S.none != null) { const u = t - S.none; tag(W / 2, 760, '残念… 当たりはなかったよ', 38, sm(u / 0.2) * (1 - sm((u - 1.2) / 0.3)), backOut(u / 0.3), '#7a4520'); }
    
    if (S.cue) { const u = t - S.cue.t0; if (u > SEE.cue + 0.3) S.cue = null; else tag(W / 2, 700, S.cue.txt, 56, sm(u / 0.1) * (1 - sm((u - SEE.cue - 0.05) / 0.2)), backOut(u / 0.3) * (cm ? 1 : 1 + 0.04 * Math.sin(TAU * 1.4 * u)), '#c2362b'); }
    
    if (S.pop) {
      const u = t - S.pop.t0; if (u > S.pop.len + 0.2) S.pop = null; else {
        const a = sm(u / 0.06) * (1 - sm((u - S.pop.len) / 0.12)), s = backOut(u / 0.2);
        g.save(); g.globalAlpha *= a; g.translate(W / 2, 700 - (cm ? 0 : 14 * easeOut(u / 0.8))); g.scale(s, s); g.lineWidth = 0.8;
        pf([[-205, -78], [215, -78], [215, 96], [-205, 96]], 'rgba(40,20,5,0.22)');
        pf([[-210, -86], [176, -86], [210, -52], [210, 86], [-210, 86]], '#fff8ea'); pf([[-210, 10], [210, 10], [210, 86], [-210, 86]], '#f6e8cc'); pf([[176, -86], [210, -52], [176, -52]], '#e3c993');
        label(`＋${Number(S.pop.v).toLocaleString('ja-JP')}`, -22, 4, 96, '#c2362b', '#fff8ea', 8); label('P', 150, 16, 64, '#c2362b', '#fff8ea', 6);
        g.restore();
      }
    }
    
    if (S.phase === 'end' && S.endT != null) {
      const u = t - S.endT, a = sm(u / 0.25), w = ENDC.w, h = ENDC.h, k = 36;
      g.fillStyle = `rgba(20,12,6,${0.55 * a})`; g.fillRect(0, 0, W, H);
      g.save(); g.globalAlpha *= a; g.translate(W / 2, ENDC.y); const sc = cm ? 1 : backOut(u / 0.35); g.scale(sc, sc); g.lineWidth = 0.8;
      pf([[-w / 2 + 6, -h / 2 + 10], [w / 2 + 8, -h / 2 + 10], [w / 2 + 8, h / 2 + 10], [-w / 2 + 6, h / 2 + 10]], 'rgba(40,20,5,0.3)');
      pf([[-w / 2, -h / 2], [w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2, h / 2], [-w / 2, h / 2]], '#fff8ec'); pf([[w / 2 - k, -h / 2], [w / 2, -h / 2 + k], [w / 2 - k, -h / 2 + k]], '#e6cf9f');
      g.strokeStyle = '#e0a21f'; g.lineWidth = 5; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(-w / 2 + 14, -h / 2 + 14); g.lineTo(w / 2 - k - 8, -h / 2 + 14); g.lineTo(w / 2 - 14, -h / 2 + k + 8); g.lineTo(w / 2 - 14, h / 2 - 14); g.lineTo(-w / 2 + 14, h / 2 - 14); g.closePath(); g.stroke(); g.lineWidth = 0.8; g.lineJoin = 'round';      
      label('お世話チャレンジ', 0, -h / 2 + 70, 40, '#7a4520');
      label('今回の当たり', 0, -h / 2 + 136, 30, '#9a7a55');
      const got = [S.sum > 0 ? `＋${Number(S.sum).toLocaleString('ja-JP')}P` : '', S.tk > 0 ? `チケット ${S.tk}枚` : '', S.ct > 0 ? `コイン増幅チケット ${S.ct}枚` : ''].filter(Boolean);
      if (got.length) label(got.join('・'), 0, -h / 2 + 208, got.length > 1 ? 58 : 76, '#c2362b', '#fff8ec', 8);
      else label('なし… またチャレンジしてね', 0, -h / 2 + 204, 40, '#8a7a66');
      label(`お世話トークン残り ${API.stock()}個`, 0, -h / 2 + 290, 32, '#3f7f3a');
      label(S.more ? 'トークンがある間は続けてできるよ（保留5つまで）' : API.left() < 1 ? 'この馬の抽選はここまで' : 'トークンがたまったらまたできるよ', 0, -h / 2 + 338, 26, '#9a7a55');
      g.restore();
      const pm = t - (S.press.more == null ? -9 : S.press.more);
      if (S.more) { chip(W / 2 - ENDB.w / 2 - ENDB.gap / 2, ENDB.y, ENDB.w, ENDB.h, '続けてやる', 48, { gold: true, a, s: backOut((u - 0.08) / 0.3) * (pm >= 0 && pm < 0.2 ? 0.95 : 1), sub: '保留が5つたまるまで' }); chip(W / 2 + ENDB.w / 2 + ENDB.gap / 2, ENDB.y, ENDB.w, ENDB.h, '終わり', 48, { a, s: backOut((u - 0.14) / 0.3) }); }
      else chip(W / 2, ENDB.y, ENDB.w, ENDB.h, '終わり', 48, { a, s: backOut((u - 0.08) / 0.3) });
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  function frame(tn) {
    if (!S) return;
    raf = requestAnimationFrame(frame);
    const dt = lastNow ? clamp((tn - lastNow) / 1000, 0, 0.1) : 1 / 60; lastNow = tn;
    if (T.manual) return;                              
    sizeUp();
    step(dt * (T.speed || 1));
    if (!S) return;
    draw();
  }
  T.tick = dt => { if (!S) return false; sizeUp(); step(dt); if (S) draw(); return !!S; };      

  return { load, ready, open, close, isOpen, covers, BALLS, TONE, NAME, BEAT, LONG_GAP, LEAD, WIN_AT, MISS_AT, PC_LINE, PC_DARK, PC_CALM, RATE, FPS, GAP, BUF, FREE, SEE, gekiArt: () => !!(IM && IM.gk), beats: c => beatList(TONE[c]).map(q => q.slice()),
    _t: T, get state() { return S; }, get data() { return D; },
    tap: what => !!act(what),                          
    
    geo: () => { if (!D) return null; const c = b => [MX + (b[0] + b[2]) / 2 * MS, MY + (b[1] + b[3]) / 2 * MS];
      return { go: c(D.go.box), see: c(D.see.box), quit: [QUIT.x + 22, QUIT.y], help: API && API.help ? [HELPC.x, HELPC.y] : null, more: [W / 2 - ENDB.w / 2 - ENDB.gap / 2, ENDB.y], end2: [W / 2 + ENDB.w / 2 + ENDB.gap / 2, ENDB.y], end1: [W / 2, ENDB.y], lcd: [MX + D.lcd[0] * MS, MY + D.lcd[1] * MS, D.lcd[3] * MS] }; },
    info: () => (S ? { phase: S.phase, t: S.t, max: S.max, n: S.n, used: S.used, holds: S.holds.map(h => [h.c, h.state, h.z.k]), lcd: S.lcd ? S.lcd.c : 0, lcdOff: !!(S.lcd && S.lcd.off != null && S.lcd.off <= S.t), white: !!(S.lcd && S.lcd.c === 0), lamp: S.lcd ? +lampI(S.lcd).toFixed(3) : 0, aura: S.lcd ? +auraK(S.lcd).toFixed(3) : 0, ball: S.ball ? { pi: S.ball.pi, cup: S.ball.p.cup, c: S.ball.c, inT: S.ball.inT } : null, pc: S.pc ? +(S.t - S.pc.t0).toFixed(3) : null, quiet: !!S.quiet, more: S.more, lock: S.lock, sum: S.sum, tk: S.tk, next: !!S.next, hold: S.hold, op: S.op, fly: S.balls.filter(b => b.st !== 'end').length, balls: S.balls.map(b => b.pi), q: S.q.length, quit: S.quit, want: S.want != null } : null) };
})();

;












const TCShoot = (() => {
  const W = 1052, H = 1657, TAU = Math.PI * 2;
  const FONT = '"BIZ UDPGothic", BIZ, "Hiragino Sans", "Noto Sans CJK JP", sans-serif';
  const AP = p => (typeof window !== 'undefined' && typeof window.TC_ASSET === 'function' ? window.TC_ASSET(p) : p);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const backOut = x => { x = clamp(x, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const easeOut = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  
  const HOLD = { x: 196, y: 176, w: 660, img: [1000, 263], circles: [[145.2, 162.8], [323.1, 161.5], [500.5, 164.3], [677.2, 164.3], [855.1, 164.3]], r: 64.5 };
  const AIM_BOX = [40, 400, W - 40, 1120];            
  const SPREAD = 96;                                   
  const PLATE_R = 74;                                  
  const MAX_HOLD = 5, COOL = 0.36;
  const FIRE = { x: 166, y: 1390, w: 640, h: 230 };    
  const NAME = ['はずれ', '青', '緑', '紫', '赤', '金', '虹', '激馬熱馬'];
  
  
  
  
  
  const BIGP = [1, 1, 1, 1.5, 2, 2.25, 2.5, 3];
  
  const TONE = [
    { pip: 1, long: 1 }, { pip: 2, long: 1 }, { pip: 3, long: 1 }, { pip: 4, long: 1 }, { pip: 5, long: 1 }, { pip: 7, long: 1 }, { pip: 8, long: 2 }, { pip: 8, long: 2 }];
  const BEAT = 0.1, LONG_GAP = 0.3, BEAT_ON = 0.06, LEAD = 0.1;
  const PC_LINE = 0.243, PC_DARK = 1.67, PC_DIM = 0.043;       
  
  
  const SEE = { pre: 0.12, show: 0.1, pop: 0.5, big: 0.75, done: 0.06, cue: 0.55, back: 0.2, end: 0.2 }, END = { std: 0.8, gold: 2.0, geki: 3.6 };
  function beats(tn) { const out = [], n = tn.pip, L = tn.long; for (let i = 0; i < n - L; i++) out.push(i * BEAT); let t = (n - L) * BEAT; for (let i = 0; i < L; i++) { out.push(t); t += LONG_GAP; } return out; }
  const calm = () => { try { return !!(window.TengelFx && window.TengelFx.calm && window.TengelFx.calm()); } catch (e) { return false; } };

  
  let IM = null, MESH = null, loading = null;
  function img(src) { return new Promise(ok => { const i = new Image(); i.decoding = 'async'; i.onload = () => { if (i.decode) i.decode().then(() => ok(i), () => ok(i)); else ok(i); }; i.onerror = () => ok(null); i.src = AP(src); }); }
  function load() {
    if (loading) return loading;
    loading = (async () => {
      const names = ['bg', 'hold', 'plate', 'btn', 'gun_c', 'gun_n', 'gun_m'].concat([1, 2, 3, 4, 5, 6, 7].map(c => 'uma' + c));
      let mesh = null;
      const [ims] = await Promise.all([Promise.all(names.map(n => img('tc_sh_' + n + '.webp'))),
        Promise.all([fetch(AP('tc_sh_gun.json')).then(r => (r.ok ? r.json() : null)), fetch(AP('tc_sh_gun.bin')).then(r => (r.ok ? r.arrayBuffer() : null))])
          .then(([m, b]) => { mesh = m && m.meta && b ? { meta: m.meta, buf: b } : null; }).catch(() => { mesh = null; })]);   
      if (ims.slice(0, 4).some(i => !i)) return false;   
      for (let i = FLASH.im.length; i < FLASH.n; i++) { try { FLASH.im.push(flashMake(4021 + i * 977, 0.3)); } catch (e) { break; } await new Promise(r => setTimeout(r, 0)); }      
      for (let i = FLASH.bu.length; i < 2; i++) { try { FLASH.bu.push(burstMake(7307 + i * 613)); } catch (e) { break; } await new Promise(r => setTimeout(r, 0)); }      
      try { if (!FLASH.st) FLASH.st = streakMake(); if (!FLASH.gw) FLASH.gw = glowMake(); if (!FLASH.sm) FLASH.sm = smokeMake(5113); } catch (e) {   }      
      IM = {}; names.forEach((n, i) => { IM[n] = ims[i]; });
      MESH = mesh && mesh.meta && mesh.buf ? mesh : null;
      return true;
    })();
    loading.then(ok => { if (!ok) loading = null; });
    return loading;
  }
  const ready = () => !!IM;
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  const FLASH = { im: [], bu: [], st: null, gw: null, sm: null, n: 3, w: 208, h: 144, ox: 16 };      
  function heat(I, D, o) {                
    let R, G, B;
    if (I > 1.1) { R = 255; G = 250; B = 236; }
    else if (I > 0.65) { const k = (I - 0.65) / 0.45; R = 255; G = 212 + 38 * k; B = 120 + 116 * k; }
    else if (I > 0.32) { const k = (I - 0.32) / 0.33; R = 255; G = 138 + 74 * k; B = 42 + 78 * k; }
    else { const k = I / 0.32; R = 150 + 105 * k; G = 38 + 100 * k; B = 10 + 32 * k; }
    const A = Math.min(1, Math.max(0, (I - 0.015) / 0.42)); D[o] = R; D[o + 1] = G; D[o + 2] = B; D[o + 3] = Math.round(A * A * 255);
  }
  function noiseOf(r) {                   
    const V = new Float32Array(64 * 64); for (let i = 0; i < V.length; i++) V[i] = r();
    return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), X = xi & 63, Y = yi & 63, X1 = (X + 1) & 63, Y1 = (Y + 1) & 63;
      const p = V[Y * 64 + X], q = V[Y * 64 + X1], s_ = V[Y1 * 64 + X], t_ = V[Y1 * 64 + X1]; return p + (q - p) * u + (s_ + (t_ - s_) * u - p - (q - p) * u) * v; };
  }
  function flashMake(seed, lk) {            
    const { w, h, ox } = FLASH, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), id = g.createImageData(w, h), D = id.data;
    let a = seed >>> 0; const r = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
    const N = noiseOf(r);
    const lobes = [], nl = 5 + Math.floor(r() * 3);
    for (let i = 0; i < nl; i++) { const k = nl > 1 ? i / (nl - 1) * 2 - 1 : 0; lobes.push({ th: k * (0.75 + r() * 0.4) + (r() - 0.5) * 0.22, L: 0.2 + r() * 0.26 + (1 - Math.abs(k)) * 0.12, wd: 0.09 + r() * 0.08 }); }
    const S_ = w - ox, cy = h / 2;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      const x = (px - ox) / S_, y = (py - cy) / S_; if (x < -0.07) continue;
      const rr = Math.sqrt(x * x + y * y), th = Math.atan2(y, x), xf = Math.max(0, x);
      const wid = 0.03 + 0.17 * xf + 0.25 * xf * xf, plume = Math.exp(-(y * y) / (wid * wid)) * Math.exp(-xf / 0.36) * (x > -0.015 ? 1 : 0.4);      
      let lobe = 0; for (const q of lobes) { const d = th - q.th, k = Math.exp(-(d * d) / (q.wd * q.wd)) * Math.exp(-rr / q.L); if (k > lobe) lobe = k; }      
      const n = N(x * 11 + 2.3, y * 11 + 5.1) * 0.55 + N(x * 26 + 9.7, y * 26 + 1.3) * 0.3 + N(x * 55, y * 55) * 0.15, tq = 0.35 + 1.05 * n;      
      const core = Math.exp(-(rr * rr) / 0.0028) * 1.6 + Math.exp(-(rr * rr) / 0.012) * 0.5;
      let I = (plume * 1.3 + lobe * (lk == null ? 1 : lk)) * tq + core; I = Math.max(0, I - 0.08) * Math.min(1, (w - 2 - px) / 14) * Math.min(1, Math.min(py - 1, h - 2 - py) / 10);      
      heat(Math.max(0, I), D, (py * w + px) * 4);
    }
    g.putImageData(id, 0, 0); return cv;
  }
  function burstMake(seed) {                
    const n = 160, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d'), id = g.createImageData(n, n), D = id.data;
    let a = seed >>> 0; const r = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
    const N = noiseOf(r), pet = [], np = 6 + Math.floor(r() * 4);
    for (let i = 0; i < np; i++) pet.push({ th: i / np * TAU + (r() - 0.5) * 0.6, L: 0.2 + r() * 0.22, wd: 0.15 + r() * 0.13 });
    for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) {
      const x = (px - n / 2 + 0.5) / (n / 2), y = (py - n / 2 + 0.5) / (n / 2), rr = Math.sqrt(x * x + y * y), th = Math.atan2(y, x);
      let pl = 0; for (const q of pet) { let d = th - q.th; d = Math.atan2(Math.sin(d), Math.cos(d)); const k = Math.exp(-(d * d) / (q.wd * q.wd)) * Math.exp(-rr / q.L); if (k > pl) pl = k; }
      const nz = N(x * 7 + 3.1, y * 7 + 8.3) * 0.6 + N(x * 17 + 1.7, y * 17 + 4.9) * 0.4, tq = 0.4 + 1.0 * nz;
      const core = Math.exp(-(rr * rr) / 0.01) * 1.6 + Math.exp(-(rr * rr) / 0.05) * 0.5;
      const I = Math.max(0, (pl * 1.15 * tq + core) - 0.06) * Math.min(1, Math.max(0, (0.98 - rr) / 0.2));
      heat(I, D, (py * n + px) * 4);
    }
    g.putImageData(id, 0, 0); return cv;
  }
  function streakMake() {                  
    const w = 64, h = 32, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), id = g.createImageData(w, h), D = id.data;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      const u = (px + 0.5) / w, v = Math.abs((py + 0.5) / h - 0.5) * 2, al = Math.min(1, u / 0.2) * Math.min(1, (1 - u) / 0.12) * (0.35 + 0.65 * u);
      const core = Math.exp(-(v * v) / 0.1), halo = 0.28 * Math.exp(-(v * v) / 0.4), o = (py * w + px) * 4;
      D[o] = 255; D[o + 1] = 255; D[o + 2] = Math.round(255 * (0.8 + 0.2 * core)); D[o + 3] = Math.round(255 * Math.min(1, (core + halo) * al) * Math.min(1, (1 - v) / 0.1));
    }
    g.putImageData(id, 0, 0); return cv;
  }
  function glowMake() {                    
    const n = 64, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d'), id = g.createImageData(n, n), D = id.data;
    for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) {
      const x = (px - n / 2 + 0.5) / (n / 2), y = (py - n / 2 + 0.5) / (n / 2), rr = Math.sqrt(x * x + y * y);
      heat(Math.max(0, (Math.exp(-(rr * rr) / 0.02) * 1.5 + Math.exp(-(rr * rr) / 0.12) * 0.62) * Math.min(1, Math.max(0, (1 - rr) / 0.25))), D, (py * n + px) * 4);
    }
    g.putImageData(id, 0, 0); return cv;
  }
  function smokeMake(seed) {               
    const n = 64, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d'), id = g.createImageData(n, n), D = id.data;
    let a = seed >>> 0; const r = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
    const N = noiseOf(r);
    for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) {
      const x = (px - n / 2 + 0.5) / (n / 2), y = (py - n / 2 + 0.5) / (n / 2), rr = Math.sqrt(x * x + y * y), o = (py * n + px) * 4;
      const nz = N(x * 4 + 7.7, y * 4 + 2.2) * 0.65 + N(x * 9 + 1.1, y * 9 + 6.6) * 0.35, k = Math.max(0, 1 - rr / (0.62 + 0.38 * nz));
      D[o] = 240; D[o + 1] = 236; D[o + 2] = 228; D[o + 3] = Math.round(255 * Math.min(1, k * k * (3 - 2 * k) * (0.7 + 0.5 * nz)));
    }
    g.putImageData(id, 0, 0); return cv;
  }
  function flashShot() {                 
    const em = [];
    for (let i = 0; i < 34; i++) { const wide = rnd() < 0.18;      
      em.push({ th: Math.abs(rnd() + rnd() + rnd() - 1.5) * (wide ? 0.5 : 0.17), ph: rnd() * TAU, v: (wide ? 4 : 6) + rnd() * 9, drag: 2.6 + rnd() * 3, life: 0.1 + rnd() * 0.26, sz: 1.2 + rnd() * 2.2, d0: rnd() * 0.03 }); }
    for (let i = 0; i < 7; i++) em.push({ th: rnd() * 0.28, ph: rnd() * TAU, v: 2 + rnd() * 2.4, drag: 1.8 + rnd(), life: 0.3 + rnd() * 0.3, sz: 2.2 + rnd() * 1.5, d0: 0.01 + rnd() * 0.04, slow: true });      
    return { fv: Math.floor(rnd() * 3), bv: Math.floor(rnd() * 2), br: rnd() * TAU, fs: 0.9 + rnd() * 0.22, fy: rnd() < 0.5 ? -1 : 1, em };
  }

  
  const GUN = { gl: null, ok: false };
  const FOV = 55 * Math.PI / 180, GS = 0.56, B0 = [0.24, -0.40, -0.40], KX = 0.18, BUTT = [0.95, -0.05, 0], BORE_Y = 0.13, FAR = 25;
  const v3 = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    nrm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
  const mat3v = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
  function aimDir(ax, ay) { const x = ax / W * 2 - 1, y = 1 - ay / H * 2, t = Math.tan(FOV / 2); return v3.nrm([x * t * W / H, y * t, -1]); }
  function pose(ax, ay, kick) {                        
    const nx = ax / W * 2 - 1, B = v3.add(B0, [-KX * Math.max(0, nx), 0, 0]);
    const T0 = v3.mul(aimDir(ax, ay), FAR), f = v3.nrm(v3.sub(T0, v3.add(B, [0, (BORE_Y - BUTT[1]) * GS, 0])));
    let u = [0, 1, 0]; u = v3.nrm(v3.sub(u, v3.mul(f, v3.dot(u, f)))); const r = v3.cross(f, u);
    let R = [-f[0], -f[1], -f[2], u[0], u[1], u[2], -r[0], -r[1], -r[2]];
    let t = v3.sub(B, v3.mul(mat3v(R, BUTT), GS));
    if (kick > 0) {
      const ph = 8 * Math.PI / 180 * kick, c = Math.cos(ph), s = Math.sin(ph), a = r;
      const Q = [c + a[0] * a[0] * (1 - c), a[1] * a[0] * (1 - c) + a[2] * s, a[2] * a[0] * (1 - c) - a[1] * s,
        a[0] * a[1] * (1 - c) - a[2] * s, c + a[1] * a[1] * (1 - c), a[2] * a[1] * (1 - c) + a[0] * s,
        a[0] * a[2] * (1 - c) + a[1] * s, a[1] * a[2] * (1 - c) - a[0] * s, c + a[2] * a[2] * (1 - c)];
      const col = i => mat3v(Q, [R[i * 3], R[i * 3 + 1], R[i * 3 + 2]]);
      R = [...col(0), ...col(1), ...col(2)];
      t = v3.sub(v3.add(mat3v(Q, v3.sub(t, B)), B), v3.mul(f, 0.07 * kick));
    }
    return { R, t };
  }
  const world = (P, p) => v3.add(v3.mul(mat3v(P.R, p), GS), P.t);
  const FVS = 'attribute vec3 aP;attribute vec2 aU;uniform mat4 uVP;varying vec2 vU;void main(){vU=aU;gl_Position=uVP*vec4(aP,1.0);}';      
  const FFS = 'precision mediump float;varying vec2 vU;uniform sampler2D uT;uniform float uA;uniform vec3 uK;void main(){vec4 c=texture2D(uT,vU);gl_FragColor=vec4(c.rgb*uK*c.a,c.a)*uA;}';      
  const CORNER = [-1, -1, 0, 1, -1, 1, 0, 0, 1, -1, 1, 1, 1, 1, 1, 0];      
  function project(w) { const t = Math.tan(FOV / 2), asp = W / H; return [(w[0] / -w[2] / (t * asp) + 1) / 2 * W, (1 - w[1] / -w[2] / t) / 2 * H]; }
  const GVS = 'attribute vec3 aP;attribute vec2 aU;uniform mat4 uVP;uniform mat4 uM;uniform vec3 uQo,uQs;varying vec2 vU;varying vec3 vW;'
    + 'void main(){vec4 w=uM*vec4(uQo+aP*uQs,1.0);vW=w.xyz;vU=aU;gl_Position=uVP*w;}';
  const GFS = 'precision highp float;varying vec2 vU;varying vec3 vW;uniform sampler2D uC,uNm,uMr;uniform mat3 uR;'
    + 'uniform vec3 uL0,uC0,uL1,uC1,uL2,uC2,uEnvLo,uEnvHi,uAmbLo,uAmbHi,uFp;uniform float uTone,uFk;'
    + 'vec3 toLin(vec3 c){return pow(c,vec3(2.2));}'
    + 'vec3 lit(vec3 L,vec3 C,vec3 n,vec3 V,vec3 dif,vec3 F0,float sh){float nl=max(dot(n,L),0.0);vec3 H=normalize(L+V);float nh=max(dot(n,H),0.0);vec3 F=F0+(1.0-F0)*pow(1.0-max(dot(H,V),0.0),5.0);return C*(dif*nl/3.14159+F*pow(nh,sh)*(sh+8.0)/25.1327*nl);}'
    + 'void main(){vec3 base=toLin(texture2D(uC,vU).rgb);vec3 n=normalize(uR*(texture2D(uNm,vU).xyz*2.0-1.0));'
    + 'vec3 mr=texture2D(uMr,vU).rgb;float rough=clamp(mr.g,0.08,1.0),metal=clamp(mr.b,0.0,1.0);'
    + 'vec3 V=normalize(-vW);vec3 dif=base*(1.0-metal);vec3 F0=mix(vec3(0.04),base,metal);float sh=2.0/(rough*rough*rough*rough+0.002)-2.0;'
    + 'vec3 col=lit(uL0,uC0,n,V,dif,F0,sh)+lit(uL1,uC1,n,V,dif,F0,sh)+lit(uL2,uC2,n,V,dif,F0,sh);'
    + 'vec3 Lf=uFp-vW;float df=length(Lf);col+=lit(Lf/df,vec3(3.2,1.8,0.62)*uFk/(1.0+df*df*6.0),n,V,dif,F0,sh);'
    + 'vec3 Rv=reflect(-V,n);float up=Rv.y*0.5+0.5;vec3 env=mix(uEnvLo,uEnvHi,smoothstep(0.3,0.95,up));'
    + 'vec3 Fe=F0+(1.0-F0)*pow(1.0-max(dot(n,V),0.0),5.0)*(1.0-rough);vec3 amb=mix(uAmbLo,uAmbHi,n.y*0.5+0.5);'
    + 'col+=dif*amb+Fe*env*mix(0.3,1.0,metal)*(1.0-rough*0.6);col=col/(1.0+col*uTone);gl_FragColor=vec4(pow(col,vec3(1.0/2.2)),1.0);}';
  function gunInit() {
    GUN.ok = false;
    const D = MESH; if (!D || !IM.gun_c || !IM.gun_n || !IM.gun_m || !cvG) return;
    const gl = cvG.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) return;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, GVS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, GFS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    const bin = D.buf, L = D.meta.layout;
    const buf = (type, data) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
    const U = {}; ['uVP', 'uM', 'uQo', 'uQs', 'uC', 'uNm', 'uMr', 'uR', 'uL0', 'uC0', 'uL1', 'uC1', 'uL2', 'uC2', 'uEnvLo', 'uEnvHi', 'uAmbLo', 'uAmbHi', 'uTone', 'uFp', 'uFk'].forEach(n => { U[n] = gl.getUniformLocation(pr, n); });
    const tex = im => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
    Object.assign(GUN, { gl, pr, U, A: { aP: gl.getAttribLocation(pr, 'aP'), aU: gl.getAttribLocation(pr, 'aU') },
      pos: buf(gl.ARRAY_BUFFER, new Uint16Array(bin, L.pos[0], D.meta.v * 3)), uv: buf(gl.ARRAY_BUFFER, new Uint16Array(bin, L.uv[0], D.meta.v * 2)),
      idx: buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bin, L.idx[0], D.meta.i)), n: D.meta.i, meta: D.meta,
      tc: tex(IM.gun_c), tn: tex(IM.gun_n), tm: tex(IM.gun_m), ok: true });
    try {                                            
      const fp = gl.createProgram(); gl.attachShader(fp, sh(gl.VERTEX_SHADER, FVS)); gl.attachShader(fp, sh(gl.FRAGMENT_SHADER, FFS)); gl.linkProgram(fp);
      if (!gl.getProgramParameter(fp, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(fp));
      const ftex = cv => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
      const fq = new Float32Array(20), fbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, fbuf); gl.bufferData(gl.ARRAY_BUFFER, fq, gl.DYNAMIC_DRAW);
      Object.assign(GUN, { fp, fA: { aP: gl.getAttribLocation(fp, 'aP'), aU: gl.getAttribLocation(fp, 'aU') }, fU: { uVP: gl.getUniformLocation(fp, 'uVP'), uT: gl.getUniformLocation(fp, 'uT'), uA: gl.getUniformLocation(fp, 'uA'), uK: gl.getUniformLocation(fp, 'uK') },
        fq, fbuf, ft: FLASH.im.map(ftex), fb: FLASH.bu.map(ftex), fs: FLASH.st ? ftex(FLASH.st) : null, fg: FLASH.gw ? ftex(FLASH.gw) : null, fm: FLASH.sm ? ftex(FLASH.sm) : null });
    } catch (e) { GUN.fp = null; }
  }
  const PX1 = 2 * Math.tan(FOV / 2) / H, WHITE3 = [1, 1, 1];      
  function sparkCol(f) {                  
    const mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
    return f < 0.2 ? mix([1, 0.98, 0.9], [1, 0.86, 0.52], f / 0.2) : f < 0.55 ? mix([1, 0.86, 0.52], [1, 0.6, 0.24], (f - 0.2) / 0.35) : mix([1, 0.6, 0.24], [0.85, 0.28, 0.1], Math.min(1, (f - 0.55) / 0.45));
  }
  function fxBegin(gl, G, VP) {          
    gl.useProgram(G.fp); gl.uniformMatrix4fv(G.fU.uVP, false, VP); gl.uniform1i(G.fU.uT, 0); gl.activeTexture(gl.TEXTURE0);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, G.fbuf); gl.enableVertexAttribArray(G.fA.aP); gl.enableVertexAttribArray(G.fA.aU);
    gl.vertexAttribPointer(G.fA.aP, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(G.fA.aU, 2, gl.FLOAT, false, 20, 12);
    const Q = G.fq;
    return (c, a, b, tex, al, k) => {      
      for (let i = 0; i < 4; i++) { const su = CORNER[i * 4], sv = CORNER[i * 4 + 1], o = i * 5;
        Q[o] = c[0] + a[0] * su + b[0] * sv; Q[o + 1] = c[1] + a[1] * su + b[1] * sv; Q[o + 2] = c[2] + a[2] * su + b[2] * sv; Q[o + 3] = CORNER[i * 4 + 2]; Q[o + 4] = CORNER[i * 4 + 3]; }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, Q); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1f(G.fU.uA, al); gl.uniform3fv(G.fU.uK, k || WHITE3); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  }
  function fxEnd(gl, G) { gl.depthMask(true); gl.disable(gl.BLEND); gl.disableVertexAttribArray(G.fA.aP); gl.disableVertexAttribArray(G.fA.aU); }
  function smoke3(gl, G, VP, M, F, u) {      
    if (!G.fp || !G.fm || u < 0 || u >= 0.75) return;
    const quad = fxBegin(gl, G, VP), V = v3.nrm(M), R0 = v3.nrm(v3.cross(V, [0, 1, 0])), U0 = v3.cross(R0, V);
    for (let j = 3; j >= 0; j--) {                 
      const c = v3.add(v3.add(M, v3.mul(F, 0.05 + 0.34 * u * (1 + j * 0.4))), [0, 0.11 * u * (1 + j * 0.3), 0]), r = 0.032 + 0.16 * u * (0.7 + j * 0.25), a = 0.6 * Math.max(0, 1 - u / 0.7) * (1 - j * 0.15);
      const an = j * 1.3 + u * 0.7, ca = Math.cos(an), sa = Math.sin(an);
      quad(c, v3.mul(v3.add(v3.mul(R0, ca), v3.mul(U0, sa)), r), v3.mul(v3.sub(v3.mul(U0, ca), v3.mul(R0, sa)), r), G.fm, a);
    }
    fxEnd(gl, G);
  }
  function flash3(gl, G, VP, M, F, sh, u) {      
    if (!G.fp) return;
    const I = u < 0.017 ? 1 : Math.pow(Math.max(0, 1 - (u - 0.017) / 0.05), 2);
    const ft = G.ft.length ? G.ft[sh.fv % G.ft.length] : null, fb = G.fb.length ? G.fb[sh.bv % G.fb.length] : null;
    const quad = fxBegin(gl, G, VP), V = v3.nrm(M), R0 = v3.nrm(v3.cross(V, [0, 1, 0])), U0 = v3.cross(R0, V);
    if (I > 0.003) {
      if (G.fg) { const hg = 0.17 * sh.fs * (0.85 + 0.3 * (1 - I)); quad(v3.add(M, v3.mul(F, 0.07)), v3.mul(R0, hg), v3.mul(U0, hg), G.fg, Math.min(1, I * 1.2)); }      
      const Sd = v3.cross(F, V), sl = Math.hypot(Sd[0], Sd[1], Sd[2]);
      if (ft && sl > 0.05) {                       
        const S_ = v3.mul(Sd, 1 / sl), L = 0.95 * sh.fs * (1 + 0.15 * (1 - I)), back = L * FLASH.ox / (FLASH.w - FLASH.ox), hw = L * (FLASH.h / 2) / (FLASH.w - FLASH.ox) * (1 + 0.1 * (1 - I)) * sh.fy;
        quad(v3.add(v3.add(M, v3.mul(F, (L - back) / 2)), v3.mul(V, 0.03)), v3.mul(F, (L + back) / 2), v3.mul(S_, hw), ft, Math.min(1, I * 1.25));      
      }
      if (fb) {                                     
        const c = Math.cos(sh.br), s_ = Math.sin(sh.br), hb = 0.26 * sh.fs * (0.9 + 0.25 * (1 - I));
        const ax = v3.add(v3.mul(R0, c), v3.mul(U0, s_)), ay = v3.sub(v3.mul(U0, c), v3.mul(R0, s_));
        quad(v3.add(M, v3.mul(F, 0.1)), v3.mul(ax, hb), v3.mul(ay, hb), fb, Math.min(1, I * 1.3));
        quad(v3.add(M, v3.mul(F, 0.05)), v3.mul(ay, 0.11 * sh.fs), v3.mul(ax, -0.11 * sh.fs), fb, Math.min(1, I * 1.6));      
      }
    }
    if (G.fs) {                                     
      const A1 = v3.nrm(v3.cross(F, [0, 1, 0])), A2 = v3.cross(A1, F);
      for (const e of sh.em) {
        const q = u - e.d0; if (q < 0 || q >= e.life) continue;
        if (!e.o) { const tn = Math.tan(e.th), c = Math.cos(e.ph) * tn, s_ = Math.sin(e.ph) * tn; e.o = M.slice(); e.dir = v3.nrm([F[0] + A1[0] * c + A2[0] * s_, F[1] + A1[1] * c + A2[1] * s_, F[2] + A1[2] * c + A2[2] * s_]); }      
        const at = tt => { const d = e.v / e.drag * (1 - Math.exp(-e.drag * tt)); return [e.o[0] + e.dir[0] * d, e.o[1] + e.dir[1] * d - (e.slow ? 1.1 : 2.2) * tt * tt, e.o[2] + e.dir[2] * d]; };
        const w1 = at(q), w0 = at(Math.max(0, q - (e.slow ? 0.022 : 0.013))); if (w1[2] > -0.1 || w0[2] > -0.1) continue;      
        const f = q / e.life, fl = 0.82 + 0.18 * Math.sin(e.v * 7 + q * 90); let al = (f < 0.03 ? f / 0.03 : 1) * (1 - f) * fl;
        const zc = -(w0[2] + w1[2]) / 2; let wpx = e.sz * 4 * Math.min(2, 1.35 / zc); if (wpx < 4.5) { al *= wpx / 4.5; wpx = 4.5; }      
        const hw = wpx / 2 * zc * PX1, d = v3.sub(w1, w0), dl = Math.hypot(d[0], d[1], d[2]), mid = v3.mul(v3.add(w0, w1), 0.5);
        const dn = dl > 1e-6 ? v3.mul(d, 1 / dl) : e.dir; let sd = v3.cross(dn, v3.nrm(mid)); const sl = Math.hypot(sd[0], sd[1], sd[2]); sd = sl > 1e-4 ? v3.mul(sd, 1 / sl) : R0;      
        quad(mid, v3.mul(dn, dl / 2 + hw), v3.mul(sd, hw), G.fs, Math.min(1, al), sparkCol(f));
      }
    }
    fxEnd(gl, G);
  }

  function gunFree() {                                 
    const G = GUN; GUN.ok = false;
    try { if (G.gl) { const x = G.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } } catch (e) {   }
    G.gl = null;
  }
  function gunDraw(ax, ay, kick, fk, sh, tn) {
    const G = GUN; if (!G.ok || !G.gl || G.gl.isContextLost()) return null;
    const gl = G.gl, P = pose(ax, ay, kick), m = G.meta, s = m.norm_s, o = m.norm_off;
    gl.viewport(0, 0, cvG.width, cvG.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
    gl.useProgram(G.pr);
    const t = 1 / Math.tan(FOV / 2), asp = W / H, n = 0.05, f = 50;
    const VP = G.vp || (G.vp = new Float32Array(16)); VP.set([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); gl.uniformMatrix4fv(G.U.uVP, false, VP);
    const R = P.R, k = GS / s;
    const ot = v3.add(mat3v(R, v3.mul(o, GS)), P.t);
    gl.uniformMatrix4fv(G.U.uM, false, new Float32Array([R[0] * k, R[1] * k, R[2] * k, 0, R[3] * k, R[4] * k, R[5] * k, 0, R[6] * k, R[7] * k, R[8] * k, 0, ot[0], ot[1], ot[2], 1]));
    gl.uniformMatrix3fv(G.U.uR, false, new Float32Array(R));
    gl.uniform3fv(G.U.uQo, m.qo); gl.uniform3fv(G.U.uQs, m.qs);
    gl.uniform3fv(G.U.uL0, v3.nrm([0.35, 0.85, 0.45])); gl.uniform3fv(G.U.uC0, [2.5, 2.3, 2.0]);
    gl.uniform3fv(G.U.uL1, v3.nrm([-0.6, 0.25, 0.7])); gl.uniform3fv(G.U.uC1, [0.55, 0.62, 0.8]);
    gl.uniform3fv(G.U.uL2, v3.nrm([-0.3, 0.6, -0.9])); gl.uniform3fv(G.U.uC2, [1.0, 0.85, 0.6]);
    gl.uniform3fv(G.U.uEnvLo, [0.22, 0.2, 0.16]); gl.uniform3fv(G.U.uEnvHi, [0.85, 0.9, 1.0]); gl.uniform3fv(G.U.uAmbLo, [0.16, 0.13, 0.1]); gl.uniform3fv(G.U.uAmbHi, [0.5, 0.56, 0.68]);
    gl.uniform1f(G.U.uTone, 0.3);
    const muz = world(P, [-1.3, BORE_Y + 0.04, 0]); gl.uniform3fv(G.U.uFp, muz); gl.uniform1f(G.U.uFk, fk);      
    [[G.tc, 'uC'], [G.tn, 'uNm'], [G.tm, 'uMr']].forEach(([tx, nm], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform1i(G.U[nm], i); });
    gl.bindBuffer(gl.ARRAY_BUFFER, G.pos); gl.enableVertexAttribArray(G.A.aP); gl.vertexAttribPointer(G.A.aP, 3, gl.UNSIGNED_SHORT, true, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, G.uv); gl.enableVertexAttribArray(G.A.aU); gl.vertexAttribPointer(G.A.aU, 2, gl.UNSIGNED_SHORT, true, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.idx); gl.drawElements(gl.TRIANGLES, G.n, gl.UNSIGNED_SHORT, 0);
    const rec = world(P, [0.15, BORE_Y, 0]), m3 = world(P, [-0.955, BORE_Y, 0]), f3 = v3.nrm(v3.sub(world(P, [-1.955, BORE_Y, 0]), m3));      
    const shot = S && S.fxShot; if (shot) smoke3(gl, G, VP, m3, f3, tn - shot.t0);      
    if (sh && sh.em) flash3(gl, G, VP, m3, f3, sh, tn - sh.t0);
    return { muz: project(m3), rec: project(rec), m3, f3, glo: project(v3.add(m3, v3.mul(f3, 0.1))) };      
  }

  
  let S = null, API = null, stageEl = null, cvB = null, cvG = null, cvF = null, gB = null, gF = null, K = 1, raf = 0, lastNow = 0, done = null;
  const T = { log: [], manual: false, speed: 1, rnd: Math.random };      
  const rnd = () => T.rnd();
  const later = (dt, fn) => { S.sched.push({ t: S.t + dt, fn }); };
  const wait = dt => new Promise(ok => later(dt, ok));
  const se = (name, gain) => { T.log.push(name); if (T.log.length > 200) T.log.splice(0, 100); try { if (API && API.se) API.se(name, gain); } catch (e) {   } };
  const canMore = () => !!S && S.holds.length < MAX_HOLD && API.stock() >= 1 && API.left() >= 1;
  function newRound() {
    Object.assign(S, { phase: 'play', rUsed: 0, holds: [], plates: [], shards: [], fx: [], sparks: [], waveT: 0.5, aim: [526, 760], gunAim: [526, 760], shotT: -9, cool: 0, ended: false, endT: null,
      lockT: null, sum: 0, tk: 0, ct: 0, pop: null, cue: null, roundT: S.t, fxShot: null });
    peekNext(); S.bigM = S.bigT;                         
    if (!canMore()) { S.ended = true; S.endT = S.t; later(0.6, toWait); }
  }
  
  function peekNext() {
    S.nextC = 0;
    if (canMore() && API && API.peek) { try { S.nextC = Math.max(0, Math.min(7, +API.peek() || 0)); } catch (e) { S.nextC = 0; } }
    S.bigT = BIGP[S.nextC] || 1;
  }
  function launchWave() {
    const left = rnd() < 0.5, n = 3, big = S.bigT || 1; let t0 = 0;
    for (let i = 0; i < n; i++) {
      t0 += i ? 0.22 + rnd() * 0.35 : 0;
      const y0 = 820 + rnd() * 330; let peak = 430 + rnd() * 300;
      if (big > 1) peak = Math.max(peak, 352 + PLATE_R * 1.12 * big * 0.9);      
      const g = 520, vy = -Math.sqrt(2 * g * Math.max(60, y0 - peak));
      const tf = (-vy + Math.sqrt(vy * vy + 2 * g * (y0 - 300 > 0 ? 200 : 100))) / g;
      const dist = W * (0.75 + rnd() * 0.45), vx = (left ? 1 : -1) * dist / Math.max(2.3, Math.min(3.6, tf * 0.95));
      const sc0 = 0.82 + rnd() * 0.3, m = PLATE_R * sc0 * Math.max(big, S.bigM || 1) * 1.2;      
      S.plates.push({ x: left ? -m : W + m, y: y0, vx, vy, g, sc0, sc: sc0 * (S.bigM || 1), big, spin: (rnd() < 0.5 ? -1 : 1) * (1.1 + rnd() * 0.7), ph: rnd(), wait: t0, alive: true, in: false, tilt: (rnd() - 0.5) * 0.25 });
    }
  }
  const locked = () => !!S && S.lockT != null && S.t < S.lockT;      
  const canFire = () => !!S && S.phase === 'play' && !S.ended && S.cool <= 0 && !locked() && !S.hold;
  function fire() {
    if (!canFire()) return false;
    S.cool = COOL; S.shotT = S.t; S.press.fire = S.t; se('sh_shot', 0.9);
    S.fxShot = Object.assign({ t0: S.t, aim: S.aim.slice() }, flashShot());      
    for (let i = 0; i < 7; i++) { const a = rnd() * TAU, rr = Math.sqrt(rnd()) * SPREAD * 0.85, d0 = 0.012 + rnd() * 0.03, rot = rnd() * TAU;
      S.sparks.push({ x: S.aim[0] + Math.cos(a) * rr, y: S.aim[1] + Math.sin(a) * rr, t0: S.t + d0, rot, st: [0, 1, 2, 3].map(j => ({ a: rot + j * 1.7 + rnd() * 0.8, v: 260 + rnd() * 380, life: 0.08 + rnd() * 0.1 })) }); }      
    const hits = S.plates.filter(p => p.alive && p.wait <= 0 && Math.hypot(p.x - S.aim[0], p.y - S.aim[1]) < SPREAD + PLATE_R * p.sc * 0.35)
      .sort((a, b) => Math.hypot(a.x - S.aim[0], a.y - S.aim[1]) - Math.hypot(b.x - S.aim[0], b.y - S.aim[1]));
    hits.forEach((p, i) => { p.alive = false; later(0.03 + i * 0.12, () => hitPlate(p)); });
    return true;
  }
  function hitPlate(p) {
    breakPlate(p);
    if (!S || S.ended || !canMore()) return;
    let r = null; try { r = API.drop(); } catch (e) { r = null; }
    if (!r || !r.ok) { finishShots(); return; }
    S.used += 1; S.rUsed = (S.rUsed || 0) + 1;
    if (r.z && r.c) win(r.z, r.c);
    peekNext();                                        
    if (!canMore()) finishShots();
  }
  function breakPlate(p) {
    se('sh_break', 0.8);
    const f = Math.floor(p.ph * 24) % 24, N = 8, base = rnd() * TAU;
    for (let i = 0; i < N; i++) {
      const a0 = base + i * TAU / N, a1 = a0 + TAU / N, mid = (a0 + a1) / 2, sp = 260 + rnd() * 260;
      S.shards.push({ x: p.x, y: p.y, vx: Math.cos(mid) * sp + p.vx * 0.3, vy: Math.sin(mid) * sp - 160 + p.vy * 0.2, a0, a1, rot: 0, vr: (rnd() - 0.5) * 12, f, sc: p.sc, t0: S.t, jag: [0.85 + rnd() * 0.25, 0.8 + rnd() * 0.3] });
    }
    for (let i = 0; i < 16; i++) { const a = rnd() * TAU, sp = 140 + rnd() * 380; S.fx.push({ k: 'dust', x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, t0: S.t, life: 0.45 + rnd() * 0.3, r: 4 + rnd() * 7 }); }
    S.fx.push({ k: 'puff', x: p.x, y: p.y, t0: S.t, life: 0.5 });
  }
  function quiet(on) { if (!API || !API.quiet) return; if (on && !S.quiet) { S.quiet = true; try { API.quiet(true); } catch (e) {   } } else if (!on && S.quiet) { S.quiet = false; try { API.quiet(false); } catch (e) {   } } }
  function win(z, c) {                                 
    const slot = S.holds.length, h = { z, c, slot, t0: null, pc: null, state: 'in', at: S.t };
    S.holds.push(h);
    if (c === 7) {                                     
      quiet(true); se('gk_pchun3'); h.pc = S.t; S.lockT = S.t + PC_DARK + LEAD;
      later(PC_DARK, () => { se('dp_umb6'); later(LEAD, () => { h.t0 = S.t; quiet(false); }); });
    } else {
      se('dp_umb' + Math.min(c, 6));
      later(LEAD, () => { h.t0 = S.t; });
    }
  }
  function finishShots() {                             
    if (S.ended) return; S.ended = true; S.endT = S.t;
    const L = S.holds[S.holds.length - 1], age = L ? S.t - L.at : 9;      
    later(Math.max(END.std, L && L.c === 7 ? END.geki - age : L && L.c >= 5 ? END.gold - age : 0), toWait);
  }
  function toWait() {
    if (!S) return;
    if (!S.holds.length) { S.phase = 'end'; S.endT = S.t; S.more = canMoreNew(); se('dp_open'); return; }
    S.phase = 'wait'; S.unlockT = S.t; se('dp_open');
  }
  const canMoreNew = () => API.stock() >= 1 && API.left() >= 1;
  function pressSee() {
    if (!S || S.phase !== 'wait' || S.t < S.unlockT + 0.3) return false;
    S.phase = 'res'; S.press.see = S.t; se('button');
    runSee(S.gen).catch(() => { });
    return true;
  }
  async function runSee(gen) {                         
    const live = () => !!S && S.gen === gen;
    await wait(SEE.pre);
    for (const h of S.holds) {
      if (!live()) return;
      h.state = 'show'; h.showT = S.t; await wait(SEE.show); if (!live()) return;
      const z = h.z;
      if (z.k === 'pt') {
        const len = z.v >= 200 ? SEE.big : SEE.pop;
        S.pop = { v: z.v, t0: S.t, c: h.c, len }; se(z.v >= 200 ? 'dedeen' : 'piron');
        let v = 0; try { v = await API.show(z); } catch (e) { v = 0; }
        if (!live()) return;
        S.sum += +z.v || 0; h.got = `＋${(+z.v || 0).toLocaleString('ja-JP')}P`;
        await wait(len);
      } else {
        if (z.k === 'rt' || z.k === 'zn') { S.cue = { t0: S.t, txt: z.k === 'zn' ? '特化ゾーン！' : 'ルーレット！' }; se('kyuin'); await wait(SEE.cue); if (!live()) return; }
        S.hold = true; S.holdT = S.t;                  
        let v = 0; try { v = await API.show(z); } catch (e) { v = 0; }
        if (!live()) return;
        S.hold = false; S.holdT = S.t; S.sum += +v || 0;
        if (z.k === 'tk') S.tk += z.n || 1;
        if (z.k === 'ct') S.ct += 1;
        h.got = z.k === 'tk' ? `チケット ×${z.n || 1}` : z.k === 'ct' ? `増幅チケット ×${+z.x === 5 ? 5 : 2}` : `＋${(+v || 0).toLocaleString('ja-JP')}P`;
        await wait(SEE.back);
      }
      if (!live()) return;
      h.state = 'done'; h.doneT = S.t; await wait(SEE.done);
    }
    if (!live()) return;
    await wait(SEE.end); if (!live()) return;
    S.phase = 'end'; S.endT = S.t; S.more = canMoreNew(); se('fold');
  }
  function pressStart() { if (!S || S.phase !== 'title' || S.t < 0.35) return false; se('button'); S.press.start = S.t; newRound(); return true; }
  function pressMore() { if (!S || S.phase !== 'end' || !S.more || S.t < S.endT + 0.35) return false; se('button'); S.press.more = S.t; newRound(); return true; }
  function pressEnd() { if (!S || S.phase !== 'end' || S.t < S.endT + 0.35) return false; se('fold'); finish(); return true; }
  function pressQuit() {                               
    if (!S || S.hold) return false;
    if (S.phase === 'title') { se('button'); finish(); return true; }
    if (S.phase !== 'play' || S.ended || locked()) return false;
    se('button'); S.press.quit = S.t;
    if (!S.holds.length && !S.rUsed) { finish(); return true; }      
    finishShots(); return true;
  }
  const canHelp = () => !!(S && API && API.help && !S.hold && (S.phase === 'title' || S.phase === 'play' || S.phase === 'wait'));
  function pressHelp() { if (!canHelp()) return false; se('button'); S.press.help = S.t; try { API.help(); } catch (e) {   } return true; }
  function finish(aborted) {
    if (S) quiet(false);
    const r = { used: S ? S.used : 0, aborted: !!aborted };
    stop();
    const d = done; done = null; S = null;
    if (d) d(r);
  }

  
  function mkCanvas(cls, label) {
    let c = stageEl.querySelector('canvas.' + cls);
    if (!c) { c = document.createElement('canvas'); c.className = cls; if (label) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); } else c.setAttribute('aria-hidden', 'true'); stageEl.insertBefore(c, stageEl.querySelector('canvas.tcfx')); }
    c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:none;opacity:1;pointer-events:' + (label ? 'auto' : 'none');
    return c;
  }
  function open(stage, api, opt) {
    opt = opt || {};
    if (!ready() || S) return Promise.resolve({ used: 0, aborted: true });
    stageEl = stage; API = api;
    cvB = mkCanvas('tcshb', ''); cvG = mkCanvas('tcshg', ''); cvF = mkCanvas('tcshf', '射的抽選：画面をドラッグして狙いを動かし、「タップで撃つ」で撃つ');      
    gB = cvB.getContext('2d'); gF = cvF.getContext('2d');
    S = { t: 0, gen: (T.gen = (T.gen || 0) + 1), phase: 'title', used: 0, holds: [], plates: [], shards: [], fx: [], sparks: [], sched: [], press: {}, aim: [526, 700], gunAim: [526, 700], shotT: -9, cool: 0,
      ended: false, hold: false, holdT: -9, op: 1, sum: 0, tk: 0, ct: 0, pop: null, cue: null, drag: null, quiet: false, more: false, nextC: 0, bigT: 1, bigM: 1 };
    T.log.length = 0;
    sizeUp();
    try { gunInit(); } catch (e) { GUN.ok = false; }
    const pend = opt.resume && api.holds ? api.holds() : [];
    if (pend.length) {                                 
      S.holds = pend.slice(0, MAX_HOLD).map((z, i) => ({ z, c: z.c || 1, slot: i, t0: -5, pc: null, state: 'in' }));
      S.ended = true; S.phase = 'wait'; S.unlockT = 0.2;
    }
    cvF.addEventListener('pointerdown', onDown); cvF.addEventListener('pointermove', onMove);
    cvF.addEventListener('pointerup', onUp); cvF.addEventListener('pointercancel', onUp);
    document.addEventListener('visibilitychange', onVis);
    lastNow = 0; raf = requestAnimationFrame(frame);
    return new Promise(ok => { done = ok; });
  }
  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    gunFree();
    for (const c of [cvB, cvG, cvF]) { if (c && c.parentNode) c.parentNode.removeChild(c); }
    if (cvF) { cvF.removeEventListener('pointerdown', onDown); cvF.removeEventListener('pointermove', onMove); cvF.removeEventListener('pointerup', onUp); cvF.removeEventListener('pointercancel', onUp); }
    cvB = cvG = cvF = null; gB = gF = null;
    artFree();                                          
    document.removeEventListener('visibilitychange', onVis);
  }
  function close() { if (S) finish(true); }           
  const isOpen = () => !!S;
  const covers = () => !!S && !S.hold && S.op === 1 && S.t >= 0.34;      
  function onVis() { if (!S) return; if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { lastNow = 0; raf = requestAnimationFrame(frame); } }
  function sizeUp() {
    const ref = stageEl.querySelector('canvas.tco'), w = ref ? ref.width : Math.round(stageEl.clientWidth * Math.min(window.devicePixelRatio || 1, 3)), h = Math.round(w * H / W);
    for (const c of [cvB, cvF]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const gw = Math.min(w, Math.round(W * 1.5)), gh = Math.round(gw * H / W);      
    if (cvG.width !== gw || cvG.height !== gh) { cvG.width = gw; cvG.height = gh; }
    K = cvB.width / W;
  }

  
  const QUIT = { x: 929, y: 1452, w: 220, h: 84 }, HELPC = { x: 929, y: 1562, w: 220, h: 84 }, CARD = { x: 76, y: 500, w: 900 };      
  const BTN2 = { y: 1060, w: 380, h: 130, gap: 36 };
  const endBY = () => 380 + 160 + (Math.max(1, S.holds.length + 1) - 1) * 62 + 150;      
  function stagePt(e) { const r = cvF.getBoundingClientRect(); if (!r.width) return null; return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
  const inFire = (x, y) => x >= FIRE.x && x <= FIRE.x + FIRE.w && y >= FIRE.y && y <= FIRE.y + FIRE.h;
  function hit(x, y) {
    if (S.hold) return null;
    const box = (cx, cy, w, h) => Math.abs(x - cx) < w / 2 && Math.abs(y - cy) < h / 2;
    if (S.phase === 'title') { if (box(W / 2 - BTN2.w / 2 - BTN2.gap / 2, BTN2.y, BTN2.w, BTN2.h)) return 'start'; if (box(W / 2 + BTN2.w / 2 + BTN2.gap / 2, BTN2.y, BTN2.w, BTN2.h)) return 'quit'; }
    if (S.phase === 'wait' && box(W / 2, BTN2.y, BTN2.w + 80, BTN2.h)) return 'see';
    if (S.phase === 'end') {
      if (S.more && box(W / 2 - BTN2.w / 2 - BTN2.gap / 2, endBY(), BTN2.w, BTN2.h)) return 'more';
      if (box(S.more ? W / 2 + BTN2.w / 2 + BTN2.gap / 2 : W / 2, endBY(), BTN2.w, BTN2.h)) return 'end';
      return null;
    }
    if (API && API.help && canHelp() && box(HELPC.x, HELPC.y, HELPC.w + 12, HELPC.h + 12)) return 'help';
    if (S.phase === 'play' && !S.ended && box(QUIT.x, QUIT.y, QUIT.w + 12, QUIT.h + 12)) return 'quit';
    if (S.phase === 'play' && inFire(x, y)) return 'fire';
    return null;
  }
  function act(what) {
    if (!S) return false;
    if (what === 'fire') return fire();
    if (what === 'start') return pressStart();
    if (what === 'see') return pressSee();
    if (what === 'more') return pressMore();
    if (what === 'end') return pressEnd();
    if (what === 'quit') return pressQuit();
    if (what === 'help') return pressHelp();
    return false;
  }
  function onDown(e) {
    if (!S) return; e.preventDefault(); e.stopPropagation();
    const p = stagePt(e); if (!p) return;
    if (S.phase === 'res' && S.pop && !S.hold) S.skip = S.t;
    const what = hit(p[0], p[1]);
    if (what) { act(what); return; }
    if (S.phase === 'play' && !S.drag) { S.drag = { id: e.pointerId, x: p[0], y: p[1] }; try { cvF.setPointerCapture(e.pointerId); } catch (er) {   } }
  }
  function onMove(e) {
    if (!S || !S.drag || e.pointerId !== S.drag.id) return;
    const p = stagePt(e); if (!p) return;
    const dx = (p[0] - S.drag.x) * 1.25, dy = (p[1] - S.drag.y) * 1.25; S.drag.x = p[0]; S.drag.y = p[1];
    S.aim[0] = clamp(S.aim[0] + dx, AIM_BOX[0], AIM_BOX[2]); S.aim[1] = clamp(S.aim[1] + dy, AIM_BOX[1], AIM_BOX[3]);
  }
  function onUp(e) { if (S && S.drag && e.pointerId === S.drag.id) S.drag = null; }

  
  function step(dt) {
    S.t += dt;
    for (let i = S.sched.length - 1; i >= 0; i--) if (S.sched[i].t <= S.t) { const f = S.sched[i].fn; S.sched.splice(i, 1); f(); if (!S) return; }
    if (S.skip != null) { if (S.pop) for (const q of S.sched) q.t = Math.min(q.t, S.t + 0.05); S.skip = null; }      
    S.cool = Math.max(0, S.cool - dt);
    if (S.phase === 'title') { const u = S.t * 0.5; S.aim = [526 + Math.sin(u) * 260, 700 + Math.sin(u * 1.7) * 160]; }
    const kk = 1 - Math.exp(-dt * 16); S.gunAim[0] += (S.aim[0] - S.gunAim[0]) * kk; S.gunAim[1] += (S.aim[1] - S.gunAim[1]) * kk;
    if ((S.phase === 'play' && !S.ended) || S.phase === 'title') {      
      if (!S.plates.length) { if (S.waveT == null) S.waveT = 0.15; S.waveT -= dt; if (S.waveT <= 0) { S.waveT = null; launchWave(); } }
    }
    S.bigM += ((S.bigT || 1) - S.bigM) * (1 - Math.exp(-dt * 10)); if (Math.abs((S.bigT || 1) - S.bigM) < 0.002) S.bigM = S.bigT || 1;      
    for (const p of S.plates) {
      p.sc = (p.sc0 || p.sc) * S.bigM;
      if (p.wait > 0) { p.wait -= dt; continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.ph += p.spin * dt;
      const m = PLATE_R * p.sc * 1.25, out = p.x < -m || p.x > W + m || p.y > H + m;
      if (!out) p.in = true; else if (p.in || p.x < -m * 3 || p.x > W + m * 3) p.alive = false;
    }
    S.plates = S.plates.filter(p => p.alive);
    for (const s of S.shards) { s.vy += 980 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt; }
    S.shards = S.shards.filter(s => S.t - s.t0 < 1.1);
    for (const f of S.fx) if (f.k === 'dust') { f.vy += 700 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
    S.fx = S.fx.filter(f => S.t - f.t0 < (f.life || 1.4));
    S.sparks = S.sparks.filter(s => S.t - s.t0 < 0.3);
  }
  const kickAt = () => { const ts = S.t - S.shotT; return ts < 0 ? 0 : ts < 0.04 ? ts / 0.04 : Math.exp(-(ts - 0.04) / 0.1); };

  
  const PF = 240, PR = 102;                            
  
  
  
  let BGC = null, BGK = '';
  function bgArt() {
    const key = cvB.width + 'x' + cvB.height;
    if (!BGC || BGK !== key) {
      BGC = document.createElement('canvas'); BGC.width = cvB.width; BGC.height = cvB.height; BGK = key;
      const q = BGC.getContext('2d'); q.imageSmoothingQuality = 'high'; q.setTransform(K, 0, 0, K, 0, 0);
      q.drawImage(IM.bg, 0, 0, W, H);
      const hs = HOLD.w / HOLD.img[0], hh = HOLD.img[1] * hs; q.drawImage(IM.hold, HOLD.x, HOLD.y, HOLD.w, hh);
    }
    return BGC;
  }
  const ARTC = new Map(), ARTMAX = 16e6; let ARTPX = 0;      
  function art(key, x0, y0, w, h, paint) {               
    const ox = Math.floor(x0 * K), oy = Math.floor(y0 * K), k = key + '|' + K.toFixed(4) + '|' + ox + ',' + oy; let c = ARTC.get(k);
    if (c) { ARTC.delete(k); ARTC.set(k, c); return c; }
    c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil((x0 + w) * K) - ox); c.height = Math.max(1, Math.ceil((y0 + h) * K) - oy);
    const q = c.getContext('2d'); q.setTransform(K, 0, 0, K, -ox, -oy); paint(q); c.ox = ox / K; c.oy = oy / K;
    ARTC.set(k, c); ARTPX += c.width * c.height;
    for (const [k2, c2] of ARTC) { if ((ARTC.size <= 40 && ARTPX <= ARTMAX) || k2 === k) break; ARTC.delete(k2); ARTPX -= c2.width * c2.height; c2.width = c2.height = 0; }
    return c;
  }
  function artFree() { for (const c of ARTC.values()) c.width = c.height = 0; ARTC.clear(); ARTPX = 0; if (BGC) BGC.width = BGC.height = 0; BGC = null; BGK = ''; }
  const putC = (g, c) => g.drawImage(c, c.ox, c.oy, c.width / K, c.height / K);
  function putArt(g, key, x0, y0, w, h, paint) { putC(g, art(key, x0, y0, w, h, paint)); }
  const DOTC = new Map();
  function dot(rgb0, rgb1, mid) {                         
    const key = rgb0 + '|' + rgb1 + '|' + (mid ? JSON.stringify(mid) : ''); let c = DOTC.get(key);
    if (!c) {
      c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), gr = q.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, `rgba(${rgb0},1)`); if (mid) mid.forEach(([t, rgb, a]) => gr.addColorStop(t, `rgba(${rgb},${a})`)); gr.addColorStop(1, `rgba(${rgb1},0)`);
      q.fillStyle = gr; q.fillRect(0, 0, 128, 128); DOTC.set(key, c);
    }
    return c;
  }
  function putDot(g, im, x, y, r, a) { if (a <= 0.002 || r <= 0) return; const a0 = g.globalAlpha; g.globalAlpha = a0 * a; g.drawImage(im, x - r, y - r, r * 2, r * 2); g.globalAlpha = a0; }
  function drawBg() {
    const g = gB; g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(bgArt(), 0, 0);
    g.setTransform(K, 0, 0, K, 0, 0);
    const hs = HOLD.w / HOLD.img[0];
    for (const h of S.holds) drawLamp(g, h, hs);
    for (const p of S.plates) if (p.alive && p.wait <= 0) drawPlate(g, p);
    for (const s of S.shards) drawShard(g, s);
    for (const f of S.fx) drawFx(g, f);
  }
  function drawPlate(g, p) {
    const f = ((Math.floor(p.ph * 24) % 24) + 24) % 24, s = PLATE_R * p.sc / PR;
    g.save(); g.translate(p.x, p.y); g.rotate(p.tilt); g.drawImage(IM.plate, (f % 6) * PF, Math.floor(f / 6) * PF, PF, PF, -PF / 2 * s, -PF / 2 * s, PF * s, PF * s); g.restore();
  }
  function drawShard(g, s) {
    const u = S.t - s.t0, a = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.5; if (a <= 0) return;
    const sc = PLATE_R * s.sc / PR, R0 = PR * 1.02;
    g.save(); g.globalAlpha = a; g.translate(s.x, s.y); g.rotate(s.rot); g.scale(sc, sc);
    const am = (s.a0 + s.a1) / 2; g.translate(-Math.cos(am) * R0 * 0.35, -Math.sin(am) * R0 * 0.35);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(s.a0) * R0 * s.jag[0], Math.sin(s.a0) * R0 * s.jag[0]); g.lineTo(Math.cos(am) * R0, Math.sin(am) * R0); g.lineTo(Math.cos(s.a1) * R0 * s.jag[1], Math.sin(s.a1) * R0 * s.jag[1]); g.closePath(); g.clip();
    g.drawImage(IM.plate, (s.f % 6) * PF, Math.floor(s.f / 6) * PF, PF, PF, -PF / 2, -PF / 2, PF, PF); g.restore();
  }
  function drawFx(g, f) {
    const u = S.t - f.t0;
    if (f.k === 'dust') { const a = 1 - u / f.life; g.fillStyle = `rgba(250,150,60,${0.85 * a})`; g.beginPath(); g.arc(f.x, f.y, f.r * (1 - 0.4 * u / f.life), 0, TAU); g.fill(); }
    else if (f.k === 'puff') { const v = u / f.life, r = 40 + 120 * v; putDot(g, dot('255,240,220', '255,240,220'), f.x, f.y, r, 0.55 * (1 - v)); }
  }
  function drawLamp(g, h, hs) {                        
    const c = HOLD.circles[h.slot], x = HOLD.x + c[0] * hs, y = HOLD.y + c[1] * hs, r = HOLD.r * hs;
    if (h.t0 != null) lampBody(g, h, x, y, r);
    if (h.pc != null) drawPc(g, h, x, y, r);
  }
  function drawPc(g, h, x, y, r) {                     
    const u = S.t - h.pc, on = PC_DARK + LEAD; if (u > on + 0.3) return;
    const k = 1 - sm((u - on) / 0.14);
    g.save(); g.beginPath(); g.arc(x, y, r + 1.5, 0, TAU); g.clip();
    if (u < PC_DIM) { g.fillStyle = 'rgba(255,238,196,0.4)'; g.fillRect(x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4); }
    else { g.fillStyle = `rgba(4,2,6,${0.92 * k})`; g.fillRect(x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4); }
    if (u < PC_LINE && window.TCFX && window.TCFX.gkLine) window.TCFX.gkLine(g, x, y, r + 2, u);
    g.restore();
  }
  function lampBody(g, h, x, y, r) {                   
    let sc = 1, al = 1;
    if (h.state === 'done') { const v = sm((S.t - h.doneT) / 0.28); if (v >= 1) return; sc = 1 - 0.5 * v; al = 1 - v; }
    if (h.state === 'show') sc = 1.08 + (calm() ? 0 : 0.06 * Math.sin(TAU * 1.2 * (S.t - h.showT)));
    g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(sc, sc); g.translate(-x, -y);
    const tn = TONE[h.c] || TONE[1], u = S.t - h.t0, B = beats(tn), last = B[B.length - 1];
    let br = 1; if (!calm() && u < last + BEAT_ON) { br = 0.1; for (const q of B) if (u >= q && u < q + BEAT_ON) br = 1; }
    const im = IM['uma' + h.c] || IM.uma1;
    if (im) { g.save(); g.beginPath(); g.arc(x, y, r * 0.98, 0, TAU); g.clip(); g.globalAlpha = al * (0.35 + 0.65 * br); g.drawImage(im, x - r, y - r, r * 2, r * 2); g.restore(); }
    g.restore();
  }
  function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function inkText(g, txt, x, y, size, fill, edge, ew, maxW, wt) {
    g.font = `${wt || 800} ${size}px ${FONT}`;
    if (maxW) { const w = g.measureText(txt).width; if (w > maxW) { size = Math.floor(size * maxW / w); g.font = `${wt || 800} ${size}px ${FONT}`; } }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (edge && ew) { g.lineWidth = ew; g.strokeStyle = edge; g.strokeText(txt, x, y); }
    g.fillStyle = fill; g.fillText(txt, x, y);
  }
  function btn(g, cx, cy, w, h, txt, kind, pressed) {   
    const M = 12, c = art(['btn', cx, cy, w, h, txt, kind].join('|'), cx - w / 2 - M, cy - h / 2 - M, w + 2 * M, h + 2 * M, q => { q.translate(cx, cy); btnPaint(q, w, h, txt, kind); });
    if (!pressed) { putC(g, c); return; }
    g.save(); g.translate(cx, cy); g.scale(0.95, 0.95); g.translate(-cx, -cy); putC(g, c); g.restore();
  }
  function btnPaint(g, w, h, txt, kind) {
    g.fillStyle = 'rgba(40,20,5,0.28)'; rrect(g, -w / 2 + 5, -h / 2 + 8, w, h, h / 2); g.fill();
    const gr = g.createLinearGradient(0, -h / 2, 0, h / 2);
    if (kind === 'red') { gr.addColorStop(0, '#e0412f'); gr.addColorStop(1, '#b0261b'); }
    else if (kind === 'gold') { gr.addColorStop(0, '#ffd76a'); gr.addColorStop(1, '#e2a23b'); }
    else { gr.addColorStop(0, '#fff8ec'); gr.addColorStop(1, '#f1e2c4'); }
    g.fillStyle = gr; rrect(g, -w / 2, -h / 2, w, h, h / 2); g.fill();
    g.lineWidth = 5; g.strokeStyle = kind === 'red' ? '#f3d58e' : '#c8963a'; g.stroke();
    inkText(g, txt, 0, 2, Math.round(h * 0.36), kind === 'red' ? '#ffffff' : '#5b3412', kind === 'red' ? '#7a170f' : null, kind === 'red' ? 6 : 0, w - 40);
  }
  function card(g, y, h, title, lines, a, gap) {       
    if (a <= 0.002) return;
    g.save(); g.globalAlpha = a;
    putArt(g, ['card', y, h, title, lines.join('\n'), gap || 62].join('|'), CARD.x - 4, y - 4, CARD.w + 14, h + 20, q => cardPaint(q, y, h, title, lines, gap));
    g.restore();
  }
  function cardPaint(g, y, h, title, lines, gap) {
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.35)'; rrect(g, CARD.x + 6, y + 12, CARD.w, h, 34); g.fill();
    g.fillStyle = 'rgba(43,26,11,0.94)'; rrect(g, CARD.x, y, CARD.w, h, 34); g.fill();
    g.lineWidth = 5; g.strokeStyle = '#d9b77c'; g.stroke();
    inkText(g, title, W / 2, y + 74, 58, '#ffe9a8', null, 0, CARD.w - 80);
    lines.forEach((l, i) => inkText(g, l, W / 2, y + 160 + i * (gap || 62), 38, '#fff8ec', null, 0, CARD.w - 80, 700));
    g.restore();
  }
  function drawPop(g) {
    if (S.cue) {
      const u = S.t - S.cue.t0; if (u > SEE.cue + 0.3) S.cue = null; else {
        const a = sm(u / 0.1) * (1 - sm((u - SEE.cue - 0.05) / 0.2)), s = backOut(u / 0.3) * (1 + (calm() ? 0 : 0.04 * Math.sin(TAU * 1.4 * u)));
        g.save(); g.globalAlpha = a; g.translate(W / 2, 740); g.scale(s, s);
        const txt = S.cue.txt;
        putArt(g, 'cue|' + txt, -290, -90, 590, 186, q => {      
          q.fillStyle = 'rgba(40,20,5,0.25)'; rrect(q, -275, -72, 560, 158, 24); q.fill();
          q.fillStyle = '#fff8ea'; rrect(q, -280, -80, 560, 158, 24); q.fill(); q.strokeStyle = '#d9b77c'; q.lineWidth = 6; q.stroke();
          inkText(q, txt, 0, 0, 78, '#c2362b', '#fff8ea', 10);
        });
        g.restore();
      }
    }
    if (S.pop) {
      const u = S.t - S.pop.t0; if (u > S.pop.len + 0.2) S.pop = null; else {
        const a = sm(u / 0.06) * (1 - sm((u - S.pop.len) / 0.12)), s = backOut(u / 0.2), P = S.pop;
        g.save(); g.globalAlpha = a; g.translate(W / 2, 760 - 14 * easeOut(u / 0.8)); g.scale(s, s);
        putArt(g, 'pop|' + P.c + '|' + (+P.v || 0), -280, -108, 570, 236, q => {      
          q.fillStyle = 'rgba(40,20,5,0.22)'; rrect(q, -265, -88, 540, 200, 26); q.fill();
          q.fillStyle = '#fff8ea'; rrect(q, -270, -98, 540, 200, 26); q.fill();
          q.save(); rrect(q, -270, -98, 540, 200, 26); q.clip(); q.fillStyle = '#f6e8cc'; q.fillRect(-270, 10, 540, 100); q.restore();
          q.strokeStyle = '#d9b77c'; q.lineWidth = 6; rrect(q, -270, -98, 540, 200, 26); q.stroke();
          const im = IM['uma' + P.c]; if (im) q.drawImage(im, -250, -66, 132, 132);
          inkText(q, `＋${(+P.v || 0).toLocaleString('ja-JP')}`, 52, 4, 96, '#c2362b', '#fff8ea', 10, 290); inkText(q, 'P', 228, 18, 60, '#c2362b', '#fff8ea', 8);
        });
        g.restore();
      }
    }
  }
  function drawMuzzle(g, gi, sh, u) {      
    const p = gi.glo || gi.muz, I = u < 0.017 ? 1 : Math.pow(Math.max(0, 1 - (u - 0.017) / 0.05), 2); if (I <= 0.003) return;
    const R = 230 * (0.8 + 0.35 * I);      
    g.save(); g.globalCompositeOperation = 'lighter'; putDot(g, dot('255,234,196', '255,120,40', [[0.22, '255,190,110', 0.2 / 0.34], [0.55, '255,140,60', 0.07 / 0.34]]), p[0], p[1], R, 0.34 * I); g.restore();
  }
  function drawImpacts(g, t) {             
    if (!S.sparks.length) return;
    g.save(); g.lineCap = 'round';
    for (const s of S.sparks) {
      const q = t - s.t0; if (q < 0 || q > 0.3) continue;
      if (q < 0.26) { const a = 0.32 * (1 - q / 0.26), r = 16 + 70 * q; g.globalCompositeOperation = 'source-over'; putDot(g, dot('214,198,170', '214,198,170'), s.x, s.y + 4, r, a); }      
      g.globalCompositeOperation = 'lighter';
      if (q < 0.09) { const k = 1 - q / 0.09, L = 30 * (0.6 + 0.4 * k);      
        putDot(g, dot('255,250,232', '255,190,90'), s.x, s.y, 22, 0.95 * k);
        g.strokeStyle = `rgba(255,244,214,${(0.85 * k).toFixed(3)})`;
        for (let j = 0; j < 2; j++) { const a = s.rot + j * Math.PI / 2; g.lineWidth = 2.6 * k + 0.6; g.beginPath(); g.moveTo(s.x - Math.cos(a) * L, s.y - Math.sin(a) * L); g.lineTo(s.x + Math.cos(a) * L, s.y + Math.sin(a) * L); g.stroke(); } }
      for (const e of s.st) {                      
        if (q >= e.life) continue; const f = q / e.life, d1 = e.v * q * (1 - 0.4 * f), d0 = Math.max(0, d1 - 22), al = 1 - f;
        g.strokeStyle = `rgba(255,${Math.round(236 - 90 * f)},${Math.round(180 - 130 * f)},${al.toFixed(3)})`; g.lineWidth = 2.2 * (1 - f) + 0.6;
        g.beginPath(); g.moveTo(s.x + Math.cos(e.a) * d0, s.y + Math.sin(e.a) * d0 + 260 * q * q); g.lineTo(s.x + Math.cos(e.a) * d1, s.y + Math.sin(e.a) * d1 + 260 * q * q); g.stroke();
      }
    }
    g.restore();
  }
  function drawFront(gi) {
    const g = gF, t = S.t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvF.width, cvF.height); g.setTransform(K, 0, 0, K, 0, 0);
    const sh = S.fxShot, u = sh ? t - sh.t0 : 9;
    if (gi && sh && sh.em && u < 0.1 && !calm()) drawMuzzle(g, gi, sh, u);      
    if (!calm()) drawImpacts(g, t);                    
    else for (const s of S.sparks) { const v = (t - s.t0) / 0.14; if (v < 0 || v > 1) continue; g.fillStyle = `rgba(255,255,230,${0.9 * (1 - v)})`; g.beginPath(); g.arc(s.x, s.y, 8 * (1 - v) + 2, 0, TAU); g.fill(); }      
    
    const pf = t - (S.press.fire == null ? -9 : S.press.fire), fs = pf >= 0 && pf < 0.08 ? 0.93 : 1;
    if (S.phase === 'play' || S.phase === 'title') {
      g.save(); g.globalAlpha = S.phase === 'play' && !S.ended && !locked() ? 1 : 0.55; g.translate(FIRE.x + FIRE.w / 2, FIRE.y + FIRE.h / 2 + (fs < 1 ? 6 : 0)); g.scale(fs, fs);
      g.drawImage(IM.btn, -FIRE.w / 2, -FIRE.h / 2, FIRE.w, FIRE.h); g.restore();
    }
    drawPop(g);
    if (S.phase === 'play' && !S.ended) {              
      const [x, y] = S.aim; g.lineCap = 'round';
      g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, SPREAD, 0, TAU); g.stroke();
      for (const [col, w] of [['rgba(20,30,40,0.8)', 11], ['#fff', 6]]) {
        g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, 44, 0, TAU); g.stroke();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.beginPath(); g.moveTo(x + dx * 30, y + dy * 30); g.lineTo(x + dx * 62, y + dy * 62); g.stroke(); }
      }
      g.fillStyle = '#ff4040'; g.strokeStyle = 'rgba(20,30,40,0.85)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); g.stroke();
      
      btn(g, QUIT.x, QUIT.y, QUIT.w, QUIT.h, 'やめる', 'paper', S.press.quit != null && t - S.press.quit < 0.2);
    }
    if (API && API.help && canHelp() && S.phase !== 'title') btn(g, HELPC.x, HELPC.y, HELPC.w, HELPC.h, '！遊び方', 'paper', S.press.help != null && t - S.press.help < 0.2);
    if (S.phase === 'play' || S.phase === 'title') {       
      const nk = String(API.stock());
      putArt(g, 'tok|' + nk, 4, 208, 186, 112, q => {      
        q.save(); q.fillStyle = 'rgba(58,34,14,0.9)'; rrect(q, 10, 214, 172, 100, 22); q.fill(); q.lineWidth = 4; q.strokeStyle = '#d9b77c'; q.stroke(); q.restore();
        inkText(q, 'トークン', 96, 240, 26, '#e9d6b6', null, 0, 150, 700); inkText(q, nk, 96, 284, 46, '#ffe9a8', null, 0, 150);
      });
    }
    
    if (S.phase === 'title') {
      const a = sm(t / 0.3);
      card(g, 380, 790, '射的抽選', ['画面をドラッグして狙いを動かして、', '「タップで撃つ」で発射！', 'お皿に当たるとお世話トークン1個で抽選', '（お世話チャレンジと同じ確率）', '保留が5つたまるか、トークンが', 'なくなったら終わり'], a, 58);
      btn(g, W / 2 - BTN2.w / 2 - BTN2.gap / 2, BTN2.y, BTN2.w, BTN2.h, '始める', 'red', S.press.start != null && t - S.press.start < 0.2);
      btn(g, W / 2 + BTN2.w / 2 + BTN2.gap / 2, BTN2.y, BTN2.w, BTN2.h, 'やめる', 'paper');
    } else if (S.phase === 'wait') {
      const a = sm((t - S.unlockT) / 0.3);
      card(g, 760, 380, S.holds.length >= MAX_HOLD ? '保留が5つたまった！' : API.stock() < 1 ? 'トークンがなくなった！' : '撃ち終わり！', [`当たり ${S.holds.length}個`], a);
      btn(g, W / 2, BTN2.y, BTN2.w + 80, BTN2.h, '保留結果を見る', 'red', S.press.see != null && t - S.press.see < 0.2);
    } else if (S.phase === 'end') {
      const a = sm((t - S.endT) / 0.3);
      const list = S.holds.map(h => `${NAME[h.c]}　${h.got || ''}`);
      const sum = (S.sum ? `ポイント合計 ${S.sum.toLocaleString('ja-JP')}P` : list.length ? 'ポイントの当たりはなし' : '今回は当たりなし') + (S.tk ? `・チケット${S.tk}枚` : '') + (S.ct ? `・増幅チケット${S.ct}枚` : '');
      const by = endBY();
      card(g, 380, by + 115 - 380, '今回の当たり', list.length ? list.concat([sum]) : [sum], a);
      if (S.more) btn(g, W / 2 - BTN2.w / 2 - BTN2.gap / 2, by, BTN2.w, BTN2.h, '続けてやる', 'red', S.press.more != null && t - S.press.more < 0.2);
      btn(g, S.more ? W / 2 + BTN2.w / 2 + BTN2.gap / 2 : W / 2, by, BTN2.w, BTN2.h, '終わり', S.more ? 'paper' : 'red');
    }
  }
  function draw() {
    const t = S.t;
    const hk = S.hold ? sm((t - S.holdT) / 0.25) : 1 - sm((t - S.holdT) / 0.3), op = +(1 - hk).toFixed(3);      
    if (op !== S.op) { S.op = op; const o = String(op); cvB.style.opacity = o; cvG.style.opacity = o; cvF.style.opacity = o; }
    if (op === 0) return;                              
    drawBg();
    const kick = kickAt(), fk = Math.pow(Math.max(0, 1 - (t - S.shotT) / 0.07), 1.5);
    let gi = null;
    if (S.phase === 'play' || S.phase === 'title') { try { gi = gunDraw(S.gunAim[0], S.gunAim[1], kick, fk, S.fxShot && !calm() ? S.fxShot : null, t); } catch (e) { GUN.ok = false; } }
    else if (GUN.ok && GUN.gl && !S.gunCleared) { try { GUN.gl.clearColor(0, 0, 0, 0); GUN.gl.clear(GUN.gl.COLOR_BUFFER_BIT); } catch (e) {   } }
    S.gunCleared = !(S.phase === 'play' || S.phase === 'title');
    T.gi = gi; drawFront(gi);                         
    const sk = kick > 0.05 && !calm() ? kick * 5 : 0;
    const tr = sk ? `translate(${((rnd() - 0.5) * sk).toFixed(1)}px,${((rnd() - 0.5) * sk).toFixed(1)}px)` : '';
    if (S.tr !== tr) { S.tr = tr; cvB.style.transform = tr; cvG.style.transform = tr; }
  }
  function frame(tn) {
    if (!S) return;
    raf = requestAnimationFrame(frame);
    const dt = lastNow ? clamp((tn - lastNow) / 1000, 0, 0.05) : 1 / 60; lastNow = tn;
    if (T.manual) return;
    sizeUp();
    step(dt * (T.speed || 1));
    if (!S) return;
    draw();
  }
  T.tick = dt => { if (!S) return false; sizeUp(); step(dt); if (S) draw(); return !!S; };      

  return { load, ready, open, close, isOpen, covers, MAX_HOLD, NAME, SEE, END, _t: T, _art: () => ({ n: ARTC.size, px: ARTPX, bg: !!BGC }), get state() { return S; },
    tap: what => !!act(what),                          
    aim: (x, y) => { if (S) { S.aim[0] = clamp(x, AIM_BOX[0], AIM_BOX[2]); S.aim[1] = clamp(y, AIM_BOX[1], AIM_BOX[3]); S.gunAim = S.aim.slice(); } },
    plates: () => (S ? S.plates.filter(p => p.alive && p.wait <= 0).map(p => [Math.round(p.x), Math.round(p.y)]) : []),
    gunOk: () => GUN.ok,
    geo: () => ({ fire: [FIRE.x + FIRE.w / 2, FIRE.y + FIRE.h / 2], quit: [QUIT.x, QUIT.y], help: [HELPC.x, HELPC.y], start: [W / 2 - BTN2.w / 2 - BTN2.gap / 2, BTN2.y], see: [W / 2, BTN2.y],
      more: [W / 2 - BTN2.w / 2 - BTN2.gap / 2, S ? endBY() : 1180], end: [S && S.more ? W / 2 + BTN2.w / 2 + BTN2.gap / 2 : W / 2, S ? endBY() : 1180] }),
    info: () => (S ? { phase: S.phase, t: S.t, used: S.used, holds: S.holds.map(h => [h.c, h.state, h.z.k]), ended: S.ended, hold: S.hold, more: S.more, sum: S.sum, gun: GUN.ok, op: S.op, aim: S.aim.slice(), plates: S.plates.length, nextC: S.nextC, bigT: S.bigT, bigM: S.bigM } : null) };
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






const TengerDuelRoom=(()=>{
 'use strict';
 const D=typeof TengerDuel!=='undefined'?TengerDuel:require('./duel.js');
 const LEAD=2500;                                       
 const LOCK=1650+(D.CLOSE+6)*1000;                      
 function fresh(id,named){return {v:1,id,g:0,st:'in',named:!!named,h:[null,null],E:null,at:0,rd:[0,0],goAt:0,us:[[],[]],cl:[0,0],ag:[0,0],left:[0,0],win:-1,rs:[],done:''}}
 function deal(M,t,rng,send){
   M.g+=1;M.E=D.make(M.h,rng,M.id+'-'+M.g);M.st='draw';M.at=t;M.rd=[0,0];M.goAt=0;M.us=[[],[]];M.cl=[0,0];M.ag=[0,0];M.win=-1;
   for(let j=0;j<2;j++)send(j,{t:'up',g:M.g,E:M.E,me:j});
 }
 function lock(M,send){
   if(M.st!=='run')return;
   M.st='end';M.us=M.us.map(D.stages);M.win=D.final(M.E,M.us).win;M.rs[M.g-1]=M.win;
   for(let j=0;j<2;j++)send(j,{t:'lk',g:M.g,us:M.us,win:M.win});
   if(M.left[0]||M.left[1]){M.done='bye';for(let j=0;j<2;j++)if(!M.left[j])send(j,{t:'bye'})}
 }
 function leave(M,i,t,send){
   if(M.done||M.left[i])return;
   M.left[i]=1;
   if(M.st==='run'){M.cl[i]=1;if(M.cl[1-i])lock(M,send);return}      
   M.done='bye';send(1-i,{t:'bye'});
 }
 function on(M,i,o,t,rng,send){
   if(M.done||!o||typeof o!=='object'||M.left[i])return;
   const same=o.g===M.g,j=1-i;
   if(o.t==='in'){
     if(M.st!=='in'||M.h[i])return;
     if(o.v!==D.V||o.g!=='hb'){M.done='ver';send(0,{t:'ver'});send(1,{t:'ver'});return}
     const p=D.horse(o.p,M.named?undefined:'相手の馬');
     if(!p){M.done='bad';send(0,{t:'bye'});send(1,{t:'bye'});return}
     M.h[i]={name:p.name,coat:p.coat,bond:p.bond,training:p.training,meters:p.meters.slice()};
     if(M.h[j])deal(M,t,rng,send);
   }else if(o.t==='rd'){
     if(M.st!=='draw'||!same||M.rd[i])return;
     M.rd[i]=1;
     if(M.rd[j]){M.st='run';M.goAt=t+LEAD;for(let q=0;q<2;q++)send(q,{t:'go',g:M.g,in:LEAD})}
     else send(j,{t:'opr',g:M.g});
   }else if(o.t==='ch'){
     if(M.st!=='run'||!same||M.cl[i]||!Number.isInteger(o.s)||o.s<0||o.s>=D.WINDOWS||M.us[i].includes(o.s))return;
     M.us[i].push(o.s);send(j,{t:'opc',g:M.g,s:o.s});
   }else if(o.t==='cl'){
     if(M.st!=='run'||!same||M.cl[i])return;
     for(const s of D.stages(o.s))if(!M.us[i].includes(s))M.us[i].push(s);
     M.cl[i]=1;if(M.cl[j])lock(M,send);
   }else if(o.t==='ag'){
     if(M.st!=='end'||M.ag[i])return;
     M.ag[i]=1;if(M.ag[j])deal(M,t,rng,send);else send(j,{t:'ag'});
   }else if(o.t==='bye')leave(M,i,t,send);
 }
 function tick(M,t,send){if(M.st==='run'&&t>=M.goAt+LOCK)lock(M,send)}
 const due=(M,t)=>M.st==='run'&&t>=M.goAt+LOCK;
 return Object.freeze({LEAD,LOCK,fresh,on,tick,due,leave});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TengerDuelRoom;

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

















const TCRun = (() => {
  const AP = p => (typeof window !== 'undefined' && typeof window.TC_ASSET === 'function' ? window.TC_ASSET(p) : p);
  
  const STYLE = tengerSkills.styles, KIND = { esa: 0, apple: 1, carrot: 2, clean: 3 }, ROUNDS = tengerRounds;
  const RULE = { step: 50, marks: 6, full: 4, openLv: 4, openAt: 200, tickets: ROUNDS.length };      
  const COAT = { brown: '茶色', madara: 'ぶち柄', black: '黒', white: '白', hada: '月毛' };              
  const int = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v || 0)));
  
  const fresh = () => ({ m: [0, 0, 0, 0], given: 0, use: 0, bond: 0, train: 0, got: 0, tell: 0, tk: 0, places: [] });
  function clean(r, cares) {                           
    const d = fresh(); if (!r || typeof r !== 'object') return d;
    if (Array.isArray(r.m)) d.m = d.m.map((_, i) => int(r.m[i], 0, RULE.full));
    d.given = int(r.given, 0, cares === undefined ? RULE.marks : due(cares)); d.use = r.use ? 1 : 0; d.bond = int(r.bond, 0, 99999); d.train = int(r.train, 0, 99999);
    d.got = r.got ? 1 : 0; d.tell = r.tell ? 1 : 0; d.places = (Array.isArray(r.places) ? r.places : []).slice(0, RULE.tickets).map(v => int(v, 1, 16)); d.tk = Math.min(int(r.tk, 0, RULE.tickets), RULE.tickets - d.places.length);
    return d;                                          
  }
  const sum = run => run.m.reduce((a, b) => a + b, 0), done = run => sum(run) >= RULE.marks;      
  const due = c => Math.min(RULE.marks, Math.floor(Math.max(0, +c || 0) / RULE.step));      
  
  function care(run, cares, kind) {
    const s = KIND[kind], left = due(cares) - run.given; if (s == null || left <= 0 || done(run)) return -1;
    const mark = cares % RULE.step === 0 && cares <= RULE.step * RULE.marks;      
    if (!mark && run.use) return -1;                  
    if (run.m[s] >= RULE.full) return -1;             
    run.m[s] += 1; run.given += 1; run.use = 1; return s;
  }
  function next(run, cares) {                          
    if (done(run)) return null;
    const d = due(cares), p = Math.min(d - run.given, RULE.marks - sum(run)); if (p > 0) return { pend: p };
    return d < RULE.marks ? { left: RULE.step - Math.max(0, cares) % RULE.step } : null;
  }
  const round = run => ROUNDS[Math.min(run.places.length, ROUNDS.length - 1)];      
  const over = run => run.places.length >= ROUNDS.length;                          
  
  function entry(o) {
    const id = 'tcr-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e9).toString(36);
    const E = { v: 1, protocol: 1, raceId: id, gen: o.gen, at: o.run.places.length, rolls: Array.from({ length: 8 }, () => Math.random()),
      profile: { horseId: 'tc-' + o.gen, name: o.name, coat: COAT[o.color] || COAT.brown, bond: o.run.bond, training: o.run.train, meters: o.run.m.slice() },
      series: { completed: o.run.places.length, points: int(o.pts, 0, 1e12), places: o.run.places.slice() }, cheer: { rolls: Array.from({ length: 3 }, () => [Math.random(), Math.random()]), used: [] }, fin: null };
    return fit(E);
  }
  function fit(E) { try { tengerSkills.profile(E.profile); } catch (e) { E.profile.name = 'テンゲルのお馬さん'; tengerSkills.profile(E.profile); } return E; }      
  function good(E) { try { if (!E || E.v !== 1 || !tengerSkills.id(E.raceId) || !ROUNDS[E.at]) return false; tengerSkills.decide(E.profile, E.rolls); if (E.cheer !== undefined) TengerCheer.snapshot(E.cheer); return Array.isArray(E.series.places) && E.series.places.length === E.series.completed % ROUNDS.length; } catch (e) { return false; } }
  function outcome(E) {                                
    const b = tengerSkills.decide(E.profile, E.rolls), R = ROUNDS[E.at], d = TengerCheer.finalDecision(b, cheerHit(E));
    return { won: d.playerWon, prize: d.playerWon ? R.prize : 0, name: R.name, no: R.number, frame: d.frame, n: d.n, flip: d.playerWon && !b.playerWon };      
  }
  
  const cheerHit = E => !!E.cheer && E.cheer.used.some(u => TengerCheer.roll(...E.cheer.rolls[u.stage]).hit);
  function cheer(E, stage, raceTime) {                  
    if (!E.cheer || E.fin || !(stage >= 0) || TengerCheer.stageAt(raceTime) !== stage || E.cheer.used.some(u => u.stage === stage)) return false;      
    E.cheer.used = E.cheer.used.concat({ stage, raceTime }).sort((a, b) => a.stage - b.stage); return true;
  }

  
  
  const BD = { x: 26, y: 182, w: 368, h: 368 * 845 / 1425 };                                  
  const bx = X => BD.x + (X - 44) / 1425 * BD.w, by = Y => BD.y + (Y - 101) / 845 * BD.h;       
  const ROW = [384.5, 526.5, 669, 812], EDGE = [358, 531, 724.5, 921, 1110], BH = 69 / 845 * BD.h;      
  const COL = [['#9cc8ff', '#3b87ea', '#1b5cc0'], ['#ffa79d', '#e64a43', '#ab2027'], ['#ffeaa0', '#f0b820', '#b97f08'], ['#9be6ab', '#3cb35c', '#1d7d3b']], INK = ['#1f63c4', '#c02a2c', '#a06a00', '#1f7f3d'];
  const TAG = { y: BD.y + BD.h + 5, h: 35 };                                                    
  
  
  const CN = { x: BD.x, y: TAG.y + TAG.h + 9, w: BD.w, h: 122, hd: 37 }, CT = [
    { k: 'bond', name: '仲良し回数', sw: '本気スイッチ', ink: '#c02f60', at: tengerSkills.rates.bond.map(q => q[0]).reverse() },
    { k: 'train', name: 'トレーニング回数', sw: '努力スイッチ', ink: '#15804f', at: tengerSkills.rates.training.map(q => q[0]).reverse() }];
  const swLv = (i, v) => CT[i].at.filter(n => v >= n).length;      
  let cs = null, cu = [-9, -9], cimg = null;                                                     
  const TI = { x: 128, y: 1305, r: 83 }, RB = { x: 600, y: 1236, w: 426, h: 426 * 364 / 960 };
  const IM = {}; let A = null, dim = {}, grd = [], sh = null, up = null, prs = { train: -9, race: -9, fit: -9 };
  function img(k, f) { if (IM[k] !== undefined) return; IM[k] = null; const im = new Image(); im.decoding = 'async'; im.onload = () => { (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(() => { IM[k] = im; }); }; im.onerror = () => { IM[k] = undefined; }; im.src = AP(f); }
  function load() { img('board', 'tc_fit_board.webp'); img('train', 'tc_icon_train.webp'); img('race', 'tc_race_btn.webp'); }
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
  
  function lockArt(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = 'rgba(30,16,4,.55)'; c.lineWidth = 21; c.beginPath(); c.moveTo(-22, -4); c.lineTo(-22, -26); c.arc(0, -26, 22, Math.PI, 0); c.lineTo(22, -4); c.stroke();
    c.strokeStyle = '#f3e2b4'; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#c89a3c'; c.lineWidth = 4; c.beginPath(); c.moveTo(-18, -4); c.lineTo(-18, -26); c.arc(0, -26, 18, Math.PI, 0); c.lineTo(18, -4); c.stroke();
    const g = c.createLinearGradient(0, -8, 0, 46); g.addColorStop(0, '#ffe9a6'); g.addColorStop(.5, '#e9b13a'); g.addColorStop(1, '#a86c12');
    c.fillStyle = 'rgba(30,16,4,.55)'; c.beginPath(); c.roundRect(-39, -11, 78, 62, 13); c.fill(); c.fillStyle = g; c.beginPath(); c.roundRect(-35, -7, 70, 54, 10); c.fill();
    c.strokeStyle = '#fff3c8'; c.lineWidth = 2.4; c.beginPath(); c.roundRect(-31.5, -3.5, 63, 47, 7.5); c.stroke();
    c.fillStyle = '#4a2a08'; c.beginPath(); c.arc(0, 15, 8, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(-4, 17); c.lineTo(4, 17); c.lineTo(6, 33); c.lineTo(-6, 33); c.closePath(); c.fill(); c.restore();
  }
  
  function locked(k, w, h, lx, ly, ls) {
    if (dim[k]) return dim[k]; const im = IM[k]; if (!im) return null;
    const q = 2, c = mk(w * q, h * q), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
    try { x.globalCompositeOperation = 'saturation'; x.fillStyle = 'hsl(0,0%,50%)'; x.globalAlpha = .82; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 1; } catch (e) {   }
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(38,26,16,.46)'; x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over';
    x.scale(q, q); lockArt(x, lx, ly, ls); c._fix = true; return (dim[k] = c);
  }
  const lvX = v => { const i = Math.max(0, Math.min(3, Math.floor(v))); return bx(EDGE[i] + (EDGE[i + 1] - EDGE[i]) * Math.max(0, Math.min(1, v - i))); };
  function bar(H, i, v) {                              
    const g = H.g, x0 = bx(EDGE[0]), w = lvX(v) - x0, r = BH / 2; if (w < 1) return;
    const a = Math.min(r, w / 2), b = v > 3.96 ? r : Math.min(4, w / 2);
    if (!grd[i]) { grd[i] = g.createLinearGradient(0, 0, 0, BH); COL[i].forEach((c, k) => grd[i].addColorStop([0.04, 0.5, 1][k], c)); }
    g.save(); g.translate(x0, by(ROW[i]) - r);
    g.beginPath(); g.moveTo(a, 0); g.lineTo(w - b, 0); g.arcTo(w, 0, w, b, b); g.lineTo(w, BH - b); g.arcTo(w, BH, w - b, BH, b); g.lineTo(a, BH); g.arcTo(0, BH, 0, BH - a, a); g.lineTo(0, a); g.arcTo(0, 0, a, 0, a); g.closePath();
    g.fillStyle = grd[i]; g.fill(); g.strokeStyle = COL[i][2]; g.lineWidth = 1; g.stroke();
    if (w > 12) { g.strokeStyle = 'rgba(255,255,255,.62)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(a * .9, BH * .27); g.lineTo(w - Math.max(4, b * .9), BH * .27); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.5;
    for (let k = 1; k < 4; k++) { const x = bx(EDGE[k]) - x0; if (x < w - 2) { g.beginPath(); g.moveTo(x, 2.5); g.lineTo(x, BH - 2.5); g.stroke(); } }
    g.restore();
  }
  
  function drawFit(t, H) {
    const g = H.g, run = A.run(), nx = A.next(), q = t - prs.fit, k = q >= 0 && q < 0.2 ? 0.985 : 1; if (!sh) sh = run.m.slice();
    g.save(); g.translate(BD.x + BD.w / 2, BD.y + BD.h / 2); g.scale(k, k); g.translate(-BD.x - BD.w / 2, -BD.y - BD.h / 2);
    if (IM.board) { g.imageSmoothingQuality = 'high'; g.drawImage(IM.board, BD.x, BD.y, BD.w, BD.h); }
    else { H.panel(BD.x, BD.y, BD.w, BD.h, 16); H.label('脚質適性', BD.x + BD.w / 2, BD.y + 24, 26, '#0c5a34'); STYLE.forEach((s, i) => H.label(s, bx(222), by(ROW[i]), 24, '#5b2a10')); }
    for (let i = 0; i < 4; i++) {
      const y = by(ROW[i]); let v = sh[i], big = 1;
      if (up && up.i === i) { const p = Math.max(0, Math.min(1, (t - up.t0) / 0.7)); v = up.from + (up.to - up.from) * H.sm(p); big = 1 + 0.35 * Math.sin(Math.PI * p); }
      bar(H, i, v); H.label(String(Math.round(v * 25)), bx(1290), y + 1, 26 * big, v > 0 ? INK[i] : '#8a7358');
      if (v > 3.99) H.star(bx(EDGE[4]) - 13, y - 1, 15, 0, 1, '#fff6cf');
      if (up && up.i === i) { const u = t - up.t0; for (let n = 0; n < 5; n++) { const w = (u - .25 - n * .07) / .6; if (w > 0 && w < 1) H.star(lvX(v) + (n - 2) * 15 * w, y - 26 * w - 4 * n % 7, 12 * Math.sin(Math.PI * w), w * 2, 1 - w, n % 2 ? '#fff2bf' : COL[i][0]); } }
    }
    g.restore();
    if (nx) {
      const hot = nx.pend || nx.left === 1, txt = nx.pend ? `次のお世話でUP！（あと${nx.pend}つ）` : nx.left === 1 ? '次のお世話でメーターUP！' : `次のメーターまであと${nx.left}回`;
      g.fillStyle = hot ? 'rgba(176,46,72,.92)' : 'rgba(40,24,10,.66)'; g.beginPath(); g.roundRect(BD.x + 4, TAG.y, BD.w - 8, TAG.h, TAG.h / 2); g.fill(); H.label(txt, BD.x + BD.w / 2, TAG.y + TAG.h / 2 + 1, 23, '#fff8ea');
    }
    drawCnt(t, H);
  }
  
  function cntArt(H) {
    const q = 2.5, c = mk((CN.w + 12) * q, (CN.h + 14) * q), g = c.getContext('2d'); g.scale(q, q); g.translate(6, 4); const { w, h, hd } = CN, m = w / 2;
    const rr = (x, y, a, b, r) => { g.beginPath(); g.roundRect(x, y, a, b, r); }, lin = (y0, y1, L) => { const k = g.createLinearGradient(0, y0, 0, y1); L.forEach(([p, v]) => k.addColorStop(p, v)); return k; };
    g.fillStyle = 'rgba(30,18,4,.30)'; rr(2, 5, w, h, 15); g.fill();
    g.fillStyle = lin(0, h, [[0, '#fbe6a2'], [.3, '#d9a53c'], [.62, '#f6dc8c'], [1, '#b67c1f']]); rr(0, 0, w, h, 14); g.fill();
    g.save(); rr(4, 4, w - 8, h - 8, 10); g.clip();
    g.fillStyle = lin(hd, h, [[0, '#fffdf3'], [1, '#fbeccb']]); g.fillRect(0, hd, w, h); g.fillStyle = lin(0, hd, [[0, '#0d6b4a'], [1, '#04422f']]); g.fillRect(0, 0, w, hd);
    g.fillStyle = 'rgba(255,255,255,.09)'; for (const x of [0, m]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 62, 0); g.lineTo(x + 26, hd); g.lineTo(x, hd); g.closePath(); g.fill(); }      
    g.fillStyle = '#e3b551'; g.fillRect(0, hd - 2.5, w, 3); g.fillRect(m - 1.5, 0, 3, h); g.restore();
    c._fix = true; return c;
  }
  
  function drawCnt(t, H) {
    const g = H.g, run = A.run(); if (!cs) cs = CT.map(c => run[c.k]); if (!cimg) cimg = cntArt(H);
    g.imageSmoothingQuality = 'high'; g.drawImage(cimg, CN.x - 6, CN.y - 4, CN.w + 12, CN.h + 14);
    CT.forEach((c, i) => {
      const hw = CN.w / 2, x = CN.x + hw * (i + .5) + (i ? 1 : -1), v = cs[i], u = t - cu[i], p = u >= 0 && u < .6 ? Math.sin(Math.PI * u / .6) : 0, n = c.at.find(q => v < q), y = CN.y + CN.hd + 29;
      H.label(c.name, x, CN.y + CN.hd / 2 + 1, i ? 20.5 : 23, '#fff3d0');
      const s = String(v), fs = (s.length > 3 ? 34 : 42) * (1 + .32 * p); g.font = `900 ${fs}px "BIZ UDPGothic",sans-serif`; const nw = g.measureText(s).width;
      H.label(s, x - 13, y, fs, c.ink, '#fffaf0', 5); H.label('回', x - 13 + nw / 2 + 15, y + 6, 23, '#7a4520');
      H.label(n ? `あと${n - v}回でUP` : 'スイッチMAX', x, CN.y + CN.h - 20, 21.5, n ? '#7a4520' : '#b06a12');
      if (u >= 0 && u < 1) for (let k = 0; k < 6; k++) { const w = (u - k * .04) / .7; if (w > 0 && w < 1) { const a = k * Math.PI / 3 + .4; H.star(x - 8 + Math.cos(a) * (24 + 44 * w), y + Math.sin(a) * (12 + 24 * w), 10 * Math.sin(Math.PI * w), w * 2, 1 - w, k % 2 ? '#ffd766' : i ? '#8fdcb2' : '#ffb3cb'); } }
    });
  }
  
  function tickCnt(t, free) {
    const run = A.run(); if (!cs) { cs = CT.map(c => run[c.k]); return; }
    CT.forEach((c, i) => { const v = run[c.k]; if (v < cs[i]) cs[i] = v; else if (v > cs[i] && free) { const a = swLv(i, cs[i]), b = swLv(i, v); cs[i] = v; cu[i] = t; if (b > a && A.onSwitch) A.onSwitch(c.sw, b, CT[i].at.length); } });
  }
  
  function tick(t, free) {
    tickCnt(t, free);
    const m = A.run().m; if (!sh) { sh = m.slice(); return; }
    if (up) { if (t - up.t0 > 1.1) { sh[up.i] = up.to; up = null; } return; }
    for (let i = 0; i < 4; i++) { if (m[i] < sh[i]) sh[i] = m[i]; else if (m[i] > sh[i] && free) { up = { i, from: sh[i], to: m[i], t0: t }; if (A.onUp) A.onUp(i, m[i]); return; } }
  }
  const fitReset = () => { sh = null; up = null; cs = null; cu = [-9, -9]; };      
  
  function drawRun(t, H) {
    const g = H.g, op = A.open(), run = A.run(), pend = A.pending(), pop = k => { const q = t - prs[k]; return q >= 0 && q < 0.22 ? 0.94 : 1; };
    { const s = pop('train'), r = TI.r, im = op ? IM.train : locked('train', r * 2, r * 2, r, r * 1.02, 0.92);
      g.save(); g.translate(TI.x, TI.y); g.scale(s, s); g.fillStyle = 'rgba(40,20,5,.22)'; g.beginPath(); g.arc(4, 7, r - 1, 0, Math.PI * 2); g.fill();
      if (im) { g.imageSmoothingQuality = 'high'; g.drawImage(im, -r, -r, r * 2, r * 2); } else { g.fillStyle = '#fff1d6'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); if (!op) H.label('🔒', 0, 0, 60, '#7a4520'); }
      g.restore(); H.label('トレーニング', TI.x, TI.y + r + 13, 27, '#fff8ea', 'rgba(60,35,15,.85)', 7); }
    { const lk = !op && !pend, off = false, s = pop('race'), im = lk ? locked('race', RB.w, RB.h, RB.w / 2, RB.h / 2 - 8, 1.02) : IM.race;
      g.save(); g.translate(RB.x + RB.w / 2, RB.y + RB.h / 2); g.scale(s, s); if (off) g.globalAlpha *= .62;
      if (im) { g.imageSmoothingQuality = 'high'; g.drawImage(im, -RB.w / 2, -RB.h / 2, RB.w, RB.h); } else { H.panel(-RB.w / 2, -RB.h / 2, RB.w, RB.h, 20); H.label((lk ? '🔒 ' : '') + 'レースへ出走する', 0, 0, 40, '#a81c22'); }
      g.restore();
      const txt = lk ? '5段階目の大きさで解放' : pend ? 'レースの続きが見られるよ' : over(run) || run.tk < 1 ? '馬バトルは何回でも！' : `第${round(run).number}戦　出走権あと${run.tk}枚`, w = 320, h = 36, x = RB.x + RB.w / 2 + 26, y = RB.y - 13;
      g.fillStyle = lk ? 'rgba(40,24,10,.72)' : off ? 'rgba(40,24,10,.66)' : 'rgba(0,62,46,.93)'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill();
      if (!lk && !off) { g.strokeStyle = '#f0c763'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, h / 2 - 1); g.stroke(); }
      H.label(txt, x, y + 1, 23, lk || off ? '#fff8ea' : '#ffeebc'); }
  }
  const hitFit = (x, y) => x > BD.x && x < BD.x + BD.w && y > BD.y && y < CN.y + CN.h;      
  const hit = (x, y) => (Math.hypot(x - TI.x, y - TI.y) < TI.r + 6 ? 'train' : x > RB.x - 4 && x < RB.x + RB.w + 4 && y > RB.y - 24 && y < RB.y + RB.h + 2 ? 'race' : null);
  
  function chip(H, kind, x, y, hot) {
    const g = H.g, i = KIND[kind], w = 82, h = 34; if (i == null) return;
    g.save(); g.translate(x, y); g.fillStyle = COL[i][hot ? 1 : 2]; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 9); g.fill();
    if (hot) { g.strokeStyle = '#fff6cf'; g.lineWidth = 3; g.beginPath(); g.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 7); g.stroke(); }
    H.label(STYLE[i], 0, 1, 23, '#fffdf4'); g.restore();
  }

  
  const CSS = `
#tcTrain{position:absolute;inset:0;z-index:46;background:#0d1a10;opacity:0;transition:opacity .18s;overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent}
#tcTrain.on{opacity:1}#tcTrain video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
#tcTrain p{position:absolute;left:0;right:0;margin:0;text-align:center;color:#fff;font:700 15px/1.4 "BIZ UDPGothic","Hiragino Sans",sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.75),0 0 10px rgba(0,0,0,.45);pointer-events:none}
#tcTrain .b{bottom:18px;opacity:0;transition:opacity .3s}#tcTrain.sk .b{opacity:1}
#tcGo{position:absolute;inset:0;z-index:56;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(12,14,34,.66);opacity:0;transition:opacity .16s;touch-action:none}
#tcGo.on{opacity:1}#tcGo .cap{margin:0 0 9px;width:min(88vw,58vh,470px);text-align:center;color:#ffe9b0;font:700 17px/1.45 "Hiragino Mincho ProN","YuMincho","Noto Serif JP","Noto Serif CJK JP",serif;letter-spacing:.04em;text-shadow:0 2px 5px rgba(0,0,0,.8)}
#tcGo .cap b{color:#fff6d6}#tcGo .pn{position:relative;width:min(88vw,58vh,470px);aspect-ratio:1142/1034;container-type:inline-size;transform:scale(.94);transition:transform .2s cubic-bezier(.2,1.5,.5,1)}#tcGo.on .pn{transform:none}
#tcGo .pn>img{position:absolute;display:block;pointer-events:none;-webkit-user-drag:none}#tcGo .dl{left:0;top:0;width:100%;height:100%}#tcGo .tk{left:9.3%;top:16.9%;width:81.2%;filter:drop-shadow(0 .7cqw .7cqw rgba(70,40,6,.42))}
#tcGo .nm{position:absolute;left:0;right:0;top:48.8%;margin:0;text-align:center;white-space:nowrap;color:#4a200c;font:700 4.75cqw/1.6 "Hiragino Mincho ProN","YuMincho","Noto Serif JP","Noto Serif CJK JP",serif}
#tcGo .nm b{font-size:5.7cqw}#tcGo .nm em{font-style:normal;color:#cf1420}#tcGo .nm i{font-style:normal;margin:0 .5em}
#tcGo button{position:absolute;border:0;padding:0;margin:0;background:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .1s;filter:drop-shadow(0 .8cqw .6cqw rgba(70,40,6,.4))}
#tcGo button img{display:block;width:100%;height:auto;pointer-events:none}#tcGo button:active{transform:scale(.965)}#tcGo .y{left:10.4%;top:58%;width:79.4%}#tcGo .n{left:21.4%;top:80.7%;width:57.3%}
#tcGo .du,#tcGo .nn{position:static;filter:none;box-sizing:border-box;width:min(88vw,58vh,470px)}#tcGo .du{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:58px;margin:12px 0 0;padding:7px 12px;border-radius:16px;background:linear-gradient(#17976a,#005a41);box-shadow:inset 0 0 0 2.5px #f0c763,0 4px 9px rgba(0,0,0,.4);color:#fff3c9;font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif}
#tcGo .du b{font-size:18px;line-height:1.25;letter-spacing:.05em}#tcGo .du span{font-size:12.5px;font-weight:700;line-height:1.35;color:#fff}#tcGo .nn{margin:12px 0 0;min-height:44px;border-radius:14px;background:#fff8ec;color:#7a4520;font:700 15px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif}
#tcRace{position:absolute;inset:0;z-index:48;background:#00241f}#tcRace iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#00241f}
`;
  let cssOn = false;
  function css() { if (cssOn) return; cssOn = true; const s = document.createElement('style'); s.id = 'tcRunCss'; s.textContent = CSS + (typeof TC_PANEL_CSS === 'string' ? TC_PANEL_CSS : ''); document.head.appendChild(s); }

  
  const SKIP_AT = 0.9, SKIP_OFF = 3.7;      
  let trn = null;
  function train(color, done) {
    if (trn) return; css();
    const el = document.createElement('div'); el.id = 'tcTrain'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'トレーニング中');
    el.innerHTML = '<p class="b">タップでスキップ</p>';
    const v = document.createElement('video'); v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.preload = 'auto';
    const T = trn = { el, v, t0: 0, end: false, tm: [], se: null, done };
    v.addEventListener('playing', () => { if (T.t0 || T.end) return; T.t0 = performance.now(); el.classList.add('on'); T.se = A.se(`tc_se_train2_${color}.m4a`, 1); T.tm.push(setTimeout(() => el.classList.add('sk'), SKIP_AT * 1000), setTimeout(() => el.classList.remove('sk'), SKIP_OFF * 1000), setTimeout(() => trainEnd(T), 7500)); });
    v.addEventListener('ended', () => trainEnd(T)); v.addEventListener('error', () => trainEnd(T));
    el.addEventListener('click', () => { if (T.t0 && performance.now() - T.t0 > SKIP_AT * 1000) trainEnd(T); });
    T.tm.push(setTimeout(() => { if (!T.t0) trainEnd(T); }, 3500));      
    v.src = AP(`tc_train2_${color}.mp4`); el.insertBefore(v, el.firstChild); A.box().appendChild(el);
    try { const q = v.play(); if (q && q.catch) q.catch(() => { if (!T.t0) trainEnd(T); }); } catch (e) { trainEnd(T); }      
  }
  function trainEnd(T, now) {
    if (!T || T.end) return; T.end = true; T.tm.forEach(clearTimeout); T.el.classList.remove('on');
    if (T.se) Promise.resolve(T.se).then(s => { if (s) A.fade(s, 0.18); }).catch(() => { });
    const rm = () => { try { T.v.pause(); T.v.removeAttribute('src'); T.v.load(); } catch (e) {   } T.el.remove(); if (trn === T) trn = null; T.done(); };
    if (now) rm(); else setTimeout(rm, 190);
  }

  
  let go = null;
  function confirm(o) {
    css(); if (go) return Promise.resolve(false);
    return new Promise(ok => {
      const el = document.createElement('div'); el.id = 'tcGo'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '出走確認');
      const R = o.round, t0 = performance.now(), duel = '<button type="button" class="du"><b>馬バトル</b><span>友達とバトル・通信対戦</span></button>';
      el.innerHTML = o.over ? `<p class="cap">6戦おつかれさま！<br><b>馬バトルは何回でもできるよ</b></p>${duel}<button type="button" class="nn">やめておく</button>` : `<p class="cap">第${R.number}戦　${R.name}<br><b>優勝 ${R.prize.toLocaleString('ja-JP')}P</b></p><div class="pn"><img class="dl" alt="" src="${AP('tc_race_dlg.webp')}"><img class="tk" alt="出走チケット" src="${AP('tc_race_ticket.webp')}">`
        + `<p class="nm">所持枚数<i><b>${o.tk}</b>枚 → <em><b>${o.tk - 1}</b>枚</em></i></p><button type="button" class="y" aria-label="チケットを使用してレースへ向かう"><img alt="" src="${AP('tc_race_go.webp')}"></button><button type="button" class="n" aria-label="やめておく"><img alt="" src="${AP('tc_race_no.webp')}"></button></div>${duel}`;
      go = { el, end(v, now) { if (go !== this) return; go = null; el.classList.remove('on'); if (now) el.remove(); else setTimeout(() => el.remove(), 170); ok(v || false); } };
      const G = go;
      for (const n of ['pointerdown', 'pointermove', 'pointerup']) el.addEventListener(n, e => e.stopPropagation());
      el.addEventListener('click', e => { e.stopPropagation(); if (performance.now() - t0 < 350) return; const y = e.target.closest('.y'), n = e.target.closest('.n,.nn'), d = e.target.closest('.du'); if (!y && !n && !d && e.target !== el) return; A.se('tc_se_button.m4a'); G.end(d ? 'duel' : !!y); });      
      A.ov().appendChild(el); void el.offsetWidth; el.classList.add('on');
    });
  }

  
  let rc = null;
  function race(E, onResult, onCheer) {
    css(); if (rc) return Promise.resolve('back');
    return new Promise(ok => {
      const el = document.createElement('div'); el.id = 'tcRace'; const f = document.createElement('iframe'); f.title = 'レース'; f.setAttribute('allow', 'autoplay');
      const R = rc = { el, f, E, sent: false, rank: 0, tm: 0, end(why) { if (rc !== R) return; rc = null; clearTimeout(R.tm); window.removeEventListener('message', on); try { const q = f.contentWindow.tengerSound; if (q) q.dispose(); } catch (e) {   } try { f.src = 'about:blank'; } catch (e) {   } el.remove(); ok(why); } };
      function on(e) {
        const m = e.data; if (e.source !== f.contentWindow || !m || typeof m !== 'object' || !m.tengelRace) return;
        if (m.tengelRace === 'ready') { if (R.sent) return; R.sent = true; clearTimeout(R.tm); f.contentWindow.postMessage({ tengelRace: 'entry', entry: { protocol: 1, raceId: E.raceId, profile: E.profile, series: E.series, rolls: E.rolls, cheer: E.cheer } }, '*'); }      
        else if (m.tengelRace === 'bad') R.end('err');
        else if (m.tengelRace === 'cheer') { if (m.raceId === E.raceId && !R.rank && cheer(E, m.stage, m.raceTime) && onCheer) onCheer(); }
        else if (m.tengelRace === 'result') { if (m.raceId !== E.raceId) return; if (!R.rank) { for (const q of m.cheerTaps || []) if (cheer(E, q.stage, q.raceTime) && onCheer) onCheer(); R.rank = int(m.rank, 1, 16); onResult(R.rank); } f.contentWindow.postMessage({ tengelRace: 'ack', raceId: E.raceId }, '*'); }
        else if (m.tengelRace === 'exit') { A.se('tc_se_button.m4a'); R.end('exit'); }
      }
      window.addEventListener('message', on); R.tm = setTimeout(() => R.end('err'), 20000);
      f.addEventListener('load', () => { if (rc === R && !R.sent) { clearTimeout(R.tm); R.tm = setTimeout(() => R.end('err'), 5000); } });      
      f.src = AP('tc_race.html'); el.appendChild(f); A.box().appendChild(el);
    });
  }

  
  let pnl = null;
  function panel() {
    css(); if (!pnl) pnl = trainingPanel(A.ov());
    const run = A.run(); pnl.update({ name: A.name(), meters: run.m.slice(), bond: run.bond, training: run.train }, null); pnl.open();
  }
  const panelEl = () => document.querySelector('#tcOv #trainingPanel');

  
  
  const rsnd = () => { try { return rc.f.contentWindow.tengerSound || null; } catch (e) { return null; } };
  function sndRefresh() { const q = rsnd(); if (q) { try { q.refresh(); } catch (e) {   } } }      

  function init(a) { A = a; fitReset(); load(); }
  return { STYLE, KIND, RULE, COAT, ROUNDS, fresh, clean, due, care, next, round, over, entry, good, fit, outcome, cheer, init, load, drawFit, drawRun, hitFit, hit, chip, tick, fitReset, press: (k, t) => { prs[k] = t; }, noteY: CN.y + CN.h + 34, done,
    train, trainStop: now => { if (trn) trainEnd(trn, now); }, confirm, race, panel, sndRefresh,
    isOpen: () => !!(trn || go || rc || (panelEl() && panelEl().open)), raceOn: () => !!rc, covers: () => !!(rc || (trn && trn.t0 && !trn.end && performance.now() - trn.t0 > 260)),
    
    back() { if (rc) { rc.end(rc.rank ? 'exit' : 'back'); return true; } if (go) { go.end(false); return true; } if (trn) { trainEnd(trn); return true; } const p = panelEl(); if (p && p.open) { p.close(); return true; } return false; },
    closeAll() { if (rc) rc.end(rc.rank ? 'exit' : 'back'); if (go) go.end(false, true); if (trn) trainEnd(trn, true); const p = panelEl(); if (p && p.open) p.close(); },
    _t: { get rc() { return rc; }, get trn() { return trn; }, get go() { return go; }, IM, BD, TAG, CN, CT, swLv, get cnt() { return cs; }, TI, RB, ROW, EDGE, bx, by, lvX, get shown() { return sh; }, get up() { return up; }, get snd() { return rc ? rsnd() : null; }, SKIP_AT, SKIP_OFF } };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = TCRun;

;












const TCDuel = (() => {
  const D = TengerDuel, RM = TengerDuelRoom;
  const TK = 5;                                        
  const EVERY = 2000, Q_MS = 120000, R_MS = 600000;    
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const now = () => (T.now ? T.now() : Date.now());
  const T = { link: null, net: null, now: null, room: null, every: 0, vs: 0 };      
  let A = null, root = null, P = null, M = null, F = null, netOk = null;      

  const CSS = `
#tcd{position:absolute;inset:0;z-index:47;display:none;align-items:center;justify-content:center;pointer-events:auto;touch-action:manipulation;font-family:"BIZ UDPGothic",BIZ,"Hiragino Sans","Noto Sans CJK JP",sans-serif;color:#4a2f18}
#tcd .dbk{position:absolute;inset:0;background:rgba(18,22,40,.62)}
#tcd .dsh{position:relative;width:calc(100% - 20px);max-width:430px;max-height:calc(100% - 14px);background:#fff8ec;border-radius:18px;box-shadow:0 6px 18px rgba(0,0,0,.35);overflow:hidden;display:flex;flex-direction:column}
#tcd .dhd{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px 6px 14px;background:linear-gradient(#0e7a55,#005a41);border-bottom:3px solid #f0c763}
#tcd .dhd b{font-size:17px;color:#fff3c9;letter-spacing:.04em}
#tcd .dx{flex:none;min-width:36px;height:34px;border-radius:17px;background:#fff8ec;border:2px solid #f0c763;color:#6b3f1d;font:700 14px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;padding:0 10px}
#tcd .dbd{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:10px 12px 12px}
#tcd p{margin:0 0 8px;font-size:13px;line-height:1.55}#tcd p.c{text-align:center}#tcd p.s{font-size:11.5px;line-height:1.5;color:#7a5a3a;margin:0 0 3px}
#tcd h4{display:flex;align-items:center;gap:8px;margin:12px 0 6px;font-size:14px;color:#0c5a34}#tcd h4::after{content:"";flex:1;height:2px;background:#ead7b2}
#tcd .db{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:100%;min-height:50px;margin:0;padding:6px 8px;border:0;border-radius:14px;background:#c2456f;color:#fff;font:700 16px/1.25 "BIZ UDPGothic","Hiragino Sans",sans-serif;box-shadow:0 3px 0 #8f2f4f;-webkit-tap-highlight-color:transparent}
#tcd .db small{font-size:11.5px;font-weight:700;opacity:.95}#tcd .db:active{transform:translateY(2px);box-shadow:0 1px 0 #8f2f4f}#tcd .db:disabled{opacity:.5}
#tcd .db.g{background:#2f8f5a;box-shadow:0 3px 0 #1f6640}#tcd .db.g:active{box-shadow:0 1px 0 #1f6640}#tcd .db.w{background:#fff8ec;color:#7a4520;border:2px solid #d9b77c;box-shadow:none}
#tcd .dr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin:8px 0 0}
#tcd .dh{display:grid;grid-template-columns:104px minmax(0,1fr);gap:10px;align-items:center;padding:8px;background:#fffdf7;border:1.5px solid #ead7b2;border-radius:14px}
#tcd .hp{position:relative;overflow:hidden;border-radius:10px;aspect-ratio:1/1.04;background:#7fc4ea;isolation:isolate}
#tcd .hp img{position:absolute;display:block;max-width:none;pointer-events:none;-webkit-user-drag:none}#tcd .hp .bg{left:-1%;top:-47.4%;width:170%}#tcd .hp .ct{left:1.17%;top:2.5%;width:96%}#tcd .hp.fl{transform:scaleX(-1)}
#tcd .hn{margin:0 0 5px;font-size:15px;font-weight:700;line-height:1.3;overflow-wrap:anywhere}
#tcd .hm{display:grid;grid-template-columns:auto minmax(0,1fr);gap:3px 7px;align-items:center;margin:0;padding:0;list-style:none;font-size:11.5px;font-weight:700;line-height:1.2}
#tcd .hm i{display:grid;grid-template-columns:repeat(4,1fr);gap:2px;height:9px}#tcd .hm i u{display:block;border-radius:3px;background:#e9dcc2}#tcd .hm i u.on{background:var(--c)}
#tcd .hs{margin:5px 0 0;font-size:11px;line-height:1.4;color:#7a5a3a}
#tcd .rec{margin:7px 0 0;text-align:center;font-size:12.5px;font-weight:700;color:#7a4520}
#tcd .num{margin:4px 0 10px;text-align:center;font:700 44px/1.15 "BIZ UDPGothic","Hiragino Sans",sans-serif;letter-spacing:.14em;text-indent:.14em;color:#0c5a34;font-variant-numeric:tabular-nums}
#tcd .num.in{display:flex;justify-content:center;gap:7px;letter-spacing:0;text-indent:0;font-size:30px}#tcd .num.in span{display:grid;place-items:center;width:42px;height:50px;border-radius:10px;border:2px solid #d9b77c;background:#fffdf7}#tcd .num.in.n6 span{width:39px}#tcd .num.in span.cur{border-color:#2f8f5a;box-shadow:0 0 0 2px rgba(47,143,90,.25)}
#tcd .st{display:flex;align-items:center;justify-content:center;gap:8px;min-height:26px;margin:0 0 8px;font-size:14px;font-weight:700;text-align:center;line-height:1.45}#tcd .ms{color:#b0445f}
#tcd .sp{flex:none;width:17px;height:17px;border-radius:50%;border:3px solid #ead7b2;border-top-color:#2f8f5a;animation:tcdsp 1s linear infinite}@keyframes tcdsp{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){#tcd .sp{animation-duration:3s}}
#tcd .ks{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;max-width:290px;margin:0 auto}#tcd .ks button{height:46px;border:2px solid #d9b77c;border-radius:12px;background:#fffdf7;color:#4a2f18;font:700 21px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;-webkit-tap-highlight-color:transparent}#tcd .ks button:active{background:#f3e4c4}#tcd .ks .go{background:#2f8f5a;border-color:#1f6640;color:#fff;font-size:16px}#tcd .ks .go:disabled{opacity:.45}
#tcd .vs{display:grid;grid-template-columns:minmax(0,1fr) 40px minmax(0,1fr);gap:4px;align-items:stretch}#tcd .vs>b{align-self:center;text-align:center;font:700 20px/1 "Dela Gothic One","BIZ UDPGothic",sans-serif;color:#c8202b}
#tcd .vc{padding:7px;background:#fffdf7;border:2.5px solid #2f8f5a;border-radius:14px;min-width:0}#tcd .vc.foe{border-color:#c8202b}#tcd .vc em{display:block;margin:0 0 5px;border-radius:99px;background:#2f8f5a;color:#fff;font-style:normal;font-size:12px;font-weight:700;line-height:21px;text-align:center}#tcd .vc.foe em{background:#c8202b}#tcd .vc .hn{margin:6px 0 5px;font-size:13.5px;text-align:center}
#tcd .rs{margin:2px 0 4px;text-align:center;font:700 30px/1.25 "Dela Gothic One","BIZ UDPGothic",sans-serif;color:#c8202b}#tcd .rs.lose{color:#3f57a8}#tcd .pl{display:flex;justify-content:center;gap:14px;margin:0 0 10px;font-size:14px;font-weight:700}
#tcd .gf{display:grid;grid-template-columns:58px minmax(0,1fr);gap:10px;align-items:center;margin:0 0 10px;padding:9px 11px;border:2px solid #f0b93a;border-radius:14px;background:#fff4d2}#tcd .gf .tk{display:grid;place-items:center;height:44px;border-radius:9px;background:#2f8f5a;box-shadow:inset 0 0 0 2px #fff,0 0 0 2px #1f6640;color:#fff;font:700 17px/1 "BIZ UDPGothic",sans-serif}#tcd .gf b{display:block;font-size:14px;line-height:1.4}#tcd .gf small{display:block;font-size:11.5px;line-height:1.45;color:#7a5a3a}
#tcdRace{position:absolute;inset:0;z-index:48;background:#00241f}#tcdRace iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#00241f}
#tcdAsk{position:absolute;inset:0;z-index:49;display:flex;align-items:center;justify-content:center;background:rgba(6,14,20,.6)}#tcdAsk>div{width:min(84%,330px);padding:16px;border-radius:16px;background:#fff8ec;box-shadow:0 6px 18px rgba(0,0,0,.4);text-align:center}
`;
  const AP = p => (typeof window !== 'undefined' && typeof window.TC_ASSET === 'function' ? window.TC_ASSET(p) : p);
  const COL = ['#3b87ea', '#e64a43', '#f0b820', '#3cb35c'], STYLE = tengerSkills.styles;
  const COATF = { '黒': 'black', '白': 'white', '月毛': 'hada', 'ぶち柄': 'madara' };
  const pic = (coat, flip) => `<div class="hp${flip ? ' fl' : ''}"><img class="bg" alt="" src="${AP('rc_draw.webp')}">${COATF[coat] ? `<img class="ct" alt="" src="${AP('rc_draw_' + COATF[coat] + '.webp')}">` : ''}</div>`;      
  const bars = m => `<ul class="hm" aria-label="脚質メーター">${STYLE.map((s, i) => `<li style="display:contents"><span>${s}</span><i style="--c:${COL[i]}" role="img" aria-label="${m[i]}">${[0, 1, 2, 3].map(k => `<u${k < m[i] ? ' class="on"' : ''}></u>`).join('')}</i></li>`).join('')}</ul>`;
  const rate = (t, n) => { const x = t.find(q => n >= q[0]); return x ? '1/' + x[1] : 'まだ'; };
  const sw = p => `<p class="hs">本気スイッチ ${rate(tengerSkills.rates.bond, p.bond)}<br>努力スイッチ ${rate(tengerSkills.rates.training, p.training)}</p>`;
  const spin = t => `<div class="st"><i class="sp"></i><span>${t}</span></div>`;

  function build() {
    if (!document.getElementById('tcd-css')) { const s = document.createElement('style'); s.id = 'tcd-css'; s.textContent = CSS; document.head.appendChild(s); }
    if (root) { if (root.parentNode !== A.ov()) A.ov().appendChild(root); return; }
    root = document.createElement('div'); root.id = 'tcd'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', '馬バトル');
    root.innerHTML = '<div class="dbk"></div><div class="dsh"><div class="dhd"><b>馬バトル</b><button type="button" class="dx" data-d="x">閉じる</button></div><div class="dbd" aria-live="polite"></div></div>';
    A.ov().appendChild(root);
    for (const e of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) root.addEventListener(e, x => x.stopPropagation());
    root.addEventListener('click', e => { e.stopPropagation(); if (performance.now() - openT < 350) return; const b = e.target.closest('[data-d],[data-k]'); if (!b || b.disabled) return; if (b.dataset.k) key(b.dataset.k); else act(b.dataset.d); });
  }
  let openT = -1e9;
  const isOpen = () => !!P;
  const body = h => { if (root) { const b = root.querySelector('.dbd'); b.innerHTML = h; b.scrollTop = 0; } };
  const xText = t => { if (root) root.querySelector('.dx').textContent = t; };
  
  const mine = () => { const h = A.horse(); return D.horse({ name: h.name, coat: h.coat, bond: h.bond, training: h.training, meters: h.meters }) || D.horse({ name: 'テンゲルのお馬さん', coat: h.coat, bond: h.bond, training: h.training, meters: h.meters }); };

  function open() {
    if (P || !A) return; build(); P = { s: 'pick', msg: '', code: '', gen: 1, tm: 0, t0: 0, fails: 0 }; openT = performance.now(); root.style.display = 'flex'; paint(); netCheck().then(() => { if (P && P.s === 'pick') paint(); });
  }
  function close() {                                   
    if (!P) return; stopStep(); endMatch(true); raceEnd(); askEnd(); P = null; if (root) root.style.display = 'none'; if (A.onClose) A.onClose();
  }
  function stopStep() {                                
    if (!P) return; clearTimeout(P.tm); P.tm = 0; P.gen += 1;
    if (P.s === 'q') call({ op: 'hqx' }); if (P.s === 'rc' && P.code) call({ op: 'hrx', code: P.code });
    if (P.nr) { try { P.nr.cancel(); } catch (e) {   } P.nr = null; }
  }
  function to(s, o) { P = Object.assign({ s, msg: '', code: '', gen: (P ? P.gen : 0) + 1, tm: 0, t0: now(), fails: 0, nr: null }, o || {}); paint(); }
  function back() {                                    
    if (F) { if (F.done || !M || !M.cur || M.cur.lk) finish(); else ask(); return true; }
    if (!P) return false; if (P.s === 'pick') close(); else act('b'); return true;
  }

  
  function paint() {
    if (!P || !root) return; root.style.display = P.s === 'race' ? 'none' : 'flex';      
    const s = P.s, sec = Math.max(0, Math.floor((now() - P.t0) / 1000)); xText(s === 'pick' ? '閉じる' : s === 'vs' || s === 'race' || s === 'end' ? 'やめる' : '← 戻る');
    const dg = n => Array.from({ length: n }, (_, i) => `<span class="${i === P.code.length ? 'cur' : ''}">${P.code.charAt(i)}</span>`).join('');
    const keys = n => '<div class="ks">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'go'].map(k => (k === 'del' ? '<button type="button" data-k="del" aria-label="1字消す">⌫</button>' : k === 'go' ? `<button type="button" class="go" data-k="go"${P.code.length === n ? '' : ' disabled'}>入る</button>` : `<button type="button" data-k="${k}">${k}</button>`)).join('') + '</div>';
    if (s === 'pick') {
      const h = mine(), r = A.record(), off = netOk === false;
      body(`<div class="dh">${pic(h.coat)}<div><p class="hn">${esc(h.name)}</p>${bars(h.meters)}${sw(h)}</div></div>`
        + (r.win + r.lose > 0 ? `<p class="rec">これまで ${r.win}勝${r.lose}敗</p>` : '')
        + (P.msg ? `<p class="c ms" style="margin-top:8px">${esc(P.msg)}</p>` : '')
        + '<p style="margin-top:8px">2頭が同じ16頭のレースに出て、<b>先にゴールした方の勝ち</b>。育てた脚質メーターとスイッチは、そのままバトルで使えるよ。</p>'
        + '<h4>友達とバトル（近くのiPhone）</h4><div class="dr" style="margin-top:0"><button type="button" class="db g" data-d="host">部屋を作る</button><button type="button" class="db g" data-d="join">部屋に入る</button></div>'
        + `<h4>通信対戦（離れていてもOK）</h4>${off ? '<p class="ms c">今は通信対戦を使えないよ（準備中）</p>' : ''}<button type="button" class="db" data-d="q"${off ? ' disabled' : ''}>すぐ対戦<small>勝つとお世話トークン${TK}個チケット×1枚</small></button>`
        + `<div class="dr"><button type="button" class="db w" data-d="rc"${off ? ' disabled' : ''}>番号を作る<small>友達と対戦</small></button><button type="button" class="db w" data-d="rj"${off ? ' disabled' : ''}>番号で入る<small>友達と対戦</small></button></div>`
        + '<p class="s" style="margin-top:10px">・出走権は使わないよ。何回でも遊べるよ</p><p class="s">・応援できるのは、最初の直線とコーナーの2回</p><p class="s">・通信対戦では、馬の名前は相手に出ないよ。友達とのバトルは、ご褒美なし</p>');
    } else if (s === 'host') {
      body(`<p class="c"><b>部屋を作ったよ</b><br>この番号を友達に教えてね</p><div class="num" aria-label="部屋番号 ${P.code}">${P.code}</div>`
        + (P.step === 'fail' ? '<p class="c ms">部屋を作れなかったよ</p><button type="button" class="db g" data-d="host">もう一度作る</button>' : spin(P.step === 'found' ? '友達が来たよ！つないでいるよ…' : '友達を待っているよ…'))
        + '<p class="s">友達も、トレーニングセンターの「レースへ出走する」→「馬バトル」→「部屋に入る」で、この番号を入れるよ。</p><p class="s">近くにいる友達と直接つながるよ（2人ともWi‑FiかBluetoothをオンに）</p>'
        + (P.slow ? '<p class="s">つながらないとき：iPhoneの「設定」→「テンゲル」→「ローカルネットワーク」をオンにしてね</p>' : ''));
    } else if (s === 'join') {
      const busy = P.step === 'wait' || P.step === 'found';
      body(`<p class="c"><b>部屋に入る</b><br>友達の部屋番号（4桁）を入れてね</p><div class="num in" aria-label="部屋番号 ${P.code}">${dg(4)}</div>`
        + (busy ? spin(P.step === 'found' ? '部屋を見つけたよ！つないでいるよ…' : '部屋を探しているよ…') + '<p class="s">見つからないときは、番号と、2人ともWi‑FiかBluetoothがオンか確かめてね</p>' : (P.step === 'fail' ? '<p class="c ms">部屋に入れなかったよ</p>' : '') + keys(4))
        + (P.slow ? '<p class="s">つながらないとき：iPhoneの「設定」→「テンゲル」→「ローカルネットワーク」をオンにしてね</p>' : ''));
    } else if (s === 'q') {
      body(`${P.note ? `<p class="c ms">${esc(P.note)}</p>` : ''}<p class="c"><b>すぐ対戦</b></p>${spin(`相手を探しているよ…（${sec}秒）`)}<p class="c">2分まで探すよ。相手が来たら、すぐ始まるよ。</p><p class="s">友達と遊ぶときは「番号を作る」が確実だよ</p>`);
    } else if (s === 'go') { body(spin(P.text || 'サーバーにつないでいるよ…'));
    } else if (s === 'rc') {
      body(`<p class="c"><b>番号を作ったよ</b><br>この番号を友達に教えてね</p><div class="num" aria-label="番号 ${P.code}">${P.code}</div>${spin('友達を待っているよ…')}<p class="s">友達は「通信対戦」の「番号で入る」でこの番号を入れるよ（離れていても遊べるよ）</p>`);
    } else if (s === 'rj') {
      body(`<p class="c"><b>番号で入る</b><br>友達の番号（6桁）を入れてね</p><div class="num in n6" aria-label="番号 ${P.code}">${dg(6)}</div>${P.msg ? `<p class="c ms">${esc(P.msg)}</p>` : ''}${keys(6)}`);
    } else if (s === 'vs') {
      const c = M.cur, me = c.E.ps[c.me], foe = c.E.ps[1 - c.me], card = (p, n, f) => `<div class="vc${f ? ' foe' : ''}"><em>${f ? '相手' : 'あなた'}</em>${pic(p.coat, f)}<p class="hn">${esc(n)}</p>${bars(p.meters)}</div>`;
      body(`<div class="vs">${card(me, M.name, false)}<b>VS</b>${card(foe, M.foe, true)}</div><p class="c" style="margin:10px 0 8px">枠番の抽選で、枠と脚質が合うとチャンス！</p><button type="button" class="db" data-d="race">レースへ！</button>`);
    } else if (s === 'end') {
      const c = M.cur, w = c.win, q = M.quick, un = w == null;
      body(`<p class="rs${w === false ? ' lose' : ''}">${un ? 'バトル終了' : w ? 'あなたの勝ち！' : '相手の勝ち'}</p>`
        + (c.rank ? `<div class="pl"><span>あなた ${c.rank}着</span><span>相手 ${c.foeRank}着</span></div>` : '')
        + (c.gift ? `<div class="gf"><span class="tk">×${TK}</span><div><b>お世話トークン${TK}個チケットを<br>1枚もらったよ！</b><small>${c.used ? `使ったよ！お世話トークンが${TK}個増えたよ` : `今 ${A.tickets()}枚。いつでも「お世話トークン購入」の窓で使えるよ`}</small></div></div>${!c.used && A.room() >= TK ? '<button type="button" class="db g" data-d="use" style="margin-bottom:9px">今すぐ使う</button>' : ''}` : '')
        + (P.msg ? `<p class="c">${esc(P.msg)}</p>` : un ? '<p class="c">つながりが切れたので、結果は数えないよ</p>' : w ? '' : '<p class="c">惜しかったね。次は勝とう！</p>')
        + (q ? '<button type="button" class="db" data-d="q">次の相手を探す</button>' : M.gone ? '' : M.again ? spin('相手の返事を待っているよ…') : `<button type="button" class="db" data-d="again">もう1回${M.foeAgain ? '<small>相手はもう1回やりたいって！</small>' : ''}</button>`)
        + '<div style="height:9px"></div><button type="button" class="db w" data-d="pick">馬バトルの初めに戻る</button>');
    }
  }
  function key(k) {
    if (!P || (P.s !== 'join' && P.s !== 'rj') || P.step === 'wait' || P.step === 'found') return; const n = P.s === 'join' ? 4 : 6;
    if (k === 'del') P.code = P.code.slice(0, -1); else if (k === 'go') { if (P.code.length === n) (n === 4 ? near : netJoin)(); return; } else if (P.code.length < n) P.code += k;
    P.step = ''; P.msg = ''; A.se('button'); paint();
  }
  function act(d) {
    if (!P) return; if (d !== 'race') A.se('button');
    if (d === 'x' && P.s === 'pick') { close(); return; }
    if (d === 'x' || d === 'b' || d === 'pick') { stopStep(); endMatch(true); to('pick'); return; }
    if (d === 'host') { stopStep(); to('host', { code: T.room || roomNumber(), step: 'wait' }); near(); return; }
    if (d === 'join') { stopStep(); to('join', { step: '' }); return; }
    if (d === 'q') { stopStep(); endMatch(true); quick(); return; }
    if (d === 'rc') { netRoom(); return; }
    if (d === 'rj') { stopStep(); to('rj'); return; }
    if (d === 'race' && P.s === 'vs') { raceOpen(); return; }
    if (d === 'use' && P.s === 'end' && M && M.cur.gift && !M.cur.used) { const r = A.use(); if (r && r.ok) M.cur.used = true; paint(); return; }
    if (d === 'again' && P.s === 'end' && M && !M.again) { M.again = true; M.send({ t: 'ag' }); if (P) paint(); }
  }
  function roomNumber() { let n = 0; try { const a = new Uint16Array(1); crypto.getRandomValues(a); n = a[0]; } catch (e) { n = Math.floor(Math.random() * 65536); } return String(1000 + n % 9000); }

  
  function nativeRoom() {
    const N = window.TengelNative; let link = null, done = null, fail = null, onStep = null, live = false;
    function on(e) {
      const d = e.detail; if (!d || d.name !== 'room' || !live) return; const p = d.payload || {};
      if (p.ev === 'state') {
        if (p.state === 'connected' && done) { link = { send: t => { N.call('room', { op: 'send', data: t }).catch(() => { }); }, onText: null, onLost: null, close: stop }; const ok = done; done = fail = null; ok(link); }
        else if (p.state === 'idle' && link) { const l = link; link = null; if (l.onLost) l.onLost(); }
        else if (onStep && p.state === 'connecting') onStep('found'); else if (onStep && (p.state === 'hosting' || p.state === 'searching')) onStep('wait');
      } else if (p.ev === 'data' && link && link.onText) link.onText(String(p.data || ''));
      else if (p.ev === 'error' && fail) { const ng = fail; done = fail = null; stop(); ng(new Error(p.why || 'room')); }
    }
    function stop() { if (!live) return; live = false; if (window.__roomStop === stop) window.__roomStop = null; document.removeEventListener('tengel:native', on); if (N) N.call('room', { op: 'stop' }).catch(() => { }); }
    return {
      open: (mode, room, step) => new Promise((ok, ng) => {
        if (!N || !window.__NATIVE) return ng(new Error('none'));
        if (window.__roomStop) window.__roomStop();      
        window.__roomStop = stop; onStep = step; done = ok; fail = ng; live = true; document.addEventListener('tengel:native', on);
        const bad = w => { const f = fail; done = fail = null; stop(); if (f) f(new Error(w)); };
        N.call('room', { op: mode, room: String(room) }).then(r => { if (!r || !r.ok) bad((r && r.why) || 'room'); }).catch(() => bad('room'));
      }),
      cancel: () => { const f = fail; done = fail = null; stop(); if (f) f(new Error('cancel')); }
    };
  }
  function near() {
    const p = P, mode = p.s === 'host' ? 'host' : 'join'; p.step = 'wait'; p.slow = false; paint();
    clearTimeout(p.tm); p.tm = setTimeout(() => { if (P === p) { p.slow = true; paint(); } }, 20000);
    const nr = (T.link || nativeRoom)(); p.nr = nr;
    nr.open(mode, p.code, s => { if (P !== p) return; p.step = s; paint(); }).then(link => {
      if (P !== p) { try { link.close(); } catch (e) {   } return; }
      clearTimeout(p.tm); p.nr = null; start(link, { host: mode === 'host', near: true });
    }).catch(() => { if (P !== p) return; clearTimeout(p.tm); p.step = 'fail'; p.nr = null; paint(); });
  }

  
  function call(b) {
    if (T.net) return Promise.resolve(T.net(b)).catch(() => ({ ok: false, why: 'net' }));
    const N = window.TengelNative; if (!N || typeof N.call !== 'function' || !window.__NATIVE) return Promise.resolve({ ok: false, why: 'none' });
    return Promise.resolve(N.call('server', { op: 'battle', b })).then(r => (r && r.ok && r.r && typeof r.r === 'object' ? r.r : { ok: false, why: (r && (r.why || (r.status ? 's' + r.status : ''))) || 'net' })).catch(() => ({ ok: false, why: 'net' }));
  }
  let hbOk = false;                                    
  async function netCheck() {
    if (netOk != null && (netOk || hbOk)) return netOk;
    if (T.net) return (netOk = true);
    const N = window.TengelNative; let ok = false;
    try { const r = N && window.__NATIVE ? await N.call('server', { op: 'info' }) : null; ok = !!(r && r.ok && r.bt); } catch (e) { ok = false; }
    return (netOk = ok);
  }
  async function ready(gen) {                          
    if (hbOk) return true; const r = await call({ op: 'v' }); if (!P || P.gen !== gen) return false;
    if (r && r.ok && r.hb === D.V) { hbOk = true; return true; }
    to('pick', { msg: r && r.ok ? (r.hb ? 'アプリかサーバーの版が違うよ。アプリを新しくしてね' : '今は馬バトルの通信対戦を使えないよ（準備中）') : why(r) }); return false;
  }
  const why = r => (r && (r.why === 'none' || r.why === 'nobattle') ? '今は通信対戦を使えないよ（準備中）' : 'サーバーにつながらなかったよ（通信を確かめてね）');
  async function quick() {
    to('go'); let g = P.gen, note = ''; if (!await ready(g)) return;
    
    for (let i = 0; i < 18 && A.pending(); i++) {
      P.text = '前の対戦の結果を確かめているよ…'; paint(); if (await recover()) note = `🎫 前の対戦で勝っていたよ！お世話トークン${TK}個チケットを1枚もらったよ`; if (!P || P.gen !== g) return;
      if (A.pending()) { await new Promise(r => setTimeout(r, T.every || EVERY)); if (!P || P.gen !== g) return; }
    }
    to('q', { note }); g = P.gen; const p = P;
    const tick = async () => {
      if (P !== p || p.gen !== g) return; const r = await call({ op: 'hq' }); if (P !== p || p.gen !== g) { if (r && r.ok && r.mid) call({ op: 'hx', mid: r.mid }); return; }
      if (r && r.ok && r.mid) return start(serverLink(r.mid), { quick: true, mid: r.mid });
      if (!r || !r.ok) { p.fails += 1; if (p.fails >= 4) return to('pick', { msg: why(r) }); }
      if (now() - p.t0 > Q_MS) { call({ op: 'hqx' }); return to('pick', { msg: '今は相手がいないみたい。少し経ってから試してね' }); }
      paint(); p.tm = setTimeout(tick, T.every || EVERY);
    };
    tick();
  }
  async function netRoom() {
    stopStep(); to('go'); let g = P.gen; if (!await ready(g)) return;
    const r = await call({ op: 'hrc' }); if (!P || P.gen !== g) { if (r && r.ok && r.code) call({ op: 'hrx', code: r.code }); return; }
    if (!r || !r.ok || !r.code) return to('pick', { msg: why(r) });
    to('rc', { code: String(r.code) }); g = P.gen; const p = P;
    const tick = async () => {
      if (P !== p || p.gen !== g) return; const w = await call({ op: 'hrw', code: p.code }); if (P !== p || p.gen !== g) return;
      if (w && w.ok && w.mid) return start(serverLink(w.mid), { mid: w.mid });
      if (w && w.why === 'gone') return to('pick', { msg: '番号が使えなくなったよ。もう一度作ってね' });
      if (!w || !w.ok) { p.fails += 1; if (p.fails >= 4) return to('pick', { msg: why(w) }); }
      if (now() - p.t0 > R_MS) { call({ op: 'hrx', code: p.code }); return to('pick', { msg: '10分たったので番号をしまったよ' }); }
      p.tm = setTimeout(tick, T.every || EVERY);
    };
    tick();
  }
  async function netJoin() {
    const code = P.code; to('go'); const g = P.gen; if (!await ready(g)) return;
    const r = await call({ op: 'hrj', code }); if (!P || P.gen !== g) { if (r && r.ok && r.mid) call({ op: 'hx', mid: r.mid }); return; }
    if (r && r.ok && r.mid) return start(serverLink(r.mid), { mid: r.mid });
    if (r && (r.why === 'none' || r.why === 'self' || r.why === 'code')) return to('rj', { msg: r.why === 'self' ? '自分で作った番号だよ' : 'その番号は見つからないよ。もう一度確かめてね' });
    to('pick', { msg: why(r) });
  }
  
  function serverLink(mid) {
    let k = 0, closed = false, tm = 0, failAt = 0, chain = Promise.resolve();
    const L = { onText: null, onLost: null, slow: false, send: t => { if (!closed) chain = chain.then(() => go({ op: 'hs', mid, m: t })); }, close: () => { closed = true; clearTimeout(tm); } };
    const lost = () => { closed = true; clearTimeout(tm); if (L.onLost) L.onLost(); };
    async function go(b) {
      const r = await call(Object.assign({}, b, { k })); if (closed) return;
      if (!r || r.ok !== true) { if (r && r.why === 'none') return lost(); if (!failAt) failAt = Date.now(); else if (Date.now() - failAt > 30000) lost(); return; }
      failAt = 0; for (const x of Array.isArray(r.m) ? r.m : []) { if (closed || !Array.isArray(x) || typeof x[0] !== 'number' || typeof x[1] !== 'string' || x[0] <= k) continue; k = x[0]; if (L.onText) L.onText(x[1]); }
    }
    async function loop() { if (closed) return; chain = chain.then(() => go({ op: 'hp', mid })); await chain; if (!closed) tm = setTimeout(loop, (T.every ? T.every / 2 : 900) * (L.slow ? 3 : 1)); }
    tm = setTimeout(loop, 0); return L;
  }

  
  
  function start(link, o) {
    const h = mine(), m = M = Object.assign({ link, name: h.name, foe: '相手の馬', cur: null, over: false, gone: false, again: false, foeAgain: false, tm: 0, dead: 0 }, o);
    const hear = t => { if (typeof t !== 'string' || t.length > 20000) return null; try { const x = JSON.parse(t); return x && typeof x === 'object' && !Array.isArray(x) && typeof x.t === 'string' ? x : null; } catch (e) { return null; } };
    if (o.host) {                                      
      const S = RM.fresh('n' + Math.floor(Math.random() * 1e9).toString(36) + Date.now().toString(36), true), rng = Math.random;
      const send = (j, x) => { if (j === 0) setTimeout(() => { if (M === m) event(m, x); }, 0); else link.send(JSON.stringify(x)); };
      m.send = x => { RM.on(S, 0, x, Date.now(), rng, send); };
      link.onText = t => { const x = hear(t); if (!x || M !== m) return; if (x.t === 'hello') event(m, x); else RM.on(S, 1, x, Date.now(), rng, send); };      
      m.tm = setInterval(() => RM.tick(S, Date.now(), send), 500);
      link.onLost = () => { if (M !== m) return; if (S.st === 'run') RM.leave(S, 1, Date.now(), send); lost(m); };
    } else {
      m.send = x => link.send(JSON.stringify(x));
      link.onText = t => { const x = hear(t); if (x && M === m) event(m, x); };
      link.onLost = () => { if (M === m) lost(m); };
    }
    to('go', { text: '相手とつないでいるよ…' }); A.se('join');
    m.dead = setTimeout(() => { if (M === m && !m.cur) fail(m, '相手とつながらなかったよ'); }, 35000);
    m.send({ t: 'in', v: D.V, g: 'hb', p: { name: o.near ? h.name : undefined, coat: h.coat, bond: h.bond, training: h.training, meters: h.meters.slice() } });
  }
  function event(m, x) {
    const c = m.cur, same = c && x.g === c.g;
    if (x.t === 'hello') { fail(m, 'カードバトルの部屋とつながったよ。友達も「馬バトル」の部屋に入っているか確かめてね'); return; }
    if (x.t === 'up') {
      if (!D.good(x.E) || (x.me !== 0 && x.me !== 1) || !Number.isInteger(x.g) || (c && x.g <= c.g)) { fail(m, 'うまくつながらなかったよ'); return; }
      clearTimeout(m.dead); raceEnd(); m.cur = { g: x.g, E: x.E, me: x.me, lk: false, win: null, rank: 0, foeRank: 0, gift: false, out: [] }; m.again = m.foeAgain = m.gone = false; if (m.link) m.link.slow = false;
      if (m.near) { const q = x.E.ps[1 - x.me], W = window.FriendCore; if (W && W.ngName(q.name)) q.name = '友達の馬'; m.foe = q.name; }      
      to('vs'); const p = P; p.tm = setTimeout(() => { if (P === p) raceOpen(); }, T.vs || 6000); return;
    }
    if (x.t === 'ver') { fail(m, 'アプリの版が違うよ。2人とも新しくしてね'); return; }
    if (x.t === 'ag') { m.foeAgain = true; if (P && P.s === 'end') paint(); return; }
    if (x.t === 'bye') {
      m.gone = true;
      if (c && c.lk) { if (P && P.s === 'end') { P.msg = P.msg || '相手は帰ったよ。また遊ぼうね'; m.again = false; paint(); } return; }      
      if (c && c.go) { toRace('solo', {}); return; }
      fail(m, c ? '相手がやめたので、このバトルはなしになったよ' : '相手とつながらなかったよ'); return;
    }
    if (!same) return;
    if (x.t === 'opr') toRace('foeready', {});
    else if (x.t === 'go') { c.go = true; if (m.quick) A.pend({ mid: m.mid, g: c.g }); toRace('go', { in: Math.max(0, Math.min(6000, +x.in || 0)) }); }
    else if (x.t === 'opc') toRace('foecheer', { stage: x.s });
    else if (x.t === 'lk') {
      const us = [0, 1].map(i => D.stages(x.us && x.us[i])); c.lk = true; c.win = (x.win === 0 || x.win === 1 ? x.win : D.final(c.E, us).win) === c.me;
      if (m.quick) A.pend({ mid: m.mid, g: c.g, win: c.win }); toRace('lock', { us });
      if (m.link) { if (m.quick) { const l = m.link; m.link = null; setTimeout(() => { try { l.close(); } catch (e) {   } }, 0); } else m.link.slow = true; }      
    }
  }
  function lost(m) {                                   
    const c = m.cur; m.gone = true; if (m.link) m.link = null;
    if (c && c.lk) { if (P && P.s === 'end') { m.again = false; paint(); } return; }
    if (c && c.go && F) { toRace('solo', {}); return; }
    fail(m, 'つながりが切れたよ');
  }
  function fail(m, msg) { if (M !== m) return; endMatch(true); raceEnd(); askEnd(); if (P) to('pick', { msg }); }
  function endMatch(bye) {
    const m = M; if (!m) return; M = null; clearInterval(m.tm); clearTimeout(m.dead);
    if (bye && m.link) { try { m.send({ t: 'bye' }); } catch (e) {   } }
    const l = m.link; if (l) setTimeout(() => { try { l.close(); } catch (e) {   } }, 400);
  }

  
  function raceOpen() {
    const m = M; if (!m || !m.cur || F || !P || P.s !== 'vs') return; clearTimeout(P.tm); to('race'); const c = m.cur;
    const el = document.createElement('div'); el.id = 'tcdRace'; const f = document.createElement('iframe'); f.title = '馬バトルのレース'; f.setAttribute('allow', 'autoplay');
    const R = F = { el, f, c, m, sent: false, done: false, tm: 0 };
    R.on = e => {
      const d = e.data; if (e.source !== f.contentWindow || !d || typeof d !== 'object' || !d.tengelRace) return; const k = d.tengelRace;
      if (k === 'ready') {
        if (R.sent) return; R.sent = true; clearTimeout(R.tm); const p = c.E.ps[c.me];
        f.contentWindow.postMessage({ tengelRace: 'entry', entry: { protocol: 1, raceId: c.E.id, profile: { horseId: 'h', name: m.name, coat: p.coat, bond: p.bond, training: p.training, meters: p.meters }, duel: { E: c.E, me: c.me, mine: m.name, foe: m.foe } } }, '*');
        c.out.splice(0).forEach(x => f.contentWindow.postMessage(x, '*'));
      } else if (k === 'bad') fail(m, 'レースを読み込めなかったよ');
      else if (d.raceId !== c.E.id) return;
      else if (k === 'ready2') m.send({ t: 'rd', g: c.g });
      else if (k === 'cheer') m.send({ t: 'ch', g: c.g, s: d.stage });
      else if (k === 'close') m.send({ t: 'cl', g: c.g, s: D.stages(d.stages) });
      else if (k === 'result') { R.done = true; c.rank = d.rank | 0; c.foeRank = d.foeRank | 0; if (c.win == null && !m.quick && !m.mid) c.win = !!d.won; f.contentWindow.postMessage({ tengelRace: 'ack', raceId: c.E.id }, '*'); }
      else if (k === 'exit') { A.se('button'); finish(); }
    };
    window.addEventListener('message', R.on); R.tm = setTimeout(() => { if (F === R) fail(m, 'レースを読み込めなかったよ'); }, 20000);
    A.bgm(true); f.src = AP('tc_race.html'); el.appendChild(f); (A.box ? A.box() : A.ov()).appendChild(el);      
  }
  function toRace(k, o) { const c = M && M.cur; if (!c) return; const x = Object.assign({ tengelRace: k, raceId: c.E.id }, o); if (F && F.sent) F.f.contentWindow.postMessage(x, '*'); else c.out.push(x); }
  function raceEnd() {
    const R = F; if (!R) return; F = null; clearTimeout(R.tm); window.removeEventListener('message', R.on);
    try { const q = R.f.contentWindow.tengerSound; if (q) q.dispose(); } catch (e) {   } try { R.f.src = 'about:blank'; } catch (e) {   } R.el.remove(); if (A.bgm) A.bgm(false);
  }
  function finish() {                                  
    const m = M, R = F; askEnd(); raceEnd(); if (!m || !m.cur || !R) return; const c = m.cur;
    if (!c.told) { c.told = true; if (c.win != null) A.count(c.win); if (m.quick && c.win && c.lk) c.gift = A.win(m.mid + '-' + c.g); if (m.quick && c.lk) A.pend(null); if (c.win) A.se('win'); }
    to('end', { msg: m.gone && c.lk ? '相手は帰ったよ。また遊ぼうね' : '' });
  }
  
  let askEl = null;
  function ask() {
    if (askEl) { askEnd(); return; } const q = askEl = document.createElement('div'); q.id = 'tcdAsk'; q.setAttribute('role', 'dialog');
    q.innerHTML = '<div><p style="margin:0 0 12px;font:700 15px/1.6 \'BIZ UDPGothic\',\'Hiragino Sans\',sans-serif;color:#4a2f18">バトルをやめて戻る？</p><p style="margin:0 0 14px;font:400 12.5px/1.6 \'BIZ UDPGothic\',\'Hiragino Sans\',sans-serif;color:#7a5a3a">レースが始まった後にやめても、結果はそのまま決まるよ</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:9px"><button type="button" data-a="n" style="min-height:44px;border-radius:12px;border:2px solid #d9b77c;background:#fffdf7;color:#7a4520;font:700 15px/1 \'BIZ UDPGothic\',sans-serif">続ける</button><button type="button" data-a="y" style="min-height:44px;border-radius:12px;border:0;background:#c2456f;color:#fff;font:700 15px/1 \'BIZ UDPGothic\',sans-serif">やめる</button></div></div>';
    for (const e of ['pointerdown', 'pointermove', 'pointerup']) q.addEventListener(e, x => x.stopPropagation());
    q.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-a]'); if (!b) return; A.se('button'); askEnd(); if (b.dataset.a === 'y') { endMatch(true); raceEnd(); if (P) to('pick', { msg: 'バトルをやめたよ' }); } });
    A.ov().appendChild(q);
  }
  function askEnd() { if (askEl) { askEl.remove(); askEl = null; } }

  
  let recBusy = false;
  async function recover() {
    const p = A.pending(); if (!p || recBusy || (M && M.mid === p.mid)) return false; recBusy = true;
    try {
      let win = typeof p.win === 'boolean' ? p.win : null;
      if (win == null) {
        if (!await netCheck()) return false; const r = await call({ op: 'hr', mid: p.mid });
        if (r && r.ok) { const v = Array.isArray(r.rs) ? r.rs[p.g - 1] : null; if (v !== 'win' && v !== 'lose') { if (!r.done && r.st === 'run') return false; A.pend(null); return false; } win = v === 'win'; }
        else if (r && r.why === 'none') { A.pend(null); return false; } else return false;
      }
      if (A.pending() !== p) return false; A.count(win); const got = win ? A.win(p.mid + '-' + p.g) : false; A.pend(null); return got;
    } finally { recBusy = false; }
  }
  T.solo = (link, quick) => { stopStep(); start(link, { host: true, near: !quick, quick: !!quick, mid: 'solo' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36) }); };      
  function sndRefresh() { try { const q = F && F.f.contentWindow.tengerSound; if (q) q.refresh(); } catch (e) {   } }      
  T.nativeRoom = nativeRoom;                           
  return { init: a => { A = a; }, open, close, isOpen, back, recover, sndRefresh, raceOn: () => !!F, TK, D, _t: T, get _p() { return P; }, get _m() { return M; }, get _f() { return F; } };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = TCDuel;

;






const TCApp = (() => {
  const W = 1052, H = 1657;
  const SK = 'tengel.tc';
  const COLORS = ['brown', 'madara', 'black', 'white', 'hada'];
  const COLOR_JA = { brown: 'ブラウン', madara: 'まだら', black: 'ブラック', white: 'ホワイト', hada: '肌色' };
  
  
  
  
  const TOKEN_MIN = 8, TOKEN_STEP = 5, TOKEN_MAX = 25;
  const TICK = 120;                                   
  
  
  
  
  
  
  
  const RESET_CARES = 5, RESET_MIN = 5;               
  const VISIT_MIN = 30;                               
  
  
  
  
  const VISIT_DRAWS = { maboroshi: 10, kamisama: 5 };
  const CAP_WAIT = 2.6;                               
  
  
  const TRASH_MIN = 15, TRASH_N = 5, TRASH_W = [0.33, 0.38, 0.54, 0.52];      
  const HIGH_N = 5, HIGH_X = 4;                       
  const P_POOP = 1 / 7, P_GOLD = 1 / 20, P_HIGH = 1 / 50, P_MAB = 1 / 245, P_KAMI = 1 / 399;
  
  
  
  
  
  
  
  
  
  
  
  
  const ZONE = { d: 1069, d0: 969, start: 1000, add: 2000, rate: 0.6, max: 12 };
  const zoneV = n => ZONE.start + ZONE.add * Math.max(0, Math.min(ZONE.max, Math.round(+n) || 0));      
  const zoneRoll = () => { let n = 0; while (n < ZONE.max && Math.random() < ZONE.rate) n++; return n; };
  
  
  
  
  
  const GEKI = { d: 299999, v: 40000 };
  const PRIZES = [                                    
    [1 / GEKI.d, { k: 'gk' }],
    [1 / ZONE.d, { k: 'zn' }],
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    [1 / 970, { k: 'tk' }], [1 / 749, { k: 'rt', tier: 'kamisama' }], [1 / 669, { k: 'ct' }], [1 / 595, { k: 'rt', tier: 'maboroshi' }], [1 / 475, { k: 'rt', tier: 'normal' }],
    
    
    
    [1 / 121, { k: 'pt', v: 300 }], [1 / 99, { k: 'pt', v: 200 }], [1 / 95, { k: 'pt', v: 100 }],
    
    [1 / 55, { k: 'pt', v: 50 }], [1 / 25, { k: 'pt', v: 20 }], [1 / 15, { k: 'pt', v: 10 }]];
  
  const PRIZES_HIGH = [[1 / GEKI.d, { k: 'gk' }], [1 / ZONE.d0, { k: 'zn' }],
    [1 / 870, { k: 'tk' }], [1 / 649, { k: 'rt', tier: 'kamisama' }], [1 / 495, { k: 'rt', tier: 'maboroshi' }], [1 / 375, { k: 'rt', tier: 'normal' }]]
    .concat(PRIZES.filter(([, z]) => z.k === 'pt'));
  const RT = { normal: [800, 1600], maboroshi: [1600, 3200], kamisama: [3200, 6400] };
  
  
  
  const PRIZES_VISIT = {
    maboroshi: [[1 / GEKI.d, { k: 'gk' }], [1 / ZONE.d0, { k: 'zn' }], [1 / 60, { k: 'rt', tier: 'maboroshi', v: [3200, 6400] }], [1 / 30, { k: 'rt', tier: 'maboroshi', v: [1600, 3200] }], [1 / 15, { k: 'rt', tier: 'maboroshi', v: [800, 1600] }]],
    kamisama: [[1 / GEKI.d, { k: 'gk' }], [1 / ZONE.d0, { k: 'zn' }], [1 / 32, { k: 'rt', tier: 'kamisama', v: [10000, 20000] }], [1 / 16, { k: 'rt', tier: 'kamisama', v: [5000, 10000] }], [1 / 8, { k: 'rt', tier: 'kamisama', v: [2000, 4000] }]] };
  const AP = p => String(p).split('/').pop();         
  window.TC_ASSET = AP;

  
  
  
  const wallNow = () => { try { const c = window.TengelClock; if (c && typeof c.now === 'function') { const t = +c.now(); if (isFinite(t) && t > 0) return t; } } catch (e) {   } return Date.now(); };
  const DEF = () => ({ v: 1, color: 0, cares: 0, total: 0, stock: 5, stockAt: wallNow(), heart: 0, high: 0, hauto: wallNow(), tickets: 0, fav: null, poops: [], trash: [], trashAt: 0, visit: null, rs: { n: 0, at: 0, el: 0 }, snd: true, gen: 1, bulk: false, push: false, buy: null, dp: null, farm: '', lv: 0, hn: '', gv: GV,
    run: TCRun.fresh(), tr: 0, trAt: wallNow(), last: '', race: null, rw: { n: 0, win: 0, pts: 0 } });      
  
  function hbClean(h) {
    h = h && typeof h === 'object' ? h : {}; const n = v => Math.max(0, Math.min(99999, Math.round(+v || 0))), p = h.pend;
    return { tk: Math.min(999, n(h.tk)), win: n(h.win), lose: n(h.lose), pend: p && /^[A-Za-z0-9]{12,40}$/.test(String(p.mid)) && p.g > 0 ? { mid: String(p.mid), g: Math.round(+p.g), win: typeof p.win === 'boolean' ? p.win : null } : null, got: (Array.isArray(h.got) ? h.got : []).filter(x => typeof x === 'string').slice(-60) };
  }
  let st = null, dirty = false, saveAt = 0;
  function load() {
    let raw = null;
    try { const s = JSON.parse(localStorage.getItem(SK) || 'null'); raw = s && s.v === 1 ? s : null; st = Object.assign(DEF(), raw || {}); } catch (e) { st = DEF(); }
    if (!raw) raw = { lv: 0 };      
    const r = st.rs; st.rs = r && typeof r === 'object' ? { n: Math.max(0, Math.round(+r.n || 0)), at: Math.max(0, +r.at || 0), el: Math.max(0, +r.el || 0) } : { n: 0, at: 0, el: 0 };
    st.trash = (Array.isArray(st.trash) ? st.trash : []).filter(q => q && isFinite(q.x) && isFinite(q.y)).slice(0, 8).map(q => ({ x: Math.round(q.x), y: Math.round(q.y), sd: (+q.sd || 0) >>> 0 }));
    st.trashAt = Math.max(0, +st.trashAt || 0);
    delete st.heartAt;      
    if (!(+st.hauto > 0)) st.hauto = wallNow(); else st.hauto = +st.hauto;      
    st.farm = farmClean(st.farm);
    
    if (!('lv' in (raw || {}))) { st.cares = growMove(Math.min(299, +st.cares || 0), 0); st.lv = lvOf(st.cares); st.gv = GV; dirty = true; }      
    else if (raw.gv !== GV && raw.v === 1) { st.cares = growMove(st.cares, raw.gv === 2 ? 2 : 1); st.gv = GV; dirty = true; }
    st.cares = Math.max(0, Math.round(+st.cares || 0)); st.lv = Math.max(0, Math.min(lvOf(st.cares), Math.round(+st.lv || 0)));
    st.hn = hnClean(st.hn);
    
    st.run = TCRun.clean(st.run, st.cares); st.tr = Math.max(0, Math.min(10, Math.round(+st.tr || 0))); if (!(+st.trAt > 0)) st.trAt = wallNow(); else st.trAt = +st.trAt;
    st.last = st.last in TCRun.KIND ? st.last : ''; if (!TCRun.good(st.race)) st.race = null;
    st.hb = hbClean(st.hb);
    { const w = st.rw && typeof st.rw === 'object' ? st.rw : {}; st.rw = { n: Math.max(0, Math.round(+w.n || 0)), win: Math.max(0, Math.round(+w.win || 0)), pts: Math.max(0, Math.round(+w.pts || 0)) }; }
  }
  function save() { dirty = false; try { localStorage.setItem(SK, JSON.stringify(st)); } catch (e) { } }
  const touch = () => { dirty = true; };
  
  
  
  
  
  
  
  
  
  
  const FARM_DEF = 'テンゲル牧場', FARM_MAX = 12;
  const SIGN = { ar: 2036 / 334, max: 280, vw: 0.7, pad: 6, fs: 0.56 };      
  function farmClean(v, cut, max) {
    let t = String(v == null ? '' : v); max = max || FARM_MAX;
    try { t = t.normalize('NFC'); } catch (e) {   }
    t = t.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim();      
    if (cut !== false) { const a = Array.from(t); if (a.length > max) t = a.slice(0, max).join('').trim(); }
    return t;
  }
  const farmName = () => (st && st.farm) || FARM_DEF;
  
  
  
  
  
  
  
  
  const HN_DEF = 'テンゲルのお馬さん', HN_MAX = 12, VNAME = { kamisama: '神様馬', maboroshi: '幻の馬' };
  const hnClean = v => farmClean(v, true, HN_MAX);
  const horseName = () => (st && st.visit ? VNAME[st.visit.kind] || HN_DEF : (st && st.hn) || HN_DEF);
  const TKO = () => (window.TengelPoints && window.TengelPoints.TICKET_OFF) || 50;      
  const TKP = () => ((window.TengelPoints && window.TengelPoints.TICKET_POINTS) || 7000).toLocaleString('ja-JP');      
  const note = m => { try { const t = document.getElementById('toast'); if (t) { t.textContent = m; t.hidden = false; clearTimeout(t._tc); t._tc = setTimeout(() => { t.hidden = true; }, 4200); } } catch (e) {   } };      
  
  
  
  
  
  
  
  
  
  
  
  
  
  const GROW_STEP = [50, 50, 50, 50, 50, 400], GV = 3, GROW_OLD = [[50, 50, 50, 50, 50, 50], [75, 75, 75, 75, 75, 75], [50, 75, 150, 225, 225, 150]], GROW_AT = GROW_STEP.map((_, i) => GROW_STEP.slice(0, i + 1).reduce((a, b) => a + b, 0)), LV_N = 6, SWITCH_AT = GROW_AT[LV_N - 1], SCALES = [0.6, 0.7, 0.8, 0.88, 0.94, 1.0];
  const lvOf = c => Math.min(LV_N - 1, GROW_AT.filter(n => (+c || 0) >= n).length);      
  const growMove = (c, v) => {                                                           
    c = Math.max(0, +c || 0); let a = 0, b = 0;
    for (let i = 0; i < LV_N; i++) { const q = GROW_OLD[v][i]; if (c < a + q) return b + Math.floor((c - a) / q * GROW_STEP[i]); a += q; b += GROW_STEP[i]; }
    return SWITCH_AT + Math.round(c - a);
  };
  const stageL = l => Math.min(Math.max(0, l | 0), 4) + 1;                                
  const scaleL = l => SCALES[Math.max(0, Math.min(LV_N - 1, l | 0))];                      
  function tod(d) { const h = (d || new Date()).getHours(); return h >= 7 && h < 16 ? 'morning' : h >= 16 && h < 19 ? 'evening' : 'night'; }
  function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  
  
  
  
  
  
  
  function tnow() {
    const n = wallNow(), s0 = +st.seen || 0;
    if (n > s0) { st.seen = n; if (n > (tnow.saved || 0) + 60000) { tnow.saved = n; touch(); } }
    return Math.max(n, s0);
  }
  function accrue(now) {                              
    if (st.stock >= TOKEN_MAX) { st.stockAt = now; return 0; }
    const n = Math.floor((now - st.stockAt) / (TOKEN_MIN * 60000)); if (n <= 0) return 0;
    const add = Math.min(n * TOKEN_STEP, TOKEN_MAX - st.stock); st.stock += add; st.stockAt = st.stock >= TOKEN_MAX ? now : st.stockAt + n * TOKEN_MIN * 60000; touch(); return add;      
  }

  
  
  
  function heartAccrue(now) {
    const R = TCCare.RULE, ms = R.autoEvery * 1000, h = Math.max(0, +st.heart || 0);
    if (h >= R.autoMax) { st.hauto = now; return 0; }
    const n = Math.floor((now - st.hauto) / ms); if (n <= 0) return 0;
    const add = Math.min(n * R.autoGive, R.autoMax - h); st.heart = h + add; st.hauto = st.heart >= R.autoMax ? now : st.hauto + n * ms; touch(); return add;      
  }

  
  function trAccrue(now) {
    const R = TCCare.RULE.tr, ms = R.autoEvery * 1000, h = Math.max(0, +st.tr || 0);
    if (!runOpen() || h >= R.autoMax) { st.trAt = now; return 0; }
    const n = Math.floor((now - st.trAt) / ms); if (n <= 0) return 0;
    const add = Math.min(n * R.autoGive, R.autoMax - h); st.tr = h + add; st.trAt = st.tr >= R.autoMax ? now : st.trAt + n * ms; touch(); return add;
  }

  
  const SND = (() => {
    let ac = null, master = null, bed = null, want = null, on = true;
    
    
    
    
    
    
    let downAt = 0, askAt = -1e9;
    const live = () => !!ac && (ac.state === 'running' || performance.now() - askAt < 700);
    function watchState(c) {
      downAt = c.state === 'running' ? 0 : performance.now();
      try {
        c.addEventListener('statechange', () => {
          if (c !== ac || !master) return;
          if (c.state !== 'running') { if (!downAt) downAt = performance.now(); return; }
          const was = downAt; downAt = 0;
          if (!was || performance.now() - was < 250) return;
          try { const n = c.currentTime; master.gain.cancelScheduledValues(n); master.gain.setValueAtTime(0, n); master.gain.linearRampToValueAtTime(on ? 1 : 0, n + 0.4); } catch (e) { }
        });
      } catch (e) { }
    }
    const cache = {};
    const AMB = { morning: 'tc_amb_morning.m4a', evening: 'tc_amb_evening.m4a', night: 'tc_amb_night.m4a', abyss: 'tc_bgm_abyss.m4a', divine: 'tc_bgm_divine3.m4a', roulette: 'tc_bgm_roulette.m4a' };
    
    
    
    
    
    
    
    
    
    
    
    
    
    const AMB_OLD = { divine: 'tc_bgm_divine2.m4a' };
    const LOOPS = { roulette: { pre: 0.5, len: 8 * 4 * 60 / 132 }, divine: { pre: 0.5, len: 60 } };
    const LOOPS_OLD = { divine: { pre: 0.5, len: 32 * 4 * 60 / 156 } };
    let hold = null, aim = null;
    function buf(f) { if (!cache[f]) cache[f] = fetch(AP(f)).then(r => { if (!r.ok) throw new Error('no ' + f); return r.arrayBuffer(); }).then(b => new Promise((ok, ng) => { const q = ac.decodeAudioData(b, ok, ng); if (q && q.catch) q.catch(() => { }); })); return cache[f]; }
    
    
    let quietT = 0;
    function lvl() { if (!master) return; try { const n = ac.currentTime; master.gain.cancelScheduledValues(n); master.gain.setValueAtTime(on ? 1 : 0, n); } catch (e) { master.gain.value = on ? 1 : 0; } }
    
    function unlock() { try { if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); master = ac.createGain(); master.gain.value = on ? 1 : 0; master.connect(ac.destination); watchState(ac); } clearTimeout(quietT); quietT = 0; lvl(); if (ac.state !== 'running' && ac.state !== 'closed') { askAt = performance.now(); const q = ac.resume(); if (q && q.catch) q.catch(() => { }); } } catch (e) { } }
    
    
    function rebuild() {
      const o = ac, name = aim;
      if (bed) { try { bed.s.stop(); } catch (e) { } }
      ac = null; master = null; bed = null;
      for (const k of Object.keys(cache)) delete cache[k];
      try { if (o && o.close) { const q = o.close(); if (q && q.catch) q.catch(() => { }); } } catch (e) { }
      unlock();
      if (name) { aim = null; swap(name, 0, 0.6).catch(() => { }); }
      TCRun.sndRefresh(); TCDuel.sndRefresh();         
    }
    
    async function swap(name, fout, fin) {
      aim = name || ''; if (!ac) return; if (bed && bed.name === aim) return;
      const old = bed; bed = null;
      if (old) { try { const n = ac.currentTime; old.g.gain.cancelScheduledValues(n); old.g.gain.setValueAtTime(old.g.gain.value, n); old.g.gain.linearRampToValueAtTime(0, n + fout); old.s.stop(n + fout + 0.1); } catch (e) { } }
      const f = AMB[aim]; if (!f) return; let b, fb = false;
      try { b = await buf(f); } catch (e) { if (!AMB_OLD[aim]) return; try { b = await buf(AMB_OLD[aim]); fb = true; } catch (e2) { return; } }
      if (aim !== (name || '') || (bed && bed.name === aim)) return;
      const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
      const L = fb ? LOOPS_OLD[aim] : LOOPS[aim]; let off = 0;
      if (L && b.duration >= L.len + L.pre) { s.loopStart = L.pre / 2; s.loopEnd = L.pre / 2 + L.len; off = L.pre; }      
      const g = ac.createGain(); g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(1, ac.currentTime + fin);
      s.connect(g); g.connect(master); s.start(0, off); bed = { s, g, name: aim };
    }
    async function field(name) { want = name; if (hold != null) return; await swap(name, 2, LOOPS[name] ? 0.15 : 2); }      
    
    async function bgm(name) {
      hold = name == null ? null : String(name);
      if (hold == null) await swap(want, 0.5, 1.5); else if (hold === '') await swap('', 0.08, 0); else await swap(hold, 0.3, 0.12);
    }
    async function se(name, gain, at) {
      if (!ac || !on || !live() || nameIsOpen()) return; let b; try { b = await buf(name); } catch (e) { return; }      
      if (!live()) return;
      try { const s = ac.createBufferSource(); s.buffer = b; const g = ac.createGain(); g.gain.value = gain == null ? 1 : gain; s.connect(g); g.connect(master); s.start(ac.currentTime + Math.max(0, at || 0)); s.tcG = g; return s; } catch (e) { }
    }
    
    function fade(s, sec) { try { const n = ac.currentTime, g = s.tcG; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(g.gain.value, n); g.gain.linearRampToValueAtTime(0, n + sec); s.stop(n + sec + 0.03); } catch (e) {   } }
    
    
    const STOP_F = 0.15;
    function stopAll() {
      const old = bed; bed = null; want = null; hold = null; aim = null;
      if (!ac) return;
      try { const n = ac.currentTime; master.gain.cancelScheduledValues(n); master.gain.setValueAtTime(master.gain.value, n); master.gain.linearRampToValueAtTime(0, n + STOP_F); if (old) old.s.stop(n + STOP_F + 0.05); } catch (e) { try { if (old) old.s.stop(); } catch (x) { } }
      clearTimeout(quietT);
      quietT = setTimeout(() => { quietT = 0; if (ac && ac.state === 'running' && !bed) { try { const q = ac.suspend(); if (q && q.catch) q.catch(() => { }); } catch (e) { } } }, 300);
    }
    function setOn(v) { on = !!v; lvl(); }
    function preload(list) { if (!ac) return; list.forEach(f => buf(f).catch(() => { })); }
    return { unlock, rebuild, field, bgm, se, fade, stopAll, setOn, preload, get ac() { return ac; }, get out() { return master; }, get bed() { return bed ? bed.name : null; }, get hold() { return hold; }, get loop() { return bed ? [bed.s.loopStart, bed.s.loopEnd] : null; }, LOOPS };      
  })();
  
  window.TCRaceAudio = { get ctx() { return SND.ac; }, get out() { return SND.out; }, wake() { SND.unlock(); } };
  
  const SE_VAR = { slot: e => 'slot_' + Math.max(1, Math.min(10, e.n || 1)), bite: e => 'bite_' + (e.kind === 'apple' ? 'apple' : 'carrot'), banin: e => 'banin_' + (e.kind === 'maboroshi' ? 'maboroshi' : 'kamisama') };
  const SE_SKIP = { ready2: 'ready', zoomout: 'zoomin', feedstart: null, callcool: null, unlock: 'piron', pushin: 'stock', nolot: null };      
  function onCareEvent(e) {
    if (e.k === 'care') { st.last = e.kind; st.run.use = 0; touch(); return; }      
    
    
    if (e.k === 'token') { st.cares += 1; st.total = (st.total || 0) + 1; st.rs.n = (st.rs.n || 0) + 1; if (TCCare.on) st.stock = TCCare.S.stock; TCRun.care(st.run, st.cares, st.last); touch(); save(); }      
    if (e.mute) return;                                
    let nm = SE_VAR[e.k] ? SE_VAR[e.k](e) : (e.k in SE_SKIP ? SE_SKIP[e.k] : e.k);
    if (!nm) return;
    const lag = Math.max(0, e.t - clock());
    SND.se('tc_se_' + nm + '.m4a', 1, lag);
  }

  
  let ov = null, stage = null, cvGL = null, cvOv = null, cvTop = null, cvFx = null, field = null, gl = null, built = false;
  let HO = null, BR = null, horseKey = '', raf = 0, running = false, tBase = 0, lastT = null, lastDraw = 0, nextTick = 0, later = [], busy = false;
  let buying = false;                                 
  
  
  
  
  let mustDraw = 0, hidN = 0;
  const clock = () => (performance.now() - tBase) / 1000 + 1.5;
  
  try { if (window.TengelAudioWake) window.TengelAudioWake.watch(() => SND.ac, () => running, () => SND.rebuild(), 'tc'); } catch (e) {   }
  const css = `
#tcOv{position:fixed;inset:0;z-index:90;display:none;flex-direction:column;align-items:center;background:#2a1d12;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);-webkit-user-select:none;user-select:none;touch-action:none;font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif}
#tcOv.on{display:flex}
#tcOv .tch{width:100%;max-width:560px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:6px 10px;height:58px;flex:none}
#tcOv .tcbk{flex:none;height:40px;padding:0 12px;border-radius:20px;border:2px solid #d9b77c;background:#fff8ec;color:#7a4520;font:700 15px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;display:flex;align-items:center;gap:4px}
#tcOv .tcsp{flex:1 1 auto}
#tcOv .tcst .tcpl{position:absolute;right:2.47%;top:9.1%;width:25%;border:0;padding:0;margin:0;background:none;-webkit-tap-highlight-color:transparent;transition:transform .12s}
#tcOv .tcst .tcpl:active{transform:scale(.94)}
#tcOv .tcpl img{display:block;width:100%;height:auto;pointer-events:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}
#tcOv .tcsd{flex:none;width:40px;height:40px;border-radius:50%;border:2px solid #d9b77c;background:#fff8ec;font-size:18px;line-height:1;padding:0}
#tcOv .tctk{flex:none;height:30px;padding:0 9px;border-radius:15px;background:#fff4d6;border:2px solid #e2c48e;color:#8a5a12;font:700 13px/26px "BIZ UDPGothic",sans-serif;white-space:nowrap}
#tcOv .tcwr{position:relative;flex:1 1 auto;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden}
#tcOv .tcbg{position:absolute;inset:-24px;background:#2a1d12 center/cover no-repeat;filter:blur(16px) brightness(.62) saturate(1.1);transform:scale(1.06)}
#tcOv .tcnm{position:absolute;left:50%;top:0;z-index:2;width:270px;height:44px;transform:translateX(-50%);border:0;padding:0;margin:0;background:none;-webkit-tap-highlight-color:transparent;cursor:pointer;transition:transform .12s}
#tcOv .tcnm:active{transform:translateX(-50%) scale(.96)}
#tcOv .tcnm img{position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none}
#tcOv .tcnmt{position:absolute;left:8.94%;width:82.51%;top:14.37%;height:67.07%;display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;pointer-events:none}
#tcOv .tcnmi{display:block;font-family:"Hiragino Mincho ProN","Hiragino Mincho Pro","YuMincho","Yu Mincho","Noto Serif JP","Noto Serif CJK JP",serif;font-weight:700;font-size:24px;line-height:1.1;letter-spacing:.06em;text-indent:.06em;color:#4a250c;text-shadow:0 1px 0 rgba(255,241,214,.8),0 -1px 0 rgba(96,44,8,.25)}
#tcnmd{position:absolute;inset:0;z-index:60;display:none;align-items:flex-start;justify-content:center;box-sizing:border-box;padding-top:calc(env(safe-area-inset-top) + 72px);touch-action:manipulation;font-family:"BIZ UDPGothic","Hiragino Sans",sans-serif}
#tcnmd.on{display:flex}
#tcnmd .nbk{position:absolute;inset:0;background:rgba(30,18,6,.55)}
#tcnmd .nsh{position:relative;width:calc(100% - 28px);max-width:380px;background:#fff8ec;border-radius:18px;box-shadow:0 6px 18px rgba(0,0,0,.35);overflow:hidden}
#tcnmd .nhd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px 6px 14px;background:linear-gradient(#f6e3bf,#efd6a8);border-bottom:2px solid #e2c48e}
#tcnmd .nhd b{font-size:16px;color:#6b3f1d;letter-spacing:.03em}
#tcnmd .nx{flex:none;width:34px;height:34px;border-radius:50%;background:#fff8ec;border:2px solid #d9b77c;color:#8a5a2a;font:400 17px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;padding:0}
#tcnmd .nbd{padding:11px 14px 14px}
#tcnmd .nhint{margin:0 0 8px;font-size:13px;line-height:1.5;color:#7a5a3a}
#tcnmd .nin{display:block;width:100%;box-sizing:border-box;height:48px;border-radius:12px;border:2px solid #d9b77c;background:#fffdf7;padding:0 12px;margin:0;font:700 20px/1.2 "Hiragino Mincho ProN","Hiragino Mincho Pro","YuMincho","Yu Mincho","Noto Serif JP","Noto Serif CJK JP",serif;color:#4a250c;-webkit-user-select:text;user-select:text;touch-action:manipulation;-webkit-appearance:none;appearance:none}
#tcnmd .nin:focus{outline:none;border-color:#c2456f}
#tcnmd .ncnt{min-height:17px;margin:4px 2px 0;font-size:12px;line-height:17px;color:#9a7a55;text-align:right}
#tcnmd .ncnt.ng{color:#b0445f;font-weight:700}
#tcnmd .nrw{display:flex;align-items:center;justify-content:space-between;gap:8px}
#tcnmd .ndef{display:inline-block;margin:2px 0 0;padding:4px 2px;border:0;background:none;color:#8a5a2a;font:700 12.5px/1.4 "BIZ UDPGothic","Hiragino Sans",sans-serif;text-decoration:underline;-webkit-tap-highlight-color:transparent}
#tcnmd .nbtn{display:flex;gap:8px;margin-top:10px}
#tcnmd .nb{flex:1 1 0;min-width:0;height:42px;border-radius:21px;border:0;padding:0 10px;font:700 15px/1 "BIZ UDPGothic","Hiragino Sans",sans-serif;white-space:nowrap;-webkit-tap-highlight-color:transparent}
#tcnmd .nb.go{background:#3f9f5a;color:#fff;box-shadow:0 3px 0 #2c7240}
#tcnmd .nb.go:active{transform:translateY(2px);box-shadow:0 1px 0 #2c7240}
#tcnmd .nb.no{background:#fff8ec;color:#7a4520;border:2px solid #d9b77c}
#tcnmd .nb:disabled{opacity:.5}
#tcOv .tcst{position:relative;flex:none;overflow:hidden;touch-action:none;box-shadow:0 0 0 1px rgba(0,0,0,.25),0 6px 24px rgba(0,0,0,.35)}
#tcOv .tcst canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
#tcOv .tchs{position:absolute;left:0;top:0;border:0;padding:0;margin:0;background:none;border-radius:10px;-webkit-tap-highlight-color:transparent;cursor:pointer;touch-action:manipulation;transform-origin:0 0}
#tcOv .tcst .tcfx{display:none}#tcOv .tcst .tcfx.on{display:block}#tcOv .tcst .tcup{pointer-events:none}
#tcOv .tcmsg{white-space:pre-line;position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);background:#fff8ec;border:2px solid #e2c48e;border-radius:16px;padding:14px 18px;color:#6b3f1d;font:700 16px/1.5 "BIZ UDPGothic",sans-serif;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.35);box-sizing:border-box;width:max-content;max-width:86%;z-index:30;pointer-events:none;opacity:0;transition:opacity .3s}
#tcOv .tcmsg.on{opacity:1}
#tcOv .tcld{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff8ec;font:700 16px "BIZ UDPGothic",sans-serif;background:#2a1d12;z-index:40}
`;
  function build() {
    if (built) return; built = true;
    const s = document.createElement('style'); s.id = 'tcCss'; s.textContent = css; document.head.appendChild(s);
    ov = document.createElement('div'); ov.id = 'tcOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'トレーニングセンター');
    ov.innerHTML = `<div class="tch"><button type="button" class="tcbk" data-tc="back" aria-label="戻る">← 戻る</button>`
      + `<span class="tcsp"></span>`
      + (testOn() ? TCTest.head() : '')          
      + `<span class="tctk" hidden></span><button type="button" class="tcsd" data-tc="snd" aria-label="音"></button></div>`
      + `<div class="tcwr"><div class="tcbg"></div><button type="button" class="tcnm" data-tc="name" aria-label="牧場の看板"><img src="${AP('tc_sign.webp')}" alt=""><span class="tcnmt"><span class="tcnmi"></span></span></button><div class="tcst"><canvas class="tcgl"></canvas><canvas class="tco"></canvas><canvas class="tcup"></canvas><button type="button" class="tcpl" data-tc="plan" aria-label="作戦会議"><img src="${AP('tc_icon_plan.webp')}" alt="作戦会議"></button>`
      + `<button type="button" class="tchs" data-tc="hname" aria-label="馬の名前の看板" style="display:none"></button><canvas class="tcfx"></canvas><div class="tcmsg" aria-live="polite"></div><div class="tcld">トレーニングセンター…</div></div></div>`;
    document.body.appendChild(ov);
    stage = ov.querySelector('.tcst'); cvGL = ov.querySelector('.tcgl'); cvOv = ov.querySelector('.tco'); cvTop = ov.querySelector('.tcst .tcup'); cvFx = ov.querySelector('.tcfx');      
    hsBtn = ov.querySelector('.tchs');      
    ov.addEventListener('click', e => {
      const b = e.target.closest('[data-tc]'); if (!b) return; SND.unlock();
      if (b.dataset.tc === 'back') { if (!TCDuel.back() && !TCRun.back()) close(); }      
      else if (b.dataset.tc === 'plan') { if (window.TCPlan) { SND.se('tc_se_button.m4a'); window.TCPlan.open(ov); } }
      else if (b.dataset.tc === 'name') { SND.se('tc_se_button.m4a'); nameOpen(); }
      else if (b.dataset.tc === 'hname') { if (hnCan()) { SND.se('tc_se_button.m4a'); nameOpen('horse'); } }      
      else if (b.dataset.tc === 'snd') { st.snd = !st.snd; touch(); SND.setOn(st.snd); paintHead(); }
      else if (b.dataset.tc === 'test' && testOn() && !TCRun.raceOn() && !TCDuel.isOpen()) { SND.se('tc_se_button.m4a'); if (TCTest.isOpen()) TCTest.close(); else TCTest.open(stage, TEST); }
    });
    const pt = (e, kind) => {
      if (busy || !TCCare.on) return; const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      TCCare.pointer(kind, x, y, clock());
    };
    stage.addEventListener('pointerdown', e => { SND.unlock(); if (e.target === cvOv || e.target === cvGL) { try { stage.setPointerCapture(e.pointerId); } catch (x) { } pt(e, 'down'); } });
    stage.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') pt(e, 'move'); });
    stage.addEventListener('pointerup', e => pt(e, 'up'));
    stage.addEventListener('pointercancel', e => pt(e, 'up'));
    window.addEventListener('resize', () => { if (running) layout(); });
    document.addEventListener('visibilitychange', () => { if (!ov.classList.contains('on')) return; if (document.hidden) pause(); else resume(); });
  }
  function paintHead() {
    const b = ov.querySelector('.tcsd'); b.textContent = st.snd ? '🔊' : '🔇'; b.setAttribute('aria-label', st.snd ? '音：オン（押すと消す）' : '音：オフ（押すと出す）');
    const tk = ov.querySelector('.tctk'); tk.hidden = !(st.tickets > 0); tk.textContent = `🎫 ${st.tickets}`;
    tk.setAttribute('aria-label', `チケット ${st.tickets}枚（設定の着せ替えで、壁紙1つが${TKO()}%オフか${TKP()}Pに変えるか選べるよ）`);
  }
  function layout() {
    const vw = window.innerWidth, r = ov.getBoundingClientRect(), head = 58;
    const cs = getComputedStyle(ov), padT = parseFloat(cs.paddingTop) || 0, padB = parseFloat(cs.paddingBottom) || 0;
    const avail = (r.height || window.innerHeight) - padT - padB - head;
    
    
    const sw = Math.round(Math.min(SIGN.max, vw * SIGN.vw)), sh = Math.round(sw / SIGN.ar * 10) / 10, SB = sh + SIGN.pad;
    const w = Math.max(200, Math.min(vw, (avail - SB) * W / H)), h = w * H / W;
    const mt = Math.max(0, 2 * SB - (avail - h)), gap = (avail - h + mt) / 2;
    stage.style.width = w + 'px'; stage.style.height = h + 'px'; stage.style.marginTop = mt ? mt + 'px' : ''; stW = w; hsPos = '';
    const nm = ov.querySelector('.tcnm');
    if (nm) { nm.style.width = sw + 'px'; nm.style.height = sh + 'px'; nm.style.top = Math.max(0, (gap - sh) / 2).toFixed(1) + 'px'; fitName(); }
    
    
    
    const dpr = Math.min(window.devicePixelRatio || 1, 3) * GOV.q;
    const pw = Math.round(w * dpr), ph = Math.round(pw * H / W);
    for (const c of [cvGL, cvOv, cvTop, cvFx]) if (c && (c.width !== pw || c.height !== ph)) { c.width = pw; c.height = ph; mustDraw = 3; }      
    if (window.TCCare && TCCare.S) TCCare.S.cs = pw / W;
    return pw / W;
  }
  
  function fitName() {
    const b = ov && ov.querySelector('.tcnm'); if (!b) return;
    const o = b.querySelector('.tcnmt'), i = b.querySelector('.tcnmi'), hh = b.clientHeight || 44;
    let fs = Math.round(hh * SIGN.fs * 10) / 10; i.style.fontSize = fs + 'px';
    const room = o.clientWidth, need = i.scrollWidth;
    if (room > 0 && need > room) { fs = Math.max(9, Math.floor(fs * room / need * 0.97 * 10) / 10); i.style.fontSize = fs + 'px'; }
  }
  function paintName() {
    const b = ov && ov.querySelector('.tcnm'); if (!b) return;
    const nm = farmName(); b.querySelector('.tcnmi').textContent = nm;
    b.setAttribute('aria-label', `牧場の看板「${nm}」（押すと名前を変えられるよ）`);
    fitName();
  }
  let nmd = null, nmAt = -1e9, nmKind = 'farm';
  const nameIsOpen = () => !!nmd && nmd.classList.contains('on');
  
  const NMK = {
    farm: { head: '🪧 牧場の名前', aria: '牧場の名前', hint: `看板に書く名前を入れてね（${FARM_MAX}文字まで）`, def: FARM_DEF, max: FARM_MAX, cur: () => farmName() },
    horse: { head: '🐴 馬の名前', aria: '馬の名前', hint: `厩舎の右の看板に書く名前を入れてね（${HN_MAX}文字まで）`, def: HN_DEF, max: HN_MAX, cur: () => horseName() },
  };
  function nameCount() {
    const K = NMK[nmKind], inp = nmd.querySelector('.nin'), v = farmClean(inp.value, false), n = Array.from(v).length, c = nmd.querySelector('.ncnt'), over = n > K.max;
    c.classList.toggle('ng', over);
    c.textContent = over ? `${n}/${K.max}文字（${K.max}文字までだよ）` : n ? `${n}/${K.max}文字` : `空なら「${K.def}」になるよ`;
    nmd.querySelector('[data-nm=ok]').disabled = over;
  }
  
  
  
  
  function nameOpen(kind) {
    if (!ov) return;
    nameDialog(kind);
  }
  
  function nameSet(raw) {
    const v = farmClean(raw); if (!st) load();
    st.farm = v === FARM_DEF ? '' : v; touch(); save(); paintName();
    SND.se('tc_se_button.m4a'); msg(`看板の名前を「${farmName()}」にしたよ`, 2.4);
  }
  
  function hnSet(raw) {
    const v = hnClean(raw); if (!st) load();
    if (st.visit) return;
    st.hn = v === HN_DEF ? '' : v; touch(); save();
    SND.se('tc_se_button.m4a'); msg(`馬の名前を「${horseName()}」にしたよ`, 2.4);
  }
  function nameDialog(kind) {
    if (!ov) return;
    nmKind = kind === 'horse' ? 'horse' : 'farm';
    const K = NMK[nmKind];
    if (!nmd) {
      nmd = document.createElement('div'); nmd.id = 'tcnmd'; nmd.setAttribute('role', 'dialog'); nmd.setAttribute('aria-modal', 'true');
      nmd.innerHTML = `<div class="nbk" data-nm="no"></div><div class="nsh"><div class="nhd"><b class="nhb"></b><button type="button" class="nx" data-nm="no" aria-label="閉じる">✕</button></div>`
        + `<div class="nbd"><p class="nhint"></p>`
        + `<input class="nin" type="text" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="${Math.max(FARM_MAX, HN_MAX) * 4}">`
        + `<div class="ncnt" aria-live="polite"></div><div class="nrw"><button type="button" class="ndef" data-nm="def"></button></div>`
        + `<div class="nbtn"><button type="button" class="nb no" data-nm="no">やめる</button><button type="button" class="nb go" data-nm="ok">決める</button></div></div></div>`;
      ov.appendChild(nmd);
      const inp = nmd.querySelector('.nin');
      inp.addEventListener('input', nameCount);
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); nameOk(); } });      
      nmd.addEventListener('click', e => {
        const b = e.target.closest('[data-nm]'); if (!b || performance.now() - nmAt < 350) return;      
        const k = b.dataset.nm;
        if (k === 'no') nameClose(); else if (k === 'ok') nameOk();
        else if (k === 'def') { inp.value = NMK[nmKind].def; nameCount(); try { inp.focus(); } catch (x) {   } }
      });
    }
    nmd.dataset.kind = nmKind; nmd.setAttribute('aria-label', K.aria);
    nmd.querySelector('.nhb').textContent = K.head; nmd.querySelector('.nhint').textContent = K.hint; nmd.querySelector('.ndef').textContent = `「${K.def}」に戻す`;
    const inp = nmd.querySelector('.nin'); inp.placeholder = K.def; inp.setAttribute('aria-label', K.aria);
    inp.value = K.cur(); nameCount();
    nmd.classList.add('on'); nmAt = performance.now();
    try { inp.focus(); inp.select(); } catch (e) {   }      
  }
  function nameClose() {
    if (!nmd) return;
    const a = document.activeElement; if (a && a.blur && nmd.contains(a)) a.blur();
    nmd.classList.remove('on');
  }
  function nameOk() {
    if (!nameIsOpen()) return;
    const v = farmClean(nmd.querySelector('.nin').value, false);
    if (Array.from(v).length > NMK[nmKind].max) { nameCount(); return; }
    nameClose(); if (nmKind === 'horse') hnSet(v); else nameSet(v);
  }
  
  
  
  
  
  
  
  
  const HS = { x: 737, y: 428, w: 213, h: 170.3, base: 591, box: { l: .155867, w: .683012, t: .261774, h: .438116 } };      
  const HS_TXT = { morning: ['#4a2810', 'rgba(255,240,210,.7)'], evening: ['#48200a', 'rgba(255,214,160,.6)'], night: ['#26202c', 'rgba(215,222,255,.35)'],
    divine: ['#6a4410', 'rgba(255,250,236,.8)'], abyss: ['#2e1438', 'rgba(236,222,255,.45)'] };
  const HS_FONT = '"Hiragino Maru Gothic ProN","Hiragino Sans","BIZ UDPGothic","Noto Sans CJK JP",sans-serif';
  let hsBtn = null, hsPos = '', hsEd = null, hsNm = '', stW = 0, hsKey = '', hsTex = null, hsCv = null;
  const hsImgs = {};                                   
  function hsImg(f) {
    if (hsImgs[f] === undefined) {
      hsImgs[f] = null; const im = new Image(); im.decoding = 'async';
      im.onload = () => { (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(() => { hsImgs[f] = im; hsKey = ''; }); };
      im.onerror = () => { hsImgs[f] = false; };
      im.src = AP(`tc_hsign_${f}.webp`);
    }
    return hsImgs[f] || null;
  }
  
  const hsLines = nm => { const a = Array.from(nm || ''); if (a.length <= 5) return [a.join('')]; const k = Math.ceil(a.length / 2); return [a.slice(0, k).join(''), a.slice(k).join('')]; };
  
  function hsDraw(cv, img, f, nm, tw) {
    const th = Math.round(tw * img.height / img.width); cv.width = tw; cv.height = th;
    const c = cv.getContext('2d'); c.clearRect(0, 0, tw, th); c.drawImage(img, 0, 0, tw, th);
    const B = HS.box, bx = B.l * tw, by = B.t * th, bw = B.w * tw, bh = B.h * th, L = hsLines(nm), col = HS_TXT[f] || HS_TXT.morning;
    let fs = bh / (L.length * 1.18);
    c.font = `800 ${fs.toFixed(1)}px ${HS_FONT}`;
    const mw = Math.max(1, ...L.map(l => c.measureText(l).width)); if (mw > bw * .96) fs *= bw * .96 / mw;
    c.font = `800 ${fs.toFixed(1)}px ${HS_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const lh = fs * 1.18, y0 = by + bh / 2 - lh * (L.length - 1) / 2, x = bx + bw / 2;
    L.forEach((l, i) => {
      const y = y0 + i * lh;
      c.fillStyle = col[1]; c.fillText(l, x, y + fs * .05);                                       
      c.lineWidth = Math.max(1, fs * .07); c.strokeStyle = col[0]; c.strokeText(l, x, y); c.fillStyle = col[0]; c.fillText(l, x, y);      
    });
    return cv;
  }
  
  
  
  const HS_KEEP = 3, hsTexs = new Map();
  const hsTw = () => Math.max(160, Math.min(640, Math.ceil(HS.w * (gl.canvas.width / W) * 1.6 / 32) * 32));
  function hsMake(f, nm, tw, key) {                    
    let tex = hsTexs.get(key);
    if (tex) { hsTexs.delete(key); hsTexs.set(key, tex); return tex; }
    const img = hsImg(f); if (!img) return null;
    if (hsTexs.size >= HS_KEEP) { const [k0, t0] = hsTexs.entries().next().value; hsTexs.delete(k0); tex = t0; } else tex = gl.createTexture();      
    hsCv = hsCv || document.createElement('canvas'); hsDraw(hsCv, img, f, nm, tw);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hsCv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0);
    hsTexs.set(key, tex); return tex;
  }
  function hsPrep(f) {
    if (!gl) return null;
    const nm = horseName(), tw = hsTw(), key = f + '|' + nm + '|' + tw;
    if (key !== hsKey) { const tex = hsMake(f, nm, tw, key); if (tex) { hsKey = key; hsTex = tex; } }
    return hsTex ? { tex: hsTex, x: HS.x, y: HS.y, w: HS.w, h: HS.h, base: HS.base } : null;      
  }
  function hsWarm(f, n) {                              
    if (!gl || !st || !st.visit) return;
    const nm = st.hn || HN_DEF, tw = hsTw(), key = f + '|' + nm + '|' + tw;
    if (key === hsKey || hsTexs.has(key)) return;
    if (!hsImg(f)) { if (hsImgs[f] !== false && (n || 0) < 20) setTimeout(() => hsWarm(f, (n || 0) + 1), 300); return; }
    hsMake(f, nm, tw, key);
  }
  
  
  
  const hnCan = () => !!st && !st.visit && running && !busy && !resetting && !buying && !dropping && !growing && careFree() && !(cvFx && cvFx.classList.contains('on'))
    && !(TCCare.on && (TCCare.S.push || TCCare.S.fxHold || TCCare.S.lot || TCCare.S.demo || TCCare.S.ask)) && !lotFx() && !st.pend && !panelOpen() && !nameIsOpen() && !growWant();
  function hsTest(f, nm, tw) {      
    return new Promise((ok, ng) => {
      const t0 = Date.now(), go = () => { const im = hsImg(f); if (im) return ok(hsDraw(document.createElement('canvas'), im, f, nm || horseName(), tw || 480).toDataURL('image/png'));
        if (hsImgs[f] === false || Date.now() - t0 > 8000) return ng(new Error('no sign ' + f)); setTimeout(go, 50); };
      go();
    });
  }
  
  function hsFrame(Z, ZX, ZY, hid) {
    if (!hsBtn || !stW) return;
    const ed = !hid && hnCan(), nm = horseName();
    if (ed !== hsEd) { hsEd = ed; hsBtn.style.display = ed ? '' : 'none'; hsPos = ''; }
    if (nm !== hsNm) { hsNm = nm; hsBtn.setAttribute('aria-label', `馬の名前の看板「${nm}」（押すと名前を変えられるよ）`); }
    if (!ed) return;
    const k = stW / W, x = ((HS.x - ZX) * Z + W / 2) * k, y = ((HS.y - ZY) * Z + H / 2) * k, w = HS.w * Z * k, h = HS.h * Z * k;
    const pos = [x, y, w, h].map(v => v.toFixed(1)).join(','); if (pos === hsPos) return; hsPos = pos;
    hsBtn.style.width = w.toFixed(1) + 'px'; hsBtn.style.height = h.toFixed(1) + 'px'; hsBtn.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  }
  function msg(txt, sec) {
    const m = ov.querySelector('.tcmsg'); m.textContent = txt; m.classList.add('on');
    clearTimeout(msg._t); msg._t = setTimeout(() => m.classList.remove('on'), (sec || 2.6) * 1000);
  }

  
  
  
  
  
  
  
  function horseSpec(v) {                              
    if (v === undefined) v = st.visit;
    if (v) {
      const k = scaleL(st.lv);
      return v.kind === 'kamisama'
        ? { key: 'kamisama:' + k, name: 'tc_horse_bk_kamisama2', stage: k, eyeGlow: 'gold', lift: 0.14, glowK: 0.45, glowR: 0.7, light: 'divine' }
        : { key: 'maboroshi:' + k, name: 'tc_horse_bk_maboroshi2', stage: k, eyeGlow: 'purple', light: 'abyss' };      
    }
    const c = COLORS[st.color % COLORS.length], s = stageL(st.lv), k = scaleL(st.lv);      
    return { key: c + s + ':' + k, name: `tc_horse_bk_${c}_s${s}${HFIX[s] || ''}`, old: HFIX[s] ? `tc_horse_bk_${c}_s${s}` : null, stage: k };
  }
  
  
  
  
  
  const HFIX = { 2: 'v2', 4: 'v2', 5: 'v2' };
  const hcache = {}, hload = {};
  
  
  
  
  
  const gap = () => new Promise(ok => { let d = false; const go = () => { if (!d) { d = true; ok(); } }; try { requestAnimationFrame(() => setTimeout(go, 0)); } catch (e) { } setTimeout(go, 1000); });      
  const himg = s => s ? new Promise(ok => { const im = new Image(); im.decoding = 'async'; im.onload = () => { (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(() => ok(im)); }; im.onerror = () => ok(null); im.src = AP(s); }) : Promise.resolve(null);
  function loadHorse(sp) {
    if (hcache[sp.key]) return Promise.resolve(hcache[sp.key]);
    if (hload[sp.key]) return hload[sp.key];
    const p = (async () => {
      const getMeta = n => fetch(AP(n + '.json')).then(r => { if (!r.ok) throw new Error('horse ' + r.status); return r.json(); });
      const meta = await getMeta(sp.name).catch(e => { if (!sp.old) throw e; return getMeta(sp.old); });
      const [ab, texImg, nrmImg, p1, p2, p3, ...trashImgs] = await Promise.all([fetch(AP(meta.bin || (sp.name + '.bin'))).then(r => r.arrayBuffer()),
        himg(meta.tex), himg(meta.ntex), himg('tc_poop1.webp'), himg('tc_poop2.webp'), himg('tc_poop3.webp'), himg('tc_trash1.webp'), himg('tc_trash2.webp'), himg('tc_trash3.webp'), himg('tc_trash4.webp')]);
      const bin = TCHorse.unz(ab);      
      await gap();
      const poopImgs = [p1, p2, p3];
      const ho = { base: 175, stage: sp.stage, texImg: null, nrmImg: null, eyeGlow: sp.eyeGlow || null, lift: sp.lift || 0, poopImgs: poopImgs.filter(Boolean), trashImgs, stance: sp.stance || null, glowK: sp.glowK || null, glowR: sp.glowR || null };
      let h;
      if (TCHorse.createSteps) { const it = TCHorse.createSteps(gl, meta, bin, ho); let r = it.next(); while (!r.done) { await gap(); r = it.next(); } h = r.value; }      
      else h = TCHorse.create(gl, meta, bin, ho);
      await gap(); TCHorse.setTex(h, 'c', texImg, true);      
      await gap(); TCHorse.setMip(h, 'c');
      await gap(); TCHorse.setTex(h, 'n', nrmImg, true);
      await gap(); TCHorse.setMip(h, 'n');
      hcache[sp.key] = h; return h;
    })();
    hload[sp.key] = p; const done = () => { delete hload[sp.key]; }; p.then(done, done);
    return p;
  }
  
  function tidyHorses() {
    const keep = new Set([horseKey]); if (st.visit) keep.add(horseSpec(null).key);
    for (const k of Object.keys(hcache)) if (!keep.has(k)) { const h = hcache[k]; delete hcache[k]; if (h !== HO) TCHorse.dispose(h); }
  }
  
  
  let preT = 0;
  function preloadNormal(wait) {
    clearTimeout(preT); if (!st.visit) return;
    preT = setTimeout(() => {
      if (!st.visit || !built || !gl) return;
      if (!careFree() || busy || resetting) { preloadNormal(2); return; }
      hsImg(tod());      
      loadHorse(horseSpec(null)).then(() => gap()).then(() => hsWarm(tod())).then(() => gap()).then(() => { if (st.visit && field && field.prefetch) return field.prefetch(tod()); }).catch(() => { });
    }, (wait == null ? 3 : wait) * 1000);
  }
  async function useHorse(first, grow) {               
    const sp = horseSpec(); if (sp.key === horseKey && HO) return;
    const h = await loadHorse(sp);
    const nb = TCHorse.brain({ tod: tod(), force: [], stand: false }); nb.rnd = Math.random;
    if (BR) { nb.x = BR.x; nb.y = BR.y; nb.dir = BR.dir; } else { nb.x = 470 + Math.random() * 120; nb.y = 1080 + Math.random() * 90; nb.dir = Math.random() * Math.PI * 2; }
    if (sp.light) nb.light = sp.light;
    nb.poops = (st.poops || []).map(q => Object.assign({ t0: -10, h0: 1.05 }, q));
    nb.trash = BR && BR.trash && BR.trash.length ? BR.trash : (st.trash || []).map(q => trashLive(q));      
    HO = h; BR = nb; horseKey = sp.key;
    if (TCCare.on) TCCare.setHorse(HO, BR);
    if (!first && !grow && TCCare.on) TCCare.special(st.visit ? st.visit.kind : null);
    tidyHorses(); preloadNormal();      
  }
  
  
  
  
  let growing = false, growT = 0;      
  const growWant = () => !!st && (st.cares >= SWITCH_AT || lvOf(st.cares) > st.lv);
  const lotFx = () => !!(TCCare.on && TCCare.lotFx && TCCare.lotFx());      
  const growFree = () => !growing && !busy && !resetting && !buying && !dropping && careFree() && !(TCCare.on && TCCare.S.push) && !lotFx() && !st.pend && !panelOpen() && !nameIsOpen();
  function growStep() {
    if (!HO || clock() < growT || !growWant() || !growFree()) return;
    growing = true;
    let txt;
    if (st.cares >= SWITCH_AT) {
      st.color = (st.color + 1) % COLORS.length; st.cares = Math.max(0, st.cares - SWITCH_AT); st.lv = lvOf(st.cares); st.gen = (st.gen || 1) + 1; st.hn = ''; runFresh();      
      txt = `🎉 お世話 ${SWITCH_AT}回！\n${COLOR_JA[COLORS[st.color]]}の子がやってきたよ`;      
    } else {
      st.lv = lvOf(st.cares); txt = `🎉 お世話 ${GROW_AT[st.lv - 1]}回！${st.lv === LV_N - 1 ? '一番大きく育ったよ' : '大きく育ったよ'}`;      
    }
    touch(); save();
    useHorse(false, true).catch(() => { }).then(() => {
      growing = false; if (!running) return; growMsgT = clock();
      msg(txt, txt.includes('\n') ? 3.6 : 3.2); SND.se('tc_se_grow.m4a');
      setTimeout(() => { if (TCCare.on && TCCare.cheer) TCCare.cheer(); }, 60);      
    });
  }

  
  
  
  const runOpen = () => !!st && st.lv >= TCRun.RULE.openLv;
  const openLeft = () => Math.max(0, TCRun.RULE.openAt - st.cares);
  const racePend = () => !!(st && st.race && !st.race.fin);      
  let growMsgT = -9, racing = false;
  function runFresh() { st.run = TCRun.fresh(); st.tr = 0; st.trAt = tnow(); if (TCCare.on) { const S = TCCare.S; S.tr = S.trShow = 0; S.trDrainT = null; S.gs = 'heart'; } TCRun.fitReset(); }
  function gaugeSync() {                                
    const S = TCCare.S, M = TCCare.RULE.max;
    if (S.heart !== st.heart) { if (S.heart >= M && (+st.heart || 0) < M) st.run.bond += 1; st.heart = S.heart; touch(); }
    if (S.tr !== st.tr) { if (S.tr >= M && st.tr < M) st.run.train += 1; st.tr = S.tr; touch(); }
  }
  function runStep(t) {                                 
    const R = st.run;
    if (!R.got && runOpen()) { R.got = 1; R.tell = 1; R.tk = TCRun.RULE.tickets - R.places.length; st.trAt = tnow(); touch(); save(); }
    if (R.tell && !st.visit && t > growT && t > growMsgT + 3.8 && growFree()) {
      R.tell = 0; touch(); save(); msg(`🎫 出走権を${R.tk}枚もらったよ！\n「トレーニング」と\n「レースへ出走する」が解放！`, 4.4); SND.se('tc_se_tk_get.m4a'); setTimeout(() => { if (TCCare.on && TCCare.cheer && running) TCCare.cheer(); }, 60);
    }
    TCRun.tick(t, !st.visit && !busy && !lotFx() && !resetting && !growing && !growWant() && TCCare.S.fitK > 0.9);      
  }
  function runUp(i, v) { SND.se('tc_se_kira.m4a'); TCCare.S.fx.push({ k: 'tagUI', t0: clock(), x: 210, y: TCRun.noteY + 42, txt: `${TCRun.STYLE[i]}${v >= TCRun.RULE.full ? 'がMAX！' : 'のメーターUP！'}`, size: 34, dur: 2.0 }); }
  
  function swUp(name, lv, max) { SND.se('tc_se_kira.m4a'); TCCare.S.fx.push({ k: 'tagUI', t0: clock(), x: 210, y: TCRun.noteY + 42, txt: `${name}${lv >= max ? 'がMAX！' : lv > 1 ? 'がUP！' : 'がON！'}`, size: 34, dur: 2.4 }); }
  function lockMsg(what) { const n = openLeft(); msg(`🔒 お世話をして\n馬を成長させよう！\n5段階目の大きさになったら\n${what}よ${n > 0 ? `\n（お世話あと${n}回）` : ''}`, 3.8); }
  function runTap(k) {                                  
    if (k === 'lockTrain') lockMsg('トレーニングができる');
    else if (k === 'fit') { if (!busy && !panelOpen()) TCRun.panel(); }
    else if (k === 'race') raceTap().catch(() => { });
  }
  function trainGo(back) { gaugeSync(); save(); TCRun.train(COLORS[st.color % COLORS.length], () => { mustDraw = 3; back(); }); }      
  
  const DUEL = {
    ov: () => ov, box: () => ov.querySelector('.tcwr'), horse: () => ({ name: horseName(), coat: TCRun.COAT[COLORS[st.color % COLORS.length]] || TCRun.COAT.brown, bond: st.run.bond, training: st.run.train, meters: st.run.m.slice() }),
    record: () => ({ win: st.hb.win, lose: st.hb.lose }), count: win => { st.hb[win ? 'win' : 'lose'] += 1; touch(); save(); },
    tickets: () => st.hb.tk, room: () => Math.max(0, TOKEN_MAX - stockNow()), use: () => BUY.useTicket(),
    win(key) { const h = st.hb; if (h.got.includes(key)) return false; h.got = h.got.concat(key).slice(-60); h.tk = Math.min(999, h.tk + 1); touch(); save(); return true; },      
    pend: p => { st.hb.pend = p ? { mid: p.mid, g: p.g, win: typeof p.win === 'boolean' ? p.win : null } : null; touch(); save(); }, pending: () => st.hb.pend,
    se: k => SND.se({ button: 'tc_se_button.m4a', join: 'tc_se_piron.m4a', win: 'tc_se_dedeen.m4a' }[k] || 'tc_se_button.m4a'), bgm: on => { if (running) SND.bgm(on ? 'none' : null); },
    onClose: () => { racing = false; busy = false; mustDraw = 3; lastT = null; }
  };
  function duelOpen() { if (!running || busy || racing || st.visit || !runOpen()) return; racing = busy = true; gaugeSync(); save(); TCDuel.open(); if (!TCDuel.isOpen()) racing = busy = false; }
  async function duelRecover() { if (await TCDuel.recover()) later.push(() => msg(`🎫 前の「すぐ対戦」で勝っていたよ！\nお世話トークン${TCDuel.TK}個チケットを\n1枚もらったよ`, 3.8)); }
  async function raceTap() {
    if (racing || busy || !TCCare.on) return;
    if (racePend()) { await raceRun(); return; }          
    if (!runOpen()) { lockMsg('レースに出られる'); SND.se('tc_se_wait.m4a'); return; }
    if (st.race) { racePay(st.race); return; }            
    if (!buyShow()) return;                             
    const over = TCRun.over(st.run) || st.run.tk < 1, go = await TCRun.confirm(over ? { over: true } : { round: TCRun.round(st.run), tk: st.run.tk });      
    if (go === 'duel') { duelOpen(); return; }
    if (!go || over) return;
    if (!running || busy || st.race || st.visit || st.run.tk < 1 || !runOpen()) return;
    
    st.run.tk -= 1; st.race = TCRun.entry({ gen: st.gen || 1, name: horseName(), color: COLORS[st.color % COLORS.length], run: st.run, pts: st.rw.pts });
    if (testRace && testOn()) {                          
      for (let i = 0; i < 5000 && TCRun.outcome(st.race).won !== (testRace === 'win'); i++) st.race.rolls = st.race.rolls.map(() => Math.random());
      const q = { lose: [0.5, 0.5], cheer: [0.01, 0.01], cheer0: [0.01, 0.9] }[testRace]; if (q) st.race.cheer.rolls = [q, q, q].map(v => v.slice()); testRace = '';
    }
    touch(); save();
    await raceRun();
  }
  async function raceRun() {
    const E = st.race; if (!E || E.fin || racing) return; racing = true; busy = true;
    if (E.gen === (st.gen || 1) && !st.visit) { E.profile.name = horseName(); TCRun.fit(E); touch(); }      
    SND.bgm('none'); let why = 'err';
    try { why = await TCRun.race(E, rank => raceDone(E, rank), () => { touch(); save(); }); } catch (e) { why = 'err'; }      
    racing = false; busy = false; mustDraw = 3; SND.bgm(null); lastT = null; if (!running) return;
    if (E.fin) {
      const F = E.fin, n = TCRun.ROUNDS[E.at].name, left = E.gen === (st.gen || 1) ? st.run.tk : 0, tail = left > 0 ? `\n（出走権あと${left}枚）` : '\n6戦おつかれさま！';
      msg(F.rank === 1 ? `🏆 ${n} 1着！${F.flip ? '\n応援が届いて逆転したよ！' : ''}\n${F.prize.toLocaleString('ja-JP')}P GET！${tail}` : `${n} ${F.rank}着！\nよく頑張ったね${tail}`, 4.2); if (F.rank === 1) { SND.se('tc_se_dedeen.m4a'); setTimeout(() => { if (TCCare.on && TCCare.cheer && running) TCCare.cheer(); }, 60); }
    } else if (why === 'err') msg('レースを読み込めなかったよ\nもう一度「レースへ出走する」を\n押してね（出走権は減らないよ）', 4.2);
    else msg('レースの続きは\n「レースへ出走する」から\n見られるよ', 3.2);
  }
  function raceDone(E, rank) {                          
    if (E.fin) return; const r = TCRun.outcome(E); rank = r.won ? 1 : Math.max(2, rank);
    E.fin = { rank, prize: r.prize, flip: !!r.flip }; st.rw.n += 1; st.rw.pts += r.prize; if (r.won) st.rw.win += 1;
    if (E.gen === (st.gen || 1) && st.run.places.length === E.at) st.run.places.push(rank);
    touch(); save(); racePay(E);
  }
  function racePay(E) {                                 
    const done = () => { if (st.race && st.race.raceId === E.raceId) { st.race = null; touch(); save(); } ptSoon(); };
    if (!(E.fin.prize > 0)) { done(); return; }
    const w = window.TengelWallet; if (!w || typeof w.grant !== 'function') return;
    Promise.resolve(w.grant(E.raceId, E.fin.prize, `トレーニングセンターのレース（${TCRun.ROUNDS[E.at].name}）`, tcOpen)).then(ok => { if (ok || (w.events && w.events().some(e => e.id === E.raceId))) done(); }).catch(() => { });
  }

  
  function trashItems(sd) {                            
    let a = sd >>> 0; const r = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
    const n = 2 + Math.floor(r() * 3), items = [];
    for (let i = 0; i < n; i++) { const k = Math.floor(r() * 4) % 4, an = r() * Math.PI * 2, rad = i === 0 ? 0.06 : 0.16 + 0.2 * r(); items.push({ k, dx: Math.cos(an) * rad, dy: Math.sin(an) * rad, r: r() * Math.PI * 2, w: TRASH_W[k] * (0.86 + 0.28 * r()), d: i * 0.08 }); }
    return items;
  }
  const trashLive = (q, t0) => Object.assign({ x: q.x, y: q.y, sd: q.sd, items: trashItems(q.sd) }, t0 != null ? { t0 } : {});      
  function trashSpots(rnd, hx, hy) {                   
    const out = [];
    for (let k = 0; k < 400 && out.length < TRASH_N; k++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()), x = Math.round(526 + Math.cos(a) * r * 350), y = Math.round(1110 + Math.sin(a) * r * 265);
      const far = (px, py, d) => Math.hypot(x - px, (y - py) * 2) >= d;
      if (out.every(q => far(q.x, q.y, k < 300 ? 230 : 150)) && (hx == null || far(hx, hy, 170))) out.push({ x, y, sd: Math.floor(rnd() * 4294967296) >>> 0 });
    }
    return out;
  }
  function spawnTrash(t, quiet) {                       
    st.trash = trashSpots(Math.random, BR && BR.x, BR && BR.y); touch(); save();
    if (BR) BR.trash = st.trash.map((q, i) => trashLive(q, quiet ? null : t + i * 0.16));
    if (!quiet) { SND.se('tc_se_paper.m4a', 0.7); msg('🍂 ゴミが出たよ！\nお掃除しよう', 2.8); }
  }
  function trashStep(gms, t) {                          
    if (BR && BR.trashDone) { BR.trashDone = false; st.trash = []; st.trashAt = gms + TRASH_MIN * 60000; touch(); save(); }
    if (BR && !st.trash.length && gms >= st.trashAt && !busy && !resetting && careFree() && !panelOpen() && !(BR.trash && BR.trash.length)) spawnTrash(t, t < 4);
    if (TCCare.on) TCCare.S.trashIn = st.trash.length ? 0 : Math.max(0, st.trashAt - gms) / 1000;
  }

  
  
  
  
  
  
  const POOP_MAX = 3; let testNoti = '';
  function awayPlan(now) {
    const due = (Array.isArray(st.pq) ? st.pq : []).filter(q => q && +q.at <= now), out = due.slice(0, POOP_MAX);      
    for (let k = 1, left = POOP_MAX - (st.poops || []).length - out.length; k <= 1500 && left > 0; k++) if (Math.random() < P_POOP) { out.push({ at: now + k * TICK * 1000, g: Math.random() < P_GOLD ? 1 : 0 }); left--; }
    if (testNoti) {      
      if (testNoti === 'gold') { if (BR && (BR.poops || []).length >= POOP_MAX) BR.poops.length = POOP_MAX - 1; st.poops = (st.poops || []).slice(0, POOP_MAX - 1); st.pq = [{ at: now + 10000, g: 1 }]; }
      else { st.stock = TOKEN_MAX - TOKEN_STEP; st.stockAt = now + 10000 - TOKEN_MIN * 60000; if (TCCare.on) TCCare.S.stock = TCCare.S.stockShow = st.stock; st.pq = []; }
      testNoti = ''; touch(); return;
    }
    st.pq = out; touch();
  }
  function awaySpot() {      
    let x = 526, y = 1110;
    for (let k = 0; k < 200; k++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()), d = k < 150 ? 130 : 80; x = Math.round(526 + Math.cos(a) * r * 340); y = Math.round(1110 + Math.sin(a) * r * 255);
      const far = q => Math.hypot(x - q.x, (y - q.y) * 2) >= d;
      if ((st.trash || []).every(far) && (BR.poops || []).every(far) && Math.hypot(x - BR.x, (y - BR.y) * 2) >= 190) break;
    }
    return { x, y };
  }
  function awayStep(gms) {
    const q = st.pq; if (!Array.isArray(q) || !q.length || !BR || !HO || busy || resetting || !careFree()) return;
    const due = q.filter(z => z && +z.at <= gms); st.pq = []; touch(); let gold = false;
    due.forEach(z => {
      if ((BR.poops || []).filter(p => !p.sw).length >= POOP_MAX) return;
      const img = Math.floor(Math.random() * 3) % 3, s = awaySpot(); if (z.g) gold = true;
      BR.poops = (BR.poops || []).concat({ x: s.x, y: s.y, img, t0: -10, h0: 1.05, w: [0.3, 0.5, 0.42][img] * ((HO.opt && HO.opt.stage) || 1), gold: !!z.g });
    });
    if (gold) luckMsg();
  }
  const luckMsg = () => msg('✨ 何やらうんが\n良さそうだ！\nお掃除してみよう', 3.6);      

  
  function fieldName() { return st.visit ? (st.visit.kind === 'kamisama' ? 'divine' : 'abyss') : tod(); }
  async function syncField() {
    const f = fieldName();
    if (field.field !== f) { await field.setField(f); }
    paintBg(f); SND.field(f);
  }
  function paintBg(f) {                                 
    const bg = ov && ov.querySelector('.tcbg'); if (!bg || bg.dataset.f === f) return;
    bg.dataset.f = f; bg.style.backgroundImage = `url("${AP(`tc_field_${f}.webp`)}")`;
  }
  function chance(t) {                                  
    const now = Date.now();
    if (Math.random() < P_HIGH) { const S = TCCare.S; S.high = HIGH_N; S.highBump = t; S.fx.push({ k: 'luck', t0: t, dur: 2.6 }); SND.se('tc_se_luck.m4a'); st.high = HIGH_N; touch(); }
    if (Math.random() < P_POOP && BR && (BR.poops || []).length < POOP_MAX) BR.poopReq = true;          
    void now;
  }
  async function startVisit(kind) {
    st.visit = { kind, until: tnow() + VISIT_MIN * 60000, el: 0 }; st.rs = { n: 0, at: 0, el: 0 }; st.hn = ''; touch(); save();      
    await useHorse(); await syncField();
    msg(kind === 'kamisama' ? '✨ 神様馬がやってきた！' : '🌙 幻の馬がやってきた！', 3.0);
  }
  async function endVisit() {
    st.visit = null; st.rs = { n: 0, at: 0, el: 0 }; st.hn = ''; touch(); save();      
    await useHorse(); await syncField();
    msg('また来てね… と帰っていったよ', 2.6);
  }
  
  const careFree = () => !TCCare.on || (TCCare.S.phase === 'idle' && !TCCare.S.mode && !TCCare.S.busy && !TCCare.S.chooser);      
  
  
  
  
  
  const careIdle = () => careFree() && !(TCCare.on && TCCare.S.push);
  const panelOpen = () => !!((window.TCPlan && TCPlan.isOpen && TCPlan.isOpen()) || (window.TCGuide && TCGuide.isOpen && TCGuide.isOpen()) || (window.TCTest && TCTest.isOpen && TCTest.isOpen()) || (window.TCBuy && TCBuy.isOpen && TCBuy.isOpen()) || (window.TCDrop && TCDrop.isOpen && TCDrop.isOpen()) || TCRun.isOpen() || TCDuel.isOpen());
  const rsLeft = gms => (st.rs.at ? Math.max(0, Math.min((st.rs.at + RESET_MIN * 60000 - gms) / 1000, RESET_MIN * 60 - (+st.rs.el || 0))) : null);      
  const visitLeft = gms => (st.visit ? Math.max(0, Math.min((st.visit.until - gms) / 1000, VISIT_MIN * 60 - (+st.visit.el || 0))) : null);              
  const drawMax = () => (st.visit ? VISIT_DRAWS[st.visit.kind] || 0 : 0);                                       
  const drawLeft = () => { const m = drawMax(); return m ? Math.max(0, m - (st.rs.n || 0)) : Infinity; };      
  let resetting = false, capT = null;
  function resetStep(gms, dt, t) {
    const rs = st.rs;
    if (rs.at) rs.el = (+rs.el || 0) + dt;
    if (!rs.at && rs.n >= RESET_CARES && careFree() && !busy) { rs.at = gms; rs.el = 0; touch(); save(); }      
    
    const capped = drawLeft() < 1;
    if (!capped) capT = null; else if (capT == null) capT = t;
    const capGo = capped && t - capT >= CAP_WAIT && !(TCCare.on && TCCare.S.push);
    if ((capGo || (rs.at && rsLeft(gms) <= 0)) && t > 3 && careFree() && !st.pend && !busy && !panelOpen() && !resetting && !lotFx() && !growing) { resetting = true; capT = null; doReset().catch(() => { }).finally(() => { resetting = false; }); }      
  }
  let forceNext;                               
  function nextHorse() {                       
    if (forceNext !== undefined) { const f = forceNext; forceNext = undefined; return f; }
    const r = Math.random(); return r < P_KAMI ? 'kamisama' : r < P_KAMI + P_MAB ? 'maboroshi' : null;
  }
  async function doReset() {
    const next = nextHorse();
    st.rs = { n: 0, at: 0, el: 0 }; touch();
    if (next) await startVisit(next);            
    else if (st.visit) await endVisit();         
    else save();                                 
    return next;
  }
  function draw() {                                    
    const S = TCCare.S, hi = S.high > 0, k = hi ? HIGH_X : 1;
    if (hi) { S.high -= 1; S.highBump = clock(); st.high = S.high; touch(); }
    if (testPrize !== undefined) { const z = testPrize; testPrize = undefined; return z ? JSON.parse(JSON.stringify(z)) : null; }      
    if (testList.length) { const z = testList.shift(); return z ? Object.assign(JSON.parse(JSON.stringify(z)), z.k === 'tk' && !z.n ? { n: 1 } : {}) : null; }      
    const r = Math.random(); let a = 0, tab = st.visit ? PRIZES_VISIT[st.visit.kind] || PRIZES : hi ? PRIZES_HIGH : PRIZES;      
    for (const [p, z] of tab) { a += p * k; if (r < a) return Object.assign({}, z, z.k === 'tk' ? { n: tkCount() } : {}); }
    return null;
  }
  function tkCount() { const r = Math.random(); return r < 1 / 8 ? 3 : r < 1 / 8 + 1 / 3 ? 2 : 1; }
  
  
  
  function prep(z) {                                   
    z.id = 'tc-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36);
    if (z.k === 'rt') { const ab = z.v || RT[z.tier] || RT.normal; if (z.win == null) z.win = Math.random() < 0.5 ? 0 : 1; z.a = ab[0]; z.b = ab[1]; }      
    if (z.k === 'zn') { z.n = z.n == null ? zoneRoll() : Math.max(0, Math.min(ZONE.max, Math.round(+z.n) || 0)); z.v = zoneV(z.n); }      
    if (z.k === 'gk') z.v = GEKI.v;                                  
    if (z.k === 'ct') z.x = +z.x === 2 || +z.x === 5 ? +z.x : (Math.random() < 0.5 ? 2 : 5);      
    return z;
  }
  function lottery() {                                 
    const z = draw(); if (!z) return null;
    if (st.pend) give(st.pend);                                  
    if (TCCare.on && TCCare.S.stock !== st.stock) st.stock = TCCare.S.stock;      
    prep(z);
    st.pend = JSON.parse(JSON.stringify(z)); touch(); save();
    return z;
  }
  
  function give(z) {
    if (!z) return 0;
    let v = 0;
    if (z.k === 'pt') { v = +z.v || 0; grant(v, 'トレーニングセンターのお世話', z.id); }
    else if (z.k === 'rt') { const ab = z.a != null ? [z.a, z.b] : (z.v || RT[z.tier] || RT.normal); v = ab[z.win ? 1 : 0]; grant(v, 'トレーニングセンターのルーレット', z.id); }
    else if (z.k === 'zn') { v = +z.v > 0 ? +z.v : zoneV(z.n); grant(v, 'トレーニングセンターのポイント特化ゾーン', z.id); }
    else if (z.k === 'gk') { v = GEKI.v; grant(v, 'トレーニングセンターの激馬熱馬', z.id); }
    else if (z.k === 'tk') st.tickets = (st.tickets || 0) + (z.n || 1);
    else if (z.k === 'ct') { const x = +z.x === 5 ? 5 : 2; if (window.TengelCTix) window.TengelCTix.add(x, 1, z.id || null); }      
    if (st.pend && (!z.id || st.pend.id === z.id)) st.pend = null;
    if (z.id && st.dp && Array.isArray(st.dp.holds)) st.dp.holds = st.dp.holds.filter(q => q.id !== z.id);      
    if (z.id && st.sh && Array.isArray(st.sh.holds)) st.sh.holds = st.sh.holds.filter(q => q.id !== z.id);      
    touch(); save();
    return v;
  }
  async function onPrize(z) {                           
    if (z.k === 'pt') { give(z); return; }
    if (busy || !window.TCFX) { give(z); if (ov) paintHead(); return; }      
    busy = true; TCCare.roulette(true);
    try { await prizeFx(z); } finally { busy = false; TCCare.roulette(false); }
  }
  
  
  async function prizeFx(z) {
    let got = 0;
    {
      if (z.k === 'rt') {
        if (z.win == null) z.win = Math.random() < 0.5 ? 0 : 1;
        const [a, b] = z.a != null ? [z.a, z.b] : (z.v || RT[z.tier] || RT.normal);
        SND.preload(z.tier === 'normal' || !z.tier ? ['sfx_big.m4a', 'tc_se_dedeen.m4a'] : ['sfx_big.m4a', 'sfx_sdp4.m4a', 'tc_se_doon.m4a', 'tc_se_boom.m4a']);      
        
        
        
        
        SND.bgm(z.tier === 'kamisama' || z.tier === 'maboroshi' ? 'none' : 'roulette');
        try { await TCFX.roulette(cvFx, { th: z.tier, a, b, win: z.win, bg: fieldName(), se: SND.se, onCut: () => SND.bgm('') }); } finally { SND.bgm(null); got = give(z); }      
      } else if (z.k === 'zn') {
        
        SND.preload(['tc_se_zn_up.m4a', 'tc_se_zn_down.m4a', 'tc_se_rt_lever.m4a', 'sfx_big.m4a', 'tc_se_doon.m4a']);
        try { await TCFX.zone(cvFx, { n: z.n, start: ZONE.start, add: ZONE.add, max: ZONE.max, rate: ZONE.rate, bg: fieldName(), se: SND.se }); } finally { got = give(z); }
      } else if (z.k === 'gk') {
        
        
        const pc = !z.c;
        SND.preload(GEKI_SE); SND.bgm(pc ? '' : 'none');
        try { await TCFX.geki(cvFx, { v: GEKI.v, se: SND.se, puchun: pc }); } finally { SND.bgm(null); got = give(z); if (ov) paintHead(); }
      } else if (z.k === 'tk') {
        const n = z.n || 1;
        
        
        try { await TCFX.ticket(cvFx, { n, bg: fieldName(), se: SND.se, puchun: true }); } finally { give(z); paintHead(); }
        msg(`🎫 チケット ${n}枚 GET！\n設定の「着せ替え」で\n壁紙${TKO()}%オフか${TKP()}Pを\n選べるよ`, 4.4);      
      } else if (z.k === 'ct') {
        
        const x = +z.x === 5 ? 5 : 2;
        try { await TCFX.ticket(cvFx, { n: 1, coin: x, bg: fieldName(), se: SND.se, puchun: true }); } finally { give(z); paintHead(); }
        msg(`🎫 バトルコイン増幅チケット ×${x} GET！\nTENGERカードバトルの\nコンピュータとの対戦・\n決戦調査の前に使えるよ`, 4.6);      
      }
    }
    return got;
  }
  
  
  let ptTotal = null;
  function ptSync() { try { const w = window.TengelWallet; ptTotal = w && typeof w.total === 'function' ? Math.max(0, Math.round(+w.total() || 0)) : null; } catch (e) { ptTotal = null; } return ptTotal; }
  const walletTotal = () => ptTotal;
  document.addEventListener('tengel:wallet', ptSync);
  
  
  
  const tcOpen = () => !!(ov && ov.classList.contains('on'));
  let ptT = 0;
  function ptSoon() { if (!ptT) ptT = setTimeout(() => { ptT = 0; ptSync(); }, 0); }
  function grant(v, what, id) {
    const w = window.TengelWallet;
    if (w && typeof w.grant === 'function' && v > 0) w.grant(id || ('tc-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36)), v, what, tcOpen).then(ptSoon).catch(() => { });
  }

  
  
  
  
  
  
  
  
  
  
  
  const dropTone = z => (!z ? 0 : z.k === 'gk' ? 7 : z.k === 'tk' || z.k === 'ct' ? 6 : z.k === 'zn' ? 5 : z.k === 'rt' ? (z.vis === 'kamisama' ? 6 : z.vis === 'maboroshi' ? 5 : z.tier === 'kamisama' ? 4 : z.tier === 'maboroshi' ? 3 : 2) : 1);
  let dropping = false;
  
  const DROP_SE = ['tc_se_dp_out.m4a', 'tc_se_dp_peg1.m4a', 'tc_se_dp_peg2.m4a', 'tc_se_dp_peg3.m4a', 'tc_se_dp_cup.m4a', 'tc_se_dp_miss.m4a', 'tc_se_dp_hold.m4a', 'tc_se_dp_open.m4a',
    'tc_se_dp_umb1.m4a', 'tc_se_dp_umb2.m4a', 'tc_se_dp_umb3.m4a', 'tc_se_dp_umb4.m4a', 'tc_se_dp_umb5.m4a', 'tc_se_dp_umb6.m4a'];
  
  const GEKI_SE = ['tc_se_gk_pchun3.m4a', 'tc_se_gk_heaven.m4a', 'tc_se_gk_tedeen.m4a'];      
  const dropOk = () => !!(window.TCDrop && TCDrop.ready());
  const dropHolds = () => (st && st.dp && Array.isArray(st.dp.holds) ? st.dp.holds : []);
  
  const ultraOwned = () => { try { const w = window.TengelWallet; return !!(w && w.on && w.ultra && w.ultra.owned()); } catch (e) { return false; } };
  
  document.addEventListener('tengel:ultra', e => { const d = (e && e.detail) || {}; if (d.owned && window.TCShoot && !TCShoot.ready()) TCShoot.load().catch(() => { }); });
  
  
  
  const ultraGuideOk = () => { try { const w = window.TengelWallet; return !!(w && w.on && w.ultra && typeof w.ultra.guide === 'function'); } catch (e) { return false; } };
  const shootLocked = () => !!window.TCShoot && ultraGuideOk() && !ultraOwned();
  let guiding = false;
  async function shootGuide() {
    if (guiding || !ultraGuideOk()) return; guiding = true;
    let ok = false; try { ok = await window.TengelWallet.ultra.guide({ from: 'tc' }); } catch (e) { ok = false; }
    guiding = false;
    if (ok && ov) msg('🎉 ウルトラパックを買ったよ！\n射的抽選が遊べるよ\n（左下のカードの入れ替えボタン）', 4.2);
  }
  const shootOk = () => !!(window.TCShoot && TCShoot.ready()) && ultraOwned();
  const shootHolds = () => (st && st.sh && Array.isArray(st.sh.holds) ? st.sh.holds : []);
  
  
  const dropLeft = () => { if (st.visit) { const g = tnow(); if (visitLeft(g) <= 0 || (st.rs.at && rsLeft(g) <= 0)) return 0; } return drawLeft(); };
  
  
  
  
  
  function pendOk(P) { const vis = st.visit ? st.visit.kind : null; return !!P && !((P.vis !== vis && (P.c || 0) < 3) || (!P.test && (testPrize !== undefined || testList.length))); }
  function pendDraw() { const vis = st.visit ? st.visit.kind : null, test = testPrize !== undefined || testList.length > 0, z = draw(); let c = 0; if (z) { z.vis = vis; c = dropTone(z); } return { z: z || null, c, vis, test }; }
  function pendPeek(key) {
    if (!st[key] || !Array.isArray(st[key].holds)) st[key] = { holds: [] };
    if (!pendOk(st[key].next)) { st[key].next = pendDraw(); touch(); save(); }      
    return st[key].next;
  }
  const mkPlay = (key, helpId) => ({
    stock: () => stockNow(),
    left: () => dropLeft(),
    high: () => (TCCare.on ? TCCare.S.high || 0 : 0),
    holds: () => (key === 'sh' ? shootHolds() : dropHolds()).map(z => JSON.parse(JSON.stringify(z))),
    se: (name, gain) => SND.se('tc_se_' + name + '.m4a', gain),
    
    help: typeof window !== 'undefined' && window.TengelHelp ? () => { window.TengelHelp.open(helpId); } : null,
    quiet: on => { SND.bgm(on ? '' : null); },      
    
    
    peek() {
      if (!TCCare.on || TCCare.S.stock < 1 || dropLeft() < 1) return 0;
      try { return pendPeek(key).c || 0; } catch (e) { return 0; }
    },
    drop() {
      if (!TCCare.on || TCCare.S.stock < 1 || dropLeft() < 1) return { ok: false };
      if (!TCCare.dropUse(clock())) return { ok: false };
      if (!st[key] || !Array.isArray(st[key].holds)) st[key] = { holds: [] };
      const had = !!st[key].next, P = pendOk(st[key].next) ? st[key].next : pendDraw();      
      st[key].next = null;
      const z = P.z ? JSON.parse(JSON.stringify(P.z)) : null;
      if (!z) { if (had) { touch(); save(); } return { ok: true, z: null, c: 0 }; }      
      prep(z); z.vis = P.vis; z.c = P.c;
      st[key].holds.push(JSON.parse(JSON.stringify(z))); touch(); save();
      try { if (window.TCFX && TCFX.warm) TCFX.warm(z); } catch (e) {   }      
      return { ok: true, z, c: z.c };
    },
    
    async show(z) {
      if (z.k === 'pt' || !window.TCFX) { const v = give(z); if (ov) paintHead(); return v; }
      return prizeFx(z);
    },
  });
  const DROP = mkPlay('dp', 'drop'), SHOOT = mkPlay('sh', 'shoot');      
  
  
  
  
  const toyW = () => { try { const w = window.TengelWallet; return w && w.on && w.toy ? w.toy : null; } catch (e) { return null; } };
  const dropLocked = () => { const t = toyW(); return !!t && !t.has('drop'); };
  const toyCost = () => { const t = toyW(); return (t && +t.cost) || 3000; };
  let toyAsking = false;
  function dropTap() {
    const t = toyW();
    if (!t || t.has('drop')) { dropOpen(false); return; }
    if (toyAsking) return; toyAsking = true;
    Promise.resolve(t.ask('drop')).then(ok => { toyAsking = false; if (ok) dropOpen(false); }, () => { toyAsking = false; });
  }
  async function dropOpen(resume) {
    if (dropping || busy || resetting || !built || !dropOk() || !TCCare.on) return false;
    dropping = true; busy = true; TCCare.roulette(true);      
    SND.preload(DROP_SE.concat(GEKI_SE));      
    let r = null;
    try { r = await TCDrop.open(stage, DROP, { resume: !!resume || dropHolds().length > 0 }); }      
    catch (e) { r = null; }
    finally {
      busy = false; dropping = false; TCCare.roulette(false); testList = [];      
      if (st.dp && st.dp.next && st.dp.next.test) { st.dp.next = null; touch(); save(); }      
      if (r && r.used > 0) TCCare.pushDone(clock());           
      if (ov) paintHead(); ptSync();
      if (r && !r.aborted && dropHolds().length) later.push(() => { dropResume().catch(() => { }); });      
    }
    return true;
  }
  
  async function dropResume() {
    if (!dropHolds().length || dropping) return;
    let ok = dropOk();
    if (!ok && window.TCDrop) { try { ok = await TCDrop.load(); } catch (e) { ok = false; } }
    if (!dropHolds().length || dropping) return;
    if (ok && !busy && !resetting && TCCare.on) { dropOpen(true); return; }
    if (ok) { later.push(() => { setTimeout(() => dropResume().catch(() => { }), 1500); }); return; }      
    let v = 0, tk = 0, ct = 0;
    for (const z of dropHolds().slice()) { if (z.k === 'tk') tk += z.n || 1; if (z.k === 'ct') ct += 1; v += give(z); }
    if (ov) paintHead();
    later.push(() => msg(`🎁 前の当たり（${[v > 0 ? v.toLocaleString('ja-JP') + 'P' : '', tk > 0 ? 'チケット ' + tk + '枚' : '', ct > 0 ? 'バトルコイン増幅チケット ' + ct + '枚' : ''].filter(Boolean).join('・')}）を受け取ったよ`, 3.6));
  }

  
  
  
  let shooting = false;
  async function shootOpen(resume) {
    if (shooting || dropping || busy || resetting || !built || !shootOk() || !TCCare.on) return false;
    shooting = true; busy = true; TCCare.roulette(true);
    SND.preload(['tc_se_sh_shot.m4a', 'tc_se_sh_break.m4a'].concat(DROP_SE, GEKI_SE));
    let r = null;
    try { r = await TCShoot.open(stage, SHOOT, { resume: !!resume || shootHolds().length > 0 }); }
    catch (e) { r = null; }
    finally {
      busy = false; shooting = false; TCCare.roulette(false); testList = [];
      if (st.sh && st.sh.next && st.sh.next.test) { st.sh.next = null; touch(); save(); }      
      if (r && r.used > 0) TCCare.pushDone(clock());
      if (ov) paintHead(); ptSync();
      if (r && !r.aborted && shootHolds().length) later.push(() => { shootResume().catch(() => { }); });
    }
    return true;
  }
  async function shootResume() {                       
    if (!shootHolds().length || shooting) return;
    let ok = !!(window.TCShoot && TCShoot.ready());
    if (!ok && window.TCShoot) { try { ok = await TCShoot.load(); } catch (e) { ok = false; } }
    if (!shootHolds().length || shooting) return;
    if (ok && ultraOwned() && !busy && !resetting && TCCare.on) { shootOpen(true); return; }
    if (ok && ultraOwned()) { later.push(() => { setTimeout(() => shootResume().catch(() => { }), 1500); }); return; }
    let v = 0, tk = 0, ct = 0;
    for (const z of shootHolds().slice()) { if (z.k === 'tk') tk += z.n || 1; if (z.k === 'ct') ct += 1; v += give(z); }
    if (ov) paintHead();
    later.push(() => msg(`🎁 前の当たり（${[v > 0 ? v.toLocaleString('ja-JP') + 'P' : '', tk > 0 ? 'チケット ' + tk + '枚' : '', ct > 0 ? 'バトルコイン増幅チケット ' + ct + '枚' : ''].filter(Boolean).join('・')}）を受け取ったよ`, 3.6));
  }

  
  
  
  
  
  
  
  
  
  
  
  const PACKS = () => { const P = window.TengelPoints; return (P && P.TOKEN_PACKS ? P.TOKEN_PACKS : [[1, 100], [5, 500], [10, 1000], [15, 1500], [20, 2000], [25, 2500]]).map(x => x.slice()); };      
  const stockNow = () => { if (TCCare.on && TCCare.S.stock !== st.stock) { st.stock = TCCare.S.stock; touch(); } return st.stock; };      
  function stockSet(n, plus) {                         
    st.stock = n; touch();
    if (TCCare.on) { const S = TCCare.S, t = clock(); S.stock = n; S.stockShow = n; S.stockBump = t; if (plus) S.fx.push({ k: 'plus', t0: t, txt: '+' + plus }); }
  }
  const buyShow = () => !!(built && TCCare.on && HO && BR && !busy && !resetting && careIdle() && !TCCare.S.fxHold && !panelOpen());      
  const BUY = {
    
    info() {
      const w = window.TengelWallet, stock = st ? stockNow() : 0, pts = w && w.avail ? w.avail() : 0;
      return { stock, max: TOKEN_MAX, room: Math.max(0, TOKEN_MAX - stock), points: pts, ready: !!(w && w.tc), busy: buying, every: TOKEN_MIN, step: TOKEN_STEP, tickets: st ? st.hb.tk : 0, ticketN: TCDuel.TK,
        packs: PACKS().map(([n, c]) => ({ n, cost: c, state: stock + n > TOKEN_MAX ? 'full' : pts < c ? 'short' : 'ok' })) };
    },
    
    async buy(n) {
      const w = window.TengelWallet, pk = PACKS().find(x => x[0] === +n);
      if (!st || !w || !w.tc || !pk) return { ok: false, why: 'off' };
      if (buying) return { ok: false, why: 'busy' };
      buying = true;
      try {
        stockNow();                                    
        const got = accrue(tnow());                    
        if (got > 0) stockSet(st.stock, got);
        const s0 = st.stock;
        if (s0 + pk[0] > TOKEN_MAX) return { ok: false, why: 'full', room: Math.max(0, TOKEN_MAX - s0) };
        const id = 'b' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e9).toString(36);
        st.buy = { id, n: pk[0] }; touch(); save();
        let r; try { r = await w.tc.buy(id, pk[0]); } catch (e) { r = { ok: false, why: 'err' }; }
        if (!r || !r.ok) { st.buy = null; touch(); save(); return r || { ok: false, why: 'err' }; }
        const s1 = stockNow() + pk[0];
        st.buy = null; stockSet(s1, pk[0]); save();    
        SND.se('tc_se_stock.m4a');
        return { ok: true, n: pk[0], cost: pk[1], stock: s1 };
      } finally { buying = false; }
    },
    
    useTicket() {
      if (!st || st.hb.tk < 1) return { ok: false, why: 'off' }; if (buying) return { ok: false, why: 'busy' };
      const got = accrue(tnow()); if (got > 0) stockSet(st.stock, got);
      const s0 = stockNow(), n = TCDuel.TK; if (s0 + n > TOKEN_MAX) return { ok: false, why: 'full', room: Math.max(0, TOKEN_MAX - s0) };
      st.hb.tk -= 1; stockSet(s0 + n, n); save(); SND.se('tc_se_stock.m4a'); return { ok: true, n, stock: s0 + n };
    },
    guide() { if (window.TCGuide) TCGuide.open(stage, { anim: true }); },
    se: name => SND.se('tc_se_' + name + '.m4a'),
  };
  async function recoverBuy() {                        
    const b = st.buy; if (!b) return;
    const w = window.TengelWallet, n = Math.max(0, Math.round(+b.n || 0));
    if (!b.id || !n) { st.buy = null; touch(); save(); return; }
    if (!w || !w.tc) return;                           
    try { await w.ready; } catch (e) { return; }
    if (buying || !st.buy || st.buy.id !== b.id) return;
    if (w.tc.paid(b.id)) { st.buy = null; stockSet(stockNow() + n, n); save(); later.push(() => msg(`🎟 前に買った\nお世話トークン${n}個を\n受け取ったよ`, 3.6)); }
    else { st.buy = null; touch(); save(); }
  }

  
  
  
  
  
  
  
  function testOn() { return !!(window.__TEST && window.TCTest); }
  let testPrize;                 
  let testList = [];             
  let testGold = false;          
  let testRace = '';             
  const testFree = () => !!(HO && BR && !busy && !resetting && careIdle());      
  const TEST = {
    info() {
      const S = TCCare.S;
      return { visit: st.visit ? st.visit.kind : null, left: st.visit ? visitLeft(tnow()) : null, stock: S.stock, heart: S.heart, high: S.high || 0, tickets: st.tickets || 0, cares: st.cares, color: COLOR_JA[COLORS[st.color % COLORS.length]],
        prize: testPrize, gold: testGold, flags: Object.assign({}, S.test || {}), trash: (BR && BR.trash ? BR.trash.length : 0), run: JSON.parse(JSON.stringify(st.run)), tr: S.tr, lv: st.lv, pend: racePend(), race: testRace, poops: (BR && BR.poops ? BR.poops.length : 0), free: testFree(), push: !!S.push };      
    },
    
    async visit(kind) {
      if (!testOn()) return 'off';
      kind = kind === 'maboroshi' || kind === 'kamisama' ? kind : null;
      if ((st.visit ? st.visit.kind : null) === kind) return 'same';
      if (!testFree()) return 'busy';
      resetting = true;
      try { if (kind) { forceNext = kind; await doReset(); } else await endVisit(); } finally { resetting = false; forceNext = undefined; }
      return 'ok';
    },
    
    
    async prize(z, horse) {
      if (!testOn()) return 'off';
      if (z === undefined) { testPrize = undefined; testList = []; return 'ok'; }
      if (horse) { const r = await TEST.visit(horse === 'normal' ? null : horse); if (r === 'busy' || r === 'off') return r; }
      testPrize = z ? JSON.parse(JSON.stringify(z)) : null;
      if (TCCare.S.stock < 1) TEST.tokens();          
      return 'ok';
    },
    tokens(n) {                           
      if (!testOn()) return 'off';
      const S = TCCare.S; st.stock = n == null ? Math.max(st.stock, TOKEN_MAX) : Math.max(0, Math.min(TOKEN_MAX, Math.round(n))); st.stockAt = tnow(); S.stock = st.stock; S.stockBump = clock(); touch(); save(); return 'ok';
    },
    
    
    grow(k) {
      if (!testOn()) return 'off';
      if (!testFree() || growing || growWant()) return 'busy';
      if (k === 'switch' || st.lv >= LV_N - 1) { st.cares = SWITCH_AT - 1; st.lv = LV_N - 1; } else st.cares = GROW_AT[st.lv] - 1;
      touch(); save(); useHorse(false, true);
      return { cares: st.cares, at: st.cares + 1 };
    },
    
    ahead(min) {
      if (!testOn()) return 'off';
      stockNow(); if (st.stock >= TOKEN_MAX) return 'max';
      st.stockAt = Math.min(st.stockAt, tnow()) - Math.max(1, Math.round(+min || TOKEN_MIN)) * 60000; touch(); return 'ok';      
    },
    
    push() {
      if (!testOn()) return 'off';
      if (!testFree()) return 'busy';
      if (TCCare.S.stock < 1) TEST.tokens();
      TCCare.pushShow(clock() + 0.25); return 'ok';
    },
    
    
    
    
    
    async drop(list, open, horse) {
      if (!testOn()) return 'off';
      if (open && !dropOk()) return 'none';
      if (horse) { const r = await TEST.visit(horse === 'normal' ? null : horse); if (r === 'busy' || r === 'off') return r; }
      const Z = [null, { k: 'pt', v: 100 }, { k: 'rt', tier: 'normal' }, { k: 'rt', tier: 'maboroshi' }, { k: 'rt', tier: 'kamisama' }, { k: 'zn' }, { k: 'tk', n: 1 }, { k: 'gk' }, { k: 'ct', x: 2 }, { k: 'ct', x: 5 }];      
      testList = (Array.isArray(list) ? list : []).map(c => (c && typeof c === 'object' ? JSON.parse(JSON.stringify(c)) : Z[c] ? JSON.parse(JSON.stringify(Z[c])) : null));
      if (!open) return 'ok';
      if (!testFree() && !(TCCare.on && TCCare.S.push && careFree() && !busy && !resetting)) { testList = []; return 'busy'; }
      if (TCCare.S.stock < 5) TEST.tokens();
      if (!TCCare.S.push) TCCare.pushShow(clock());
      dropOpen(false); return 'ok';
    },
    
    async shoot(list, open, horse) {
      if (!testOn()) return 'off';
      if (open && !shootOk()) { if (window.TCShoot && ultraOwned()) { try { await TCShoot.load(); } catch (e) {   } } if (!shootOk()) return 'none'; }
      if (horse) { const r = await TEST.visit(horse === 'normal' ? null : horse); if (r === 'busy' || r === 'off') return r; }
      const Z = [null, { k: 'pt', v: 100 }, { k: 'rt', tier: 'normal' }, { k: 'rt', tier: 'maboroshi' }, { k: 'rt', tier: 'kamisama' }, { k: 'zn' }, { k: 'tk', n: 1 }, { k: 'gk' }, { k: 'ct', x: 2 }, { k: 'ct', x: 5 }];
      testList = (Array.isArray(list) ? list : []).map(c => (c && typeof c === 'object' ? JSON.parse(JSON.stringify(c)) : Z[c] ? JSON.parse(JSON.stringify(Z[c])) : null));
      if (!open) return 'ok';
      if (!testFree() && !(TCCare.on && TCCare.S.push && careFree() && !busy && !resetting)) { testList = []; return 'busy'; }
      if (TCCare.S.stock < 5) TEST.tokens();
      if (!TCCare.S.push) TCCare.pushShow(clock());
      shootOpen(false); return 'ok';
    },
    
    heart(win) {
      if (!testOn()) return 'off';
      const S = TCCare.S; if (S.busy || S.lot) return 'busy';
      const n = TCCare.RULE.max - 1; S.heart = S.heartShow = n; st.heart = n; S.coolUntil = -1e9; S.petN = 0; S.drainT = null;
      S.test = Object.assign(S.test || {}, { win: !!win, hearts: 1 }); touch(); return 'ok';      
    },
    
    petHearts(n) { if (!testOn()) return 'off'; const S = TCCare.S; if (S.busy || S.lot) return 'busy'; S.coolUntil = -1e9; S.petN = 0; S.test = Object.assign(S.test || {}, { hearts: Math.max(0, Math.min(3, Math.round(+n || 0))) }); return 'ok'; },
    
    heartAhead(min) {
      if (!testOn()) return 'off';
      const R = TCCare.RULE; if (TCCare.on) gaugeSync();
      if ((+st.heart || 0) >= R.autoMax) return 'max';
      st.hauto = Math.min(st.hauto, tnow()) - Math.max(1, Math.round(+min || R.autoEvery / 60)) * 60000; touch(); return 'ok';      
    },
    
    flag(k, v) {
      if (!testOn() || ['gold', 'beg', 'rare', 'nibble', 'call'].indexOf(k) < 0) return 'off';
      const S = TCCare.S; S.test = Object.assign(S.test || {}, { [k]: v }); return 'ok';
    },
    high() {
      if (!testOn()) return 'off';
      const S = TCCare.S, t = clock(); S.high = HIGH_N; S.highBump = t; S.fx.push({ k: 'luck', t0: t, dur: 2.6 }); SND.se('tc_se_luck.m4a'); st.high = HIGH_N; touch(); return 'ok';
    },
    trash() {
      if (!testOn()) return 'off';
      if (st.trash.length || (BR && BR.trash && BR.trash.length)) return 'have';
      if (!testFree()) return 'busy';
      spawnTrash(clock(), false); return 'ok';
    },
    
    poop(gold) {
      if (!testOn()) return 'off';
      if (!BR || (BR.poops || []).filter(q => !q.sw).length >= 3) return 'full';
      if (!testFree()) return 'busy';
      BR.poopReq = true; if (gold) testGold = true; return 'ok';
    },
    
    noti(k) {
      if (!testOn()) return 'off';
      if (!testFree()) return 'busy';
      testNoti = k === 'gold' ? 'gold' : 'full'; window.__tcNoteNow = Date.now() + 600000; close();
      note('10秒後にお知らせが出るよ。すぐホーム画面に戻って待ってね（開いたまま待つと、画面の上に出るよ）'); return 'ok';
    },
    
    
    
    
    duel(k) {
      if (!testOn()) return 'off'; if (k === 'tk') { DUEL.win('test-' + Date.now()); return 'ok'; }
      if (!runOpen()) return 'lock'; if (!testFree()) return 'busy'; duelOpen(); if (!TCDuel.isOpen()) return 'busy'; TCDuel._t.solo(TCTest.bot(), k === 'quick'); return 'ok';
    },
    run(k, v) {
      if (!testOn()) return 'off'; const S = TCCare.S, R = st.run;
      if (k === 'ahead') { gaugeSync(); if (!runOpen()) return 'lock'; if (st.tr >= TCCare.RULE.tr.autoMax) return 'max'; st.trAt = Math.min(st.trAt, tnow()) - 180000; touch(); return 'ok'; }
      if (!testFree() || growing || racing) return 'busy';
      if (k === 'open' || k === 'adult') { runFresh(); st.race = null; const o = k === 'open'; st.cares = GROW_AT[3] - (o ? 1 : 0); st.lv = o ? 3 : 4; st.run.m = [2, 1, o ? 0 : 1, 0]; st.run.given = o ? 3 : 4; }      
      else if (k === 'marks') { let n = TCRun.due(st.cares) + 1; if (n > TCRun.RULE.marks || TCRun.done(st.run)) { n = 1; runFresh(); } st.cares = n * TCRun.RULE.step - 1; st.lv = lvOf(st.cares); st.run.given = n - 1; TCRun.fitReset(); }      
      else if (k === 'm') { R.m = v.slice(0, 4); R.given = Math.min(TCRun.due(st.cares), R.m.reduce((a, b) => a + b, 0)); TCRun.fitReset(); }
      else if (k === 'bond') R.bond = Math.max(0, v | 0); else if (k === 'train') R.train = Math.max(0, v | 0);
      else if (k === 'tr') { if (!runOpen()) return 'lock'; S.tr = S.trShow = st.tr = 9; S.trDrainT = null; S.test = Object.assign(S.test || {}, { trHearts: 1, trWin: !!v }); if (S.stock >= TCCare.RULE.lotStock) TEST.tokens(19); }
      else if (k === 'tickets') { if (!runOpen()) return 'lock'; R.places = []; R.tk = TCRun.RULE.tickets; R.got = 1; st.race = null; }
      else if (k === 'win' || k === 'lose' || k === 'cheer' || k === 'cheer0') { testRace = k; }
      else return 'off';
      touch(); save(); useHorse(false, true); return 'ok';
    },
    
    msg: (txt, sec) => msg(txt, sec),
  };

  
  
  
  
  
  const GOV_Q = [1, 0.82, 0.68], GOV_N = 120, GOV_BAD = 0.4, GOV_SAME = 0.75, GOV_WAIT = 45;
  const GOV = { q: 1, step: 0, off: false, n: 0, slow: 0, wait: GOV_WAIT, base: 0, last: 0 };
  function govSet(step, off) { GOV.step = step; GOV.q = GOV_Q[step]; GOV.off = !!off; GOV.n = GOV.slow = 0; GOV.wait = GOV_WAIT; if (ov && stage && cvGL) layout(); }
  
  
  
  const fxCover = () => { try { return !!(cvFx && window.TCFX && TCFX.covers && TCFX.covers(cvFx)); } catch (e) { return false; } };      
  const govHold = () => TCRun.isOpen() || TCDuel.isOpen() || fxCover() || !!(cvFx && cvFx.classList.contains('on')) || !!(window.TCShoot && TCShoot.isOpen && TCShoot.isOpen()) || !!(window.TCDrop && TCDrop.isOpen && TCDrop.isOpen());
  function govern(now) {
    const d = now - GOV.last; GOV.last = now;
    if (govHold()) { GOV.n = GOV.slow = 0; GOV.wait = Math.max(GOV.wait, 30); return; }      
    if (GOV.off || !(d > 0) || d > 250) return;                    
    if (GOV.wait > 0) { GOV.wait--; return; }
    GOV.n++; if (d > 25) GOV.slow++;
    if (GOV.n < GOV_N) return;
    const r = GOV.slow / GOV.n; GOV.n = GOV.slow = 0;
    if (GOV.step > 0 && GOV.base > 0 && r >= GOV.base * GOV_SAME) { govSet(GOV.step - 1, true); return; }      
    GOV.base = 0;
    if (r < GOV_BAD) return;                                        
    if (GOV.step >= GOV_Q.length - 1) { GOV.off = true; return; }   
    GOV.base = r; govSet(GOV.step + 1, false);
  }

  
  function frame(now) {
    raf = requestAnimationFrame(frame);
    govern(now);
    lastDraw = now;
    const t = clock(), dt = lastT == null ? 1 / 60 : Math.max(0, Math.min(0.1, t - lastT)); lastT = t;
    const ms = Date.now(), gms = tnow();
    
    if (TCCare.on && TCCare.S.stock !== st.stock) { st.stock = TCCare.S.stock; touch(); }
    const got = buying ? 0 : accrue(gms);              
    if (got > 0 && TCCare.on) { const S = TCCare.S; S.stock = st.stock; S.stockShow = st.stock; S.stockBump = t; S.fx.push({ k: 'plus', t0: t, txt: '+' + got }); }      
    if (TCCare.on) {      
      gaugeSync();
      const hg = heartAccrue(gms); if (hg > 0) TCCare.heartAuto(hg, t);
      const tg = trAccrue(gms); if (tg > 0) TCCare.trAuto(tg, t);      
      runStep(t);
    }
    if (t >= nextTick) { nextTick = t + TICK; if (t > 3) chance(t); }
    if (!resetting) trashStep(gms, t);
    if (st.pq && st.pq.length && t > 0.6) awayStep(gms);      
    if (BR && !st.visit) BR.tod = tod();
    if (st.visit) st.visit.el = (+st.visit.el || 0) + dt;                                       
    if (st.visit && visitLeft(gms) <= 0 && !busy && careFree() && !st.pend && !panelOpen() && !resetting && !lotFx() && !growing) { resetting = true; endVisit().catch(() => { }).finally(() => { resetting = false; }); }      
    else if (!resetting) resetStep(gms, dt, t);
    if (TCCare.on) TCCare.S.vinfo = st.visit ? { kind: st.visit.kind, left: visitLeft(gms), n: Math.min(st.rs.n || 0, RESET_CARES), need: RESET_CARES, timer: rsLeft(gms), draws: Math.min(st.rs.n || 0, drawMax() || 0), max: drawMax() } : null;      
    if (resetting) {   }
    else if (!busy && field.field && field.field !== fieldName() && !frame._sw) { frame._sw = true; syncField().finally(() => { frame._sw = false; }); }
    while (later.length) { try { later.shift()(); } catch (e) { } }
    if (!resetting) growStep();      
    if (!HO || !BR) return;
    const ZV = TCCare.on ? TCCare.view() : null;
    let hid = !!(window.TCDrop && TCDrop.covers && TCDrop.covers()) || !!(window.TCShoot && TCShoot.covers && TCShoot.covers());      
    if (!hid && (TCRun.covers() || TCDuel.raceOn())) hid = true;      
    if (!hid && fxCover()) hid = true;      
    if (mustDraw > 0) { mustDraw--; hid = false; }
    if (hid) hidN++;
    if (!hid) field.render(t, ZV);
    const cvv = gl.canvas, kk = cvv.width / W, Z = ZV ? ZV.z : 1, ZX = ZV ? ZV.cx : W / 2, ZY = ZV ? ZV.cy : H / 2;
    if (TCCare.on) TCCare.pre(t, dt);
    TCHorse.step(HO, BR, t, dt, BR.rnd);
    const sign = hid ? null : hsPrep(field.field || fieldName());      
    TCHorse.draw(HO, BR, t, { W: cvv.width, H: cvv.height, k: kk * Z, ox: cvv.width / 2 - ZX * kk * Z, oy: cvv.height / 2 - ZY * kk * Z, dry: hid, sign });      
    if (TCCare.on) TCCare.post(t, hid);
    hsFrame(Z, ZX, ZY, hid);      
    
    const S = TCCare.S;
    if (S.stock !== st.stock) { st.stock = S.stock; touch(); }
    gaugeSync();
    if ((S.high || 0) !== (st.high || 0)) { st.high = S.high || 0; touch(); }
    const ps = (BR.poops || []).filter(q => !q.sw).map(q => { if (q.gold == null) { q.gold = testGold || Math.random() < P_GOLD; testGold = false; if (q.gold) luckMsg(); } return { x: Math.round(q.x), y: Math.round(q.y), img: q.img || 0, w: q.w, gold: !!q.gold }; });
    if (JSON.stringify(ps) !== JSON.stringify(st.poops)) { st.poops = ps; touch(); }
    if (dirty && ms - saveAt > 2000) { saveAt = ms; save(); }
  }
  
  const noteSync = () => { try { document.dispatchEvent(new CustomEvent('tengel:tcnote')); } catch (e) {   } };
  function pause() { const was = running; running = false; cancelAnimationFrame(raf); clearTimeout(preT); SND.stopAll(); if (was && st && BR) awayPlan(tnow()); if (dirty) save(); if (was) noteSync(); }      
  function resume() {
    if (running) return; running = true; if (Array.isArray(st.pq) && st.pq.length) { const nw = tnow(); st.pq = st.pq.filter(q => q && +q.at <= nw); touch(); } noteSync(); lastT = null; lastDraw = 0; growT = clock() + 1.2; hsPos = ''; GOV.last = 0; GOV.n = GOV.slow = 0; GOV.wait = GOV_WAIT; SND.unlock(); syncField(); if (racing) SND.bgm('none'); raf = requestAnimationFrame(frame); preloadNormal();
    mustDraw = 3; if (window.TCCare && TCCare.REC) { TCCare.REC.dirty(); if (TCCare.REC2) TCCare.REC2.dirty(); }      
  }

  
  let ready = null;
  async function init() {
    load(); build(); paintHead(); SND.setOn(st.snd);
    ov.classList.add('on'); const cs = layout();
    field = TCField.create(cvGL); if (!field) throw new Error('webgl');
    gl = field.gl; tBase = performance.now();
    if (!st.fav || st.fav.day !== today()) { st.fav = { day: today(), kind: ['esa', 'apple', 'carrot'][Math.floor(Math.random() * 3)] }; touch(); }
    if (st.visit && (tnow() > st.visit.until || (+st.visit.el || 0) >= VISIT_MIN * 60)) st.visit = null;
    if (st.pend) {      
      const z = st.pend, v = give(z);
      later.push(() => msg(z.k === 'tk' ? `🎫 前の当たり（チケット ${z.n || 1}枚）を受け取ったよ` : z.k === 'ct' ? `🎫 前の当たり（バトルコイン増幅チケット ×${+z.x === 5 ? 5 : 2}）を受け取ったよ` : `🎁 前の当たり（${v.toLocaleString('ja-JP')}P）を受け取ったよ`, 3.6));
    }
    accrue(tnow()); heartAccrue(tnow()); trAccrue(tnow());      
    TCRun.init({ run: () => st.run, next: () => TCRun.next(st.run, st.cares), open: runOpen, pending: racePend, name: horseName, ov: () => ov, box: () => ov.querySelector('.tcwr'), se: SND.se, fade: SND.fade, onUp: runUp, onSwitch: swUp });      
    TCDuel.init(DUEL);      
    if (window.TCDrop) TCDrop.load().catch(() => { });      
    if (window.TCShoot && ultraOwned()) TCShoot.load().catch(() => { });      
    await Promise.all([useHorse(true), field.setField(fieldName())]); paintBg(fieldName());
    await TCCare.init({ horse: HO, brain: BR, canvas: cvOv, top: cvTop, cs, tod: tod(), bg: st.visit ? fieldName() : '', stageNo: stageL(st.lv),
      lottery, onPrize, onEvent: onCareEvent, banTop: 290, dropX: 726, hiX: 580, hiY: 204, points: walletTotal, onHelp: () => { if (window.TCGuide) TCGuide.open(stage, { anim: true }); },
      onBuy: () => { if (!window.TCBuy || !buyShow()) return false; TCBuy.open(stage, BUY); return true; },      
      stockMax: TOKEN_MAX, bulk: !!st.bulk, onBulk: v => { st.bulk = !!v; touch(); save(); }, onPush: on => { st.push = !!on; touch(); save(); },
      dropOk, onDrop: () => { dropTap(); }, dropLock: () => (dropLocked() ? toyCost() : 0), onDropHelp: window.TengelHelp ? () => { window.TengelHelp.open('drop'); } : null,      
      shootOk, onShoot: () => { shootOpen(false); }, onShootHelp: window.TengelHelp ? () => { window.TengelHelp.open('shoot'); } : null,      
      shootLocked, onShootLocked: () => { shootGuide().catch(() => { }); },      
           
      run: { show: () => !st.visit, open: runOpen, icon: () => TCRun._t.IM.train || null, lockLine: () => `5段階目の大きさで解放${openLeft() > 0 ? `（あと${openLeft()}回）` : ''}`, press: TCRun.press, tap: runTap, train: trainGo, drawFit: TCRun.drawFit, drawRun: TCRun.drawRun,
        hitFit: TCRun.hitFit, hit: TCRun.hit, noteY: TCRun.noteY, drawChip: TCRun.chip, chip: () => { const n = st.visit ? null : TCRun.next(st.run, st.cares); return !n ? 0 : n.pend || n.left === 1 ? 2 : 1; } },      
      lotFree: () => !busy && !resetting && !panelOpen() && !st.pend, drawLeft });      
    const S = TCCare.S; S.heart = S.heartShow = st.heart || 0; S.tr = S.trShow = st.tr; S.runK = S.fitK = st.visit ? 0 : 1; S.stock = S.stockShow = st.stock; S.high = st.high || 0; S.fav = st.fav.kind;
    if (st.push) { if (st.stock >= 1) TCCare.pushShow(clock() + 0.9); else { st.push = false; touch(); } }      
    nextTick = clock() + TICK;
    try { if (window.TCFX && TCFX.idle) await Promise.race([TCFX.idle(cvFx), new Promise(r => setTimeout(r, 1500))]); } catch (e) {   }      
    recoverBuy().catch(() => { });                     
    SND.preload(['tc_bgm_roulette.m4a', 'tc_se_button.m4a', 'tc_se_unfold.m4a', 'tc_se_rub.m4a', 'tc_se_heart.m4a', 'tc_se_pick.m4a', 'tc_se_chooser.m4a', 'tc_se_token.m4a', 'tc_se_pfo.m4a', 'tc_se_piron.m4a', 'tc_se_dedeen.m4a', 'tc_se_kyuin.m4a', 'sfx_sdp4.m4a', 'tc_se_grow.m4a']);      
  }
  async function open(opt) {
    SND.unlock();
    try {
      if (!ready) ready = init(); else { load(); ov.classList.add('on'); layout(); TCRun.fitReset(); const S = TCCare.S; S.heart = S.heartShow = st.heart || 0; S.tr = S.trShow = st.tr; S.high = st.high || 0; S.wakeT = clock(); if (BR && careFree()) BR.trash = st.trash.map(q => trashLive(q)); if (HO) useHorse(false, true).catch(() => { }); }      
      await ready;
    } catch (e) { ready = null; if (ov) ov.classList.remove('on'); note('トレーニングセンターを開けなかったよ（' + (e && e.message || e) + '）'); return; }      
    const ld = ov.querySelector('.tcld'); if (ld) ld.remove();
    paintHead(); paintName(); layout(); accrue(tnow()); heartAccrue(tnow()); trAccrue(tnow()); ptSync();      
    if (TCCare.on) { const S = TCCare.S; S.stock = S.stockShow = st.stock; S.heart = S.heartShow = st.heart || 0; S.tr = S.trShow = st.tr; S.ptShow = null; }
    resume();
    if (st.race) { if (st.race.fin) racePay(st.race); else later.push(() => { if (!st.pend) msg('🏇 レースの続きがあるよ！\n「レースへ出走する」から\n見られるよ', 3.6); }); }      
    duelRecover().catch(() => { });      
    if (dropHolds().length && !dropping) later.push(() => { dropResume().catch(() => { }); });      
    else if (shootHolds().length && !shooting) later.push(() => { shootResume().catch(() => { }); });      
    if (window.TCShoot && ultraOwned() && !TCShoot.ready()) TCShoot.load().catch(() => { });      
    if (opt && opt.plan && window.TCPlan) window.TCPlan.open(ov);
    if (opt && opt.test && testOn() && !TCTest.isOpen()) TCTest.open(stage, TEST);      
  }
  function close() {
    nameClose(); TCDuel.close(); TCRun.closeAll();      
    if (window.TCPlan && window.TCPlan.isOpen && window.TCPlan.isOpen()) window.TCPlan.close();
    if (window.TCGuide && TCGuide.isOpen && TCGuide.isOpen()) TCGuide.close();
    if (window.TCBuy && TCBuy.isOpen && TCBuy.isOpen()) TCBuy.close();
    if (window.TCDrop && TCDrop.isOpen && TCDrop.isOpen()) TCDrop.close();      
    if (window.TCShoot && TCShoot.isOpen && TCShoot.isOpen()) TCShoot.close();      
    pause(); save(); if (ov) ov.classList.remove('on');
    try { document.dispatchEvent(new CustomEvent('tengel:tc')); } catch (e) { }      
  }
  
  const tickets = { count: () => { if (!st) load(); return st.tickets || 0; }, use: () => { if (!st) load(); if ((st.tickets || 0) < 1) return false; st.tickets -= 1; save(); if (ov) paintHead(); return true; },
    back: () => { if (!st) load(); st.tickets = (st.tickets || 0) + 1; save(); if (ov) paintHead(); return true; },
    
    add: (n, id) => { if (!st) load(); n = Math.max(0, Math.round(+n || 0)); if (!n) return false; const g = Array.isArray(st.tkGot) ? st.tkGot : []; if (id) { if (g.indexOf(String(id)) >= 0) return false; g.push(String(id)); st.tkGot = g.slice(-50); } st.tickets = (st.tickets || 0) + n; save(); if (ov) paintHead(); return true; } };      
  
  
  const tokens = {
    now: () => {
      if (!st) load();
      stockNow(); const got = accrue(tnow());
      if (got > 0) stockSet(st.stock, got);
      save();
      return { stock: st.stock, max: TOKEN_MAX };
    }
  };
  return { open, close, tickets, tokens, get state() { return st; }, test: TEST, buy: BUY, _snd: SND, farm: { name: farmName, open: nameOpen, close: nameClose, isOpen: nameIsOpen, clean: farmClean, DEF: FARM_DEF, MAX: FARM_MAX, set: nameSet, dialog: nameDialog }, horse: { name: horseName, can: hnCan, open: () => nameOpen('horse'), set: hnSet, DEF: HN_DEF, MAX: HN_MAX, sign: { HS, TXT: HS_TXT, key: () => hsKey, lines: hsLines, paint: hsTest }, GROW_STEP, GROW_AT, SWITCH_AT, lvOf, move: growMove, want: growWant, free: growFree, get growing() { return growing; } }, _t: { awayPlan, awayStep, awaySpot, POOP_MAX, dropOpen, dropResume, dropTone, dropOk, dropLeft, dropTap, dropLocked, DROP, prep, buyShow, recoverBuy, PACKS, ZONE, GEKI, GEKI_SE, DROP_SE, zoneV, zoneRoll, gov: GOV, get hidN() { return hidN; }, govern, govSet, GOV_Q, lottery, draw, give, onPrize, PRIZES, PRIZES_VISIT, fieldName, startVisit, endVisit, doReset, nextHorse, horses: () => ({ key: horseKey, ho: HO, keys: Object.keys(hcache), loading: Object.keys(hload), field: field ? field.cached : [] }), drawMax, drawLeft, force: k => { forceNext = k; }, chance, rsLeft, visitLeft, RT, trash: { spawn: quiet => spawnTrash(clock(), quiet), spots: trashSpots, items: trashItems, step: trashStep, min: TRASH_MIN, n: TRASH_N }, ODDS: { trashMin: TRASH_MIN, trashN: TRASH_N, poop: P_POOP, gold: P_GOLD, high: P_HIGH, mab: P_MAB, kami: P_KAMI, highX: HIGH_X, highN: HIGH_N, tick: TICK, visitMin: VISIT_MIN, visitDraws: Object.assign({}, VISIT_DRAWS), capWait: CAP_WAIT, resetCares: RESET_CARES, resetMin: RESET_MIN, tokenMin: TOKEN_MIN, tokenStep: TOKEN_STEP, tokenMax: TOKEN_MAX, zone: Object.assign({}, ZONE) } } };      
})();

;window.TCField = TCField; window.TCCare = TCCare; window.TCGuide = TCGuide; window.TCBuy = TCBuy; window.TCDrop = TCDrop; window.TCShoot = TCShoot; window.TCRun = TCRun; window.TCDuel = TCDuel; window.TCApp = TCApp;
