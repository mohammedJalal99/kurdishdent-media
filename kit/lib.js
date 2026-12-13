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

// ---- tongue ----
export function tongueTop(x,z){const tp=1-0.28*Math.max(0,z/1.25); const ex=x/(0.75*tp), ez=z/1.25; const q=1-ex*ex-ez*ez; if(q<=0)return null;
  return 0.30*0.72*Math.sqrt(q)-0.045*Math.exp(-Math.pow(x/0.1,2))*Math.min(1,(1.1-z)/0.6);}
export function tongue(opt={}){
  const g=new THREE.Group(); const geo=new THREE.SphereGeometry(1,160,80); const p=geo.attributes.position, v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i); let x=v.x*0.75, y=v.y*0.30, z=v.z*1.25; const tp=1-0.28*Math.max(0,z/1.25); x*=tp;
    if(y>0){y*=0.72; y-=0.045*Math.exp(-Math.pow(x/0.1,2))*Math.min(1,(1.1-z)/0.6)*Math.min(1,v.y*3);} else y*=0.8;
    y+=0.004*Math.sin(x*60)*Math.sin(z*55); p.setXYZ(i,x,y,z);} geo.computeVertexNormals();
  const mat=new THREE.MeshPhysicalMaterial({color:0xE87C8E,roughness:0.42,sheen:1,sheenColor:new THREE.Color(0xffc0cc),clearcoat:0.7,clearcoatRoughness:0.2});
  const body=new THREE.Mesh(geo,mat); body.castShadow=body.receiveShadow=true; g.add(body);
  // papillae
  const R=rnd(opt.seed||3); const N=opt.n||1800; const pg=new THREE.SphereGeometry(1,8,6);
  const pm=new THREE.MeshPhysicalMaterial({color:0xF2A3B0,roughness:0.5,sheen:1,sheenColor:new THREE.Color(0xffd6dd)});
  const pap=new THREE.InstancedMesh(pg,pm,N); const d=new THREE.Object3D(); const col=new THREE.Color(); let k=0; const pts=[];
  while(k<N){const x=(R()*2-1)*0.72, z=(R()*2-1)*1.2; const y=tongueTop(x,z); if(y===null||y<0.02)continue; const big=R()<0.08;
    const s=big?0.011:0.0045+0.003*R(); d.position.set(x,y+s*0.2,z); d.scale.set(s,big?s*0.8:s*1.6,s); d.updateMatrix(); pap.setMatrixAt(k,d.matrix);
    pap.setColorAt(k,col.setHex(big?0xD9475F:0xF3A3B2)); pts.push([x,y,z]); k++;}
  g.add(pap);
  // coating
  const cg=geo.clone(); const cp=cg.attributes.position; for(let i=0;i<cp.count;i++){v.fromBufferAttribute(cp,i); if(v.y>0.01) cp.setY(i,v.y+0.012);} cg.computeVertexNormals();
  const ca=new Float32Array(cp.count*4); for(let i=0;i<cp.count;i++){v.fromBufferAttribute(cp,i); const e=Math.pow(v.x/0.42,2)+Math.pow((v.z+0.25)/0.85,2);
    const n=0.55+0.45*Math.sin(v.x*23+1.3)*Math.sin(v.z*17+0.4); const a=v.y>0.02?Math.max(0,Math.min(1,(1-e)*2.2))*Math.max(0,Math.min(1,n*1.4)):0; ca[i*4]=1;ca[i*4+1]=1;ca[i*4+2]=1;ca[i*4+3]=a;}
  cg.setAttribute('color',new THREE.BufferAttribute(ca,4));
  const coatM=new THREE.MeshPhysicalMaterial({color:0xEDE0B8,vertexColors:true,roughness:0.9,transparent:true,opacity:0.9,depthWrite:false,sheen:0.6,sheenColor:new THREE.Color(0xfff6dd),clippingPlanes:[]});
  const coat=new THREE.Mesh(cg,coatM); coat.renderOrder=2; g.add(coat);
  g.userData={body,pap,coat,coatM,mat,pts}; return g;
}
export function scraper(col=0x2EE6B6){const g=new THREE.Group(); const m=new THREE.MeshPhysicalMaterial({color:col,roughness:0.2,clearcoat:1});
  const pts=[]; for(let i=0;i<=30;i++){const a=Math.PI*i/30; pts.push(new THREE.Vector3(Math.cos(a)*0.5,0,-Math.sin(a)*0.18));}
  const loop=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,0.03,12),m);
  const arm=(sx)=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(sx*0.5,0,0),new THREE.Vector3(sx*0.42,0.03,0.4),new THREE.Vector3(sx*0.12,0.08,0.95),new THREE.Vector3(0,0.1,1.2)]),40,0.03,12),m);
  const h=new THREE.Mesh(new THREE.CapsuleGeometry(0.07,1.0,8,24),m); h.rotation.x=Math.PI/2; h.position.set(0,0.12,1.75);
  g.add(loop,arm(1),arm(-1),h); g.traverse(o=>o.castShadow=true); return g;}
