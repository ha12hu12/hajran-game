// أزياء القوة: تحوّلات بصرية كاملة لجسم الطفل (أجزاء من الجسم + ملحقات + أثر متحرك)
import*as THREE from'three';
const PI=Math.PI,TAU=PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[(Math.random()*a.length)|0];
const lam=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});
const bas=(c,o={})=>new THREE.MeshBasicMaterial({color:c,...o});
const ADD=THREE.AdditiveBlending;
const adm=(c,op=1,o={})=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:ADD,depthWrite:false,fog:false,...o});
const gls=(c,op=.85,o={})=>new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:op,flatShading:true,...o});

// ---------- نسيج مشتركة ----------
const _t={};
function ctex(key,w,h,fn,rep){if(_t[key])return _t[key];const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return _t[key]=t;}
const glowT=()=>ctex('glow',64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);});
const starT=()=>ctex('star',64,64,(g)=>{g.translate(32,32);const gr=g.createRadialGradient(0,0,0,0,0,30);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?7:30;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.closePath();g.fill();});
const bubbleT=()=>ctex('bubble',64,64,(g)=>{g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=4;g.beginPath();g.arc(32,32,26,0,TAU);g.stroke();g.fillStyle='rgba(180,230,255,.25)';g.fill();g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(23,22,6,0,TAU);g.fill();});
const leafT=()=>ctex('leaf',64,128,(g)=>{g.fillStyle='#3f9b3a';g.beginPath();g.moveTo(32,2);g.bezierCurveTo(70,40,60,100,32,126);g.bezierCurveTo(4,100,-6,40,32,2);g.fill();g.strokeStyle='#bff0a0';g.lineWidth=3;g.beginPath();g.moveTo(32,6);g.lineTo(32,122);g.stroke();g.lineWidth=1.5;for(let y=24;y<110;y+=16){g.beginPath();g.moveTo(32,y+8);g.lineTo(48,y-6);g.moveTo(32,y+8);g.lineTo(16,y-6);g.stroke();}});
const featherT=()=>ctex('feather',128,256,(g)=>{
  const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#0e8a6a');gr.addColorStop(.6,'#1aa878');gr.addColorStop(1,'#3cc6a0');g.fillStyle=gr;
  g.beginPath();g.moveTo(64,252);g.bezierCurveTo(0,200,-6,60,64,6);g.bezierCurveTo(134,60,128,200,64,252);g.fill();
  g.strokeStyle='rgba(200,255,220,.55)';g.lineWidth=1;for(let y=40;y<250;y+=6){const w=Math.min(60,y*.35);g.beginPath();g.moveTo(64,y);g.lineTo(64-w,y-18);g.moveTo(64,y);g.lineTo(64+w,y-18);g.stroke();}
  const e=(rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(64,76,rx,ry,0,0,TAU);g.fill();};
  e(34,48,'#c9a227');e(29,42,'#1fb5d8');e(22,33,'#0b3aa8');e(13,20,'#18c0a6');e(6,9,'#06214f');
  g.strokeStyle='#8affd8';g.lineWidth=3;g.beginPath();g.moveTo(64,126);g.lineTo(64,254);g.stroke();});
