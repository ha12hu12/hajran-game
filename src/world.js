// العالم: الكهف (حقل ارتفاعات)، الدعائم، الأضواء، الباب الضخم، المنجم والورشة
import*as THREE from'three';
import{clamp,smooth,fbm,vnoise,rng,lerp}from'./util.js';
import{digits}from'./numbers.js';

export const LAYOUT={
  giantZ:-58, handSpot:{x:0,z:-41}, wallZ:-71.5,
  panelW:22,panelH:28,panelY:22,panelZ:-73.1,
  hubZ:94, saeed:{x:-90,z:108}, omar:{x:90,z:108}, mineSpot:{x:-101,z:100}
};
// مستطيلات المشي [x0,x1,z0,z1]
export const WALK=[[-16,16,-47,-12],[-10,10,-14,100],[-18,18,92,124],[-60,-14,100,116],[-102,-56,94,122],[14,60,100,116],[56,102,94,122]];
export function inWalk(x,z,m=0){for(const r of WALK)if(x>=r[0]+m&&x<=r[1]-m&&z>=r[2]+m&&z<=r[3]-m)return true;return false;}
export function dWalk(x,z){let b=1e9;for(const r of WALK){const dx=Math.max(r[0]-x,0,x-r[1]),dz=Math.max(r[2]-z,0,z-r[3]);b=Math.min(b,Math.hypot(dx,dz));}return b;}

function sdRBox(px,pz,cx,cz,hx,hz,r){const qx=Math.abs(px-cx)-hx+r,qz=Math.abs(pz-cz)-hz+r;return Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-r;}
const sdCircle=(px,pz,cx,cz,r)=>Math.hypot(px-cx,pz-cz)-r;
const ZONES=[
  {f:(x,z)=>sdRBox(x,z,0,-40,36,29,12),T:28,H:58},
  {f:(x,z)=>sdRBox(x,z,0,45,12,63,3),T:11,H:22},
  {f:(x,z)=>sdCircle(x,z,0,108,21),T:15,H:28},
  {f:(x,z)=>sdRBox(x,z,-38,108,26,9.5,3),T:9,H:18},
  {f:(x,z)=>sdRBox(x,z,-82,108,25,18,8),T:16,H:30},
  {f:(x,z)=>sdRBox(-x,z,-38,108,26,9.5,3),T:9,H:18},
  {f:(x,z)=>sdRBox(-x,z,-82,108,25,18,8),T:16,H:30},
];
export function field(x,z){
  let sw=0,hh=0;
  for(const zn of ZONES){const u=clamp(zn.f(x,z)/zn.T,-1.2,4);const w=Math.exp(-5*u);sw+=w;hh+=w*zn.H;}
  const u=-Math.log(sw)/5,H=hh/sw,t=clamp(u,0,1),s=1-Math.sqrt(1-t*t),Hm=H*.5;
  return{u,t,s,H,f:Hm*s,c:H-(H-Hm)*s};
}
const shared=(x,z,F)=>(fbm(x*.07+3,z*.07-5,3)-.5)*F.H*.11*F.s;
export function groundY(x,z){
  const F=field(x,z);const m=smooth(1.5,9,dWalk(x,z)),e=1-F.s;
  return F.f+shared(x,z,F)+((fbm(x*.09,z*.09,3)-.45)*2.4+(fbm(x*.31+7,z*.31,2)-.4)*.7)*m*e;
}
export function ceilY(x,z){const F=field(x,z);return F.c+shared(x,z,F)+(fbm(x*.11,z*.11+4,3)-.5)*F.H*.14*(1-F.s);}

// ---------- مساعدات ----------
const lam=(color,o={})=>new THREE.MeshLambertMaterial({color,...o});
function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
function box(w,h,d,color,x,y,z,parent,o={}){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),o.mat||lam(color,o));m.position.set(x,y,z);parent&&parent.add(m);return m;}
function cyl(rt,rb,h,color,x,y,z,parent,seg=8,o={}){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),lam(color,o));m.position.set(x,y,z);parent&&parent.add(m);return m;}
export function rocky(geo,amp,seed=1){
  const p=geo.attributes.position;const v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=(fbm(v.x*.6+v.y*.37+seed,v.z*.6-v.y*.29+seed*1.7,3)-.5)*2*amp;const l=v.length()||1;
    if(geo.userData.radial!==false){p.setXYZ(i,v.x+v.x/l*n,v.y+v.y/l*n,v.z+v.z/l*n);}else p.setXYZ(i,v.x+n*.6,v.y+n*.4,v.z+n*.6);}
  geo.computeVertexNormals();return geo;
}
const glowTex=(()=>{let t=null;return()=>t||(t=canvasTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);}));})();
function glow(color,size,x,y,z,parent,op=1){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op,fog:false}));s.scale.set(size,size,1);s.position.set(x,y,z);parent&&parent.add(s);return s;}