export function cigarette(){const g=new THREE.Group(); const paper=new THREE.MeshPhysicalMaterial({color:0xF4F1EA,roughness:0.6}); const filt=new THREE.MeshPhysicalMaterial({color:0xD98A3A,roughness:0.55});
  const a=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,1.5,48),paper); a.rotation.z=Math.PI/2; a.position.x=-0.2;
  const f=new THREE.Mesh(new THREE.CylinderGeometry(0.092,0.092,0.5,48),filt); f.rotation.z=Math.PI/2; f.position.x=0.8;
  const e=new THREE.Mesh(new THREE.CylinderGeometry(0.088,0.088,0.06,48),new THREE.MeshPhysicalMaterial({color:0xff5a1a,emissive:0xff3a00,emissiveIntensity:2.2})); e.rotation.z=Math.PI/2; e.position.x=-0.97;
  const ash=new THREE.Mesh(new THREE.CylinderGeometry(0.086,0.09,0.08,48),new THREE.MeshPhysicalMaterial({color:0x6d6a66,roughness:1})); ash.rotation.z=Math.PI/2; ash.position.x=-1.02;
  g.add(a,f,e,ash); g.traverse(o=>o.castShadow=true); return g;}
export function gumUnit(healthy=true){const g=new THREE.Group(); const t=mc(enamelMat(),80,a=>molar(a),true);
  const m=gumMat(healthy?0xFFB0BE:0xC4001F,{side:THREE.DoubleSide}); if(!healthy){m.emissive=new THREE.Color(0xB00022); m.emissiveIntensity=0.45;}
  const block=new THREE.Mesh(new RoundedBoxGeometry(1.3,0.5,1.05,10,0.24),m); block.position.y=-0.33; block.castShadow=block.receiveShadow=true;
  const collar=new THREE.Mesh(new THREE.TorusGeometry(0.29,healthy?0.065:0.1,32,96),m); collar.rotation.x=Math.PI/2; collar.scale.set(1,0.82,1); collar.position.y=-0.07;
  const paps=new THREE.Group(); for(const sx of [-1,1]){const pp=new THREE.Mesh(new THREE.SphereGeometry(healthy?0.12:0.15,32,32),m); pp.position.set(0,-0.06,sx*0.24); pp.scale.set(1.6,0.8,0.6); paps.add(pp);}
  g.add(t,block,collar,paps); g.userData={tooth:t,mat:m}; g.scale.setScalar(1.6); return g;}

// ---- misc props ----
export function boneTexture(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#EAD7B5';g.fillRect(0,0,512,512); const R=rnd(77);
  for(let i=0;i<600;i++){const x=R()*512,y=R()*512,s=3+R()*11;g.fillStyle=`rgba(${150+Math.floor(R()*40)},${105+Math.floor(R()*30)},70,${0.25+R()*0.3})`;g.beginPath();g.ellipse(x,y,s,s*0.7,R()*3,0,6.3);g.fill();}
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; return t;}
export function apple(){const g=new THREE.Group(); const geo=new THREE.SphereGeometry(0.5,96,64); const p=geo.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i); const r=Math.hypot(v.x,v.z); v.y*=0.88; if(v.y>0) v.y-=0.16*Math.exp(-Math.pow(r/0.16,2)); else v.y+=0.08*Math.exp(-Math.pow(r/0.12,2)); const k=1+0.08*(v.y/0.44); v.x*=k; v.z*=k; p.setXYZ(i,v.x,v.y,v.z);} geo.computeVertexNormals();
  const body=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({color:0xC8102E,roughness:0.22,clearcoat:1,clearcoatRoughness:0.1,sheen:0.4}));
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.028,0.24,12),new THREE.MeshPhysicalMaterial({color:0x6B4423,roughness:0.8})); stem.position.y=0.36; stem.rotation.z=0.25;
  const leaf=new THREE.Mesh(new THREE.SphereGeometry(0.13,24,12),new THREE.MeshPhysicalMaterial({color:0x3FAF4A,roughness:0.4})); leaf.scale.set(1,0.22,0.48); leaf.position.set(0.14,0.42,0); leaf.rotation.z=-0.45;
  g.add(body,stem,leaf); g.traverse(o=>o.castShadow=true); return g;}
export function babyBottle(){const g=new THREE.Group(); const pts=[]; const prof=[[0,0],[0.34,0],[0.38,0.05],[0.38,0.95],[0.34,1.05],[0.3,1.1]]; prof.forEach(p=>pts.push(new THREE.Vector2(p[0],p[1])));
  const body=new THREE.Mesh(new THREE.LatheGeometry(pts,64),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.05,transparent:true,opacity:0.35,clearcoat:1,side:THREE.DoubleSide,depthWrite:false}));
  const milk=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.35,0.7,48),new THREE.MeshPhysicalMaterial({color:0xFFFBF0,roughness:0.4,sheen:0.5})); milk.position.y=0.38;
  const ring=new THREE.Mesh(new THREE.CylinderGeometry(0.33,0.36,0.16,48),new THREE.MeshPhysicalMaterial({color:0x7FD4FF,roughness:0.3,clearcoat:1})); ring.position.y=1.15;
  const tp=[]; for(let i=0;i<=20;i++){const t=i/20; tp.push(new THREE.Vector2(0.24*(1-t*0.55)*(t<0.6?1:1-(t-0.6)*1.4)+0.02,t*0.5));}
  const teat=new THREE.Mesh(new THREE.LatheGeometry(tp,48),new THREE.MeshPhysicalMaterial({color:0xF5C77E,roughness:0.35,transparent:true,opacity:0.9})); teat.position.y=1.22;
  g.add(milk,body,ring,teat); g.traverse(o=>{if(o.isMesh)o.castShadow=true}); return g;}
