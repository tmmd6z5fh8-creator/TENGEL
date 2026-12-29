// Shared 5th-stage geometry, five original albedos. Rest-space bone skinning
// runs on the GPU. All coordinates enter in metres and leave in 1080x1920.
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
 out vec4 printColour;
 uniform mat4 bone[17];
 uniform vec4 cam;
 uniform vec4 spot;
 uniform float tilt;
 out vec2 tex;
 out vec3 norm;
 void main(){
   mat4 skin=bone[joints.x]*weights.x+bone[joints.y]*weights.y+bone[joints.z]*weights.z+bone[joints.w]*weights.w;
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
 in vec4 printColour;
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
 // 形（まさちゃんの 3D）は べつの ファイル（kisekae/tc/race_prep.py が 取り出した もの）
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
 // Keep just the winner's coat resident on a phone. Two coats are
 // possible in a dead heat, and the rider colours stay independent.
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
 // Draw horse and jockey into the same depth buffer, so far irons, reins
 // and boots are hidden by the right parts of the animated animal.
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
 out vec3 colour;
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
   colour=pigment*keyframe.y;
 }`);
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 colour;
 uniform sampler2D saddle;
 uniform float stall;
 out vec4 frag;
 void main(){
   if(colour.r<-.5){
     vec2 index=vec2(mod(stall,4.),floor(stall/4.));
     vec4 label=texture(saddle,(index+colour.gb)*.25);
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
 gl.bufferData(gl.ARRAY_BUFFER,kit.byteLength,gl.STREAM_DRAW);
 gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);
 gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
 gl.bindVertexArray(null);
 // A second UV patch on the saddlecloth: the number is a marking, not
 // a floating badge. Occlusion follows the rider's near boot in a turn.
 function bib(n){
   for(const side of [-1,1]){
     for(const [u,v] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
       const x=side*.356, y=1.516-.388*v,z=-.439-side*(u-.5)*.466;
       for(let h=0;h<3;h++)kit[n++]=rig[h]*x+rig[4+h]*y+rig[8+h]*z+rig[12+h];
       kit[n++]=-1;kit[n++]=u;kit[n++]=v;
     }
   }
   return n;
 }
 // The geometry and texture remain attached to the same horse across cuts.
 // A distant horse only spans roughly 100 px. The turn mesh is a surface-
 // projected reduction of stage5, retaining the 17 original joint weights.
 // Seven UV samples per triangle and coat are baked into per-face paper
 // colours and occlusion so the tiny folded details do not shimmer.
 const fieldRig=gl.createVertexArray();
 const fieldPaint=gl.createBuffer();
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
   const streams=new Uint8Array(32*size),paint=new Uint8Array(20*size);
   for(let i=0;i<size;i++){
     const j=ids[i];
     for(let k=0;k<12;k++){
       streams[i*32+k]=geom[j*12+k];
       streams[i*32+12+k]=geom[12*v+j*12+k];
     }
     for(let k=0;k<4;k++){
       streams[i*32+24+k]=geom[24*v+j*4+k];
       streams[i*32+28+k]=geom[28*v+j*4+k];
       for(let c=0;c<5;c++)paint[(c*size+i)*4+k]=tints[(c*f+Math.floor(i/3))*4+k];
     }
   }
   gl.bindVertexArray(fieldRig);resident(streams);
   attr(0,3,gl.FLOAT,32,0);attr(1,3,gl.FLOAT,32,12);
   gl.enableVertexAttribArray(3);
   gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,32,24);
   attr(4,4,gl.UNSIGNED_BYTE,32,28,true);
   gl.bindBuffer(gl.ARRAY_BUFFER,fieldPaint);
   gl.bufferData(gl.ARRAY_BUFFER,paint,gl.STATIC_DRAW);
   gl.enableVertexAttribArray(5);
   gl.bindVertexArray(null);
   return size;
 }
 const farCount=bendHorse(bend);
 // Jockey mesh topology is identical across silks for a full stride. Store
 // positions once, every 1/24 cycle. The vertex shader blends the exact two
 // poses at each horse's own phase, with its own kit, number and reins.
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
   xyz.set(xyz.subarray(0,size*3),size*3*samples);
   gl.bindVertexArray(fieldGear);
   const positions=resident(xyz);
   const shades=resident(colors);
   for(let k=0;k<3;k++)gl.enableVertexAttribArray(k);
   gl.bindVertexArray(null);
   return {size,positions,shades};
 }
 const cached=cacheJockey();
 function drawCachedJockey(e){
   const k=samples*(e.phase-Math.floor(e.phase)),i=Math.floor(k);
   const bytes=cached.size*6;
   gl.bindVertexArray(fieldGear);
   gl.bindBuffer(gl.ARRAY_BUFFER,cached.positions);
   gl.vertexAttribPointer(0,3,gl.SHORT,false,0,i*bytes);
   gl.vertexAttribPointer(2,3,gl.SHORT,false,0,(i+1)*bytes);
   gl.bindBuffer(gl.ARRAY_BUFFER,cached.shades);
   gl.vertexAttribPointer(1,3,gl.SHORT,false,0,(e.no-1)*bytes);
   gl.uniform2f(keyframe,k-i,1/8192);
   gl.drawArrays(gl.TRIANGLES,0,cached.size);
 }
 function render(ctx,pack,t){
   if(lost||gl.isContextLost())throw Error('context');
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   // Keep the same geometry, material and rider paths on both sides
   // of the broadcast cut. Only the camera projection changes.
   const field=t>=4&&t<30;
   gl.useProgram(baseProgram);gl.uniform1i(fieldLoc,field?1:0);
   pack.forEach((e,j)=>{
     horsePose(e.phase,e.run,t,e.no,rig);
     const depth=.88-j*.112;
     const cc=Math.cos(e.angle),ss=Math.sin(e.angle),ce=Math.cos(e.elev),se=Math.sin(e.elev);
     gl.useProgram(baseProgram);
     if(field){
       gl.bindVertexArray(fieldRig);gl.bindBuffer(gl.ARRAY_BUFFER,fieldPaint);
       gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,true,0,e.coat*farCount*4);
     }else{
       gl.bindVertexArray(null);
       gl.bindTexture(gl.TEXTURE_2D,mats.get(e.coat));
     }
     gl.uniform1i(coatId,e.coat);
     gl.uniformMatrix4fv(bone,false,rig);
     gl.uniform1f(tilt,e.lean||0);
     gl.uniform4f(cam,cc,ss,ce,se);
     gl.uniform4f(spot,e.x,e.y,e.s,depth);
     if(field)gl.drawArrays(gl.TRIANGLES,0,farCount);
     else gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
     gl.useProgram(gear);
     gl.uniform1f(kstall,e.no-1);
     gl.uniform1f(ktilt,e.lean||0);
     gl.uniform4f(kcam,cc,ss,ce,se);
     gl.uniform4f(kspot,e.x,e.y,e.s,depth);
     if(field)drawCachedJockey(e);
     else{
       gl.uniform2f(keyframe,0,1);
       const countFloats=bib(outfit(kit,rig,e.phase,e.run,t,e.no,t>=30?1:0));
       gl.bindVertexArray(wearing);gl.bindBuffer(gl.ARRAY_BUFFER,wearBuffer);
       gl.bufferSubData(gl.ARRAY_BUFFER,0,kit,0,countFloats);
       gl.drawArrays(gl.TRIANGLES,0,countFloats/6);
     }
   });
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