function stoneTex(base,seed,block=true){
  return canvasTex(512,512,(g,w,h)=>{
    const r=rng(seed);g.fillStyle=base;g.fillRect(0,0,w,h);
    const rows=block?4:1,cols=block?4:1;
    for(let j=0;j<rows;j++){const off=(j%2)*0.5;for(let i=-1;i<=cols;i++){
      const x=(i+off)*w/cols,y=j*h/rows,bw=w/cols,bh=h/rows;
      const l=r()*34-17;g.fillStyle=`rgb(${120+l|0},${108+l|0},${94+l|0})`;
      if(block){g.fillRect(x+3,y+3,bw-6,bh-6);}
      for(let k=0;k<30;k++){g.fillStyle=`rgba(${r()>.5?255:0},${r()>.5?255:0},${r()>.5?255:0},.04)`;g.fillRect(x+r()*bw,y+r()*bh,r()*14,r()*10);}
    }}
    // شقوق
    g.strokeStyle='rgba(20,14,8,.55)';g.lineWidth=2;
    for(let k=0;k<7;k++){g.beginPath();let x=r()*w,y=r()*h;g.moveTo(x,y);for(let s=0;s<6;s++){x+=r()*40-20;y+=r()*40;g.lineTo(x,y);}g.stroke();}
    // طحلب
    for(let k=0;k<26;k++){g.fillStyle=`rgba(${70+r()*30|0},${120+r()*40|0},${40},${.15+r()*.2})`;g.beginPath();g.arc(r()*w,r()*h,6+r()*16,0,7);g.fill();}
    if(block){g.strokeStyle='rgba(15,10,5,.9)';g.lineWidth=5;for(let j=0;j<=rows;j++){g.beginPath();g.moveTo(0,j*h/rows);g.lineTo(w,j*h/rows);g.stroke();}
      for(let j=0;j<rows;j++){const off=(j%2)*0.5;for(let i=0;i<=cols;i++){const x=(i+off)*w/cols;g.beginPath();g.moveTo(x,j*h/rows);g.lineTo(x,(j+1)*h/rows);g.stroke();}}}
  });
}
function pathTex(){
  return canvasTex(512,512,(g,w,h)=>{
    const r=rng(77);g.fillStyle='#2b2118';g.fillRect(0,0,w,h);
    const n=4;for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=i*w/n+(j%2)*w/n*.5-(j%2?w/n:0)*0,y=j*h/n;const l=r()*30-15;
      g.fillStyle=`rgb(${150+l|0},${128+l|0},${98+l|0})`;
      const rr=(x,y,w,h,rad)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,rad):g.rect(x,y,w,h);g.fill();};
      for(const dx of[0,-w])rr(x+6+dx,y+6,w/n-12,h/n-12,14);
      g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x+10,y+10,w/n-26,6);
      for(let k=0;k<10;k++){g.fillStyle=`rgba(0,0,0,${r()*.08})`;g.fillRect(x+r()*90,y+r()*90,r()*20,r()*14);}
    }
    g.strokeStyle='rgba(30,22,14,.5)';g.lineWidth=2;for(let k=0;k<5;k++){g.beginPath();let x=r()*w,y=r()*h;g.moveTo(x,y);for(let s=0;s<5;s++){x+=r()*30-15;y+=r()*30;g.lineTo(x,y);}g.stroke();}
  });
}
function archPath(w,h,p=new THREE.Path()){p.moveTo(-w/2,0);p.lineTo(w/2,0);p.lineTo(w/2,h-w/2);p.absarc(0,h-w/2,w/2,0,Math.PI,false);p.lineTo(-w/2,0);return p;}
function archShape(w,h,yoff=0){const s=new THREE.Shape();s.moveTo(-w/2,yoff);s.lineTo(w/2,yoff);s.lineTo(w/2,yoff+h-w/2);s.absarc(0,yoff+h-w/2,w/2,0,Math.PI,false);s.lineTo(-w/2,yoff);return s;}