export function riceGrain(){const m=new THREE.Mesh(new THREE.SphereGeometry(0.1,32,16),new THREE.MeshPhysicalMaterial({color:0xFFFDF5,roughness:0.35,sheen:0.6})); m.scale.set(0.55,0.55,1.4); m.castShadow=true; return m;}
export function pasteBlob(col=0x9BF7FF){const m=new THREE.Mesh(blob(0.06,5,4),new THREE.MeshPhysicalMaterial({color:col,roughness:0.25,clearcoat:1})); m.scale.set(0.9,0.6,1.3); return m;}

// ---- floss & tooth pair ----
export function toothPair(opt={}){const g=new THREE.Group(); const em=enamelMat(opt.clip?{clippingPlanes:opt.clip}:{}); const geo=mc(em,72,a=>molar(a),true).geometry;
  const A=new THREE.Mesh(geo,em), B=new THREE.Mesh(geo,em); A.position.x=-0.47; B.position.x=0.47; A.rotation.y=0.15; B.rotation.y=-0.15; A.castShadow=B.castShadow=true;
  const gm=gumMat(opt.gum||0xF59AAA,{side:THREE.DoubleSide}); const block=new THREE.Mesh(new RoundedBoxGeometry(2.7,0.5,1.05,10,0.24),gm); block.position.y=-0.33; block.castShadow=block.receiveShadow=true;
  const cols=[-0.47,0.47].map(x=>{const c=new THREE.Mesh(new THREE.TorusGeometry(0.29,0.065,32,96),gm); c.rotation.x=Math.PI/2; c.scale.set(1,0.82,1); c.position.set(x,-0.07,0); return c;});
  const pap=new THREE.Mesh(new THREE.SphereGeometry(0.12,32,24),gm); pap.position.set(0,-0.04,0); pap.scale.set(0.75,1.0,2.3);
  g.add(A,B,block,...cols,pap); g.userData={A,B,gm,pap}; return g;}
export function flossC(h=0.2,x0=-0.47,open=1){ // C wrapped around tooth at x0 on the side facing +x, two strands rising to the camera side
  const pts=[]; const r=0.33; pts.push(new THREE.Vector3(x0+0.42,h+1.4,0.32)); pts.push(new THREE.Vector3(x0+0.36,h+0.45,0.32));
  for(let i=0;i<=16;i++){const a=(-1.15+2.3*i/16)*open; pts.push(new THREE.Vector3(x0+Math.cos(a)*r,h,Math.sin(a)*r*0.85));}
  pts.push(new THREE.Vector3(x0+0.36,h+0.45,-0.32)); pts.push(new THREE.Vector3(x0+0.42,h+1.4,-0.32));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),160,0.014,8);}
export function flossBox(col=0x2EE6B6){const g=new THREE.Group(); const m=new THREE.MeshPhysicalMaterial({color:col,roughness:0.2,clearcoat:1});
  const b=new THREE.Mesh(new RoundedBoxGeometry(0.9,1.1,0.5,8,0.16),m); const lid=new THREE.Mesh(new RoundedBoxGeometry(0.92,0.32,0.52,8,0.14),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.25,clearcoat:1})); lid.position.y=0.5;
  const th=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,0.66,0),new THREE.Vector3(0.1,0.95,0.05),new THREE.Vector3(0.45,1.15,0.1),new THREE.Vector3(0.9,1.1,0.2)]),60,0.012,8),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.3,emissive:0xffffff,emissiveIntensity:0.15}));
  g.add(b,lid,th); g.traverse(o=>o.castShadow=true); return g;}

