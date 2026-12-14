// الشخصيات: الطفل المستكشف، سعيد المنجّم، عمر المهندس، والعملاق حجران
import*as THREE from'three';
import{clamp,damp,lerp,ease,tween,angDiff}from'./util.js';
import{rocky}from'./world.js';
export{makePerson,makeChild,makeSaeed,makeOmar}from'./chars_person.js';

const lam=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});
const mesh=(geo,mat,x=0,y=0,z=0,p)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);p&&p.add(m);return m;};
const sph=(r,mat,x,y,z,p,sx=1,sy=1,sz=1)=>{const m=mesh(new THREE.SphereGeometry(r,14,10),mat,x,y,z,p);m.scale.set(sx,sy,sz);return m;};

// ====================== اليد الحجرية ======================
function makeHand(stone,stoneD){
  const H=new THREE.Group();
  const palm=mesh(new THREE.BoxGeometry(5.4,1.7,5.6),stone,0,0,0,H);palm.geometry=rocky(palm.geometry,.0,1);
  mesh(new THREE.SphereGeometry(1,8,6),stoneD,0,0,-2.6,H).scale.set(2.8,1.1,1.5);
  const fingers=[];
  for(let i=0;i<4;i++){const g=new THREE.Group();g.position.set(-2.0+i*1.32,0,2.7);H.add(g);
    const len=3.5-(i===3?.7:0)-(i===0?.3:0);const f=mesh(new THREE.BoxGeometry(1.2,1.2,len),i%2?stone:stoneD,0,0,len/2,g);
    const tip=mesh(new THREE.BoxGeometry(1.2,1.2,len*.6),i%2?stoneD:stone,0,0,len,g);tip.position.z=len+.1;fingers.push({g,tip,len});}
  const th=new THREE.Group();th.position.set(-2.9,0,.8);th.rotation.y=.55;H.add(th);mesh(new THREE.BoxGeometry(1.3,1.3,3.2),stoneD,0,0,1.5,th);
  H.fingers=fingers;H.thumb=th;
  H.anchor=new THREE.Object3D();H.anchor.position.set(0,.85,.2);H.add(H.anchor);
  H.curl=(vals)=>{fingers.forEach((f,i)=>{const c=vals[i]??vals[0];f.g.rotation.x=-c*1.2;f.tip.rotation.x=0;f.tip.position.set(0,0,f.len+.1);f.tip.position.y=0;});};
  H.setPose=(mode)=>{
    if(mode==='palm'){H.curl([.12,.2,.28,.36]);H.thumb.rotation.y=.6;}
    else if(mode==='point'){H.curl([0,1.4,1.4,1.4]);H.thumb.rotation.y=-.2;}
    else{H.curl([1.3,1.35,1.4,1.45]);H.thumb.rotation.y=-.1;}
  };
  H.setPose('fist');return H;
}