// ======================== البناء ========================
export function buildWorld(scene){
  const W={scene,torches:[],bats:[],lightsPool:[],props:{},time:0};
  scene.background=new THREE.Color(0x05060b);
  scene.fog=new THREE.FogExp2(0x06070d,0.0105);

  // ---- الإضاءة ----
  scene.add(new THREE.HemisphereLight(0x7d8fc4,0x3a2c20,.85));
  const sun=new THREE.DirectionalLight(0x8fa4e0,0.75);sun.position.set(30,80,40);scene.add(sun);
  const sun2=new THREE.DirectionalLight(0xffc99a,0.35);sun2.position.set(-30,40,-60);scene.add(sun2);
  for(let i=0;i<6;i++){const l=new THREE.PointLight(0xffa24d,0,48,1.6);l.userData={torch:null,pending:null};scene.add(l);W.lightsPool.push(l);}
  W.lamp=new THREE.PointLight(0xfff0c8,1.35,34,1.7);scene.add(W.lamp);

  // ---- الكهف ----
  const X0=-136,X1=136,Z0=-102,Z1=156,C=1.7;
  const nx=Math.floor((X1-X0)/C)+1,nz=Math.floor((Z1-Z0)/C)+1;
  const fPos=new Float32Array(nx*nz*3),cPos=new Float32Array(nx*nz*3),fCol=new Float32Array(nx*nz*3),cCol=new Float32Array(nx*nz*3);
  const cFloorA=new THREE.Color(0x7a6a58),cFloorB=new THREE.Color(0x9a8872),cMoss=new THREE.Color(0x5f8a45),cCeilA=new THREE.Color(0x5d5870),cCeilB=new THREE.Color(0x8479a0),tmp=new THREE.Color();
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const x=X0+i*C,z=Z0+j*C,k=(j*nx+i)*3;
    const F=field(x,z);const m=smooth(1.5,9,dWalk(x,z)),e=1-F.s;
    const sh=shared(x,z,F);
    const fy=F.f+sh+((fbm(x*.09,z*.09,3)-.45)*2.4+(fbm(x*.31+7,z*.31,2)-.4)*.7)*m*e;
    const cy=F.c+sh+(fbm(x*.11,z*.11+4,3)-.5)*F.H*.14*e;
    const A=3.4*Math.pow(F.s,.7);
    const dx=(vnoise(x*.22+11,z*.22)-.5)*2*A,dz=(vnoise(x*.22,z*.22+31)-.5)*2*A;
    fPos[k]=x+dx;fPos[k+1]=fy;fPos[k+2]=z+dz;cPos[k]=x+dx;cPos[k+1]=cy;cPos[k+2]=z+dz;
    const n1=fbm(x*.35,z*.35,3),n2=vnoise(x*1.7,z*1.7);
    tmp.copy(cFloorA).lerp(cFloorB,clamp(F.s*1.1+(n1-.5)*.8,0,1));
    const moss=smooth(.58,.72,fbm(x*.06+40,z*.06,3))*(1-F.s)*smooth(1,5,dWalk(x,z));
    tmp.lerp(cMoss,moss*.75);tmp.multiplyScalar(.72+n2*.5);
    fCol[k]=tmp.r;fCol[k+1]=tmp.g;fCol[k+2]=tmp.b;
    tmp.copy(cCeilA).lerp(cCeilB,clamp(F.s+(n1-.5)*.7,0,1));tmp.multiplyScalar(.6+n2*.55);
    cCol[k]=tmp.r;cCol[k+1]=tmp.g;cCol[k+2]=tmp.b;
  }
  const idxF=[],idxC=[];
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;idxF.push(a,c,b,b,c,d);idxC.push(a,b,c,b,d,c);}
  const mkMesh=(pos,col,idx)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}));scene.add(m);return m;};
  W.floor=mkMesh(fPos,fCol,idxF);W.ceil=mkMesh(cPos,cCol,idxC);

  // ---- مسارات مبلّطة ----
  const ptex=pathTex();ptex.wrapS=ptex.wrapT=THREE.RepeatWrapping;
  WALK.forEach((r,i)=>{
    const w=r[1]-r[0],h=r[3]-r[2];const t=ptex.clone();t.needsUpdate=true;t.repeat.set(w/7,h/7);t.offset.set(0,0);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w+1.2,h+1.2),new THREE.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-2-i*.3,polygonOffsetUnits:-2}));
    m.rotation.x=-Math.PI/2;m.position.set((r[0]+r[1])/2,.05+i*.004,(r[2]+r[3])/2);scene.add(m);
  });

  // ---- صخور ----
  const R=rng(2024);
  const scatter=(count,test,fn,tries=40)=>{let n=0,t=0;while(n<count&&t<count*tries){t++;const x=X0+R()*(X1-X0),z=Z0+R()*(Z1-Z0);const F=field(x,z);if(test(x,z,F)){fn(x,z,F,n);n++;}}};
  const rockGeo=rocky(new THREE.IcosahedronGeometry(1,1),.28,3);
  const rocks=new THREE.InstancedMesh(rockGeo,new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),340);
  {let n=0;const d=new THREE.Object3D(),col=new THREE.Color();
    scatter(340,(x,z,F)=>F.u<-.05&&F.t<.5&&dWalk(x,z)>2.2&&!(Math.abs(x)<34&&z<-56),(x,z,F)=>{
      const big=R()<.14,sc=(big?3+R()*3.5:.5+R()*1.9)*(F.H>40?1.5:1);
      d.position.set(x,groundY(x,z)+sc*.25,z);d.rotation.set(R()*3,R()*3,R()*3);d.scale.set(sc*(.8+R()*.5),sc*(.6+R()*.5),sc*(.8+R()*.5));d.updateMatrix();rocks.setMatrixAt(n,d.matrix);
      col.setHSL(.08+R()*.04,.1+R()*.08,.2+R()*.12);rocks.setColorAt(n,col);n++;});
    rocks.count=n;scene.add(rocks);}
  // ---- نوازل وصواعد ----
  const stGeo=new THREE.ConeGeometry(1,1,6,1);stGeo.rotateX(Math.PI);stGeo.translate(0,-.5,0);
  const stal=new THREE.InstancedMesh(stGeo,new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),380);
  {let n=0;const d=new THREE.Object3D(),col=new THREE.Color();
    scatter(380,(x,z,F)=>F.u<.1&&F.c-F.f>8&&!(Math.abs(x)<26&&z<-60),(x,z,F)=>{
      const len=(2+R()*6)*(F.H>40?2.4:1)*(.6+R());d.position.set(x,ceilY(x,z)+.6,z);d.rotation.set(0,R()*6,0);const r=.5+R()*1.5;d.scale.set(r,len,r);d.updateMatrix();stal.setMatrixAt(n,d.matrix);col.setHSL(.68,.1,.28+R()*.14);stal.setColorAt(n,col);n++;});
    stal.count=n;scene.add(stal);}
  const smGeo=new THREE.ConeGeometry(1,1,6,1);smGeo.translate(0,.5,0);
  const stag=new THREE.InstancedMesh(smGeo,new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true}),200);
  {let n=0;const d=new THREE.Object3D(),col=new THREE.Color();
    scatter(200,(x,z,F)=>F.u<-.05&&F.t<.4&&dWalk(x,z)>3.5&&!(Math.abs(x)<34&&z<-56),(x,z,F)=>{
      const len=(1.5+R()*5)*(F.H>40?1.8:1);d.position.set(x,groundY(x,z)-.3,z);d.rotation.set(0,R()*6,0);const r=.5+R()*1.4;d.scale.set(r,len,r);d.updateMatrix();stag.setMatrixAt(n,d.matrix);col.setHSL(.09,.14,.3+R()*.14);stag.setColorAt(n,col);n++;});
    stag.count=n;scene.add(stag);}
  // أعمدة ضخمة في القاعة
  const pillarMat=lam(0x8a7d6c,{flatShading:true});
  for(const[px,pz]of[[-28,-22],[28,-22],[-31,-50],[31,-50]]){
    const h=ceilY(px,pz)-groundY(px,pz)+4;const g=new THREE.CylinderGeometry(4,5.2,h,9,10,true);
    const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h+.5;const pinch=.62+.38*Math.pow(Math.abs(Math.cos(Math.PI*y)),1.5);const a=Math.atan2(p.getZ(i),p.getX(i));const rr=Math.hypot(p.getX(i),p.getZ(i))*pinch*(1+(fbm(a*2+px,y*5+pz,2)-.5)*.35);p.setXYZ(i,Math.cos(a)*rr,p.getY(i),Math.sin(a)*rr);}
    g.computeVertexNormals();const m=new THREE.Mesh(g,pillarMat);m.position.set(px,groundY(px,pz)+h/2-1,pz);scene.add(m);
  }
  // بلورات متوهجة
  const crGeo=new THREE.OctahedronGeometry(1,0);crGeo.scale(.32,1.5,.32);crGeo.translate(0,1.2,0);
  const crys=new THREE.InstancedMesh(crGeo,new THREE.MeshBasicMaterial({color:0xffffff}),420);
  {let n=0;const d=new THREE.Object3D(),col=new THREE.Color();
    const clusters=[];const hues=[.52,.55,.6,.75,.38,.9];
    const addCluster=(x,z,y,hue,cnt,sc)=>{
      for(let i=0;i<cnt&&n<420;i++){d.position.set(x+(R()-.5)*3,y,z+(R()-.5)*3);d.rotation.set((R()-.5)*1.1,R()*6,(R()-.5)*1.1);const s=sc*(.5+R()*1.1);d.scale.set(s,s*(.9+R()*.8),s);d.updateMatrix();crys.setMatrixAt(n,d.matrix);col.setHSL(hue+(R()-.5)*.05,.85,.58);crys.setColorAt(n,col);n++;}
      const c=new THREE.Color().setHSL(hue,.9,.55);glow(c,sc*6,x,y+sc*1.5,z,scene,.16);
    };
    scatter(34,(x,z,F)=>F.u<0&&F.t<.2&&dWalk(x,z)>3&&dWalk(x,z)<14&&z>-60,(x,z)=>addCluster(x,z,groundY(x,z),hues[(R()*6)|0],6,1+R()*.9));
    for(let i=0;i<14;i++){const z=96+R()*28;addCluster(-104.5+R()*2,z,groundY(-104,z),.52+R()*.1,7,1.5+R());}
    for(let i=0;i<6;i++)addCluster(-70+R()*8,121+R()*2,0,.75,6,1.1);
    // قاعة الباب: بلورات على الجوانب
    for(let i=0;i<8;i++){const sx=(i%2?1:-1)*(40+R()*5),z=-60+R()*38;addCluster(sx,z,groundY(sx,z),hues[(R()*3)|0],6,1.8+R()*1.4);}
    crys.count=n;scene.add(crys);}
  // فطر متوهج
  {const mg=new THREE.SphereGeometry(.35,6,4,0,Math.PI*2,0,Math.PI/2);const mm=new THREE.InstancedMesh(mg,new THREE.MeshBasicMaterial({color:0xffffff}),90);let n=0;const d=new THREE.Object3D(),col=new THREE.Color();
    scatter(90,(x,z,F)=>F.u<-.05&&F.t<.3&&dWalk(x,z)>2&&dWalk(x,z)<12,(x,z)=>{const s=.5+R()*1.2;d.position.set(x,groundY(x,z),z);d.rotation.set(0,0,0);d.scale.set(s,s,s);d.updateMatrix();mm.setMatrixAt(n,d.matrix);col.setHSL(.5+R()*.12,.9,.62);mm.setColorAt(n,col);n++;});
    mm.count=n;scene.add(mm);}

  // ---- مشاعل ----
  const flameMat=()=>({map:glowTex(),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false});
  const addTorch=(x,z,big=1)=>{
    const y=groundY(x,z);const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);
    if(big>1.4){cyl(.7*big,.5*big,.7*big,0x2c241c,0,3.1*big,0,g,8);cyl(.5*big,.35*big,3*big,0x5a4129,0,1.5*big,0,g,6);box(2.6*big,.5*big,2.6*big,0x4d3f33,0,.25*big,0,g);}
    else{cyl(.16,.2,2.5,0x5b3d22,0,1.25,0,g,6);cyl(.4,.22,.55,0x2e2418,0,2.65,0,g,8);}
    const fy=(big>1.4?3.9:3.2)*(big>1.4?big*.85:1);
    const f1=new THREE.Sprite(new THREE.SpriteMaterial({...flameMat(),color:0xff8a2a}));f1.scale.set(2.6*big,3.4*big,1);f1.position.y=fy;g.add(f1);
    const f2=new THREE.Sprite(new THREE.SpriteMaterial({...flameMat(),color:0xffe38a}));f2.scale.set(1.3*big,2*big,1);f2.position.y=fy-.1;g.add(f2);
    const f3=new THREE.Sprite(new THREE.SpriteMaterial({...flameMat(),color:0xff7a20,opacity:.28}));f3.scale.set(11*big,11*big,1);f3.position.y=fy;g.add(f3);
    const T={pos:new THREE.Vector3(x,y+fy,z),f1,f2,f3,big,ph:R()*10};W.torches.push(T);return T;
  };
  [[-11.5,-3],[11.5,22],[-11.5,50],[11.5,76],[-13,100],[13,100],[-16,122],[16,122],[-62,98],[-62,120],[-96,94],[62,98],[62,120],[96,94]].forEach(([x,z])=>addTorch(x,z,1));
  [[-22,-65.5],[22,-65.5]].forEach(([x,z])=>addTorch(x,z,2));
  [[-24,-34],[24,-34]].forEach(([x,z])=>addTorch(x,z,1.3));

  // ---- الباب الضخم ----
  buildDoor(W,scene);
  // ---- لافتات المفترق ----
  const signTex=(txt,dir)=>canvasTex(512,200,(g,w,h)=>{
    g.fillStyle='#8a5a2b';g.beginPath();
    if(dir>0){g.moveTo(10,30);g.lineTo(380,30);g.lineTo(500,100);g.lineTo(380,170);g.lineTo(10,170);}else{g.moveTo(502,30);g.lineTo(132,30);g.lineTo(12,100);g.lineTo(132,170);g.lineTo(502,170);}
    g.closePath();g.fill();g.lineWidth=10;g.strokeStyle='#4a2c12';g.stroke();
    g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=2;for(let i=0;i<9;i++){g.beginPath();g.moveTo(20,40+i*15);g.lineTo(480,44+i*15);g.stroke();}
    g.fillStyle='#fff3c9';g.font='800 62px Baloo,Tahoma,sans-serif';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText(txt,dir>0?215:297,102);
  });
  const mkSign=(x,txt,dir)=>{
    const g=new THREE.Group();g.position.set(x,groundY(x,99),99);scene.add(g);
    cyl(.28,.34,8.5,0x5b3d22,0,4.25,0,g,6);
    const t=signTex(txt,dir);const m=new THREE.Mesh(new THREE.PlaneGeometry(9.6,3.75),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide}));m.position.set(0,7.3,-.45);m.rotation.y=Math.PI;g.add(m);
    return g;
  };
  // يمين الشاشة (عندما ننظر نحو +Z) هو -X : المنجم
  W.signMine=mkSign(-10.8,'المنجم',-1);  // سهم يشير لليمين (-X)  → في الصورة يمين؟ يُعالج بالتدوير
  W.signWork=mkSign(10.8,'ورشة الهندسة',1);
  buildMine(W,scene,R);buildWorkshop(W,scene,R);

  // ---- خفافيش ----
  const batMat=new THREE.MeshBasicMaterial({color:0x0b0a10,side:THREE.DoubleSide});
  for(let i=0;i<7;i++){
    const g=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.35,6,5),batMat);body.scale.set(1,1,1.4);g.add(body);
    const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,.3,1.9,.25,.2,1.5,0,-.5, 0,0,.3,1.5,0,-.5,0,0,-.4]),3));wg.computeVertexNormals();
    const wl=new THREE.Mesh(wg,batMat),wr=new THREE.Mesh(wg,batMat);wr.scale.x=-1;g.add(wl,wr);scene.add(g);
    W.bats.push({g,wl,wr,cx:(R()-.5)*50,cz:-38+(R()-.5)*30,r:8+R()*20,y:28+R()*18,ph:R()*7,sp:.25+R()*.3,fl:11+R()*5});
  }
  // غبار عائم
  {const n=220,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=(R()-.5)*90;pos[i*3+1]=1+R()*46;pos[i*3+2]=-70+R()*65;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    W.dust=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex(),color:0xffe2b0,size:.55,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));scene.add(W.dust);}
  // ظلال دائرية للشخصيات
  const sg=canvasTex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.65)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);});
  W.makeShadow=(r)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(r*2,r*2),new THREE.MeshBasicMaterial({map:sg,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.rotation.x=-Math.PI/2;m.position.y=.09;return m;};

  // ---- التحديث ----
  let assignT=0;
  W.update=(dt,focus)=>{
    W.time+=dt;const t=W.time;
    for(const T of W.torches){const fl=.85+.15*Math.sin(t*13+T.ph)+.08*Math.sin(t*29+T.ph*2);T.f1.scale.set(2.6*T.big*(.92+.1*fl),3.4*T.big*fl,1);T.f2.scale.set(1.3*T.big*fl,2*T.big*(.9+.15*fl),1);T.f3.material.opacity=.22+.08*fl;T.fl=fl;}
    assignT-=dt;
    if(assignT<=0&&focus){assignT=.35;
      const near=W.torches.map(T=>({T,d:T.pos.distanceToSquared(focus)})).sort((a,b)=>a.d-b.d).slice(0,6).map(o=>o.T);
      for(const T of near){if(W.lightsPool.some(l=>l.userData.torch===T||l.userData.pending===T))continue;
        const free=W.lightsPool.find(l=>!near.includes(l.userData.torch)&&!l.userData.pending);if(free)free.userData.pending=T;}
    }
    for(const l of W.lightsPool){const u=l.userData;
      if(u.pending&&l.intensity<.06){u.torch=u.pending;u.pending=null;l.position.copy(u.torch.pos).add(new THREE.Vector3(0,.8,0));}
      const near=u.torch&&!u.pending&&focus&&u.torch.pos.distanceToSquared(focus)<75*75;
      const target=near?(u.torch.big>1.4?2.8:1.9)*(u.torch.fl||1):0;
      l.intensity+=(target-l.intensity)*Math.min(1,dt*(target?4:7));
      if(u.torch&&near)l.distance=u.torch.big>1.4?70:46;
    }
    for(const b of W.bats){b.ph+=dt*b.sp;const a=b.ph;b.g.position.set(b.cx+Math.cos(a)*b.r,b.y+Math.sin(a*2.3)*2,b.cz+Math.sin(a)*b.r*.7);
      b.g.rotation.y=Math.atan2(-Math.sin(a)*b.r,Math.cos(a)*b.r*.7)+Math.PI/2;
      const f=Math.sin(t*b.fl+b.ph*5);b.wl.rotation.z=f*.9;b.wr.rotation.z=-f*.9;b.g.rotation.z=Math.sin(a)*.25;}
    if(W.dust){const p=W.dust.geometry.attributes.position;for(let i=0;i<p.count;i++){p.setY(i,p.getY(i)+Math.sin(t*.4+i)*dt*.25);p.setX(i,p.getX(i)+Math.cos(t*.3+i*1.7)*dt*.2);}p.needsUpdate=true;}
    W.door.update(dt,t);
  };
  return W;
}