const shellT=()=>ctex('shell',128,128,(g)=>{const gr=g.createRadialGradient(64,120,4,64,120,120);gr.addColorStop(0,'#fff0f4');gr.addColorStop(1,'#ff9fb9');g.fillStyle=gr;g.beginPath();g.moveTo(64,124);g.bezierCurveTo(-20,100,-4,10,64,8);g.bezierCurveTo(132,10,148,100,64,124);g.fill();g.strokeStyle='rgba(190,70,100,.55)';g.lineWidth=3;for(let i=-5;i<=5;i++){g.beginPath();g.moveTo(64,122);g.lineTo(64+i*14,12+Math.abs(i)*4);g.stroke();}});
const finT=()=>ctex('fin',128,128,(g)=>{const gr=g.createLinearGradient(0,128,128,0);gr.addColorStop(0,'#ff6f61');gr.addColorStop(.6,'#ffa27a');gr.addColorStop(1,'#35d0c0');g.fillStyle=gr;g.beginPath();g.moveTo(4,124);g.bezierCurveTo(0,60,40,6,124,4);g.bezierCurveTo(100,40,110,90,90,124);g.closePath();g.fill();g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2.5;for(let i=0;i<9;i++){g.beginPath();g.moveTo(10+i*5,122);g.quadraticCurveTo(30+i*8,60,120-i*3,6+i*8);g.stroke();}});
const skyT=(key,a,b)=>ctex(key,256,256,(g)=>{const gr=g.createLinearGradient(0,0,256,256);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,256,256);for(const[c,n]of[['rgba(255,80,200,.35)',5],['rgba(70,120,255,.4)',6],['rgba(160,80,255,.35)',5]])for(let i=0;i<n;i++){const x=Math.random()*256,y=Math.random()*256,r=30+Math.random()*50;const rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,c);rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(x-r,y-r,r*2,r*2);}for(let i=0;i<110;i++){g.fillStyle=`rgba(255,255,255,${.4+Math.random()*.6})`;const s=Math.random()*2.4+.6;g.fillRect(Math.random()*256,Math.random()*256,s,s);}},[1,1]);
const scalesT=(key,c1,c2,wave)=>ctex(key,256,256,(g)=>{g.fillStyle=c1;g.fillRect(0,0,256,256);const s=32;for(let j=-1;j<10;j++)for(let i=-1;i<9;i++){const x=i*s+(j%2)*s/2,y=j*s*.55;g.fillStyle=((i+j)&1)?c2:c1;g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=2;g.beginPath();g.arc(x,y,s*.55,0,PI);g.fill();g.stroke();}if(wave){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=4;for(let y=30;y<256;y+=64){g.beginPath();for(let x=0;x<=256;x+=8)g.lineTo(x,y+Math.sin(x/16)*8);g.stroke();}}});
const candyShirtT=()=>ctex('candyshirt',128,128,(g)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#ffffff':'#ff7fb8';g.fillRect(i*16,0,16,128);}const cs=['#ffd84a','#5ad1ff','#9cff7a','#c07aff'];for(let i=0;i<22;i++){g.fillStyle=pick(cs);g.beginPath();g.arc(Math.random()*128,Math.random()*128,3,0,TAU);g.fill();}});
const candyPantsT=()=>ctex('candypants',128,128,(g)=>{g.fillStyle='#ffb6dc';g.fillRect(0,0,128,128);const cs=['#ffffff','#ffe14a','#5ad1ff','#a78bff','#7dffa8'];for(let i=0;i<46;i++){g.fillStyle=pick(cs);g.save();g.translate(Math.random()*128,Math.random()*128);g.rotate(Math.random()*PI);g.fillRect(-5,-1.6,10,3.2);g.restore();}});
const swirlT=(c1,c2)=>ctex('swirl'+c1+c2,128,128,(g)=>{g.translate(64,64);g.fillStyle=c2;g.beginPath();g.arc(0,0,62,0,TAU);g.fill();g.strokeStyle=c1;g.lineWidth=14;g.lineCap='round';g.beginPath();for(let a=0;a<4*PI;a+=.1){const r=4+a*4.4;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.stroke();});
const coralBumpT=()=>ctex('coralbump',128,128,(g)=>{g.fillStyle='#ff8068';g.fillRect(0,0,128,128);for(let i=0;i<70;i++){const x=Math.random()*128,y=Math.random()*128,r=3+Math.random()*7;g.fillStyle=Math.random()<.5?'#ffb199':'#e8553f';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}},[2,2]);
const sandT=()=>ctex('sandtex',64,64,(g)=>{g.fillStyle='#e0b45a';g.fillRect(0,0,64,64);for(let i=0;i<200;i++){g.fillStyle=Math.random()<.5?'rgba(255,230,150,.8)':'rgba(170,120,40,.6)';g.fillRect(Math.random()*64,Math.random()*64,2,2);}},[2,2]);

// ---------- سياق البناء ----------
function ctx(P){
  const C={P,scene:P.root.parent,objs:[],saved:[],hid:[],boots:[],upds:[],pools:[],acc:{}};
  C.add=(parent,o)=>{parent.add(o);C.objs.push(o);return o;};
  C.mesh=(geo,mat,x,y,z,parent,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);return C.add(parent,m);};
  C.spr=(color,size,x,y,z,parent,op=.9,tex)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex||glowT(),color,transparent:true,opacity:op,blending:ADD,depthWrite:false,fog:false}));s.scale.set(size,size,1);s.position.set(x,y,z);return C.add(parent,s);};
  C.tint=(key,color,o={})=>{const m=P.mat[key];if(!m)return;C.saved.push({m,color:m.color.clone(),map:m.map,em:m.emissive.clone(),tr:m.transparent,op:m.opacity});m.color.set(color);if(o.map!==undefined)m.map=o.map;if(o.emissive!==undefined)m.emissive.set(o.emissive);if(o.opacity!==undefined){m.transparent=true;m.opacity=o.opacity;}m.needsUpdate=true;};
  C.hide=o=>{if(o&&o.visible){o.visible=false;C.hid.push(o);}};
  C.hideBasics=(hair=true)=>{C.hide(P.hatG);C.hide(P.pack);if(hair)C.hide(P.hairG);};
  C.bigBoot=(b,sx,sy,sz)=>{C.boots.push({b,s:b.scale.clone(),p:b.position.clone()});b.scale.set(sx,sy,sz);b.position.y+=.085*(sy-1);};
  C.tick=(key,dt,rate)=>{C.acc[key]=(C.acc[key]||0)+dt*rate;let n=0;while(C.acc[key]>=1){C.acc[key]-=1;n++;}return n;};
  C.up=f=>C.upds.push(f);
  C.feet=(spread=.16)=>{const p=P.root.position,ry=P.root.rotation.y;return new THREE.Vector3(p.x+Math.cos(ry)*rnd(-spread,spread),p.y+.06+P.lift*.5,p.z-Math.sin(ry)*rnd(-spread,spread));};
  C.back=()=>({x:-Math.sin(P.root.rotation.y),z:-Math.cos(P.root.rotation.y)});
  C.pool=(n,{blend='add',tex}={})=>{
    const items=[];for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex||glowT(),transparent:true,depthWrite:false,blending:blend==='add'?ADD:THREE.NormalBlending,fog:false}));s.visible=false;C.add(C.scene,s);items.push({s,life:0,max:1,v:new THREE.Vector3(),g:0,s0:1,s1:0,op:1,spin:0});}
    let k=0;
    const pool={emit(pos,vx,vy,vz,life,s0,s1,color,g=0,op=1,spin=0){const it=items[k=(k+1)%n];it.life=it.max=life;it.v.set(vx,vy,vz);it.s0=s0;it.s1=s1;it.g=g;it.op=op;it.spin=spin;it.s.position.copy(pos);it.s.material.color.set(color);it.s.material.rotation=Math.random()*6;it.s.visible=true;},
      update(dt){for(const it of items){if(it.life<=0)continue;it.life-=dt;if(it.life<=0){it.s.visible=false;continue;}const u=1-it.life/it.max;it.v.y+=it.g*dt;it.s.position.addScaledVector(it.v,dt);const sz=it.s0+(it.s1-it.s0)*u;it.s.scale.set(sz,sz,1);it.s.material.opacity=it.op*(u<.15?u/.15:1-(u-.15)/.85);it.s.material.rotation+=it.spin*dt;}}};
    C.up((dt)=>pool.update(dt));return pool;};
  C.chain=(parent,x,y,z,n,lens,make)=>{const arr=[];let p=parent,prev=0;for(let i=0;i<n;i++){const g=new THREE.Group();const L=Array.isArray(lens)?lens[i]:lens;if(i===0){g.position.set(x,y,z);C.add(parent,g);}else{g.position.set(0,prev,0);p.add(g);}make(i,g,L);arr.push(g);p=g;prev=L;}return arr;};
  C.clear=()=>{
    for(const o of C.objs){o.parent&&o.parent.remove(o);o.traverse&&o.traverse(c=>{if(c.geometry)c.geometry.dispose();if(c.material&&!c.material.map)c.material.dispose();});}
    for(const s of C.saved){s.m.color.copy(s.color);s.m.map=s.map;s.m.emissive.copy(s.em);s.m.transparent=s.tr;s.m.opacity=s.op;s.m.needsUpdate=true;}
    for(const o of C.hid)o.visible=true;
    for(const b of C.boots){b.b.scale.copy(b.s);b.b.position.copy(b.p);}
    P.hands.forEach(h=>h.visible=true);
  };
  return C;
}
const onHead=(x,y,r=.352)=>Math.sqrt(Math.max(.0001,r*r-x*x-y*y));
function mark(C,x,y,len,rz,mat,wd=.024){const z=onHead(x,y)+.004;const m=C.mesh(new THREE.BoxGeometry(len,wd,.012),mat,x,y,z,C.P.head);m.rotation.order='YXZ';m.rotation.y=Math.atan2(x,z);m.rotation.x=-Math.atan2(y,z);m.rotation.z=rz;return m;}
function sway(arr,t,{base=0,step=0,amp=.1,f=3,ph=.6,roll=0}={}){arr.forEach((g,i)=>{g.rotation.x=(i?0:base)+step+Math.sin(t*f-i*ph)*amp;if(roll)g.rotation.z=(i?0:g.userData.rz||0)+Math.cos(t*f*.8-i*ph)*roll;});}
function bolt(s=1,depth=.05,mat){const sh=new THREE.Shape();[[-.06,.3],[.07,.3],[.015,.12],[.1,.12],[-.07,-.18],[-.015,.03],[-.1,.03]].forEach(([x,y],i)=>i?sh.lineTo(x*s,y*s):sh.moveTo(x*s,y*s));sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:depth*s,bevelEnabled:false});g.translate(0,0,-depth*s/2);return new THREE.Mesh(g,mat);}
const lerpC=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);
// ضوء أرضي للأثر/الوهج تحت القدمين
// =====================================================================
// 1) ثعلب النار
function fox(C){
  const P=C.P;C.tint('shirt',0xff8a24);C.tint('pants',0xd9560f);C.tint('boot',0x5a1d08);C.hideBasics(false);C.hide(P.hatG);
  const og=bas(0xff6a00);
  for(const sx of[-1,1]){mark(C,sx*.17,.115,.14,sx*.55,og);mark(C,sx*.215,.155,.1,sx*.8,og);mark(C,sx*.17,-.06,.14,-sx*.55,og);mark(C,sx*.215,-.1,.1,-sx*.8,og);}
  // الوشاح الأبيض بخطوط برتقالية
  const Wm=lam(0xfafafa),Om=lam(0xff7a1a);
  C.mesh(new THREE.TorusGeometry(.25,.085,8,18),Wm,0,1.38,0,P.body).rotation.x=PI/2;
  for(const dy of[-.045,.045])C.mesh(new THREE.TorusGeometry(.262,.022,6,18),Om,0,1.38+dy,0,P.body).rotation.x=PI/2;
  const tails=[];
  for(const[x,n,z]of[[.13,6,.3],[-.07,4,.31]]){
    const ch=C.chain(P.body,x,1.34,z,n,.15,(i,g,L)=>{C.mesh(new THREE.BoxGeometry(.17,L*.98,.035),(i%3===2)?Om:Wm,0,L/2,0,g);if(i===n-1){C.mesh(new THREE.ConeGeometry(.085,.1,4),Om,0,L+.03,0,g).rotation.x=PI;}});
    ch[0].rotation.z=PI;tails.push(ch);
  }
  // الذيل ينبثق من الوشاح
  const tl=[.2,.2,.2,.2,.2,.2,.2];const rr=[.07,.1,.14,.17,.16,.12,.07];
  const tail=C.chain(P.body,0,1.3,-.3,7,tl,(i,g,L)=>{C.mesh(new THREE.SphereGeometry(rr[i],10,8),i>=5?lam(0xffffff):lam(i===4?0xff9a3a:0xff7a1a),0,L/2,0,g,1,1.55,1);});
  tail[0].rotation.x=-1.6;tail.forEach((g,i)=>{if(i)g.rotation.x=.17;});
  C.spr(0xff8a20,.8,0,.22,0,tail[6],.7);
  // أساور نار تغطي اليد كاملة
  const flames=[];const fm=[adm(0xff5a00,.9),adm(0xffb520,.9)];
  for(const arm of[P.armL,P.armR]){
    for(const[y,r,h]of[[-.2,.11,.3],[-.36,.115,.32],[-.52,.115,.32],[-.66,.1,.3]])for(let i=0;i<6;i++){const a=i/6*TAU+y*9;const c=C.mesh(new THREE.ConeGeometry(.055,h,6),fm[i%2],Math.cos(a)*r,y-h*.05,Math.sin(a)*r,arm);c.rotation.z=-Math.cos(a)*.25;c.rotation.x=Math.sin(a)*.25;c.userData.b=y;flames.push(c);}
    C.spr(0xff7a10,.75,0,-.55,0,arm,.65);
  }
  const trail=C.pool(46);
  C.up((dt)=>{const t=P.t,spd=P.speed;sway(tail,t,{base:-1.6,step:.17,amp:.1,f:2.6,ph:.5,roll:.08});tail[0].rotation.x=-1.6+Math.sin(t*2.6)*.1+Math.min(spd,10)*.012;
    tails.forEach((ch,k)=>ch.forEach((g,i)=>{g.rotation.x=Math.sin(t*3-i*.5+k)*.08+Math.min(spd/10,1)*(.35+i*.05);}));
    flames.forEach((f,i)=>{f.scale.y=.75+.5*Math.abs(Math.sin(t*14+i*1.7));f.scale.x=f.scale.z=.8+.3*Math.sin(t*11+i);});
    const n=C.tick('t',dt,spd>.5?42:6);for(let i=0;i<n;i++){const b=C.back();trail.emit(C.feet(.2),b.x*rnd(.2,1.2),rnd(.5,1.6),b.z*rnd(.2,1.2),rnd(.5,.9),.5,.05,pick([0xff5a00,0xff9a20,0xffd040]));}});
}
// 2) ظلال الهف
function shadow(C){
  const P=C.P;const dk=lam(0x120f18,{emissive:0x07050c}),dk2=lam(0x2a2038,{emissive:0x120a24}),iron=lam(0x6b7079,{flatShading:true,emissive:0x15171c});
  C.tint('skin',0x1b1724);C.tint('shirt',0x17131f);C.tint('pants',0x100e16);C.tint('boot',0x6b7079);C.hideBasics();C.hide(P.hatG);
  for(const sx of[-1,1]){C.mesh(new THREE.SphereGeometry(.058,8,6),adm(0xffffff,1),sx*.125,.02,.318,P.head);C.spr(0xaaa0ff,.28,sx*.125,.02,.35,P.head,.85);}
  const cube=new THREE.BoxGeometry(1,1,1);
  const cover=(parent,n,fn)=>{for(let i=0;i<n;i++){const [x,y,z,s]=fn(i);const m=C.mesh(cube,i%3?dk:dk2,x,y,z,parent,s,s*rnd(.7,1.3),s);m.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));}};
  cover(P.body,36,i=>{const a=rnd(0,TAU),y=rnd(.55,1.45);return[Math.cos(a)*.3,y,Math.sin(a)*.3,rnd(.07,.14)];});
  cover(P.head,16,i=>{const a=rnd(PI*.6,PI*2.4),b=rnd(-.2,1.1);const r=.35;return[Math.cos(a)*r*Math.cos(b)*.95,Math.sin(b)*r*.9,Math.sin(a)*r*Math.cos(b)*.95-.02,rnd(.06,.12)];});
  for(const arm of[P.armL,P.armR])cover(arm,8,i=>{const a=rnd(0,TAU);return[Math.cos(a)*.1,rnd(-.55,-.05),Math.sin(a)*.1,rnd(.05,.1)];});
  for(const leg of[P.legL,P.legR])cover(leg,9,i=>{const a=rnd(0,TAU);return[Math.cos(a)*.12,rnd(-.45,.08),Math.sin(a)*.12,rnd(.06,.11)];});
  // كتل غبار تطفو وتتصاعد
  const drift=[];for(let i=0;i<26;i++){const m=C.mesh(cube,i%2?dk:dk2,0,0,0,P.body,.08,.08,.08);m.userData={a:rnd(0,TAU),r:rnd(.28,.55),y:rnd(.3,1.7),ph:rnd(0,1),s:rnd(.05,.12),w:rnd(.4,1)};drift.push(m);}
  // وشاح أسود ممزق
  C.mesh(new THREE.TorusGeometry(.25,.085,8,18),dk,0,1.38,0,P.body).rotation.x=PI/2;
  const rag=(parent,x,y,z,n,w,L0)=>C.chain(parent,x,y,z,n,L0,(i,g,L)=>{const m=C.mesh(new THREE.BoxGeometry(w*(1-i*.08),L*.95,.02),i%2?dk:dk2,rnd(-.02,.02),L/2,0,g);m.rotation.z=rnd(-.15,.15);if(i===n-1)m.scale.set(.6,.7,1);});
  const sc=[rag(P.body,.12,1.34,.3,6,.17,.15),rag(P.body,-.06,1.34,.3,4,.15,.14)];sc.forEach(c=>c[0].rotation.z=PI);
  const back=rag(P.body,0,1.34,-.28,9,.22,.2);back[0].rotation.x=-1.9;
  // أحذية حديدية
  for(const b of P.boots){C.bigBoot(b,1.35,1.5,1.3);}
  for(const leg of[P.legL,P.legR]){C.mesh(new THREE.BoxGeometry(.3,.12,.18),iron,0,-.5,.2,leg);C.mesh(new THREE.BoxGeometry(.3,.05,.3),lam(0x3b3f46),0,-.64,.08,leg);for(const x of[-.1,.1])C.mesh(new THREE.SphereGeometry(.025,6,4),lam(0xb7bcc6),x,-.5,.29,leg);}
  const trail=C.pool(40,{blend:'normal'});
  C.up((dt)=>{const t=P.t,spd=P.speed;
    sc.forEach((ch,k)=>ch.forEach((g,i)=>{g.rotation.x=Math.sin(t*2.4-i*.5+k)*.12+Math.min(spd/10,1)*.4;}));
    back.forEach((g,i)=>{g.rotation.x=(i?0:-1.9+Math.min(spd/12,1)*.6)+(i?Math.sin(t*3-i*.5)*.18+.12:Math.sin(t*3)*.08);});
    for(const m of drift){const u=m.userData;const k=(t*.3*u.w+u.ph)%1;const a=u.a+t*.6*u.w;m.position.set(Math.cos(a)*u.r*(1+k*.3),u.y+k*.5,Math.sin(a)*u.r*(1+k*.3));const s=u.s*(1-k);m.scale.set(s,s,s);m.rotation.x+=dt*2;m.rotation.y+=dt*1.5;}
    const n=C.tick('t',dt,spd>.5?26:5);for(let i=0;i<n;i++){const b=C.back();trail.emit(C.feet(.22),b.x*rnd(.2,.8)+rnd(-.2,.2),rnd(.2,.9),b.z*rnd(.2,.8)+rnd(-.2,.2),rnd(.7,1.2),.35,.9,pick([0x0c0a12,0x1a1428,0x241a3a]),0,.65);}});
}
// 3) حلوى سعيدة
function candy(C){
  const P=C.P;C.tint('shirt',0xffffff,{map:candyShirtT()});C.tint('pants',0xffffff,{map:candyPantsT()});C.tint('boot',0xff7fb8);C.hideBasics();
  // قبعة على شكل كيكة
  const layers=[[.34,.15,0xffb3d9],[.27,.14,0xfff1c9],[.2,.13,0x7a4a2b]];let y=.28;
  for(const[r,h,c]of layers){C.mesh(new THREE.CylinderGeometry(r*.96,r,h,16),lam(c),0,y+h/2,0,P.head);
    for(let i=0;i<9;i++){const a=i/9*TAU;C.mesh(new THREE.SphereGeometry(.035,6,5),lam(0xffffff),Math.cos(a)*r,y+h*.5-(i%2)*.04,Math.sin(a)*r,P.head,1,1.5,1);}
    y+=h;}
  C.mesh(new THREE.SphereGeometry(.07,10,8),lam(0xe0203a,{emissive:0x400010}),0,y+.06,0,P.head);
  C.mesh(new THREE.CylinderGeometry(.008,.008,.09,4),lam(0x4a7a30),.015,y+.14,0,P.head);
  const cs=[0xffd84a,0x5ad1ff,0x9cff7a,0xc07aff,0xff5a5a];for(let i=0;i<14;i++){const a=rnd(0,TAU),k=i<7?0:1;const r=(k?.2:.3)*rnd(.5,1);const m=C.mesh(new THREE.BoxGeometry(.05,.014,.014),lam(pick(cs)),Math.cos(a)*r,k?.28+.27+.015:.28+.15+.01,Math.sin(a)*r,P.head);m.rotation.y=a;}
  // أسورتان زهريتان
  for(const arm of[P.armL,P.armR]){C.mesh(new THREE.TorusGeometry(.125,.05,8,16),lam(0xff5fa8,{emissive:0x30102a}),0,-.5,0,arm).rotation.x=PI/2;for(let i=0;i<5;i++){const a=i/5*TAU;C.mesh(new THREE.SphereGeometry(.04,8,6),lam(pick([0xffffff,0xffe14a,0x5ad1ff])),Math.cos(a)*.145,-.5,Math.sin(a)*.145,arm);}}
  // حذاء كبير
  for(const b of P.boots)C.bigBoot(b,1.6,1.5,1.6);
  for(const leg of[P.legL,P.legR]){C.mesh(new THREE.BoxGeometry(.42,.06,.62),lam(0xffffff),0,-.605,.1,leg);C.mesh(new THREE.SphereGeometry(.08,8,6),lam(0xff3d8f),0,-.46,.3,leg);C.mesh(new THREE.TorusGeometry(.06,.02,6,10),lam(0xffffff),0,-.46,.3,leg);}
  // زخارف حلوى على بقية الجسم
  const gum=[0xff5a5a,0xffd84a,0x5ad1ff,0x9cff7a,0xc07aff,0xff9ad0];
  const stick=(parent,x,y,z,ry,rz,r=.12,c1='#ff3d8f',c2='#ffffff')=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.set(0,ry,rz);C.add(parent,g);C.mesh(new THREE.CylinderGeometry(.012,.012,.4,5),lam(0xffffff),0,.2,0,g);const d=C.mesh(new THREE.CircleGeometry(r,20),new THREE.MeshBasicMaterial({map:swirlT(c1,c2),side:THREE.DoubleSide}),0,.42,0,g);return g;};
  stick(P.body,-.2,.9,-.32,0,.5,.13);stick(P.body,.2,.9,-.32,0,-.5,.13,'#3ec3ff','#ffffff');
  C.mesh(new THREE.CircleGeometry(.12,20),new THREE.MeshBasicMaterial({map:swirlT('#ffd84a','#ff5fa8')}),0,1.05,.31,P.body);
  for(let i=0;i<16;i++){const a=rnd(-1.2,1.2)+PI/2*(i%2?0:0),y=rnd(.55,1.4);const ang=rnd(0,TAU);const m=C.mesh(new THREE.SphereGeometry(.05,8,6,0,TAU,0,PI/2),lam(pick(gum),{emissive:0x1a0a12}),Math.cos(ang)*.3,y,Math.sin(ang)*.3,P.body);m.lookAt(Math.cos(ang)*5,y,Math.sin(ang)*5);m.rotateX(PI/2);}
  for(const leg of[P.legL,P.legR])for(let i=0;i<4;i++){const a=rnd(0,TAU);const m=C.mesh(new THREE.SphereGeometry(.045,8,6,0,TAU,0,PI/2),lam(pick(gum)),Math.cos(a)*.115,rnd(-.4,.0),Math.sin(a)*.115,leg);m.lookAt(Math.cos(a)*5,m.position.y,Math.sin(a)*5);m.rotateX(PI/2);}
  const trail=C.pool(40,{tex:starT()});
  C.up((dt)=>{const spd=P.speed;const n=C.tick('t',dt,spd>.5?26:4);for(let i=0;i<n;i++){const b=C.back();trail.emit(C.feet(.25),b.x*rnd(.2,.9),rnd(.3,1.1),b.z*rnd(.2,.9),rnd(.7,1.1),.28,.05,pick([0xff7fb8,0xffd84a,0x7ae0ff,0xb08bff,0x9cff7a]),-.6,1,rnd(-3,3));}});
}
// 4) طاووس الماء
function peacock(C){
  const P=C.P;C.tint('shirt',0x1b93ad,{emissive:0x04202a});C.tint('pants',0x14527a);C.tint('boot',0x1a78b8);C.hideBasics();
  // ذيل الطاووس بألوانه
  const fan=new THREE.Group();fan.position.set(0,.98,-.32);fan.rotation.x=-.32;C.add(P.body,fan);
  const fg=new THREE.PlaneGeometry(.62,1.5);fg.translate(0,.75,0);
  const feathers=[];
  for(let row=0;row<2;row++)for(let i=0;i<(row?9:11);i++){const k=row?9:11;const a=(i-(k-1)/2)*(row?.31:.27);const m=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({map:featherT(),transparent:true,alphaTest:.3,side:THREE.DoubleSide,color:row?0x9fe8ff:0xffffff}));m.rotation.z=a;m.position.z=row?-.03:0;const s=row?.8:1-Math.abs(a)*.12;m.scale.set(s,s,1);fan.add(m);feathers.push(m);}
  C.objs.push(fan);
  // شعر مائي
  const wm=gls(0x3aa7ff,.62,{emissive:0x0b4a7a}),wm2=gls(0xb4ecff,.5,{emissive:0x2a7aa0});const hair=[];
  const bl=(x,y,z,r,sx=1,sy=1,sz=1,m=wm)=>{const s=C.mesh(new THREE.SphereGeometry(r,12,9),m,x,y,z,P.head,sx,sy,sz);s.userData={b:s.scale.clone(),ph:rnd(0,6)};hair.push(s);return s;};
  bl(0,.22,-.02,.33,1,.7,1);bl(0,.32,.08,.2,1.1,.8,.9,wm2);bl(.2,.18,-.05,.17);bl(-.2,.18,-.05,.17);bl(0,.25,-.2,.2,1,1.2,1);bl(0,.0,-.32,.2,1,1.5,.8);
  const strands=[];for(const sx of[-1,1]){const st=C.chain(P.head,sx*.3,.05,-.05,4,.17,(i,g,L)=>{C.mesh(new THREE.SphereGeometry(.09-i*.012,9,7),i%2?wm2:wm,0,L/2,0,g,1,1.4,1);});st[0].rotation.z=PI+sx*.2;strands.push(st);}
  // أيدٍ مائية
  const handsW=[];P.hands.forEach((h,i)=>{h.visible=false;C.hide(h);const arm=h.parent;const g=new THREE.Group();g.position.set(0,-.64,0);C.add(arm,g);
    const b=C.mesh(new THREE.SphereGeometry(.16,12,10),wm,0,0,0,g);handsW.push(b);C.mesh(new THREE.SphereGeometry(.09,10,8),wm2,.03,.03,.08,g);
    for(let k=0;k<3;k++){const d=C.mesh(new THREE.SphereGeometry(.035,8,6),wm2,0,0,0,g);d.userData={a:k*2.1,r:.22};handsW.push(d);}C.spr(0x5ac8ff,.55,0,0,0,g,.5);});
  const drip=C.pool(40,{blend:'normal',tex:bubbleT()});const spark=C.pool(34);
  C.up((dt)=>{const t=P.t,spd=P.speed;
    fan.rotation.x=-.32-Math.min(spd/10,1)*.12+Math.sin(t*2)*.03;feathers.forEach((m,i)=>{m.rotation.y=Math.sin(t*1.7+i)*.05;});
    hair.forEach(s=>{const u=s.userData;s.scale.set(u.b.x*(1+.06*Math.sin(t*3+u.ph)),u.b.y*(1+.08*Math.cos(t*2.6+u.ph)),u.b.z*(1+.06*Math.sin(t*2.2+u.ph)));});
    strands.forEach((ch,k)=>ch.forEach((g,i)=>{g.rotation.x=Math.sin(t*3-i*.6+k)*.2+Math.min(spd/10,1)*.5;}));
    handsW.forEach((m,i)=>{const u=m.userData;if(u.r){const a=t*3+u.a;m.position.set(Math.cos(a)*u.r,Math.sin(t*2+u.a)*.1,Math.sin(a)*u.r);}else{const s=1+.08*Math.sin(t*4+i);m.scale.setScalar(s);}});
    if(C.tick('d',dt,3)){const p=P.body.localToWorld(new THREE.Vector3(rnd(-.2,.2),1.95,rnd(-.2,.1)));drip.emit(p,0,-.6,0,.9,.14,.1,0x9fe0ff,-1.8,.9);}
    const n=C.tick('t',dt,spd>.5?24:3);for(let i=0;i<n;i++){const b=C.back();spark.emit(C.feet(.2),b.x*rnd(.2,.8),rnd(.3,1),b.z*rnd(.2,.8),rnd(.5,.9),.32,.05,pick([0x3ad0ff,0x20e0b0,0x9fe8ff,0x4a7aff]));}});
}
// 5) تنين البرق
function dragon(C){
  const P=C.P;const Y=0xffe93a,B=0x3ab8ff;const ym=adm(Y,.95),bm=adm(B,.95),ice=adm(0xbfefff,.8);
  C.tint('shirt',0x16306b,{emissive:0x050c24});C.tint('pants',0x0e1f4a);C.tint('boot',0xffd91a,{emissive:0x5a4a00});C.hideBasics();
  // قرنان من البرق المتجمد
  for(const sx of[-1,1]){const h=new THREE.Group();h.position.set(sx*.18,.3,.0);h.rotation.z=-sx*.35;C.add(P.head,h);let y=0;for(let i=0;i<3;i++){const c=C.mesh(new THREE.ConeGeometry(.06-i*.014,.17,5),i%2?ice:adm(0xe8fbff,.9),(i%2?.025:-.025)*sx,y+.08,0,h);c.rotation.z=(i%2?-.35:.35);y+=.14;}C.spr(0x9fe8ff,.35,0,.22,0,h,.7);}
  // علامات مضيئة من العينين إلى الخدين
  for(const sx of[-1,1]){mark(C,sx*.17,-.02,.17,-sx*.9,ym,.03);mark(C,sx*.2,-.07,.15,-sx*.9,bm,.025);mark(C,sx*.23,-.12,.12,-sx*.9,ym,.02);}
  // ذيل طويل ينتهي بصاعقة
  const tl=[.2,.2,.2,.2,.2,.2,.2,.18];const tail=C.chain(P.body,0,.72,-.28,8,tl,(i,g,L)=>{C.mesh(new THREE.CylinderGeometry(.075-i*.007,.085-i*.007,L,7),i%2?lam(0x16306b):lam(0x2a5ad8,{emissive:0x0a1a50}),0,L/2,0,g);if(i===7){const b=bolt(1.5,.05,adm(Y,1));b.position.set(0,.3,0);b.rotation.z=PI;g.add(b);C.objs.push(b);C.spr(Y,.8,0,.25,0,g,.8);}});
  tail[0].rotation.x=-1.9;tail.forEach((g,i)=>{if(i)g.rotation.x=.12;});
  // أساور كهربائية حتى الكتفين
  const rings=[];const arcs=[];
  for(const arm of[P.armL,P.armR]){for(let i=0;i<6;i++){const r=C.mesh(new THREE.TorusGeometry(.13-i*.002,.02,6,16),i%2?bm:ym,0,-.05-i*.1,0,arm);r.rotation.x=PI/2;rings.push(r);}
    for(let k=0;k<2;k++){const pts=[];for(let i=0;i<7;i++)pts.push(new THREE.Vector3());const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:k?0xffffff:Y,transparent:true,blending:ADD}));l.frustumCulled=false;C.add(arm,l);arcs.push(l);}}
  const emb=bolt(1.2,.03,adm(Y,1));emb.position.set(0,1.05,.32);C.add(P.body,emb);
  for(const leg of[P.legL,P.legR]){const b=bolt(.8,.02,adm(B,1));b.position.set(leg===P.legL?-.125:.125,-.55,.05);b.rotation.y=leg===P.legL?-PI/2:PI/2;C.add(leg,b);C.spr(Y,.5,0,-.62,0,leg,.5);}
  const sp=C.pool(60);
  C.up((dt)=>{const t=P.t,spd=P.speed;
    tail.forEach((g,i)=>{g.rotation.x=(i?.12:-1.9+Math.min(spd/12,1)*.7)+Math.sin(t*3.2-i*.55)*.13;});
    rings.forEach((r,i)=>{r.rotation.z=t*(i%2?4:-4);const s=1+.1*Math.sin(t*10+i);r.scale.set(s,s,1);});
    if(((t*14)|0)!==((t-dt)*14|0))arcs.forEach(l=>{const pa=l.geometry.attributes.position;const a=rnd(0,TAU);for(let i=0;i<7;i++){const y=-.03-i*.09;pa.setXYZ(i,Math.cos(a+i*.9)*.14+rnd(-.03,.03),y,Math.sin(a+i*.9)*.14+rnd(-.03,.03));}pa.needsUpdate=true;});
    const n=C.tick('t',dt,spd>.5?50:7);for(let i=0;i<n;i++){const b=C.back();sp.emit(C.feet(.22),b.x*rnd(.4,1.6)+rnd(-.6,.6),rnd(-.1,1.1),b.z*rnd(.4,1.6)+rnd(-.6,.6),rnd(.18,.36),.38,.04,pick([Y,B,0xffffff]));}});
}
// 6) حارس الغابة
function forest(C){
  const P=C.P;C.tint('shirt',0x3d5a2a);C.tint('pants',0x4a3a22);C.tint('boot',0x4a3320);C.hide(P.hatG);C.hide(P.pack);
  const brown=lam(0x6a4526),leafm=()=>new THREE.MeshLambertMaterial({map:leafT(),transparent:true,alphaTest:.4,side:THREE.DoubleSide,color:pick([0xffffff,0xd8ffc0,0xb4f09a])});
  const leaf=(parent,x,y,z,w,h,rx=0,ry=0,rz=0)=>{const m=C.mesh(new THREE.PlaneGeometry(w,h),leafm(),x,y,z,parent);m.geometry.translate(0,h/2,0);m.rotation.set(rx,ry,rz);return m;};
  // تاج أغصان
  C.mesh(new THREE.TorusGeometry(.33,.03,6,16),brown,0,.22,0,P.head).rotation.x=PI/2;
  for(let i=0;i<9;i++){const a=i/9*TAU;const g=new THREE.Group();g.position.set(Math.cos(a)*.33,.22,Math.sin(a)*.33);g.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5);C.add(P.head,g);C.mesh(new THREE.CylinderGeometry(.008,.016,.32,5),brown,0,.16,0,g);leaf(g,.02,.2,0,.09,.14,0,a,.6);leaf(g,-.02,.3,0,.08,.12,0,a,-.6);if(i%3===0)C.mesh(new THREE.SphereGeometry(.03,6,5),lam(0xff7aa8),0,.34,0,g);}
  // عباءة أوراق
  const cape=new THREE.Group();cape.position.set(0,1.4,-.3);C.add(P.body,cape);const capeL=[];
  for(let r=0;r<5;r++){const n=7-r;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.1*(1+r*.28);const l=leaf(cape,x,0,-r*.012,.17,.34+r*.03,0,0,PI);l.position.y=-.1-r*.14;l.position.x=x*1.1;l.rotation.x=.12+r*.04;l.rotation.z=PI+x*.8;l.userData={r,ph:rnd(0,6)};capeL.push(l);}}
  // أغصان ملتفة على الذراعين وأصابع أوراق مدببة
  for(const arm of[P.armL,P.armR]){const pts=[];for(let i=0;i<=40;i++){const u=i/40;const a=u*PI*5;pts.push(new THREE.Vector3(Math.cos(a)*.115,-.04-u*.54,Math.sin(a)*.115));}
    C.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),50,.024,5),brown,0,0,0,arm);
    for(let i=0;i<9;i++){const u=i/9,a=u*PI*5+.4;const l=leaf(arm,Math.cos(a)*.12,-.08-u*.5,Math.sin(a)*.12,.09,.15,0,-a+PI/2,.9);}
    for(let i=0;i<4;i++){const a=-.45+i*.3;const c=C.mesh(new THREE.ConeGeometry(.026,.2,4),lam(0x7fd34a,{emissive:0x0a2a05}),Math.sin(a)*.07,-.74,.03+Math.cos(a)*.03,arm,1,1,.55);c.rotation.x=PI-.35;c.rotation.z=a*.6;}}
  // أقدام كالجذور وأزهار
  for(const leg of[P.legL,P.legR]){for(let i=0;i<6;i++){const a=i/6*TAU+rnd(-.2,.2);const pts=[new THREE.Vector3(0,-.5,0),new THREE.Vector3(Math.cos(a)*.14,-.62,Math.sin(a)*.14+.05),new THREE.Vector3(Math.cos(a)*.26,-.66,Math.sin(a)*.26+.05),new THREE.Vector3(Math.cos(a)*.34,-.64,Math.sin(a)*.34+.05)];C.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),8,.03-(i%2)*.008,5),brown,0,0,0,leg);}}
  const fl=[];const pet=[0xff7aa8,0xffe14a,0xffffff,0xb08bff,0xff9a4a];
  for(let i=0;i<9;i++){const a=i/9*TAU+.2;const g=new THREE.Group();g.position.set(Math.cos(a)*.62,.07,Math.sin(a)*.62);C.add(P.root,g);const pc=pick(pet);C.mesh(new THREE.CylinderGeometry(.008,.008,.12,4),lam(0x4a9a3a),0,.06,0,g);for(let k=0;k<5;k++){const b=k/5*TAU;C.mesh(new THREE.SphereGeometry(.035,6,5),lam(pc),Math.cos(b)*.04,.13,Math.sin(b)*.04,g);}C.mesh(new THREE.SphereGeometry(.03,6,5),lam(0xffd02a),0,.14,0,g);g.userData={a,ph:rnd(0,6)};fl.push(g);}
  const tr=C.pool(40);
  C.up((dt)=>{const t=P.t,spd=P.speed;cape.rotation.x=.1+Math.min(spd/10,1)*.5+Math.sin(t*2)*.04;capeL.forEach(l=>{const u=l.userData;l.rotation.x=.12+u.r*.04+Math.sin(t*3+u.ph)*.07+Math.min(spd/10,1)*u.r*.05;});
    fl.forEach(g=>{g.scale.setScalar(.9+.1*Math.sin(t*3+g.userData.ph));g.position.y=.06+P.lift;});
    const n=C.tick('t',dt,spd>.5?22:4);for(let i=0;i<n;i++){const b=C.back();const c=pick([0x7fd34a,0x4fb83a,0xff9ac2,0xffe14a]);tr.emit(C.feet(.25),b.x*rnd(.1,.7)+rnd(-.3,.3),rnd(.4,1),b.z*rnd(.1,.7)+rnd(-.3,.3),rnd(.8,1.3),.2,.06,c,-.5,1,rnd(-4,4));}});
}
// 7) شبح الكريستال
function crystal(C){
  const P=C.P;const vm=gls(0xa78bff,.62,{emissive:0x4b2fb0}),bm=gls(0x6ab0ff,.6,{emissive:0x1f4fb0}),pm=gls(0xd8c8ff,.55,{emissive:0x6b4ad0});
  C.tint('skin',0xe6e0ff);C.tint('shirt',0x2c2070,{emissive:0x0c0830});C.tint('pants',0x211a58);C.tint('boot',0xcfe9ff,{opacity:.4,emissive:0x2a4a70});C.hideBasics(false);C.hide(P.hatG);
  // جزء من الرأس بلورة كبيرة شفافة
  const dome=C.mesh(new THREE.SphereGeometry(.385,6,4,0,PI*.9,0,PI*.5),gls(0xa78bff,.38,{emissive:0x4b2fb0}),0,.02,0,P.head);dome.rotation.y=-PI*.2;dome.rotation.z=-.25;
  const spike=(x,y,z,h,r,rz,m)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.z=rz;C.add(P.head,g);C.mesh(new THREE.CylinderGeometry(r*.55,r,h*.7,6),m,0,h*.35,0,g);C.mesh(new THREE.ConeGeometry(r*.55,h*.35,6),m,0,h*.7+h*.17,0,g);return g;};
  spike(.2,.2,-.08,.55,.1,-.5,pm);spike(.33,.08,-.02,.34,.07,-1.05,bm);spike(.05,.3,-.14,.38,.07,.22,vm);
  C.spr(0xb09cff,.8,.24,.45,-.05,P.head,.35);
  for(const sx of[-1,1]){C.mesh(new THREE.SphereGeometry(.064,10,8),adm(0xa8ecff,1),sx*.125,.02,.31,P.head);C.spr(0x8fe4ff,.34,sx*.125,.02,.35,P.head,.9);}
  // شظايا تطفو حول الكتفين
  const shards=[];for(let i=0;i<7;i++){const s=C.mesh(new THREE.OctahedronGeometry(.075,0),i%2?bm:vm,0,0,0,P.body,.7,1.7,.7);s.userData={a:i/7*TAU,r:.62+(i%3)*.06,y:1.28+(i%2)*.18,ph:rnd(0,6)};shards.push(s);}
  // صفائح بلورية على الذراعين
  for(const arm of[P.armL,P.armR]){const sx=arm===P.armL?-1:1;for(let i=0;i<5;i++){const p=C.mesh(new THREE.OctahedronGeometry(.17,0),i%2?bm:vm,sx*.07,-.09-i*.12,.0,arm,1,.7,.75);p.rotation.set(0,i*.9,sx*.3);}}
  // حذاء زجاجي بلوري
  for(const leg of[P.legL,P.legR]){C.mesh(new THREE.OctahedronGeometry(.13,0),pm,0,-.57,.06,leg,1.1,.8,1.9);C.mesh(new THREE.OctahedronGeometry(.07,0),bm,.0,-.45,-.06,leg,.8,1.6,.8);C.spr(0x9fd8ff,.5,0,-.62,0,leg,.5);}
  const tr=C.pool(36,{tex:starT()});
  C.up((dt)=>{const t=P.t,spd=P.speed;shards.forEach(s=>{const u=s.userData;const a=u.a+t*.8;s.position.set(Math.cos(a)*u.r,u.y+Math.sin(t*2+u.ph)*.07,Math.sin(a)*u.r);s.rotation.y+=dt*2;s.rotation.x+=dt*1.2;});
    const n=C.tick('t',dt,spd>.5?20:6);for(let i=0;i<n;i++){const b=C.back();tr.emit(C.feet(.25),b.x*rnd(.1,.5)+rnd(-.2,.2),rnd(.1,.6),b.z*rnd(.1,.5)+rnd(-.2,.2),rnd(.8,1.4),.3,.05,pick([0xb69cff,0x8fd0ff,0xe8ddff]),0,1,rnd(-2,2));}});
}
// 8) فارس المجرّات
function galaxy(C){
  const P=C.P;C.tint('shirt',0xffffff,{map:skyT('skyA','#150c3e','#33207a')});C.tint('pants',0xffffff,{map:skyT('skyB','#0d1a5a','#2a1670')});C.tint('boot',0x24246e,{emissive:0x0a0a30});C.hideBasics();
  // خوذة شفافة
  C.mesh(new THREE.SphereGeometry(.46,18,14),new THREE.MeshBasicMaterial({color:0x9fd0ff,transparent:true,opacity:.17,depthWrite:false,side:THREE.DoubleSide}),0,0,0,P.head);
  C.mesh(new THREE.TorusGeometry(.4,.045,8,20),lam(0xc8d0e0,{emissive:0x202838}),0,-.3,0,P.head).rotation.x=PI/2;
  // مجرة صغيرة تدور داخل الخوذة
  const N=260,pos=new Float32Array(N*3),col=new Float32Array(N*3);const cc=[new THREE.Color(0xff7ad9),new THREE.Color(0x7aa8ff),new THREE.Color(0xffffff),new THREE.Color(0xb48aff)];
  for(let i=0;i<N;i++){const arm=i%3;const r=.05+Math.pow(Math.random(),.7)*.34;const a=r*9+arm*TAU/3+rnd(-.25,.25);pos[i*3]=Math.cos(a)*r;pos[i*3+1]=rnd(-.02,.02);pos[i*3+2]=Math.sin(a)*r;const c=cc[(Math.random()*4)|0];col.set([c.r,c.g,c.b],i*3);}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pos,3));gg.setAttribute('color',new THREE.BufferAttribute(col,3));
  const galG=new THREE.Group();galG.rotation.x=.45;C.add(P.head,galG);const pts=new THREE.Points(gg,new THREE.PointsMaterial({size:.07,map:glowT(),vertexColors:true,transparent:true,depthWrite:false,blending:ADD,fog:false}));galG.add(pts);C.objs.push(pts);
  C.spr(0xffe0ff,.35,0,0,0,galG,.8);
  // عباءة فضائية
  const capeT=ctex('capeT',128,128,(g)=>{const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#2a1670');gr.addColorStop(1,'#0a0a2e');g.fillStyle=gr;g.fillRect(0,0,128,128);for(let i=0;i<60;i++){g.fillStyle=`rgba(255,255,255,${.4+Math.random()*.6})`;const s=Math.random()*2.5+.8;g.fillRect(Math.random()*128,Math.random()*128,s,s);}g.fillStyle='rgba(255,90,210,.25)';g.beginPath();g.arc(40,90,34,0,TAU);g.fill();});
  const cg=new THREE.PlaneGeometry(.85,1.15,6,7);cg.translate(0,-.575,0);const cape=C.mesh(cg,new THREE.MeshLambertMaterial({map:capeT,side:THREE.DoubleSide,emissive:0x15103a}),0,1.38,-.32,P.body);const base=Float32Array.from(cg.attributes.position.array);
  // حلقات الكواكب حول الذراعين
  const rg=[];for(const arm of[P.armL,P.armR]){for(let i=0;i<2;i++){const r=C.mesh(new THREE.RingGeometry(.14+i*.05,.2+i*.07,28),new THREE.MeshBasicMaterial({color:i?0x7fe7ff:0xffd86a,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}),0,-.28-i*.2,0,arm);r.rotation.x=PI/2+(i?-.35:.35);rg.push(r);}
    const pl=C.mesh(new THREE.SphereGeometry(.045,10,8),lam(0xff9a5a,{emissive:0x401a08}),0,0,0,arm);pl.userData={o:true};rg.push(pl);}
  for(const leg of[P.legL,P.legR])C.spr(0xaab8ff,.6,0,-.64,0,leg,.5,starT());
  const tr=C.pool(50,{tex:starT()});
  C.up((dt)=>{const t=P.t,spd=P.speed;galG.rotation.y=t*1.4;
    const pa=cg.attributes.position;for(let i=0;i<pa.count;i++){const y=base[i*3+1];const k=-y/1.15;pa.setZ(i,base[i*3+2]+Math.sin(t*3+y*5+base[i*3]*3)*.05*k+k*k*.22*(.3+Math.min(spd/10,1)*1.8));}pa.needsUpdate=true;cg.computeVertexNormals();
    rg.forEach((r,i)=>{if(r.userData.o){const a=t*2.5+i;r.position.set(Math.cos(a)*.2,-.3+Math.sin(a*.7)*.05,Math.sin(a)*.2);}else r.rotation.z=t*(i%2?1.5:-1.2);});
    const n=C.tick('t',dt,spd>.5?30:8);for(let i=0;i<n;i++){const b=C.back();tr.emit(C.feet(.25),b.x*rnd(.1,.8)+rnd(-.2,.2),rnd(.0,.4),b.z*rnd(.1,.8)+rnd(-.2,.2),rnd(1,1.7),.34,.08,pick([0xffe08a,0xffffff,0x8fd0ff,0xff9ae0]),0,1,rnd(-2,2));}
    if(C.tick('c',dt,6)){const p=P.body.localToWorld(new THREE.Vector3(rnd(-.4,.4),rnd(.5,1.3),-.45));tr.emit(p,b2(),rnd(-.1,.3),b2(),rnd(1,1.6),.26,.04,pick([0xffe08a,0xffffff,0xff9ae0]),0,1,rnd(-2,2));}});
  function b2(){return rnd(-.3,.3);}
}
// 9) ملك المرجان
function coral(C){
  const P=C.P;C.tint('shirt',0xffffff,{map:scalesT('scT','#1c8fb8','#35c6d8',true)});C.tint('pants',0xffffff,{map:scalesT('scP','#ff8a5a','#ffc08a',false)});C.tint('boot',0xffd6e0);C.hideBasics();
  // تاج مرجان وأصداف
  const cm=lam(0xff6f61,{emissive:0x401008});C.mesh(new THREE.TorusGeometry(.32,.04,6,18),lam(0xfff0f4,{emissive:0x302028}),0,.2,0,P.head).rotation.x=PI/2;
  const br=(parent,x,y,z,h,r,rz,lvl)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.z=rz;C.add(parent,g);C.mesh(new THREE.CylinderGeometry(r*.6,r,h,6),cm,0,h/2,0,g);C.mesh(new THREE.SphereGeometry(r*.8,8,6),lvl%2?lam(0xffb199):cm,0,h,0,g);if(lvl<2){br(g,0,h*.55,0,h*.6,r*.7,.7,lvl+1);br(g,0,h*.7,0,h*.55,r*.7,-.7,lvl+1);}return g;};
  for(let i=0;i<6;i++){const a=i/6*TAU;const g=br(P.head,Math.cos(a)*.32,.22,Math.sin(a)*.32,.26+(i%2)*.08,.026,0,0);g.rotation.set(Math.sin(a)*.35,0,-Math.cos(a)*.35);}
  for(const[a,s]of[[.0,.3],[.7,.22],[-.7,.22]]){const m=C.mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:shellT(),transparent:true,alphaTest:.3,side:THREE.DoubleSide}),Math.sin(a)*.36,.32,Math.cos(a)*.36,P.head);m.geometry.translate(0,s*.5,0);m.rotation.y=a;m.rotation.x=-.25;}
  C.mesh(new THREE.SphereGeometry(.045,10,8),lam(0xffffff,{emissive:0x888888}),0,.3,.36,P.head);
  // زعانف مرجانية كجناحين بحريين
  const fins=[];const fg=new THREE.PlaneGeometry(1.15,1.05);fg.translate(.575,.4,0);
  for(const sx of[-1,1])for(let k=0;k<2;k++){const g=new THREE.Group();g.position.set(sx*.1,1.18-k*.28,-.34);C.add(P.body,g);const m=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({map:finT(),transparent:true,alphaTest:.25,side:THREE.DoubleSide}));m.scale.set(sx*(1-k*.35),1-k*.35,1);m.rotation.z=k?-.9:.15;g.add(m);g.rotation.y=sx*(.8+k*.15);g.userData={sx,k};fins.push(g);}
  // أكمام مرجان وأصداف
  for(const arm of[P.armL,P.armR]){C.mesh(new THREE.CylinderGeometry(.125,.14,.5,10,1,true),new THREE.MeshLambertMaterial({map:coralBumpT(),side:THREE.DoubleSide}),0,-.3,0,arm);
    for(let i=0;i<4;i++){const a=i/4*TAU+.4;const s=C.mesh(new THREE.ConeGeometry(.03,.14,5),cm,Math.cos(a)*.14,-.2-(i%2)*.18,Math.sin(a)*.14,arm);s.lookAt(Math.cos(a)*3,s.position.y,Math.sin(a)*3);s.rotateX(PI/2);}
    for(const[y,a]of[[-.14,0],[-.38,PI]]){const m=C.mesh(new THREE.PlaneGeometry(.17,.17),new THREE.MeshBasicMaterial({map:shellT(),transparent:true,alphaTest:.3,side:THREE.DoubleSide}),Math.sin(a)*.15,y,Math.cos(a)*.15,arm);m.rotation.y=a;}}
  // حذاء كأصداف المحار
  const sm=lam(0xffd0dc,{emissive:0x301820,flatShading:true});
  for(const leg of[P.legL,P.legR]){const lo=C.mesh(new THREE.SphereGeometry(.23,10,6,0,TAU,0,PI/2),sm,0,-.58,.06,leg,.85,.55,1.5);lo.rotation.x=PI;lo.position.y=-.6;
    const hinge=new THREE.Group();hinge.position.set(0,-.5,-.17);C.add(leg,hinge);hinge.userData.open=1;const up=C.mesh(new THREE.SphereGeometry(.23,10,6,0,TAU,0,PI/2),sm,0,0,.2,hinge,.85,.55,1.5);hinge.rotation.x=-.5;
    C.mesh(new THREE.SphereGeometry(.035,8,6),lam(0xffffff,{emissive:0x666666}),0,-.55,.22,leg);}
  const bub=C.pool(40,{blend:'normal',tex:bubbleT()});
  C.up((dt)=>{const t=P.t,spd=P.speed;fins.forEach(g=>{const u=g.userData;g.rotation.z=u.sx*(.1+Math.sin(t*2.6+u.k)*.12+Math.min(spd/10,1)*.2);});
    const n=C.tick('t',dt,spd>.5?14:3);for(let i=0;i<n;i++)bub.emit(C.feet(.2),rnd(-.1,.1),rnd(.5,1),rnd(-.1,.1),rnd(.9,1.5),.15,.26,pick([0xffffff,0xbfeaff,0xffd0e0]),0,.9);});
}
// 10) قرصان الرمال
function sand(C){
  const P=C.P;C.tint('shirt',0x8a5a2a);C.tint('pants',0x6b4a22);C.tint('boot',0xd9a84a,{emissive:0x5a3a08});C.hideBasics();
  const gold=lam(0xe5b84a,{emissive:0x3a2808}),gold2=lam(0xf3d27a,{emissive:0x4a3a10}),gl=adm(0xffcf5a,.95);
  // غطاء رأس من رمال ذهبية
  for(let i=0;i<4;i++){const t=C.mesh(new THREE.TorusGeometry(.33-i*.025,.085,8,18),i%2?gold:gold2,0,.2+i*.085,0,P.head);t.rotation.x=PI/2+(i%2?.12:-.12);t.rotation.y=i;}
  C.mesh(new THREE.SphereGeometry(.25,12,8,0,TAU,0,PI/2),gold2,0,.43,0,P.head);
  const wrapT=C.chain(P.head,.28,.15,-.2,4,.12,(i,g,L)=>{C.mesh(new THREE.BoxGeometry(.12,L,.02),i%2?gold:gold2,0,L/2,0,g);});wrapT[0].rotation.z=PI*.9;
  const hg=(n)=>{const a=new Float32Array(n*3);return{a,g:new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(a,3))};};
  const pm=()=>new THREE.PointsMaterial({size:.07,map:glowT(),color:0xffcf5a,transparent:true,depthWrite:false,blending:ADD,fog:false});
  const hs=hg(60);const hp=new THREE.Points(hs.g,pm());hp.frustumCulled=false;C.add(P.head,hp);
  // وشاح طويل يتحول إلى دوامة رملية
  const scarf=C.chain(P.body,0,1.34,-.26,5,.22,(i,g,L)=>{C.mesh(new THREE.BoxGeometry(.2*(1-i*.1),L*.95,.02),i%2?gold:gold2,0,L/2,0,g);});scarf[0].rotation.x=-1.75;
  C.mesh(new THREE.TorusGeometry(.25,.07,8,18),gold,0,1.38,0,P.body).rotation.x=PI/2;
  const ws=hg(110);const wp=new THREE.Points(ws.g,pm());wp.frustumCulled=false;C.add(P.root,wp);
  // يد تتحول إلى كتلة رمل متدفقة
  const hand=P.hands[1];hand.visible=false;C.hide(hand);const hg2=new THREE.Group();hg2.position.set(0,-.64,0);C.add(P.armR,hg2);
  const blobs=[];for(let i=0;i<7;i++){const b=C.mesh(new THREE.SphereGeometry(.09+rnd(0,.05),8,6),i%2?gold:gold2,rnd(-.07,.07),rnd(-.07,.07),rnd(-.07,.07),hg2);b.userData={a:rnd(0,6),r:rnd(.05,.12)};blobs.push(b);}
  const fs=hg(48);const fp=new THREE.Points(fs.g,pm());fp.frustumCulled=false;C.add(P.armR,fp);
  // خطوط ذهبية حول العينين
  for(const sx of[-1,1]){mark(C,sx*.125,.1,.17,sx*.15,gl,.02);mark(C,sx*.125,-.07,.17,-sx*.15,gl,.02);mark(C,sx*.235,.02,.1,PI/2,gl,.02);mark(C,sx*.205,.09,.07,sx*.9,gl,.016);}
  const gr=C.pool(44);const hold=[];
  for(let i=0;i<60;i++)hold.push({a:rnd(0,TAU),r:rnd(.38,.5),y:rnd(.05,.32),s:rnd(.6,1.4)});
  const wh=[];for(let i=0;i<110;i++)wh.push({u:Math.random(),a:rnd(0,TAU),s:rnd(.6,1.4)});
  const fl=[];for(let i=0;i<48;i++)fl.push({u:Math.random(),a:rnd(0,TAU),r:rnd(.0,.1),s:rnd(.6,1.4)});
  C.up((dt)=>{const t=P.t,spd=P.speed;
    sway(wrapT,t,{base:PI*.9,amp:.2,f:3});scarf.forEach((g,i)=>{g.rotation.x=(i?.1:-1.75+Math.min(spd/12,1)*.5)+Math.sin(t*3-i*.6)*.12;});
    hold.forEach((h,i)=>{const a=h.a+t*1.8*h.s;hs.a[i*3]=Math.cos(a)*h.r;hs.a[i*3+1]=.42+h.y+Math.sin(t*3+i)*.05;hs.a[i*3+2]=Math.sin(a)*h.r;});hs.g.attributes.position.needsUpdate=true;
    // الدوامة خلف الجسم
    const bx=0,bz=-1.25;wh.forEach((w,i)=>{w.u=(w.u+dt*.25*w.s)%1;const r=.05+w.u*.55;const a=w.a+t*3.5*w.s+w.u*5;ws.a[i*3]=bx+Math.cos(a)*r;ws.a[i*3+1]=.3+w.u*1.2;ws.a[i*3+2]=bz-w.u*.4+Math.sin(a)*r;});ws.g.attributes.position.needsUpdate=true;
    blobs.forEach(b=>{const u=b.userData;const a=t*2+u.a;b.position.set(Math.cos(a)*u.r,Math.sin(a*1.3)*.06,Math.sin(a)*u.r);b.scale.setScalar(1+.15*Math.sin(t*5+u.a));});
    fl.forEach((f,i)=>{f.u=(f.u+dt*.9*f.s)%1;fs.a[i*3]=-.64*0+Math.cos(f.a)*f.r*(1+f.u*.6);fs.a[i*3+1]=-.66-f.u*.85;fs.a[i*3+2]=Math.sin(f.a)*f.r*(1+f.u*.6);});fs.g.attributes.position.needsUpdate=true;
    const n=C.tick('t',dt,spd>.5?16:2);for(let i=0;i<n;i++){const p=C.feet(.2);p.y=.05;gr.emit(p,0,0,0,rnd(1,1.5),.55,.3,pick([0xffcf5a,0xffe08a,0xffb838]),0,.85);}});
}
export const COSTUMES=[
  {id:'fox',name:'ثعلب النار',icon:'🦊',css:'#ff7a1a',acc:0xff7a1a,board:0xff6a00,build:fox},
  {id:'shadow',name:'ظلال الهف',icon:'🌑',css:'#7a6aa8',acc:0x8a7aff,board:0x2a2236,build:shadow},
  {id:'candy',name:'حلوى سعيدة',icon:'🍰',css:'#ff6fb0',acc:0xff7fb8,board:0xff6fb0,build:candy},
  {id:'peacock',name:'طاووس الماء',icon:'🦚',css:'#25b6c8',acc:0x2ac8e0,board:0x1aa6c0,build:peacock},
  {id:'dragon',name:'تنين البرق',icon:'🐉',css:'#ffe93a',acc:0xffe93a,board:0x2a5ad8,build:dragon},
  {id:'forest',name:'حارس الغابة',icon:'🍃',css:'#5cc23a',acc:0x6ad04a,board:0x4a8a30,build:forest},
  {id:'crystal',name:'شبح الكريستال',icon:'💎',css:'#a78bff',acc:0xa78bff,board:0x8a6af0,build:crystal},
  {id:'galaxy',name:'فارس المجرّات',icon:'✨',css:'#8a6aff',acc:0x9a7aff,board:0x3a2a9a,build:galaxy},
  {id:'coral',name:'ملك المرجان',icon:'🪸',css:'#ff8a70',acc:0xff8a70,board:0xff7a60,build:coral},
  {id:'sand',name:'قرصان الرمال',icon:'🏜️',css:'#e5b84a',acc:0xe5b84a,board:0xd9a84a,build:sand},
];
export const costumeById=id=>COSTUMES.find(c=>c.id===id);
export function clearCostume(P){if(P.cost){P.cost.C.clear();P.cost=null;}P.setRideColor&&P.setRideColor(0xff7a29);}
export function setCostume(P,id){
  clearCostume(P);const def=costumeById(id);if(!def||!P.root.parent)return null;
  const C=ctx(P);def.build(C);P.cost={id,C,def,upd:dt=>{for(const f of C.upds)f(dt);}};
  if(P.setRideColor)P.setRideColor(def.board);
  return def;
}
// ---------- مؤثر الظهور (وميض + شرارات) ----------
const fxs=[];
export function burstFx(scene,pos,color=0xffffff,n=70){
  const items=[];const mk=(tex,blend)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,blending:ADD,fog:false,color}));scene.add(s);return s;};
  const flash=mk(glowT());flash.position.copy(pos);const f={s:flash,life:.7,max:.7,v:new THREE.Vector3(),big:true};items.push(f);
  for(let i=0;i<n;i++){const s=mk(i%3?glowT():starT());s.position.copy(pos);const a=rnd(0,TAU),u=rnd(-.5,1);const sp=rnd(3,9);items.push({s,life:rnd(.6,1.3),max:1.3,v:new THREE.Vector3(Math.cos(a)*sp*(1-u*.4),u*sp*.8+2,Math.sin(a)*sp*(1-u*.4)),big:false});}
  fxs.push(items);
}
export function updateFx(dt,scene){
  for(let k=fxs.length-1;k>=0;k--){const items=fxs[k];let alive=0;
    for(const it of items){if(it.life<=0)continue;alive++;it.life-=dt;const u=1-Math.max(0,it.life)/it.max;if(it.big){const z=3+u*14;it.s.scale.set(z,z,1);it.s.material.opacity=Math.max(0,1-u);}else{it.v.multiplyScalar(1-dt*1.8);it.v.y-=dt*2;it.s.position.addScaledVector(it.v,dt);const z=.5*(1-u)+.1;it.s.scale.set(z,z,1);it.s.material.opacity=Math.max(0,1-u);}
      if(it.life<=0){scene.remove(it.s);it.s.material.dispose();}}
    if(!alive)fxs.splice(k,1);}
}