// ====================== العملاق حجران ======================
export function makeGiant(world,scene){
  const G={};const root=new THREE.Group();scene.add(root);G.root=root;
  const stone=lam(0x948b7b,{flatShading:true}),stoneD=lam(0x756d5f,{flatShading:true}),stoneL=lam(0xa89e8c,{flatShading:true}),moss=lam(0x66a043,{flatShading:true}),mossD=lam(0x4a7a30,{flatShading:true}),dark=lam(0x14110e);
  const rock=(r,amp,seed,mat,sx=1,sy=1,sz=1,x=0,y=0,z=0,p)=>{const m=new THREE.Mesh(rocky(new THREE.IcosahedronGeometry(r,1),amp,seed),mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);p&&p.add(m);return m;};
  const L1=14,L2=14,THIGH=7.2,SHIN=7.2;
  G.kneel=0;G.lean=.1;G.t=0;G.talk=0;G.blink=0;G.brow=0;
  const hipG=new THREE.Group();root.add(hipG);G.hipG=hipG;
  rock(5.6,.6,3,stoneD,1.35,.75,1.0,0,.5,0,hipG);
  // ساقان
  G.legs=[];
  for(const sx of[-1,1]){
    const hp=new THREE.Group();hp.position.set(sx*3.9,-.5,0);hipG.add(hp);
    const th=mesh(rocky(new THREE.CylinderGeometry(2.9,2.5,THIGH,8,2),.35,sx+4),stone,0,-THIGH/2,0,hp);
    const kn=new THREE.Group();kn.position.y=-THIGH;hp.add(kn);rock(2.7,.3,5,stoneD,1,.9,1,0,0,.2,kn);
    const sh=mesh(rocky(new THREE.CylinderGeometry(2.5,2.2,SHIN,8,2),.3,sx+8),stoneD,0,-SHIN/2,0,kn);
    const ft=rock(2.6,.3,sx+2,stone,1.25,.8,1.9,0,-SHIN,1.5,kn);
    G.legs.push(kn);
  }
  // الجذع
  const torsoG=new THREE.Group();torsoG.position.y=.5;hipG.add(torsoG);G.torsoG=torsoG;
  rock(7.1,.7,11,stone,1.12,1.08,.92,0,5.5,0,torsoG);
  rock(7.4,.7,12,stoneL,1.3,.78,1.0,0,10.6,.4,torsoG);
  rock(5.5,.6,4,stoneD,1.5,.5,1.1,0,2.6,.6,torsoG);
  for(let i=0;i<6;i++)rock(1.1+Math.random()*.8,.2,i,i%2?moss:mossD,1.3,.6,1,-6+Math.random()*12,7+Math.random()*7,-4.2+Math.random()*1.5,torsoG);
  for(let i=0;i<5;i++)rock(1.3,.2,i+9,moss,1.4,.6,1,-8+i*4,15.3-(i%2)*.4,-1+Math.random()*2,torsoG);
  // رمز متوهج على الصدر
  const rune=new THREE.Mesh(new THREE.CircleGeometry(1.7,6),new THREE.MeshBasicMaterial({color:0x6bffd9,fog:false}));rune.position.set(0,9.6,5.9);torsoG.add(rune);G.rune=rune;
  const runeR=new THREE.Mesh(new THREE.RingGeometry(2,2.35,6),new THREE.MeshBasicMaterial({color:0x6bffd9,fog:false}));runeR.position.set(0,9.6,5.92);torsoG.add(runeR);
  // أكتاف
  G.shoulderL=new THREE.Object3D();G.shoulderR=new THREE.Object3D();
  G.shoulderR.position.set(-9,12.2,0);G.shoulderL.position.set(9,12.2,0);torsoG.add(G.shoulderL,G.shoulderR);
  for(const s of[G.shoulderL,G.shoulderR]){rock(3.9,.5,s===G.shoulderL?21:22,stone,1,.9,1,0,0,0,s);for(let i=0;i<3;i++)rock(1.1,.2,i,moss,1.3,.5,1.1,(Math.random()-.5)*3,2.6,(Math.random()-.5)*2,s);}
  // الرأس
  const headG=new THREE.Group();headG.position.set(0,18.3,1.0);torsoG.add(headG);G.headG=headG;
  rock(5.2,.5,31,stone,1.02,.94,.96,0,0,0,headG);
  rock(3.4,.4,5,stoneL,1.2,.5,.8,0,2.4,2.2,headG); // جبهة
  for(const sx of[-1,1]){
    rock(1.2,.15,0,stoneD,1,1,.6,sx*5.2,-.2,0,headG);
    const eye=new THREE.Group();eye.position.set(sx*2.1,.55,4.1);headG.add(eye);
    const sc=sph(1.4,new THREE.MeshBasicMaterial({color:0xffe9a8,fog:false}),0,0,0,eye);
    sph(.78,new THREE.MeshBasicMaterial({color:0xffa31f,fog:false}),0,0,.85,eye);
    sph(.42,dark,0,0,1.4,eye);sph(.16,new THREE.MeshBasicMaterial({color:0xffffff}),.15,.2,1.75,eye);
    (G.eyes=G.eyes||[]).push(eye);
    const br=mesh(rocky(new THREE.BoxGeometry(3.4,.95,1.4),.12,sx+7),stoneD,sx*2.2,2.5,4.0,headG);br.rotation.z=sx*-.18;(G.brows=G.brows||[]).push(br);
    const mb=rock(.9,.1,sx,moss,1.6,.5,.8,sx*2.2,3.0,4.3,headG);
  }
  rock(1.5,.2,4,stoneD,1,1.1,1.1,0,-.8,5.0,headG);
  // الفم والفك
  mesh(new THREE.BoxGeometry(4.6,1.4,.6),dark,0,-2.5,4.4,headG);
  const jaw=new THREE.Group();jaw.position.set(0,-2.3,2.2);headG.add(jaw);G.jaw=jaw;
  rock(2.8,.3,9,stone,1.3,.55,1.0,0,-.8,2.1,jaw);
  for(let i=-1;i<=1;i++)mesh(new THREE.BoxGeometry(.7,.5,.4),lam(0xefe8d6),i*1.1,-.2,4.0,jaw);
  for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.5,2+Math.random()*1.6,5),i%2?moss:mossD);c.rotation.x=Math.PI;c.position.set(-2.2+i*.9,-2.3,2.7+Math.random());jaw.add(c);}
  // أحجار الشعر الطحلبي
  for(let i=0;i<9;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.9,2.6+Math.random()*2,5),i%2?moss:mossD);c.position.set(-3.6+i*.9,4.9-Math.abs(i-4)*.25,-.5+Math.random());c.rotation.z=(i-4)*.12;headG.add(c);}
  // اليدان
  G.handR=makeHand(stone,stoneD);G.handL=makeHand(stoneD,stone);scene.add(G.handR,G.handL);
  G.handR.setPose('palm');
  G.handR.pos=new THREE.Vector3(0,3,-40);G.handR.goal=new THREE.Vector3(0,3,-40);G.handR.mode='follow';G.handR.rate=5;G.handR.pose='palm';G.handR.lookAt=null;
  G.handL.pos=new THREE.Vector3();G.handL.pose='fist';G.handL.give=null;G.handL.init=false;G.handL.rate=5;
  // قطع الذراعين
  const segGeo=(r1,r2,seed)=>{const g=new THREE.CylinderGeometry(r1,r2,1,9,1);g.userData.radial=false;return rocky(g,.22,seed);};
  const mkArm=(a)=>{a.up=mesh(segGeo(2.6,2.3,a.seed),stone);a.lo=mesh(segGeo(2.2,2.5,a.seed+3),stoneD);a.el=rock(2.7,.3,a.seed+5,stone);a.wr=rock(2.3,.3,a.seed+6,stoneD);a.mm=rock(1.3,.2,a.seed,moss,1.3,.5,1.2);scene.add(a.up,a.lo,a.el,a.wr,a.mm);a.elbow=new THREE.Vector3();};
  G.armR={seed:41};G.armL={seed:51};mkArm(G.armR);mkArm(G.armL);
  G.shadow=world.makeShadow(13);G.shadow.scale.set(1.2,1,1);scene.add(G.shadow);

  const Y=new THREE.Vector3(0,1,0);
  const vS=new THREE.Vector3(),vD=new THREE.Vector3(),vP=new THREE.Vector3(),vE=new THREE.Vector3(),vW=new THREE.Vector3(),vT=new THREE.Vector3();
  function seg(m,a,b){m.position.copy(a).add(b).multiplyScalar(.5);vT.copy(b).sub(a);const l=vT.length();m.quaternion.setFromUnitVectors(Y,vT.normalize());m.scale.set(1,l,1);}
  function ik(arm,hand,shoulder,side){
    shoulder.getWorldPosition(vS);
    vD.copy(hand.pos).sub(vS);let d=vD.length();const maxD=L1+L2-.2;if(d>maxD){d=maxD;}vD.normalize();
    // قطب المرفق: للخارج وللأسفل وللخلف نسبةً لاتجاه الجسم
    vP.set(side*1,-.55,-.45).applyQuaternion(root.quaternion).normalize();
    vP.addScaledVector(vD,-vP.dot(vD)).normalize();
    const a=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(L1*L1-a*a,0));
    vE.copy(vS).addScaledVector(vD,a).addScaledVector(vP,h);
    vW.copy(vS).addScaledVector(vD,d);
    seg(arm.up,vS,vE);seg(arm.lo,vE,vW);arm.el.position.copy(vE);arm.wr.position.copy(vW);arm.mm.position.copy(vE).addScaledVector(vP,2.3);
    hand.position.copy(vW).addScaledVector(vD,0);
    return vD;
  }
  const look=new THREE.Vector3(0,12,40);G.lookGoal=null;const _l=new THREE.Vector3();
  G.palmWorld=(out)=>{G.handR.anchor.getWorldPosition(out);return out;};
  G.palmWorldL=(out)=>{G.handL.anchor.getWorldPosition(out);return out;};
  G.tweenHand=async(to,dur,e=ease.inOut)=>{const h=G.handR;h.mode='tween';const from=h.pos.clone();await tween(dur,k=>{h.pos.lerpVectors(from,to,k);},e);h.goal.copy(to);h.mode='follow';};
  G.update=(dt,voice=0)=>{
    G.t+=dt;const t=G.t;
    const k=G.kneel;
    const hipY=lerp(THIGH*2+.4,THIGH+.9,k);hipG.position.y=hipY+Math.sin(t*1.3)*.07;
    for(const kn of G.legs)kn.rotation.x=k*Math.PI/2;
    torsoG.rotation.x=G.lean+Math.sin(t*1.3)*.012;
    torsoG.scale.y=1+Math.sin(t*1.3)*.008;
    // مزامنة الشفاه
    const tk=voice>0?voice:0;G.talk=damp(G.talk,tk,18,dt);
    G.jaw.rotation.x=G.talk*.5;
    // رمش
    G.blink-=dt;if(G.blink<-3.2-Math.random()*2)G.blink=.14;
    const bl=G.blink>0?1-Math.abs(G.blink-.07)/.07:0;for(const e of G.eyes)e.scale.y=1-bl*.9;
    G.brows.forEach((b,i)=>{b.position.y=damp(b.position.y,2.5+G.brow*.7,6,dt);});
    G.rune.material.color.setHSL(.46,.9,.55+.12*Math.sin(t*2.5));
    root.updateMatrixWorld(true);
    // نظر الرأس
    if(G.lookGoal){headG.getWorldPosition(vS);torsoG.worldToLocal(_l.copy(G.lookGoal));_l.sub(headG.position);
      const yaw=clamp(Math.atan2(_l.x,_l.z),-.95,.95),pit=clamp(Math.atan2(-_l.y,Math.hypot(_l.x,_l.z)),-.55,.6);
      headG.rotation.y=damp(headG.rotation.y,yaw,4,dt);headG.rotation.x=damp(headG.rotation.x,pit,4,dt);}
    else{headG.rotation.y=damp(headG.rotation.y,Math.sin(t*.4)*.12,2,dt);headG.rotation.x=damp(headG.rotation.x,.05,2,dt);}
    // اليد اليمنى
    const hr=G.handR;
    if(hr.mode==='follow')hr.pos.lerp(hr.goal,1-Math.exp(-hr.rate*dt));
    const dirR=ik(G.armR,hr,G.shoulderR,-1);
    if(hr.pose==='point'&&hr.lookAt){hr.lookAt.y;vT.copy(hr.lookAt).sub(hr.position);hr.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),vT.normalize()),1-Math.exp(-8*dt));}
    else{const q=new THREE.Quaternion().setFromAxisAngle(Y,root.rotation.y);hr.quaternion.slerp(q,1-Math.exp(-8*dt));}
    // اليد اليسرى مستريحة على الفخذ، أو تُقدّم هدية (give)
    const hl=G.handL;
    const lt=new THREE.Vector3(8.4,hipY*.5+2.2+(1-k)*3,3.2+(k)*1.5);root.localToWorld(lt);
    if(!hl.init){hl.pos.copy(lt);hl.init=true;}
    hl.pos.lerp(hl.give||lt,1-Math.exp(-(hl.give?hl.rate:5)*dt));
    ik(G.armL,hl,G.shoulderL,1);
    if(hl.give){hl.quaternion.slerp(new THREE.Quaternion().setFromAxisAngle(Y,root.rotation.y),1-Math.exp(-8*dt));}
    else hl.quaternion.setFromAxisAngle(Y,root.rotation.y+.3);
    hl.setPose(hl.give?'palm':'fist');
    G.shadow.position.set(root.position.x,.1,root.position.z+(k?-2:0));
  };
  G.setPose=m=>{G.handR.pose=m;G.handR.setPose(m);};
  G.setPose('palm');
  return G;
}