// ======================== الباب ========================
function buildDoor(W,scene){
  const D={slots:[],cols:1,rows:1,cell:1,placed:new Set(),cursor:-1,cursorState:'normal',tex:null};
  const wallTex=stoneTex('#6b5d4e',5,true);wallTex.wrapS=wallTex.wrapT=THREE.RepeatWrapping;wallTex.repeat.set(1/18,1/18);
  const wallShape=new THREE.Shape();wallShape.moveTo(-74,-3);wallShape.lineTo(74,-3);wallShape.lineTo(74,80);wallShape.lineTo(-74,80);wallShape.lineTo(-74,-3);
  wallShape.holes.push(archPath(30,44));
  const wallGeo=new THREE.ExtrudeGeometry(wallShape,{depth:7,bevelEnabled:false});
  const wall=new THREE.Mesh(wallGeo,new THREE.MeshLambertMaterial({map:wallTex,color:0xcfc4b4}));wall.position.z=-78.5;scene.add(wall);
  // الإطار
  const fr=archShape(38.4,51);fr.holes.push(archPath(30,44));
  const frameTex=stoneTex('#7a6c5a',9,true);frameTex.wrapS=frameTex.wrapT=THREE.RepeatWrapping;frameTex.repeat.set(1/12,1/12);
  const frame=new THREE.Mesh(new THREE.ExtrudeGeometry(fr,{depth:2.4,bevelEnabled:true,bevelSize:.35,bevelThickness:.35,bevelSegments:1}),new THREE.MeshLambertMaterial({map:frameTex,color:0xe0d3be}));
  frame.position.z=-71.5;scene.add(frame);
  // الضلفة
  const doorTex=canvasTex(1024,1500,(g,w,h)=>{
    const r=rng(31);g.fillStyle='#5b5043';g.fillRect(0,0,w,h);
    // ألواح حجرية
    for(let y=0;y<h;y+=150)for(let x=0;x<w;x+=256){const l=r()*24-12;g.fillStyle=`rgb(${96+l|0},${86+l|0},${74+l|0})`;g.fillRect(x+4,y+4,248,142);}
    for(let k=0;k<1400;k++){g.fillStyle=`rgba(${r()>.5?255:0},${r()>.5?255:0},0,.05)`;g.fillRect(r()*w,r()*h,r()*30,r()*14);}
    g.strokeStyle='rgba(15,10,6,.8)';g.lineWidth=6;for(let y=0;y<=h;y+=150){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
    // أشرطة حديد
    for(const y of[170,560,1150]){const gr=g.createLinearGradient(0,y,0,y+54);gr.addColorStop(0,'#3b3a40');gr.addColorStop(.5,'#6a6872');gr.addColorStop(1,'#2c2b31');g.fillStyle=gr;g.fillRect(0,y,w,54);
      for(let x=30;x<w;x+=84){g.fillStyle='#8c8a93';g.beginPath();g.arc(x,y+27,10,0,7);g.fill();g.fillStyle='#222';g.beginPath();g.arc(x+2,y+29,5,0,7);g.fill();}}
    // رونات متوهجة على الحافة
    g.strokeStyle='rgba(90,255,220,.65)';g.lineWidth=5;g.shadowColor='#3dffd0';g.shadowBlur=18;
    const rune=(x,y)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+22,y+34);g.lineTo(x,y+68);g.moveTo(x+22,y+34);g.lineTo(x+48,y+34);g.stroke();};
    for(let y=240;y<1300;y+=110){rune(34,y);rune(w-84,y);}
    g.shadowBlur=0;
    // طحلب
    for(let k=0;k<60;k++){g.fillStyle=`rgba(${60+r()*30|0},${110+r()*40|0},40,${.1+r()*.18})`;g.beginPath();g.arc(r()*w,h-r()*400+r()*100,10+r()*34,0,7);g.fill();}
    // حدود
    g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=14;g.strokeRect(0,0,w,h);
  });
  doorTex.wrapS=doorTex.wrapT=THREE.ClampToEdgeWrapping;doorTex.repeat.set(1/30,1/44);doorTex.offset.set(.5,0);
  const slab=new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(30,44),{depth:2.6,bevelEnabled:false}),new THREE.MeshLambertMaterial({map:doorTex,color:0xd8d0c2}));
  slab.position.z=-75.8;scene.add(slab);D.slab=slab;
  // لوحة الخانات
  const PW=LAYOUT.panelW,PH=LAYOUT.panelH;
  D.cw=1024;D.ch=Math.round(1024*PH/PW);D.canvas=document.createElement('canvas');D.canvas.width=D.cw;D.canvas.height=D.ch;D.g=D.canvas.getContext('2d');
  D.tex=new THREE.CanvasTexture(D.canvas);D.tex.colorSpace=THREE.SRGBColorSpace;D.tex.anisotropy=8;
  D.panel=new THREE.Mesh(new THREE.PlaneGeometry(PW,PH),new THREE.MeshBasicMaterial({map:D.tex,color:0xe6e0d4,fog:false}));
  D.panel.position.set(0,LAYOUT.panelY,LAYOUT.panelZ);slab.parent.add(D.panel);
  // المؤشر
  const curTex=canvasTex(128,128,(g)=>{g.shadowColor='#fff';g.shadowBlur=14;g.strokeStyle='#fff';g.lineWidth=9;g.beginPath();g.roundRect?g.roundRect(14,14,100,100,16):g.rect(14,14,100,100);g.stroke();g.fillStyle='rgba(255,255,255,.18)';g.fill();});
  D.cursorMat=new THREE.MeshBasicMaterial({map:curTex,color:0xffd54a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
  D.cursorMesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),D.cursorMat);D.cursorMesh.position.z=LAYOUT.panelZ+.06;D.cursorMesh.visible=false;scene.add(D.cursorMesh);
  // شعار فوق القوس
  const emb=canvasTex(256,256,(g,w,h)=>{g.translate(128,128);g.shadowColor='#3dffd0';g.shadowBlur=22;g.strokeStyle='#7dffe4';g.lineWidth=7;for(const rr of[100,72,44]){g.beginPath();g.arc(0,0,rr,0,7);g.stroke();}
    for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.beginPath();g.moveTo(0,-44);g.lineTo(0,-100);g.stroke();}g.beginPath();g.arc(0,0,16,0,7);g.fillStyle='#7dffe4';g.fill();});
  const em=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.MeshBasicMaterial({map:emb,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));em.position.set(0,50.5-9.5+1.5,-69.05);em.position.y=39;
  // شمس منقوشة على الحجر فوق القوس (داخل الحائط)
  em.position.set(0,59,-71.4);scene.add(em);
  // ضوء خلف الباب
  D.light=new THREE.Mesh(new THREE.PlaneGeometry(60,80),new THREE.MeshBasicMaterial({color:0xfff6d6,fog:false}));D.light.position.set(0,35,-80);D.light.visible=false;scene.add(D.light);
  D.rays=glow(0xffefb0,70,0,18,-72,scene,0);D.rays.material.fog=false;
  D.pl=new THREE.PointLight(0xffe9b0,0,90,1.2);D.pl.position.set(0,18,-66);scene.add(D.pl);
  D.openAmt=0;
  W.door=D;
  // أدوات
  D.setup=(numbers,lang)=>{
    D.numbers=numbers;D.lang=lang;const N=numbers.length;
    const aspect=PW/PH;let cols=Math.max(1,Math.ceil(Math.sqrt(N*aspect)));let rows=Math.ceil(N/cols);
    while(cols/(PW)<rows/(PH)*.8&&cols<N){cols++;rows=Math.ceil(N/cols);}
    D.cols=cols;D.rows=rows;D.cell=Math.min(PW/cols,PH/rows,6);
    D.gw=D.cell*cols;D.gh=D.cell*rows;D.placed.clear();D.cursor=-1;D.redraw();
  };
  D.slotPos=i=>{const c=i%D.cols,r=Math.floor(i/D.cols);
    const rowCount=Math.ceil(D.numbers.length/D.cols);
    return new THREE.Vector3(-D.gw/2+(c+.5)*D.cell,LAYOUT.panelY+D.gh/2-(r+.5)*D.cell,LAYOUT.panelZ);};
  D.slotAt=(x,y)=>{const c=Math.floor((x+D.gw/2)/D.cell),r=Math.floor((LAYOUT.panelY+D.gh/2-y)/D.cell);if(c<0||c>=D.cols||r<0||r>=D.rows)return-1;const i=r*D.cols+c;return i<D.numbers.length?i:-1;};
  D.redraw=()=>{
    const g=D.g,w=D.cw,h=D.ch,sx=w/PW,sy=h/PH;
    g.clearRect(0,0,w,h);
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3a3128');gr.addColorStop(1,'#2a231c');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.strokeStyle='#a0834a';g.lineWidth=10;g.strokeRect(8,8,w-16,h-16);g.strokeStyle='#14100b';g.lineWidth=4;g.strokeRect(20,20,w-40,h-40);
    if(!D.numbers)return;
    const cellPx=D.cell*sx;const gx=(w-D.gw*sx)/2,gy=(h-D.gh*sy)/2;
    g.textAlign='center';g.textBaseline='middle';
    D.numbers.forEach((n,i)=>{
      const c=i%D.cols,r=Math.floor(i/D.cols);const x=gx+c*cellPx,y=gy+r*cellPx;const done=D.placed.has(i);
      g.fillStyle=done?'rgba(255,196,70,.22)':'rgba(0,0,0,.22)';g.fillRect(x+4,y+4,cellPx-8,cellPx-8);
      g.strokeStyle=done?'rgba(255,214,110,.8)':'rgba(180,160,120,.22)';g.lineWidth=3;g.strokeRect(x+4,y+4,cellPx-8,cellPx-8);
      const txt=digits(n,D.lang);const fs=cellPx*(txt.length>2?.44:txt.length>1?.56:.68);
      g.font=`800 ${fs}px Baloo,Tahoma,sans-serif`;
      if(done){g.shadowColor='rgba(255,190,60,.9)';g.shadowBlur=22;g.fillStyle='#ffd873';g.fillText(txt,x+cellPx/2,y+cellPx/2+fs*.06);g.shadowBlur=0;g.fillStyle='#fff4c8';g.fillText(txt,x+cellPx/2,y+cellPx/2+fs*.06);}
      else{g.fillStyle='rgba(0,0,0,.55)';g.fillText(txt,x+cellPx/2+2,y+cellPx/2+fs*.06+3);g.fillStyle='rgba(200,184,148,.34)';g.fillText(txt,x+cellPx/2,y+cellPx/2+fs*.06);}
    });
    D.tex.needsUpdate=true;
  };
  D.setCursor=(i,state='normal')=>{
    D.cursor=i;D.cursorState=state;if(i<0){D.cursorMesh.visible=false;return;}
    const p=D.slotPos(i);D.cursorMesh.position.set(p.x,p.y,LAYOUT.panelZ+.06);D.cursorMesh.scale.set(D.cell*1.02,D.cell*1.02,1);D.cursorMesh.visible=true;
    D.cursorMat.color.set(state==='wrong'?0xff3b2f:state==='ok'?0x5dff7a:0xffd54a);
  };
  D.place=i=>{D.placed.add(i);D.redraw();};
  D.opening=false;
  D.open=()=>{D.opening=true;D.light.visible=true;D.pl.intensity=0;};
  D.update=(dt,t)=>{
    if(D.cursor>=0)D.cursorMat.opacity=.75+.25*Math.sin(t*6);
    if(D.opening&&D.openAmt<1){D.openAmt=Math.min(1,D.openAmt+dt/9);const e=D.openAmt*D.openAmt*(3-2*D.openAmt);D.slab.position.y=e*46;D.panel.position.y=LAYOUT.panelY+e*46;D.cursorMesh.visible=false;D.rays.material.opacity=e*.9;D.pl.intensity=e*3.5;}
  };
}