// ---- lemon, soda, candy, enamel rods ----
export function lemonHalf(){const g=new THREE.Group(); const R=0.55;
  const peel=new THREE.Mesh(new THREE.SphereGeometry(R,96,48,0,Math.PI*2,0,Math.PI/2),new THREE.MeshPhysicalMaterial({color:0xFFB300,roughness:0.55,clearcoat:0.3,side:THREE.DoubleSide,emissive:0x8a5a00,emissiveIntensity:0.35}));
  peel.scale.set(1,1.1,1); peel.rotation.x=Math.PI; 
  const c=document.createElement('canvas'); c.width=c.height=512; const x=c.getContext('2d'); x.fillStyle='#FFF6C8'; x.beginPath(); x.arc(256,256,256,0,7); x.fill(); x.fillStyle='#FFC400'; x.beginPath(); x.arc(256,256,236,0,7); x.fill();
  for(let i=0;i<10;i++){const a0=i/10*Math.PI*2+0.05,a1=(i+1)/10*Math.PI*2-0.05; const gr=x.createRadialGradient(256,256,20,256,256,225); gr.addColorStop(0,'#FFE680'); gr.addColorStop(1,'#FFC000'); x.fillStyle=gr; x.beginPath(); x.moveTo(256+Math.cos((a0+a1)/2)*22,256+Math.sin((a0+a1)/2)*22); x.arc(256,256,222,a0,a1); x.closePath(); x.fill();}
  x.fillStyle='#FFF8D8'; x.beginPath(); x.arc(256,256,20,0,7); x.fill();
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.CircleGeometry(R,96),new THREE.MeshPhysicalMaterial({map:t,roughness:0.25,clearcoat:1,clearcoatRoughness:0.1,transmission:0,sheen:0.5})); face.rotation.x=-Math.PI/2; face.position.y=0.002;
  g.add(peel,face); g.traverse(o=>o.castShadow=true); return g;}
export function lemonWhole(){const geo=new THREE.SphereGeometry(0.5,96,64); const p=geo.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i); const k=Math.abs(v.x)/0.5; v.x*=1.25+0.25*Math.pow(k,8); const tip=Math.exp(-Math.pow((0.5-Math.abs(v.x))/0.06,2))*0.0; p.setXYZ(i,v.x,v.y,v.z);} geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({color:0xFFB300,roughness:0.55,clearcoat:0.3,emissive:0x8a5a00,emissiveIntensity:0.35})); m.castShadow=true; return m;}
export function sodaCan(col=0xD7263D){const g=new THREE.Group(); const metal=new THREE.MeshPhysicalMaterial({color:0xD9DDE3,metalness:1,roughness:0.25});
  const body=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,1.3,64,1,true),new THREE.MeshPhysicalMaterial({color:col,metalness:0.6,roughness:0.25,clearcoat:1}));
  const top=new THREE.Mesh(new THREE.CylinderGeometry(0.36,0.42,0.1,64),metal); top.position.y=0.7; const bot=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.36,0.1,64),metal); bot.position.y=-0.7;
  const tab=new THREE.Mesh(new THREE.TorusGeometry(0.08,0.02,12,32),metal); tab.rotation.x=Math.PI/2; tab.position.set(0.1,0.76,0);
  const band=new THREE.Mesh(new THREE.CylinderGeometry(0.425,0.425,0.25,64,1,true),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.3,clearcoat:1})); band.position.y=0.1;
  g.add(body,top,bot,tab,band); g.traverse(o=>o.castShadow=true); return g;}
export function candy(col=0xB5651D){const g=new THREE.Group(); const m=new THREE.MeshPhysicalMaterial({color:col,roughness:0.15,clearcoat:1,clearcoatRoughness:0.05,sheen:0.5});
  const b=new THREE.Mesh(new RoundedBoxGeometry(0.7,0.42,0.42,6,0.16),m); const wm=new THREE.MeshPhysicalMaterial({color:0xFFC233,roughness:0.2,metalness:0.4,clearcoat:1,side:THREE.DoubleSide});
  for(const s of [-1,1]){const w=new THREE.Mesh(new THREE.ConeGeometry(0.22,0.34,8,1,true),wm); w.rotation.z=s*Math.PI/2; w.position.x=s*0.5; g.add(w);} g.add(b); g.traverse(o=>o.castShadow=true); return g;}
export function enamelRods(nx=14,nz=14,col=0xF4F1EA){const geo=new THREE.CylinderGeometry(0.1,0.1,0.6,6); const m=new THREE.MeshPhysicalMaterial({color:col,roughness:0.25,clearcoat:0.8,sheen:0.6});
  const im=new THREE.InstancedMesh(geo,m,nx*nz); const d=new THREE.Object3D(); const pos=[]; let k=0;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=(i-(nx-1)/2)*0.19+(j%2)*0.095, z=(j-(nz-1)/2)*0.165; d.position.set(x,0,z); d.updateMatrix(); im.setMatrixAt(k++,d.matrix); pos.push([x,z]);}
  im.castShadow=im.receiveShadow=true; im.userData={pos,d}; return im;}

// ---- sensitivity props ----
export function iceCube(){const m=new THREE.Mesh(new RoundedBoxGeometry(0.42,0.42,0.42,4,0.07),new THREE.MeshPhysicalMaterial({color:0xD8F3FF,roughness:0.08,transparent:true,opacity:0.6,clearcoat:1,emissive:0x2A7ABF,emissiveIntensity:0.15,depthWrite:false})); m.castShadow=true; return m;}
export function waterGlass(){const g=new THREE.Group(); const gm=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.03,transparent:true,opacity:0.22,clearcoat:1,side:THREE.DoubleSide,depthWrite:false});
  const gl=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.34,1.35,64,1,true),gm); const gb=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.08,64),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.05,transparent:true,opacity:0.35})); gb.position.y=-0.64;
  const wat=new THREE.Mesh(new THREE.CylinderGeometry(0.39,0.345,0.95,64),new THREE.MeshPhysicalMaterial({color:0x4FB6FF,roughness:0.05,transparent:true,opacity:0.45,emissive:0x0A4A8A,emissiveIntensity:0.3,depthWrite:false})); wat.position.y=-0.17;
  g.add(gl,gb,wat); return g;}
