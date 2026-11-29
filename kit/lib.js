// KURDISH DENT 3D reel/carousel engine (three.js r170). Shared by every reel scene.
import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
export { THREE, RoundedBoxGeometry, MarchingCubes };

export const cl=x=>Math.max(0,Math.min(1,x)), eo=x=>1-Math.pow(1-x,3), eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,
  eb=x=>{const c=1.70158,c3=c+1;return 1+c3*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const _a=new THREE.Color(),_b=new THREE.Color();
export function lerpHex(a,b,k,out){_a.setHex(a);_b.setHex(b);return out.copy(_a).lerp(_b,k);}
export function rnd(seed){let s=seed||7;return()=>{s=(s*16807)%2147483647;return s/2147483647;};}

export function stage(W,H,opt={}){
  const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(W,H,false); renderer.setPixelRatio(1); renderer.toneMapping=THREE.AgXToneMapping; renderer.toneMappingExposure=opt.exposure||0.95;
  renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.localClippingEnabled=true; renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene(); const pm=new THREE.PMREMGenerator(renderer); scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture; scene.environmentIntensity=0.6;
  const cam=new THREE.PerspectiveCamera(30,W/H,0.1,200); scene.add(cam);
  const key=new THREE.DirectionalLight(0xfff4e6,2.6); key.position.set(3,6,5); key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.radius=10; key.shadow.bias=-0.0005;
  key.shadow.camera.left=key.shadow.camera.bottom=-4; key.shadow.camera.right=key.shadow.camera.top=4; scene.add(key);
  const rim=new THREE.DirectionalLight(0x6ff7da,3.0); rim.position.set(-5,3,-4); scene.add(rim);
  const rim2=new THREE.DirectionalLight(0xb79cff,2.0); rim2.position.set(5,1,-4); scene.add(rim2);
  const fill=new THREE.PointLight(0xffffff,12,12); fill.position.set(0,-1,4); scene.add(fill);
  const bgU={uA:{value:new THREE.Color()},uB:{value:new THREE.Color()},uC:{value:new THREE.Color()},uP:{value:new THREE.Color()},uT:{value:0},uY:{value:0.56},uAsp:{value:H/W}};
  const bgM=new THREE.ShaderMaterial({uniforms:bgU,depthWrite:false,depthTest:false,
   vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 vUv;uniform vec3 uA,uB,uC,uP;uniform float uT,uY,uAsp;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   void main(){vec2 p=vUv;vec2 q=(p-vec2(.5,uY))*vec2(1.,uAsp);float d=length(q);
    vec3 c=mix(uA,uB,smoothstep(0.,.62,d));c=mix(c,uC,smoothstep(.5,1.25,d));
    vec2 o1=vec2(.5+.32*sin(uT*.21),.72+.08*cos(uT*.17));vec2 o2=vec2(.5+.35*cos(uT*.15+1.),.3+.07*sin(uT*.23));
    c+=uP*.22*exp(-pow(length((p-o1)*vec2(1.,uAsp))/.33,2.));c+=uP*.14*exp(-pow(length((p-o2)*vec2(1.,uAsp))/.4,2.));
    vec2 g=fract(p*vec2(36.,36.*uAsp))-.5;c+=vec3(1.)*.022*smoothstep(.09,.0,length(g))*smoothstep(.0,.6,d);
    c+=(h(floor(p*vec2(1080.,1920.)))-.5)*.010;gl_FragColor=vec4(c,1.);}`});
  const bg=new THREE.Mesh(new THREE.PlaneGeometry(1,1),bgM); bg.renderOrder=-10; bg.frustumCulled=false;
  {const d=150,h=2*d*Math.tan(THREE.MathUtils.degToRad(15)); bg.scale.set(h*W/H*1.02,h*1.02,1); bg.position.z=-d;} cam.add(bg);
  // dust
  const dustG=new THREE.BufferGeometry(); const DN=200; const dp=new Float32Array(DN*3); const r=rnd(11); const ds=[]; for(let i=0;i<DN;i++)ds.push([r()*8-4,r()*9-4.5,r()*6-4,r()*6.28]);
  dustG.setAttribute('position',new THREE.BufferAttribute(dp,3));
  const dustM=new THREE.PointsMaterial({size:0.05,map:softTex(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0x9BF7FF,opacity:0.5});
  scene.add(new THREE.Points(dustG,dustM));
  const composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(W,H,{samples:8,type:THREE.HalfFloatType}));
  composer.setPixelRatio(1); composer.setSize(W,H); composer.addPass(new RenderPass(scene,cam));
  const bloom=new UnrealBloomPass(new THREE.Vector2(W/2,H/2),0.22,0.4,0.97); composer.addPass(bloom); composer.addPass(new OutputPass());
  const S={THREE,renderer,scene,cam,composer,bloom,bgU,W,H,key,
    setBg(pv,cur,k,t){lerpHex(pv[0],cur[0],k,bgU.uA.value);lerpHex(pv[1],cur[1],k,bgU.uB.value);lerpHex(pv[2],cur[2],k,bgU.uC.value);lerpHex(pv[3],cur[3],k,bgU.uP.value);bgU.uT.value=t;
      for(let i=0;i<DN;i++){const d=ds[i];dp[i*3]=d[0]+Math.sin(t*0.2+d[3])*0.3;dp[i*3+1]=((d[1]+t*0.12+4.5)%9)-4.5;dp[i*3+2]=d[2];} dustG.attributes.position.needsUpdate=true; lerpHex(0xffffff,cur[3],0.6,dustM.color);},
    proj(obj,x,y,z){const v=new THREE.Vector3(x,y,z); obj.localToWorld(v); v.project(cam); return [(v.x+1)/2*W,(1-v.y)/2*H];},
  };
  return S;
}
export function softTex(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);}
export function txtTex(t,col,font='800 120px Unb'){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.font=font;g.textAlign='center';g.textBaseline='middle';g.shadowColor=col;g.shadowBlur=30;g.fillStyle=col;g.fillText(t,128,136);return new THREE.CanvasTexture(c);}

// ---- tooth ----
export const cEn=new THREE.Color(0xFBF8F1), cRoot=new THREE.Color(0xE9D7B2);
export function molar(add,s=1,opt={}){
  const S=(x,y,z,r,col)=>add(0.5+(x-0.5)*s,0.5+(y-0.5)*s,0.5+(z-0.5)*s,r*s*s,col);
  S(0.5,0.635,0.5,0.75,cEn); S(0.5,0.575,0.5,0.6,cEn);
  for(const [x,z] of [[0.41,0.415],[0.59,0.415],[0.41,0.585],[0.59,0.585]]){S(x,0.675,z,0.12,cEn); S(x,0.63,z,0.12,cEn);}
  for(const [x,z] of [[0.5,0.385],[0.5,0.615],[0.38,0.5],[0.62,0.5]]) S(x,0.62,z,0.12,cEn);
  S(0.5,0.50,0.5,0.30,cRoot);
  if(!opt.noroots) for(const sx of [-1,1]){ for(let i=0;i<22;i++){ const f=i/21; const y=0.49-f*0.31; const x=0.5+sx*(0.075+0.05*f-0.03*f*f); const r=(0.16-0.13*f*f)*0.42; S(x,y,0.475,r,cRoot); S(x,y,0.525,r,cRoot);} }
  if(!opt.nofissure) for(const [x,z,r] of [[0.5,0.5,0.05],[0.5,0.44,0.025],[0.5,0.56,0.025],[0.44,0.5,0.025],[0.56,0.5,0.025]]) S(x,0.715,z,-r,cEn);
}
export function incisor(add,rootLen=0.3){ // flatter front tooth
  for(let i=0;i<8;i++){const y=0.56+i*0.022; const w=0.06+0.006*i; add(0.5-w*0.5,y,0.5,0.06,cEn); add(0.5+w*0.5,y,0.5,0.06,cEn); add(0.5,y,0.5,0.07,cEn);}
  add(0.5,0.5,0.5,0.22,cRoot); for(let i=0;i<14;i++){const f=i/13; add(0.5,0.49-f*rootLen,0.5,(0.14-0.11*f*f)*0.45,cRoot);}
}
export function mc(mat,res,fn,colors=false){const m=new MarchingCubes(res,mat,false,colors,120000); m.isolation=80; m.reset();
  fn((x,y,z,r,col)=>m.addBall(x,y,z,r,12,col)); m.update(); m.castShadow=true; m.receiveShadow=true; return m;}
export function enamelMat(o={}){return new THREE.MeshPhysicalMaterial(Object.assign({color:0xffffff,vertexColors:true,roughness:0.2,clearcoat:1,clearcoatRoughness:0.08,sheen:0.5,sheenRoughness:0.4,sheenColor:new THREE.Color(0xfff0dc),side:THREE.DoubleSide},o));}
export function gumMat(c=0xF7A0B0,o={}){return new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:0.38,sheen:1,sheenColor:new THREE.Color(0xffc2cc),clearcoat:0.6,clearcoatRoughness:0.25},o));}
export function blob(r,seed,det=5){const g=new THREE.IcosahedronGeometry(r,det);const p=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=1+0.18*Math.sin(v.x*19+seed)*Math.cos(v.y*23)*Math.sin(v.z*17+seed*2)+0.06*Math.sin(v.x*51+v.y*47);v.multiplyScalar(n);p.setXYZ(i,v.x,v.y,v.z);} g.computeVertexNormals(); return g;}
export function bacteriaChain(col,n,seed){const ch=new THREE.Group(); const m=new THREE.MeshPhysicalMaterial({color:col,roughness:0.3,clearcoat:0.8,sheen:1,sheenColor:new THREE.Color(0xffffff),emissive:col,emissiveIntensity:0.12});
  for(let j=0;j<n;j++){const s=new THREE.Mesh(blob(0.07,seed*3+j),m); s.scale.set(1,0.88,0.92); s.position.x=(j-(n-1)/2)*0.125; s.castShadow=true; ch.add(s);} return ch;}
export function toothbrush(col=0x2EE6B6){const b=new THREE.Group(); const m=new THREE.MeshPhysicalMaterial({color:col,roughness:0.22,clearcoat:1,clearcoatRoughness:0.05}); const g=new THREE.MeshPhysicalMaterial({color:0x1E1236,roughness:0.6});
  const h=new THREE.Mesh(new THREE.CapsuleGeometry(0.085,2.2,8,32),m); h.rotation.z=Math.PI/2; h.position.x=1.5;
  const gr=new THREE.Mesh(new THREE.CapsuleGeometry(0.095,0.6,8,32),g); gr.rotation.z=Math.PI/2; gr.position.x=1.9;
  const n=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.07,0.5,24),m); n.rotation.z=Math.PI/2; n.position.x=0.45;
  const hd=new THREE.Mesh(new RoundedBoxGeometry(0.62,0.07,0.24,4,0.03),m); b.add(h,gr,n,hd);
  const bg=new THREE.CylinderGeometry(0.014,0.014,0.2,6); const w=new THREE.InstancedMesh(bg,new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.35}),80), t=new THREE.InstancedMesh(bg,new THREE.MeshPhysicalMaterial({color:0x8FD8FF,roughness:0.35}),80);
  const d=new THREE.Object3D(); let a=0,c=0; for(let i=0;i<16;i++)for(let j=0;j<5;j++){d.position.set(-0.27+i*0.036,-0.13-(j%2)*0.015,-0.084+j*0.042);d.updateMatrix(); if((i+j)%3==0)t.setMatrixAt(c++,d.matrix); else w.setMatrixAt(a++,d.matrix);} w.count=a; t.count=c; b.add(w,t);
  b.traverse(o=>o.castShadow=true); return b;}

// ---- overlay helpers ----
export function overlay(S){
  const svg=document.getElementById('lines'); let html='';
  const O={
    begin(){html='';},
    end(){svg.innerHTML=html;},
    show(id,t,t0,t1,disp='flex'){const e=document.getElementById(id); if(!e)return false; if(t<t0||t>=t1){e.style.display='none';return false}
      e.style.display=disp; const p=eo(cl((t-t0)/0.6)); const out=cl((t1-t)/0.35); e.style.opacity=Math.min(p,out); e.style.transform=`translateY(${(1-p)*50}px)`; return true;},
    anchor(id,t,t0,t1,obj,lp,pos){ if(!O.show(id,t,t0,t1,'block'))return; const e=document.getElementById(id); e.style.left=pos[0]+'px'; e.style.top=pos[1]+'px'; e.style.transform='none';
      const [ax,ay]=S.proj(obj,...lp); const r=e.getBoundingClientRect(); const right=r.left+r.width/2>ax; const lx=right?r.left:r.right, ly=r.top+r.height/2; const p=eo(cl((t-t0-0.15)/0.6));
      const ex=lx+(ax-lx)*p, ey=ly+(ay-ly)*p; const o=e.style.opacity;
      html+=`<path d="M${lx} ${ly} L${(lx+ex)/2} ${ly} L${ex} ${ey}" stroke="#ffffffcc" stroke-width="3" fill="none" opacity="${o}"/><circle cx="${ex}" cy="${ey}" r="${10*p}" fill="#fff" opacity="${o}"/><circle cx="${ex}" cy="${ey}" r="${22*p}" fill="none" stroke="#fff" stroke-width="2" opacity="${0.5*o}"/>`;},
    caps(t,CAPS,end){let ci=-1; CAPS.forEach((c,i)=>{if(t>=c[0])ci=i}); const ce=document.getElementById('cap'); if(!ce)return;
      if(ci<0||t>end){ce.style.display='none';return;} ce.style.display='flex'; const ct=document.getElementById('capt'); if(ct.dataset.i!=ci){ct.innerHTML=CAPS[ci][1];ct.dataset.i=ci;}
      const p=eo(cl((t-CAPS[ci][0])/0.3)); ce.style.opacity=p; ce.style.transform=`translateY(${(1-p)*20}px)`;},
    prog(t,SC,DUR){const pr=document.getElementById('prog'); if(!pr.children.length) SC.forEach(()=>{const d=document.createElement('div');d.appendChild(document.createElement('span'));pr.appendChild(d);});
      [...pr.children].forEach((d,i)=>{const a=SC[i].t,b=SC[i+1]?SC[i+1].t:DUR; d.firstChild.style.width=(cl((t-a)/(b-a))*100)+'%';});},
  };
  return O;
}
// timeline runner: SC=[{t,pal:[A,B,C,P]}], update(t,si,lt,sl)
export function run(S,O,SC,DUR,CAPS,update){
  window.DUR=DUR;
  window.render=function(t){
    let si=0; SC.forEach((s,i)=>{if(t>=s.t)si=i}); const lt=t-SC[si].t; const sl=(SC[si+1]?SC[si+1].t:DUR)-SC[si].t;
    const pv=SC[Math.max(0,si-1)].pal; S.setBg(pv,SC[si].pal,si==0?1:eio(cl(lt/0.9)),t);
    const fl=document.getElementById('flash'); if(fl) fl.style.opacity=si>0?0.16*cl(1-lt/0.25):0;
    update(t,si,lt,sl);
    S.scene.updateMatrixWorld(true); S.cam.updateMatrixWorld(true);
    O.begin(); if(update.overlay) update.overlay(t,si,lt,sl); O.end(); O.prog(t,SC,DUR); O.caps(t,CAPS,DUR-0.4);
    S.composer.render();
  };
}
