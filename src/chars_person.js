// الشخصيات البشرية: الطفل (ولد/بنت) + سعيد + عمر — مع وضع الركوب (سكيتبورد / زلاجات)
import*as THREE from'three';
import{clamp,lerp}from'./util.js';

const lam=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});
const mesh=(geo,mat,x=0,y=0,z=0,p)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);p&&p.add(m);return m;};
const sph=(r,mat,x,y,z,p,sx=1,sy=1,sz=1)=>{const m=mesh(new THREE.SphereGeometry(r,14,10),mat,x,y,z,p);m.scale.set(sx,sy,sz);return m;};

export function makePerson(o={}){
  const P={};const root=new THREE.Group();P.root=root;const body=new THREE.Group();root.add(body);P.body=body;
  const skin=lam(o.skin??0xf0c29a),shirt=lam(o.shirt??0x2f8de0),pants=lam(o.pants??0x34428a),boot=lam(0x5a3a22),hat=lam(o.hat??0xffcb1f),dark=lam(0x1b1b1b);
  P.mat={skin,shirt,pants,boot,hat,dark};
  const torso=mesh(new THREE.CapsuleGeometry(.3,.38,4,10),shirt,0,.98,0,body);P.torso=torso;
  if(o.vest){const v=mesh(new THREE.CapsuleGeometry(.325,.3,4,10),lam(o.vest),0,1.0,.005,body);v.scale.set(1.02,1,1.04);for(const x of[-.14,.14]){mesh(new THREE.BoxGeometry(.07,.5,.02),lam(0xf2f2f2),x,1.02,.3,body);}}
  const head=new THREE.Group();head.position.y=1.58;body.add(head);P.head=head;
  sph(.35,skin,0,0,0,head);
  P.eyes=[sph(.055,dark,-.125,.02,.31,head),sph(.055,dark,.125,.02,.31,head)];
  sph(.018,lam(0xffffff),-.11,.045,.355,head);sph(.018,lam(0xffffff),.14,.045,.355,head);
  const mouth=mesh(new THREE.TorusGeometry(.08,.016,6,10,Math.PI),dark,0,-.11,.325,head);mouth.rotation.z=Math.PI;
  sph(.04,lam(0xe89a8e),-.2,-.06,.28,head,1,.7,.5);sph(.04,lam(0xe89a8e),.2,-.06,.28,head,1,.7,.5);
  if(o.beard){const b=sph(.3,lam(o.beardColor??0x6a5a4a),0,-.17,.12,head,1,.85,.9);b.position.z=.1;}
  if(o.glasses){for(const x of[-.13,.13]){mesh(new THREE.TorusGeometry(.11,.017,6,14),lam(0x222222),x,.03,.33,head);}mesh(new THREE.BoxGeometry(.1,.015,.015),dark,0,.04,.34,head);}
  // القبعة (مجموعة واحدة لسهولة إخفائها)
  const hatG=new THREE.Group();head.add(hatG);P.hatG=hatG;
  if(o.cap==='hard'||o.cap===undefined){
    mesh(new THREE.SphereGeometry(.385,14,8,0,Math.PI*2,0,Math.PI/2),hat,0,.04,0,hatG);
    mesh(new THREE.CylinderGeometry(.44,.44,.05,14),hat,0,.04,.04,hatG);
    mesh(new THREE.BoxGeometry(.06,.05,.74),lam(o.hat2??o.hat??0xffcb1f),0,.42,0,hatG);
    const lamp=mesh(new THREE.CylinderGeometry(.09,.1,.1,8),lam(0x444444),0,.2,.38,hatG);lamp.rotation.x=Math.PI/2;
    const bulb=sph(.075,new THREE.MeshBasicMaterial({color:0xfff6c8}),0,.2,.45,hatG);P.bulb=bulb;
  }
  // شعر البنت
  const hairG=new THREE.Group();head.add(hairG);P.hairG=hairG;
  if(o.girl){
    const hc=lam(o.hair??0x4a2616);P.mat.hair=hc;
    sph(.385,hc,0,.0,-.1,hairG,1,1.02,.92);
    sph(.2,hc,0,.2,.2,hairG,1.7,.4,.7);
    const bowC=lam(0xff4f9a);
    for(const sx of[-1,1]){
      sph(.13,hc,sx*.4,-.02,-.05,hairG);sph(.12,hc,sx*.46,-.22,-.08,hairG);sph(.1,hc,sx*.5,-.4,-.1,hairG,1,1.3,1);
      const b1=mesh(new THREE.ConeGeometry(.09,.16,8),bowC,sx*.4,.1,.0,hairG);b1.rotation.z=sx*-1.35;b1.position.x=sx*.47;
      const b2=mesh(new THREE.ConeGeometry(.09,.16,8),bowC,sx*.4,.1,.0,hairG);b2.rotation.z=sx*1.35;b2.position.x=sx*.33;
      sph(.045,bowC,sx*.4,.1,0,hairG);
    }
    for(const x of[-.125,.125]){const l=mesh(new THREE.BoxGeometry(.1,.014,.014),dark,x+(x>0?.03:-.03),.095,.335,head);l.rotation.z=x>0?.5:-.5;}
  }
  // ظهر
  P.pack=null;
  if(o.pack!==false)P.pack=mesh(new THREE.BoxGeometry(.5,.55,.22),lam(o.packColor??0xe0702a),0,1.0,-.33,body);
  // أطراف
  P.hands=[];P.boots=[];P.armMeshes=[];
  const mkArm=sx=>{const g=new THREE.Group();g.position.set(sx*.4,1.22,0);body.add(g);P.armMeshes.push(mesh(new THREE.CapsuleGeometry(.09,.4,3,8),shirt,0,-.28,0,g));P.hands.push(sph(.095,skin,0,-.62,0,g));return g;};
  const mkLeg=sx=>{const g=new THREE.Group();g.position.set(sx*.15,.66,0);body.add(g);mesh(new THREE.CapsuleGeometry(.115,.28,3,8),pants,0,-.24,0,g);P.boots.push(mesh(new THREE.BoxGeometry(.24,.17,.36),boot,0,-.56,.05,g));return g;};
  P.armL=mkArm(-1);P.armR=mkArm(1);P.legL=mkLeg(-1);P.legR=mkLeg(1);
  // أدوات
  if(o.tool){const t=new THREE.Group();t.position.set(0,-.62,.05);P.armR.add(t);P.tool=t;
    if(o.tool==='pick'){const h=mesh(new THREE.CylinderGeometry(.04,.04,1.1,6),lam(0x6a4526),0,0,.3,t);h.rotation.x=Math.PI/2;const hd=mesh(new THREE.BoxGeometry(.08,.12,.9),lam(0x8d9099),0,0,.82,t);hd.rotation.x=0;const pk=mesh(new THREE.ConeGeometry(.07,.4,5),lam(0x8d9099),0,.0,1.3,t);pk.rotation.x=Math.PI/2;}
    if(o.tool==='hammer'){const h=mesh(new THREE.CylinderGeometry(.04,.04,.8,6),lam(0x6a4526),0,0,.25,t);h.rotation.x=Math.PI/2;mesh(new THREE.BoxGeometry(.2,.2,.38),lam(0x77808c),0,0,.68,t);}
  }
  if(o.belt){mesh(new THREE.CylinderGeometry(.33,.33,.1,10),lam(0x4a2f1a),0,.74,0,body);for(const x of[-.2,.2])mesh(new THREE.BoxGeometry(.1,.2,.08),lam(0xcfa24a),x,.68,.28,body);}
  if(o.scale)root.scale.setScalar(o.scale);
  P.phase=0;P.t=0;P.act=null;P.speed=0;
  P.lift=0;P.liftT=0;P.ride=null;P.wheels=[];P.board=null;P.skates=[];P.rideAccent=0xff7a29;P.lean=0;P.curl=0;
  // ====== الركوب ======
  const boardMats={deck:new THREE.MeshLambertMaterial({color:0xff7a29}),grip:new THREE.MeshLambertMaterial({color:0x2a2a30}),metal:new THREE.MeshLambertMaterial({color:0xb9bec9}),wheel:new THREE.MeshLambertMaterial({color:0xf4f4f4})};
  const wheelGeo=new THREE.CylinderGeometry(.1,.1,.08,12);wheelGeo.rotateZ(Math.PI/2);
  P.clearRide=()=>{
    if(P.board){root.remove(P.board);P.board=null;}
    for(const s of P.skates)s.parent&&s.parent.remove(s);P.skates=[];P.wheels=[];P.ride=null;P.liftT=0;
  };
  P.setRide=(kind)=>{
    P.clearRide();if(!kind)return;P.ride=kind;
    if(kind==='board'){
      const b=new THREE.Group();root.add(b);P.board=b;
      const deck=mesh(new THREE.BoxGeometry(.5,.06,1.35),boardMats.deck,0,.2,0,b);P.deck=deck;
      mesh(new THREE.BoxGeometry(.46,.012,1.3),boardMats.grip,0,.232,0,b);
      for(const s of[-1,1]){const k=mesh(new THREE.BoxGeometry(.5,.06,.3),boardMats.deck,0,.24,s*.78,b);k.rotation.x=s*.38;
        for(const sx of[-1,1]){const w=mesh(wheelGeo,boardMats.wheel,sx*.23,.1,s*.46,b);P.wheels.push(w);}
        mesh(new THREE.BoxGeometry(.4,.04,.08),boardMats.metal,0,.15,s*.46,b);}
      P.liftT=.2;
    }else{
      for(const leg of[P.legL,P.legR]){
        const g=new THREE.Group();g.position.set(0,-.645,.05);leg.add(g);P.skates.push(g);
        mesh(new THREE.BoxGeometry(.2,.03,.4),boardMats.deck,0,0,0,g);
        for(const z of[-.14,.14]){mesh(new THREE.BoxGeometry(.14,.05,.04),boardMats.metal,0,-.035,z,g);for(const sx of[-1,1]){const w=mesh(wheelGeo,boardMats.wheel,sx*.095,-.075,z,g);w.scale.set(.6,.62,.62);P.wheels.push(w);}}
        mesh(new THREE.BoxGeometry(.07,.03,.06),lam(0xffffff),0,.03,.2,g);
      }
      P.liftT=.14;
    }
    P.setRideColor(P.rideAccent);
  };
  P.setRideColor=(c)=>{P.rideAccent=c;boardMats.deck.color.set(c);};
  P.boardMats=boardMats;
  P.update=(dt,speed=0)=>{
    P.t+=dt;P.speed=speed;
    const sw=clamp(speed/2.2,0,1);const rid=P.ride;
    P.lift+=(P.liftT-P.lift)*(1-Math.exp(-10*dt));
    P.phase+=dt*(rid==='skates'?3.4:(4+speed*1.5))*(speed>.05?1:0);
    let s=Math.sin(P.phase)*.85*sw;
    const rs=clamp(speed/7,0,1);
    if(rid==='board'){P.legL.rotation.x=.3+Math.sin(P.t*3)*.015;P.legR.rotation.x=-.26;}
    else if(rid==='skates'){const g=Math.sin(P.phase)*.5*rs;P.legL.rotation.x=.12+g;P.legR.rotation.x=.12-g;}
    else{P.legL.rotation.x=s;P.legR.rotation.x=-s;}
    if(!P.act){
      if(rid){P.armL.rotation.x=-.25+Math.sin(P.t*2.2)*.05;P.armR.rotation.x=-.2+Math.sin(P.t*2.2+1)*.05;P.armL.rotation.z=-(.25+.55*rs);P.armR.rotation.z=.25+.55*rs;}
      else{P.armL.rotation.x=-s*.8;P.armR.rotation.x=s*.8;P.armL.rotation.z=0;P.armR.rotation.z=0;}
    }
    const bob=rid?Math.sin(P.t*2)*.008+rs*Math.sin(P.t*9)*.006:Math.abs(Math.sin(P.phase))*.06*sw+Math.sin(P.t*2)*.008*(1-sw);
    body.position.y=P.lift+bob;
    P.lean+=((rid?.2*rs:0)-P.lean)*(1-Math.exp(-6*dt));body.rotation.x=P.lean;
    head.rotation.z=Math.sin(P.t*.9)*.03;
    for(const w of P.wheels)w.rotation.x-=speed*dt/.1;
    if(P.board)P.board.rotation.z=Math.sin(P.t*2.3)*.02*rs;
    if(P.act==='mine'){const k=Math.sin(P.actT=(P.actT||0)+dt*7);P.armR.rotation.x=-2.2+Math.max(0,k)*1.9;P.armL.rotation.x=-1.2+Math.max(0,k)*.9;P.armR.rotation.z=-.1;}
    else if(P.act==='hammer'){const k=Math.sin(P.actT=(P.actT||0)+dt*9);P.armR.rotation.x=-1.6+Math.max(0,k)*1.3;P.armL.rotation.x=-.7;}
    else if(P.act==='wave'){P.armR.rotation.x=-2.6;P.armR.rotation.z=-.3+Math.sin(P.t*8)*.35;}
    else if(P.act==='cheer'){P.armL.rotation.x=-2.8;P.armR.rotation.x=-2.8;P.armL.rotation.z=-.15;P.armR.rotation.z=.15;body.position.y+=Math.abs(Math.sin(P.t*8))*.18;}
    if(P.cost&&P.cost.upd)P.cost.upd(dt);
  };
  P.setAct=a=>{P.act=a;P.actT=0;if(!a){P.armR.rotation.z=0;}};
  return P;
}
export const makeChild=(gender='boy')=>gender==='girl'
  ?makePerson({girl:true,skin:0xf4c9a4,shirt:0xe85a9b,pants:0x6a3fa0,hat:0xff8fc0,hat2:0xff6fa8,hair:0x4a2616,packColor:0x9a5ad8})
  :makePerson({skin:0xf0c29a,shirt:0x2f9be8,pants:0x34428a,hat:0xffcb1f});