export function tubuleSlab(n=11){const g=new THREE.Group(); const slab=new THREE.Mesh(new RoundedBoxGeometry(3.0,2.2,1.4,6,0.12),new THREE.MeshPhysicalMaterial({color:0xF2C96B,roughness:0.55,sheen:0.6,sheenColor:new THREE.Color(0xffe2a0)}));
  const tg=new THREE.CylinderGeometry(0.045,0.045,2.26,16,1,true); const tm=new THREE.MeshPhysicalMaterial({color:0x6B4A1E,roughness:0.6,side:THREE.DoubleSide});
  const tubes=new THREE.InstancedMesh(tg,tm,n*4); const d=new THREE.Object3D(); const pos=[]; let k=0;
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){const x=-1.25+i*(2.5/(n-1)), z=0.55-j*0.12-0.0; d.position.set(x,0,z+0.12); d.updateMatrix(); tubes.setMatrixAt(k++,d.matrix); pos.push([x,z+0.12]);}
  const nerve=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,3.2,32),new THREE.MeshPhysicalMaterial({color:0xFF4D6D,emissive:0xff1744,emissiveIntensity:0.4,roughness:0.4})); nerve.rotation.z=Math.PI/2; nerve.position.set(0,-1.25,0.45);
  const enamel=new THREE.Mesh(new RoundedBoxGeometry(3.05,0.35,1.45,6,0.1),new THREE.MeshPhysicalMaterial({color:0xFBF8F1,roughness:0.2,clearcoat:1,transparent:true,opacity:1})); enamel.position.y=1.25;
  g.add(slab,tubes,nerve,enamel); g.userData={slab,tubes,nerve,enamel,pos}; g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true}); return g;}
export function pasteTube(col=0x2EE6B6){const g=new THREE.Group(); const pts=[]; for(let i=0;i<=30;i++){const t=i/30; pts.push(new THREE.Vector2(0.28*(1-0.15*t)+0.0,t*1.5));}
  const body=new THREE.Mesh(new THREE.LatheGeometry(pts,64),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.3,clearcoat:1,side:THREE.DoubleSide})); body.scale.z=0.55;
  const band=new THREE.Mesh(new THREE.CylinderGeometry(0.29,0.26,0.5,64,1,true),new THREE.MeshPhysicalMaterial({color:col,roughness:0.3,clearcoat:1,side:THREE.DoubleSide})); band.scale.z=0.56; band.position.y=0.55;
  const crimp=new THREE.Mesh(new RoundedBoxGeometry(0.62,0.12,0.1,4,0.03),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.3})); crimp.position.y=1.55;
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.15,0.22,32),new THREE.MeshPhysicalMaterial({color:col,roughness:0.25,clearcoat:1})); cap.position.y=-0.12;
  g.add(body,band,crimp,cap); g.traverse(o=>o.castShadow=true); return g;}

// ---- checkup props ----
export function calendar3d(){const g=new THREE.Group(); const W=2.0,H=2.1;
  const board=new THREE.Mesh(new RoundedBoxGeometry(W,H,0.12,6,0.08),new THREE.MeshPhysicalMaterial({color:0xFBF8F1,roughness:0.45,clearcoat:0.4}));
  const head=new THREE.Mesh(new RoundedBoxGeometry(W,0.5,0.16,6,0.07),new THREE.MeshPhysicalMaterial({color:0x2EE6B6,roughness:0.35,clearcoat:0.6})); head.position.y=H/2-0.22;
  g.add(board,head); const rm=new THREE.MeshPhysicalMaterial({color:0xC9D2DC,metalness:1,roughness:0.2});
  for(const x of [-0.6,-0.2,0.2,0.6]){const r=new THREE.Mesh(new THREE.TorusGeometry(0.09,0.025,16,48,Math.PI*1.4),rm); r.position.set(x,H/2+0.02,0.02); r.rotation.set(0,Math.PI/2,Math.PI*0.8); g.add(r);}
  const cells=[]; const cm=new THREE.MeshPhysicalMaterial({color:0xE9E4DA,roughness:0.6});
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){const c=new THREE.Mesh(new RoundedBoxGeometry(0.3,0.26,0.05,3,0.04),cm.clone()); c.position.set(-0.72+i*0.36,0.32-j*0.36,0.08); g.add(c); cells.push(c);}
  g.userData.cells=cells; g.traverse(o=>{if(o.isMesh)o.castShadow=true}); return g;}