// ======================== المنجم ========================
function buildMine(W,scene,R){
  const g=new THREE.Group();scene.add(g);W.props.mine=g;
  // سكة
  for(let x=-14;x>-100;x-=2.2)box(.6,.25,6,0x4a3320,x,.15,108.5,g);
  box(86,.22,.4,0x6b6b72,-57,.45,106.4,g);box(86,.22,.4,0x6b6b72,-57,.45,110.6,g);
  // دعامات خشبية
  for(const x of[-24,-36,-48]){box(.9,12,.9,0x6a4526,x,6,99.8,g);box(.9,12,.9,0x6a4526,x,6,117.2,g);box(1.2,1.1,19.6,0x7a5230,x,12.3,108.5,g);box(.7,.7,4,0x5b3b20,x,10.6,100.8,g).rotation.z=.8;}
  // عربة مناجم
  const cart=new THREE.Group();cart.position.set(-72,0,106.5);g.add(cart);
  box(4.2,1.8,3.2,0x7a4e2c,0,1.8,0,cart);box(4.4,.3,3.4,0x3d3d44,0,2.8,0,cart);
  for(const[wx,wz]of[[-1.4,-1.5],[1.4,-1.5],[-1.4,1.5],[1.4,1.5]]){const w=cyl(.55,.55,.3,0x2d2d33,wx,.65,wz,cart,10);w.rotation.x=Math.PI/2;}
  for(let i=0;i<7;i++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(.55+R()*.35,0),new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(.5+R()*.2,.9,.6)}));c.position.set((R()-.5)*3,3.1+R()*.5,(R()-.5)*2);cart.add(c);}
  glow(0x66e0ff,7,-72,4,106.5,scene,.25);
  // صناديق وبراميل وفؤوس
  for(const[x,z,s]of[[-98,118,1.8],[-96.5,120,1.4],[-64,119,1.6],[-100,96,1.5]])box(s*1.4,s,s*1.4,0x8a5e34,x,s/2,z,g);
  for(const[x,z]of[[-66,97],[-98,121]]){cyl(1.1,1.1,2.4,0x6b4a2b,x,1.2,z,g,10);cyl(1.14,1.14,.18,0x2d2d33,x,.8,z,g,10);cyl(1.14,1.14,.18,0x2d2d33,x,1.7,z,g,10);}
  // كومة صخور الخام
  for(let i=0;i<9;i++){const m=new THREE.Mesh(rocky(new THREE.IcosahedronGeometry(1,0),.2,i),lam(0x6a625a,{flatShading:true}));const s=.5+R()*1.1;m.scale.set(s,s*.8,s);m.position.set(-100+R()*4,s*.4,98+R()*5);g.add(m);}
  // مصباح معلّق
  const lamp=new THREE.Group();lamp.position.set(-84,13,108);g.add(lamp);cyl(.05,.05,5,0x222,0,2.5,0,lamp,4);cyl(.5,.7,1.2,0x2d2d33,0,-.2,0,lamp,6);glow(0xffc46a,7,-84,12.6,108,scene,.9);
  // كيس
  const sack=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),lam(0xb59a6a,{flatShading:true}));sack.scale.set(1.2,1.1,1);sack.position.set(-93,1,115);g.add(sack);
}
// ======================== الورشة ========================
function buildWorkshop(W,scene,R){
  const g=new THREE.Group();scene.add(g);W.props.work=g;
  // طاولة العمل
  const bx=98,bz=108;
  box(5,.4,12,0x8b5a2f,bx,3.2,bz,g);for(const dz of[-5,5])for(const dx of[-2,2])box(.5,3.2,.5,0x5b3b20,bx+dx,1.6,bz+dz,g);
  box(5.4,.25,12.4,0x6a4526,bx,1.1,bz,g);
  W.props.bench={x:bx,y:3.5,z:bz};
  // أدوات على الطاولة
  box(.4,.3,3.2,0x777,bx,3.55,bz-3,g);const sawb=box(.15,.9,3.2,0xb9bcc4,bx-.4,3.9,bz+2.5,g);sawb.rotation.x=.1;box(.5,.5,1.2,0x6a4526,bx-.4,4.2,bz+4.5,g);
  // ألواح وجذوع
  for(let i=0;i<7;i++)box(7,.35,1.6,0xa87a45+((i%3)*0x050200),90,.2+i*.38,98,g);
  for(let i=0;i<4;i++){const c=cyl(.9,.9,5.5,0x7b5430,64,.9+(i>1?1.5:0),117+(i%2)*1.9,g,8);c.rotation.z=Math.PI/2;}
  // حصان نشر
  for(const dz of[0,6]){const a=box(.4,3,.4,0x6a4526,80,1.5,98+dz,g);a.rotation.z=.3;const b=box(.4,3,.4,0x6a4526,80,1.5,98+dz,g);b.rotation.z=-.3;}box(.6,.5,8,0x7a5230,80,3,101,g);
  // لوح مخططات (لوحة هندسية)
  const bp=canvasTex(512,360,(c,w,h)=>{c.fillStyle='#134a7c';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1;for(let x=0;x<w;x+=24){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}for(let y=0;y<h;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
    c.strokeStyle='#e8f3ff';c.lineWidth=3;c.strokeRect(70,70,150,110);c.beginPath();c.arc(340,130,52,0,7);c.stroke();c.beginPath();c.arc(340,130,22,0,7);c.stroke();for(let i=0;i<10;i++){const a=i*Math.PI/5;c.beginPath();c.moveTo(340+Math.cos(a)*52,130+Math.sin(a)*52);c.lineTo(340+Math.cos(a)*66,130+Math.sin(a)*66);c.stroke();}
    c.beginPath();c.moveTo(70,250);c.lineTo(440,250);c.moveTo(70,240);c.lineTo(70,260);c.moveTo(440,240);c.lineTo(440,260);c.stroke();});
  for(const[z,r]of[[100,0],[116.5,0]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(7,4.9),new THREE.MeshBasicMaterial({map:bp}));m.position.set(104.4,7,z);m.rotation.y=-Math.PI/2;g.add(m);box(.3,5.4,7.5,0x5b3b20,104.6,7,z,g);}
  // تروس كبيرة
  const gearM=lam(0x8a7a60,{flatShading:true});
  for(const[x,y,z,s]of[[70,12,121,1.6],[76,9,121.4,1]]){const t=new THREE.Mesh(new THREE.TorusGeometry(2.6*s,.7*s,5,12),gearM);t.position.set(x,y,z);g.add(t);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;box(.9*s,.9*s,1.3*s,0x8a7a60,x+Math.cos(a)*3.5*s,y+Math.sin(a)*3.5*s,z,g).rotation.z=a;}}
  // مصباح معلّق + براميل
  const lamp=new THREE.Group();lamp.position.set(84,13,108);g.add(lamp);cyl(.05,.05,5,0x222,0,2.5,0,lamp,4);cyl(.5,.7,1.2,0x2d2d33,0,-.2,0,lamp,6);glow(0xffc46a,7,84,12.6,108,scene,.9);
  for(const[x,z]of[[98,96],[62,98]]){cyl(1.1,1.1,2.4,0x6b4a2b,x,1.2,z,g,10);cyl(1.14,1.14,.18,0x2d2d33,x,.8,z,g,10);cyl(1.14,1.14,.18,0x2d2d33,x,1.7,z,g,10);}
  // دعامات
  for(const x of[24,36,48]){box(.9,12,.9,0x6a4526,x,6,99.8,g);box(.9,12,.9,0x6a4526,x,6,117.2,g);box(1.2,1.1,19.6,0x7a5230,x,12.3,108.5,g);}
  // نشارة خشب
  for(let i=0;i<40;i++)box(.4+R()*.5,.06,.2,0xc99c5c,88+R()*14,.12,100+R()*16,g).rotation.y=R()*3;
}