export const makeSaeed=()=>makePerson({scale:1.55,skin:0xd9a47a,shirt:0x7a4f2d,vest:0xff8a1a,pants:0x4b4540,hat:0xffcb1f,beard:true,beardColor:0x4a3a2c,tool:'pick',packColor:0x6a4526,belt:true});
export const makeOmar=()=>makePerson({scale:1.55,skin:0xe3b48c,shirt:0xf0f0f0,pants:0x2a5fae,hat:0xf6f6f6,hat2:0xe8e8e8,glasses:true,tool:'hammer',packColor:0x2a5fae,belt:true});

// مجسّم السكيتبورد/الزلاجات مستقلاً (يُقدَّم من يد العملاق)
export function makeRideProp(kind,color=0xff7a29){
  const g=new THREE.Group();const deck=lam(color),grip=lam(0x2a2a30),wh=lam(0xf4f4f4),metal=lam(0xb9bec9);
  const wg=new THREE.CylinderGeometry(.1,.1,.08,12);wg.rotateZ(Math.PI/2);
  if(kind==='board'){
    mesh(new THREE.BoxGeometry(.5,.06,1.35),deck,0,0,0,g);mesh(new THREE.BoxGeometry(.46,.012,1.3),grip,0,.032,0,g);
    for(const s of[-1,1]){const k=mesh(new THREE.BoxGeometry(.5,.06,.3),deck,0,.04,s*.78,g);k.rotation.x=s*.38;for(const sx of[-1,1])mesh(wg,wh,sx*.23,-.1,s*.46,g);mesh(new THREE.BoxGeometry(.4,.04,.08),metal,0,-.05,s*.46,g);}
  }else{
    for(const sx of[-1,1]){const s=new THREE.Group();s.position.set(sx*.3,0,0);g.add(s);
      mesh(new THREE.BoxGeometry(.24,.2,.42),lam(0xffffff),0,.12,0,s);mesh(new THREE.BoxGeometry(.2,.03,.4),deck,0,0,0,s);
      for(const z of[-.14,.14])for(const x of[-1,1]){const w=mesh(wg,wh,x*.095,-.06,z,s);w.scale.set(.6,.62,.62);}}
  }
  return g;
}