export function checkMark(col=0x2EE6B6){const s=new THREE.Shape(); s.moveTo(-0.5,0.05); s.lineTo(-0.15,-0.32); s.lineTo(0.52,0.38); s.lineTo(0.38,0.5); s.lineTo(-0.15,-0.05); s.lineTo(-0.36,0.18); s.closePath();
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:0.12,bevelEnabled:true,bevelSize:0.03,bevelThickness:0.03,bevelSegments:4}),new THREE.MeshPhysicalMaterial({color:col,emissive:col,emissiveIntensity:0.35,roughness:0.3,clearcoat:1})); m.geometry.center(); m.castShadow=true; return m;}

// ---- soda props ----
export function acidMeter(){const g=new THREE.Group(); const N=8, cols=[0x2EE6B6,0x7BE495,0xC6E35A,0xFFE45C,0xFFC233,0xFF9A3C,0xFF6A4D,0xFF3B5C];
  const frame=new THREE.Mesh(new RoundedBoxGeometry(0.5,N*0.2+0.16,0.2,4,0.08),new THREE.MeshPhysicalMaterial({color:0x1E1236,roughness:0.4,clearcoat:0.6})); frame.position.y=(N*0.2)/2-0.1; g.add(frame);
  const segs=[]; for(let i=0;i<N;i++){const m=new THREE.MeshPhysicalMaterial({color:cols[i],emissive:cols[i],emissiveIntensity:0.0,roughness:0.3,transparent:true,opacity:0.25}); const s=new THREE.Mesh(new RoundedBoxGeometry(0.34,0.15,0.1,3,0.04),m); s.position.set(0,i*0.2,0.08); g.add(s); segs.push(s);}
  g.userData.set=(k)=>{segs.forEach((s,i)=>{const on=i<k*N; s.material.opacity=on?1:0.1; s.material.emissiveIntensity=on?0.55:0;});};
  g.traverse(o=>{if(o.isMesh)o.castShadow=true}); return g;}
export function straw(col=0xFF5A7A){const pts=[new THREE.Vector3(0,0,0),new THREE.Vector3(0,1.3,0),new THREE.Vector3(0.05,1.42,0),new THREE.Vector3(0.3,1.6,0)];
  const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,0.045,16),new THREE.MeshPhysicalMaterial({color:col,roughness:0.3,clearcoat:1})); m.castShadow=true; return m;}

// ---- tea/coffee props ----
export function teaCup(liq=0x5A2E12){const g=new THREE.Group(); const pts=[]; for(let i=0;i<=24;i++){const t=i/24; pts.push(new THREE.Vector2(0.34+0.16*Math.pow(t,0.8),t*0.62));}
  const cm=new THREE.MeshPhysicalMaterial({color:0xFBF8F1,roughness:0.25,clearcoat:1,side:THREE.DoubleSide});
  const cup=new THREE.Mesh(new THREE.LatheGeometry(pts,64),cm); const base=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.3,0.05,48),cm);
  const h=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.04,16,48,Math.PI*1.3),cm); h.position.set(0.5,0.34,0); h.rotation.z=-Math.PI*0.65;
  const liquid=new THREE.Mesh(new THREE.CircleGeometry(0.46,64),new THREE.MeshPhysicalMaterial({color:liq,roughness:0.08,clearcoat:1})); liquid.rotation.x=-Math.PI/2; liquid.position.y=0.52;
  const saucer=new THREE.Mesh(new THREE.CylinderGeometry(0.72,0.5,0.06,64),cm); saucer.position.y=-0.04;
  g.add(cup,base,h,liquid,saucer); g.traverse(o=>{if(o.isMesh)o.castShadow=true}); g.userData={liquid}; return g;}
export function poreSlab(nx=12,nz=7){const g=new THREE.Group(); const W=3.0,D=1.8;
  const slab=new THREE.Mesh(new RoundedBoxGeometry(W,0.5,D,6,0.12),new THREE.MeshPhysicalMaterial({color:0xFBF8F1,roughness:0.3,clearcoat:0.8,sheen:0.4,sheenColor:new THREE.Color(0xfff0dc)})); g.add(slab);
  const n=nx*nz; const pores=new THREE.InstancedMesh(new THREE.CircleGeometry(0.075,24),new THREE.MeshBasicMaterial({color:0xffffff}),n); const d=new THREE.Object3D(); const pos=[]; const R=rnd(31);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=-W/2+0.3+i*(W-0.6)/(nx-1)+(R()-0.5)*0.08, z=-D/2+0.25+j*(D-0.5)/(nz-1)+(R()-0.5)*0.08; d.position.set(x,0.252,z); d.rotation.set(-Math.PI/2,0,0); const s=0.7+0.6*R(); d.scale.set(s,s,s); d.updateMatrix(); pores.setMatrixAt(pos.length,d.matrix); pores.setColorAt(pos.length,new THREE.Color(0xD9D2C4)); pos.push([x,z]);}
  g.add(pores); slab.receiveShadow=true; g.userData={slab,pores,pos}; return g;}

// ---- electric toothbrush / upright manual brush ----
export function eBrush(col=0x5A33A8){const g=new THREE.Group(); const m=new THREE.MeshPhysicalMaterial({color:0xFBF8F1,roughness:0.2,clearcoat:1}); const a=new THREE.MeshPhysicalMaterial({color:col,roughness:0.25,clearcoat:1});
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(0.2,1.5,12,48),m); body.position.y=-0.95;
  const band=new THREE.Mesh(new THREE.CylinderGeometry(0.205,0.205,0.5,48),a); band.position.y=-0.75;
  const btn=new THREE.Mesh(new THREE.CapsuleGeometry(0.05,0.12,6,16),new THREE.MeshPhysicalMaterial({color:0xffffff,emissive:0x2EE6B6,emissiveIntensity:0.8})); btn.position.set(0,-0.55,0.19); btn.rotation.x=0.0;
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.1,0.75,32),m); neck.position.y=0.17;
  const head=new THREE.Group(); head.position.set(0,0.62,0.02);
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.15,0.07,48),a); disc.rotation.x=Math.PI/2; head.add(disc);
  const bw=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.013,0.013,0.17,6),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.35}),60); const d=new THREE.Object3D(); let k=0;
  for(let r=0;r<4;r++){const n=r==0?1:r*6; for(let i=0;i<n;i++){const an=i/n*Math.PI*2; d.position.set(Math.cos(an)*r*0.042,Math.sin(an)*r*0.042,0.11); d.rotation.set(Math.PI/2,0,0); d.updateMatrix(); bw.setMatrixAt(k++,d.matrix);}} bw.count=k; head.add(bw);
  g.add(body,band,btn,neck,head); g.traverse(o=>{if(o.isMesh)o.castShadow=true}); g.userData.head=head; return g;}
export function mBrush(col=0x2EE6B6){const w=new THREE.Group(); const b=toothbrush(col); b.rotation.z=-Math.PI/2; w.add(b); const o=new THREE.Group(); o.add(w); w.rotation.y=Math.PI/2; o.userData.inner=w; return o;}

// ---- gum ----
export function gumPellet(col=0xBFF5E6){const m=new THREE.Mesh(new RoundedBoxGeometry(0.62,0.24,0.36,6,0.11),new THREE.MeshPhysicalMaterial({color:col,roughness:0.35,clearcoat:0.9,clearcoatRoughness:0.2,sheen:0.5,sheenColor:new THREE.Color(0xffffff)})); m.castShadow=true; return m;}

// ---- night ----
export function moon(){const g=new THREE.Group(); const m=new THREE.Mesh(new THREE.SphereGeometry(0.6,64,64),new THREE.MeshPhysicalMaterial({color:0xFFF3C4,emissive:0xFFE08A,emissiveIntensity:0.35,roughness:0.9})); g.add(m);
  const cm=new THREE.MeshPhysicalMaterial({color:0xE8D79A,emissive:0xC9B46A,emissiveIntensity:0.25,roughness:1}); [[0.2,0.25,0.12],[-0.25,-0.1,0.09],[0.1,-0.3,0.07],[-0.1,0.32,0.05]].forEach(([x,y,r])=>{const c=new THREE.Mesh(new THREE.SphereGeometry(r,24,24),cm); const z=Math.sqrt(Math.max(0,0.36-x*x-y*y))-r*0.55; c.position.set(x,y,z); c.scale.z=0.35; g.add(c);}); return g;}

// ---- sun ----
export function sun(){const g=new THREE.Group(); const c=new THREE.Mesh(new THREE.SphereGeometry(0.42,48,48),new THREE.MeshPhysicalMaterial({color:0xFFC233,emissive:0xFFA000,emissiveIntensity:0.9,roughness:0.5})); g.add(c);
  const rm=new THREE.MeshPhysicalMaterial({color:0xFFD45C,emissive:0xFFB000,emissiveIntensity:0.8}); for(let i=0;i<10;i++){const r=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.22,16),rm); const a=i/10*Math.PI*2; r.position.set(Math.cos(a)*0.6,Math.sin(a)*0.6,0); r.rotation.z=a-Math.PI/2; g.add(r);} return g;}

// ---- clock ----
export function clock3d(){const g=new THREE.Group(); const rim=new THREE.Mesh(new THREE.TorusGeometry(0.9,0.08,24,96),new THREE.MeshPhysicalMaterial({color:0x2EE6B6,roughness:0.3,clearcoat:1}));
  const face=new THREE.Mesh(new THREE.CylinderGeometry(0.9,0.9,0.06,96),new THREE.MeshPhysicalMaterial({color:0xFBF8F1,roughness:0.5})); face.rotation.x=Math.PI/2;
  g.add(rim,face); const tm=new THREE.MeshPhysicalMaterial({color:0x1E1236}); for(let i=0;i<12;i++){const a=i/12*Math.PI*2; const t=new THREE.Mesh(new THREE.BoxGeometry(i%3?0.04:0.07,i%3?0.12:0.18,0.03),tm); t.position.set(Math.sin(a)*0.74,Math.cos(a)*0.74,0.05); t.rotation.z=-a; g.add(t);}
  const hh=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.42,0.03),tm); hh.geometry.translate(0,0.18,0); hh.position.z=0.07; const mh=new THREE.Mesh(new THREE.BoxGeometry(0.045,0.62,0.03),tm); mh.geometry.translate(0,0.27,0); mh.position.z=0.09;
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,0.06,24),new THREE.MeshPhysicalMaterial({color:0x2EE6B6})); hub.rotation.x=Math.PI/2; hub.position.z=0.1; g.add(hh,mh,hub); g.userData={hh,mh}; g.traverse(o=>{if(o.isMesh)o.castShadow=true}); return g;}

// ---- braces / bottle / tools ----
export function bracesRow(G,n=6){const g=new THREE.Group(); const steel=new THREE.MeshPhysicalMaterial({color:0xdfe6ee,metalness:1,roughness:0.2,clearcoat:1}); const pts=[], gp=[]; const teeth=[]; const S=0.62;
  for(let i=0;i<n;i++){const u=(i-(n-1)/2)/((n-1)/2); const x=u*1.0, z=0.4-0.5*u*u; const m=new THREE.Mesh(G,enamelMat()); m.position.set(x,0,z); m.scale.setScalar(S); m.rotation.y=Math.atan2(x,z+1.2)*0.8; m.castShadow=true; g.add(m); teeth.push(m);
    const nrm=new THREE.Vector3(Math.sin(m.rotation.y),0,Math.cos(m.rotation.y)); const b=new THREE.Mesh(new RoundedBoxGeometry(0.13,0.13,0.06,3,0.02),steel); b.position.set(x,0.16,z).addScaledVector(nrm,0.17); b.rotation.y=m.rotation.y; b.castShadow=true; g.add(b); pts.push(b.position.clone().addScaledVector(nrm,0.035)); gp.push(new THREE.Vector3(x,-0.2,z));}
  const w=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),96,0.013,8),steel); g.add(w);
  const e0=gp[0].clone().add(new THREE.Vector3(-0.25,0,-0.15)), e1=gp[n-1].clone().add(new THREE.Vector3(0.25,0,-0.15));
  const gum=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([e0,...gp,e1]),96,0.24,24),gumMat(0xF59AAA)); gum.scale.y=1.0; gum.castShadow=true; gum.receiveShadow=true; g.add(gum);
  g.userData={teeth,wire:w}; return g;}
export function bottle(col=0x3E6B2A){const g=new THREE.Group(); const p=[[0,0],[0.32,0],[0.34,0.05],[0.34,0.9],[0.3,1.05],[0.14,1.35],[0.11,1.7],[0.12,1.78],[0,1.78]].map(([r,y])=>new THREE.Vector2(r,y));
  const gl=new THREE.Mesh(new THREE.LatheGeometry(p,64),new THREE.MeshPhysicalMaterial({color:col,roughness:0.08,transmission:0.35,thickness:0.4,clearcoat:1,transparent:true,opacity:0.92})); gl.castShadow=true;
  const lab=new THREE.Mesh(new THREE.CylinderGeometry(0.345,0.345,0.45,64,1,true),new THREE.MeshPhysicalMaterial({color:0xFBF8F1,roughness:0.6,side:THREE.DoubleSide})); lab.position.y=0.5;
  const cap=new THREE.Group(); const cm=new THREE.MeshPhysicalMaterial({color:0xC9A227,metalness:1,roughness:0.25}); const top=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.16,0.05,48),cm); cap.add(top); for(let i=0;i<21;i++){const a=i/21*Math.PI*2; const f=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.07,0.02),cm); f.position.set(Math.cos(a)*0.16,-0.03,Math.sin(a)*0.16); f.rotation.y=-a; cap.add(f);} cap.position.y=1.81;
  g.add(gl,lab,cap); g.userData.cap=cap; return g;}
export function scissors(){const g=new THREE.Group(); const st=new THREE.MeshPhysicalMaterial({color:0xdfe6ee,metalness:1,roughness:0.15}); const hm=new THREE.MeshPhysicalMaterial({color:0x2EE6B6,roughness:0.35,clearcoat:1});
  for(const s of [1,-1]){const b=new THREE.Group(); const bl=new THREE.Mesh(new THREE.BoxGeometry(1.1,0.09,0.03),st); bl.position.x=0.55; const r=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.05,16,40),hm); r.position.x=-0.3; b.add(bl,r); b.rotation.z=s*0.22; g.add(b);}
  const pin=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,0.1,16),st); pin.rotation.x=Math.PI/2; g.add(pin); g.traverse(o=>{if(o.isMesh)o.castShadow=true}); return g;}
export function opener(){const g=new THREE.Group(); const st=new THREE.MeshPhysicalMaterial({color:0xdfe6ee,metalness:1,roughness:0.2}); const s=new THREE.Shape(); s.moveTo(-0.9,-0.12); s.lineTo(0.3,-0.14); s.absarc(0.45,0,0.22,-Math.PI/2,Math.PI/2,false); s.lineTo(-0.9,0.12); s.closePath(); const h=new THREE.Path(); h.absellipse(0.45,0,0.1,0.07,0,Math.PI*2); s.holes.push(h);
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:0.04,bevelEnabled:true,bevelSize:0.015,bevelThickness:0.015}),st); m.castShadow=true; g.add(m); return g;}
