import*as THREE from'three';
import{clamp,lerp,damp,ease,angDiff,tween,sleep,updateTweens,flushTweens,flushAudioWaiters}from'./util.js';
import{S,loadSettings,saveSettings,getNumbers,COSTUME_IDS}from'./settings.js';
import{words,digits,lettersOf}from'./numbers.js';
import * as snd from'./sound.js';
import{buildWorld,LAYOUT,WALK,inWalk,groundY}from'./world.js';
import{makeChild,makeSaeed,makeOmar,makeGiant}from'./chars.js';
import{makeRideProp}from'./chars_person.js';
import{COSTUMES,costumeById,setCostume,clearCostume,burstFx,updateFx}from'./costumes.js';

const $=id=>document.getElementById(id);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const SKIP=Symbol('skip');
loadSettings();

// ================= المشهد =================
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
const mobile=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1.6:2));
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(60,1,.1,400);
const cam={pos:V(0,10,0),look:V(0,10,-50),fov:60,mode:'manual',shake:0};
function resize(){const vv=window.visualViewport;const w=Math.round(vv?vv.width:innerWidth),h=Math.round(vv?vv.height:innerHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();document.documentElement.style.setProperty('--vh',h*.01+'px');document.body.classList.toggle('land',w>h);document.body.classList.toggle('short',h<520);}
addEventListener('resize',resize);addEventListener('orientationchange',()=>{resize();setTimeout(resize,250);setTimeout(resize,700);});if(window.visualViewport)visualViewport.addEventListener('resize',resize);document.addEventListener('fullscreenchange',()=>setTimeout(resize,150));resize();

const st={mode:'loading',heading:0,camYaw:0,ctrlYaw:0,zone:'path',nums:[],need:0,stage:0,letters:[],introDone:false,armed:false,carried:false,busy:false,skipped:false,paused:false,door:null,talk:null,prevZ:0,placed:0,powerIdx:0,bag:[],prevId:null,prevYaw:0,propHold:false,prop:null};
let W,giant,child,saeed,omar,player;
const joy={x:0,y:0,active:false};
const keys={};

// ================= ملء الشاشة =================
const fsApi=()=>{const e=document.documentElement;return e.requestFullscreen||e.webkitRequestFullscreen||null;};
const isFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function goFullscreen(){try{const f=fsApi();if(f&&!isFS()){const r=f.call(document.documentElement);if(r&&r.catch)r.catch(()=>{});}}catch(e){}try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock();}catch(e){}}
function toggleFS(){if(isFS()){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document);}catch(e){}}else goFullscreen();}
document.querySelectorAll('.fsBtn').forEach(b=>{if(!fsApi())b.classList.add('nofs');b.addEventListener('click',e=>{e.stopPropagation();toggleFS();});});
let fsOnce=false;addEventListener('pointerdown',()=>{if(!fsOnce&&S.autoFS){fsOnce=true;goFullscreen();}},{capture:true});

// ================= واجهة مساعدة =================
function hint(t,sec=0){const h=$('hint');if(!t){h.classList.add('hide');return;}h.textContent=t;h.classList.remove('hide');h.style.opacity=1;if(sec)setTimeout(()=>{if(h.textContent===t)h.style.opacity=0;},sec*1000);}
const show=(id,v=true)=>$(id).classList.toggle('hide',!v);
function fade(to,dur=.8){const f=$('fade');f.style.transition=`opacity ${dur}s`;f.style.opacity=to;return new Promise(r=>setTimeout(r,dur*1000));}
function typeInto(el,text,dur){return tween(Math.max(.2,dur),k=>{el.textContent=text.slice(0,Math.ceil(text.length*k));},ease.linear);}
async function sub(text,dur){const s=$('sub');s.classList.remove('hide');s.textContent='';await typeInto(s,text,dur);}
const subOff=()=>$('sub').classList.add('hide');
function drawAvatar(who){
  const c=$('dAv'),g=c.getContext('2d');g.clearRect(0,0,128,128);
  const bg={giant:'#5b6b58',saeed:'#7a4f2d',omar:'#2a5fae'}[who];g.fillStyle=bg;g.fillRect(0,0,128,128);
  if(who==='giant'){g.fillStyle='#948b7b';g.beginPath();g.ellipse(64,70,48,50,0,0,7);g.fill();g.fillStyle='#66a043';for(let i=0;i<7;i++){g.beginPath();g.moveTo(22+i*14,34);g.lineTo(28+i*14,6+(i%2)*8);g.lineTo(36+i*14,34);g.fill();}
    g.fillStyle='#ffe9a8';for(const x of[44,84]){g.beginPath();g.arc(x,62,12,0,7);g.fill();}g.fillStyle='#ffa31f';for(const x of[44,84]){g.beginPath();g.arc(x,63,7,0,7);g.fill();}g.fillStyle='#111';for(const x of[44,84]){g.beginPath();g.arc(x,64,3.5,0,7);g.fill();}
    g.fillStyle='#756d5f';g.fillRect(30,42,28,7);g.fillRect(70,42,28,7);g.fillStyle='#14110e';g.beginPath();g.ellipse(64,96,18,8,0,0,Math.PI);g.fill();g.fillStyle='#66a043';g.fillRect(40,106,48,12);}
  else{g.fillStyle=who==='saeed'?'#d9a47a':'#e3b48c';g.beginPath();g.arc(64,72,40,0,7);g.fill();
    g.fillStyle=who==='saeed'?'#ffcb1f':'#f6f6f6';g.beginPath();g.arc(64,56,44,Math.PI,0);g.fill();g.fillRect(16,54,96,9);
    g.fillStyle='#fff6c8';g.beginPath();g.arc(64,44,8,0,7);g.fill();
    g.fillStyle='#111';for(const x of[48,80]){g.beginPath();g.arc(x,76,5,0,7);g.fill();}
    if(who==='saeed'){g.fillStyle='#4a3a2c';g.beginPath();g.ellipse(64,104,32,22,0,0,Math.PI);g.fill();}
    else{g.strokeStyle='#222';g.lineWidth=3;for(const x of[48,80]){g.beginPath();g.arc(x,76,11,0,7);g.stroke();}}
    g.strokeStyle='#5a2a20';g.lineWidth=3;g.beginPath();g.arc(64,92,10,.2,Math.PI-.2);g.stroke();}
}
const NAMES={giant:'حَجْران',saeed:'المُعَدِّن سعيد',omar:'المهندس عمر'};
async function say(who,text,opts,auto=0,clip=null){
  opts=opts||[{label:'حسناً',v:'ok'}];
  drawAvatar(who);$('dName').textContent=NAMES[who];$('dOpts').innerHTML='';$('dText').textContent='';show('dialog');
  let dur=Math.min(3.2,.5+text.length*.03);
  if(clip&&snd.hasVoice(clip)){snd.playVoice(clip);dur=Math.max(.8,snd.voiceLen(clip)-.25);}
  await typeInto($('dText'),text,dur);
  if(auto){await sleep(auto);show('dialog',false);return'ok';}
  return new Promise(res=>{opts.forEach(o=>{const b=document.createElement('button');b.className='big '+(o.cls||'');b.textContent=o.label;b.onclick=()=>{snd.tap();show('dialog',false);res(o.v);};$('dOpts').appendChild(b);});});
}
function renderInv(){
  const inv=$('inv');inv.innerHTML='';const lg=S.lang;
  if(st.stage===1){st.letters.forEach(l=>{const d=document.createElement('div');d.className='slot';d.textContent=l.ch;if(l.n>1){const b=document.createElement('b');b.textContent='x'+l.n;d.appendChild(b);}inv.appendChild(d);});}
  else if(st.stage===2){const d=document.createElement('div');d.className='slot num';d.textContent=digits(st.nums[st.need],lg);inv.appendChild(d);}
  $('prog').textContent=`الباب: ${digits(st.placed,lg)} / ${digits(st.nums.length,lg)}`;
}
const curNum=()=>st.nums[st.need];

// ================= الكاميرا =================
const tmpV=V(0,0,0);
function followRig(dt){
  st.camYaw+=angDiff(st.camYaw,st.heading)*(1-Math.exp(-3*dt));
  const f=V(Math.sin(st.camYaw),0,Math.cos(st.camYaw));
  const z=st.zone,r=child.ride?1.6:0,dist=(z==='chamber'?11:9)+r,h=(z==='chamber'?6.5:5)+r*.3;
  const p=player.root.position;
  const dp=V(p.x,p.y,p.z).addScaledVector(f,-dist);dp.y+=h;
  const dl=V(p.x,p.y+1.3,p.z).addScaledVector(f,4+r);
  cam.pos.lerp(dp,1-Math.exp(-(child.ride?8:6)*dt));cam.look.lerp(dl,1-Math.exp(-8*dt));
}
async function camTo(pos,look,dur=1.5,fov=60,e=ease.inOut){
  cam.mode='manual';const p0=cam.pos.clone(),l0=cam.look.clone(),f0=cam.fov;
  await tween(dur,k=>{cam.pos.lerpVectors(p0,pos,k);cam.look.lerpVectors(l0,look,k);cam.fov=lerp(f0,fov,k);},e);
}
function camFollow(){cam.mode=followRig;cam.fov=lerp(cam.fov,60,1);}
function shake(a=1){cam.shake=Math.max(cam.shake,a);}

// ================= اللاعب والحركة =================
const baseSpeed=()=>child.ride?14.5:6.8;
function zoneOf(p){if(p.x<-16)return'mine';if(p.x>16)return'work';if(p.z>=92)return'hub';if(p.z<-12)return'chamber';return'path';}
function moveFree(dt){
  let sx=joy.x,sy=joy.y;
  if(keys.ArrowLeft||keys.a)sx-=1;if(keys.ArrowRight||keys.d)sx+=1;if(keys.ArrowUp||keys.w)sy+=1;if(keys.ArrowDown||keys.s)sy-=1;
  const mag=Math.min(1,Math.hypot(sx,sy));
  if(mag<.08){st.ctrlYaw=st.camYaw;child.mv=damp(child.mv||0,0,child.ride?3:30,dt);if(child.mv<.2)child.mv=0;return;}
  const fx=Math.sin(st.ctrlYaw),fz=Math.cos(st.ctrlYaw);const rx=-fz,rz=fx;
  let dx=fx*sy+rx*sx,dz=fz*sy+rz*sx;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  const sp=baseSpeed()*mag,p=player.root.position;
  let nx=p.x+dx*sp*dt,nz=p.z+dz*sp*dt;
  if(!inWalk(nx,nz,.5)){if(inWalk(nx,p.z,.5))nz=p.z;else if(inWalk(p.x,nz,.5))nx=p.x;else{nx=p.x;nz=p.z;}}
  const moved=Math.hypot(nx-p.x,nz-p.z)/dt;p.x=nx;p.z=nz;
  child.mv=moved;
  if(moved>.3){const ta=Math.atan2(dx,dz);child.root.rotation.y+=angDiff(child.root.rotation.y,ta)*(1-Math.exp(-14*dt));}
}
let stepT=0;
async function walkPath(person,pts,speed=7){
  person.mv=speed;
  for(const q of pts){const p0=person.root.position.clone();const len=Math.hypot(q.x-p0.x,q.z-p0.z);if(len<.01)continue;
    const ang=Math.atan2(q.x-p0.x,q.z-p0.z);person.root.rotation.y=ang;
    await tween(len/speed,k=>{person.root.position.x=lerp(p0.x,q.x,k);person.root.position.z=lerp(p0.z,q.z,k);},ease.linear);}
  person.mv=0;
}
const faceTo=(person,x,z)=>{person.root.rotation.y=Math.atan2(x-person.root.position.x,z-person.root.position.z);};

// ================= الطفل: ولد/بنت، ركوب، أزياء =================
const rideKind=()=>S.gender==='girl'?'skates':'board';
function spawnChild(g){
  const old=child;let pos=V(0,0,-30),ry=0;
  if(old){pos=old.root.position.clone();ry=old.root.rotation.y;clearCostume(old);scene.remove(old.root);}
  child=makeChild(g);child.gender=g;child.mv=0;child.root.position.copy(pos);child.root.rotation.y=ry;scene.add(child.root);
  if(player)player.root=child.root;
  return child;
}
function dropProp(){if(st.prop){scene.remove(st.prop);st.prop=null;}st.propHold=false;giant&&(giant.handL.give=null);}
function grantRide(){dropProp();child.setRide(rideKind());}
async function giveSkate(){
  const kind=rideKind();const prop=makeRideProp(kind,0xff7a29);prop.scale.setScalar(2.4);scene.add(prop);st.prop=prop;
  const hl=giant.handL;const c=player.root.position;
  hl.rate=3.2;hl.give=V(c.x-3,c.y+1.6,c.z+4);st.propHold=true;
  await sleep(1.5);if(st.skipped||st.prop!==prop)return;
  snd.gift();snd.sparkle();
  st.propHold=false;const p0=prop.position.clone();const s0=prop.scale.x;
  await tween(.8,k=>{const e=player.root.position;prop.position.set(lerp(p0.x,e.x,k),lerp(p0.y,e.y+.05,k)+Math.sin(k*Math.PI)*1.4,lerp(p0.z,e.z,k));prop.scale.setScalar(lerp(s0,1,k));prop.rotation.y+=.2;},ease.inOut);
  if(st.skipped||st.prop!==prop)return;
  grantRide();burstFx(scene,V(c.x,c.y+.5,c.z),0xffd04a,36);snd.sparkle();
}

// ================= العملاق: حركات =================
const READY=V(LAYOUT.handSpot.x,.95,LAYOUT.handSpot.z);
const gTween=(obj,key,to,dur,e=ease.inOut)=>{const f=obj[key];return tween(dur,k=>{obj[key]=lerp(f,to,k);},e);};
const giantYaw=(to,dur)=>{const f=giant.root.rotation.y;return tween(dur,k=>{giant.root.rotation.y=lerp(f,to,k);},ease.inOut);};
const gZ=(to,dur)=>{const f=giant.root.position.z;return tween(dur,k=>{giant.root.position.z=lerp(f,to,k);},ease.inOut);};
function slotHand(i){const p=W.door.slotPos(i);return V(p.x+1.9,p.y-1.75,-70.6);}
function giantRest(){giant.handR.mode='follow';giant.handR.rate=4;giant.setPose('fist');giant.handR.goal.set(-9.5,9,LAYOUT.giantZ+5);giant.handR.lookAt=null;}
function setCarried(v){st.carried=v;if(v){player.root.position.y=0;}}
async function giantOpenHandTo(pos,dur){giant.setPose('palm');await giant.tweenHand(pos,dur);}
async function lowerChild(){
  hide2D();
  await Promise.all([giantYaw(0,2.4),gZ(LAYOUT.giantZ,2.4),gTween(giant,'kneel',1,2.4),gTween(giant,'lean',.1,2.4),giant.tweenHand(READY.clone().add(V(0,.0,0)),2.4)]);
  snd.thud(.5);shake(.4);
  setCarried(false);player.root.position.set(0,0,-41);child.root.rotation.y=0;
  await walkPath(child,[V(0,0,-33)],child.ride?6:4);
}
function hide2D(){show('doorui',false);}

// ================= اختيار رقم على الباب =================
function doorCam(dt){
  const D=W.door;const i=D.cursor>=0?D.cursor:0;const p=D.numbers?D.slotPos(i):V(0,22,-73);
  const asp=camera.aspect,back=asp<1?13:11;const small=D.gw&&D.gw<=12&&D.gh<=14;
  const fx=small?0:p.x,fy=small?LAYOUT.panelY:p.y;
  const bk=small?15:back;
  cam.pos.lerp(V(fx+.8,fy+(small?3:5.2),-73+bk),1-Math.exp(-4*dt));cam.look.lerp(V(fx+.4,fy-.2,-73),1-Math.exp(-5*dt));cam.fov=damp(cam.fov,asp<1?66:60,3,dt);
}
function doorMove(d){const D=W.door,N=D.numbers.length;doorSet((D.cursor+d+N*50)%N);}
function doorSet(i){const D=W.door;D.setCursor(i);giant.handR.mode==='follow'&&giant.handR.goal.copy(slotHand(i));giant.handR.rate=7;snd.tap();$('hint').textContent='';}
function doorChoose(target){
  const D=W.door,N=D.numbers.length;
  show('doorui');show('hud',true);['joy','inv','talk','arrows','back','pauseBtn'].forEach(x=>show(x,false));show('pauseBtn');show('inv');
  cam.mode=doorCam;st.mode='door';giant.handR.mode='follow';
  let start=N>1?(target+2+Math.floor(Math.random()*3))%N:0;if(start===target&&N>1)start=(target+1)%N;
  D.setCursor(start);giant.handR.goal.copy(slotHand(start));giant.handR.rate=3;
  hint('اسمع الرقم 🔊 ثم اختر مكانه على الباب',0);
  return new Promise(res=>{st.door={target,res};});
}
async function doorConfirm(){
  const d=st.door,D=W.door;if(!d||d.lock)return;
  if(D.cursor===d.target){d.lock=true;D.setCursor(D.cursor,'ok');snd.crystal();hide2D();hint('');st.door=null;st.mode='cinematic';await sleep(.5);d.res(D.cursor);}
  else{D.setCursor(D.cursor,'wrong');snd.wrong();hint('ليس هذا الرقم! اضغط 🔊 واسمع الرقم من جديد');const c=D.cursor;setTimeout(()=>{if(D.cursor===c)D.setCursor(c);},700);}
}
async function listenCurrent(){await snd.speakNumber(curNum());}

// ================= المقطع السينمائي =================
async function intro(){
  const A=async p=>{await p;if(st.skipped)throw SKIP;};
  st.mode='cinematic';st.skipped=false;show('skip');
  try{
    prepGiantStanding();player.root.position.set(0,0,22);child.root.rotation.y=Math.PI;
    const D=W.door;
    cam.mode=dt=>{const p=player.root.position;cam.pos.lerp(V(p.x+3.6,1.5,p.z+4.2),1-Math.exp(-5*dt));cam.look.lerp(V(p.x,1.4,p.z-5),1-Math.exp(-7*dt));};
    cam.pos.set(3.6,1.5,26);cam.look.set(0,1.4,15);cam.fov=62;
    fade(0,1);snd.setZone('chamber');
    await A(walkPath(child,[V(0,0,-12)],10));
    await A(walkPath(child,[V(0,0,-27)],6.5));
    await A(sleep(.25));
    await A(camTo(V(0,1.4,-21.4),V(0,7,-58),1.3,62));
    const v=snd.playVoice('hajran_intro');
    const cues=[];const cue=(t,fn)=>{cues.push(snd.waitAudioTime(t).then(()=>{if(!st.skipped)return fn();}).catch(e=>{if(e!==SKIP)console.error(e);}));};
    giant.lookGoal=V(0,2,-27);
    const sbt=(t,txt,d)=>cue(t,()=>sub(txt,d));
    sbt(0,'أهلاً بالمستكشف الصغير!',1.7);sbt(2.5,'لا تخف،',.4);sbt(3.52,'أنا العملاق الحجري،',1.2);sbt(5.22,'اسمي حَجْران',1);
    sbt(6.92,'أحتاج مساعدتك أيها البطل الشجاع!',2.2);sbt(10.04,'أنا أعيش في هذا الكهف منذ أكثر من ألف عام،',3);
    sbt(13.92,'لم أرَ الشمس أو الشجر،',2);sbt(16.28,'كله بسبب هذا الباب الكبير،',1.5);sbt(18.26,'تعال على يدي أُريك الباب،',1.6);
    sbt(20.54,'انظر،',.3);sbt(21.24,'الباب لا يفتح حتى تكتب فيه كل الأرقام مرتبةً بالشكل الصحيح في مواضعها،',5.4);
    sbt(27.1,'والمشكلة أنني لا أعرف العد!',1.8);sbt(29.82,'لذلك لم أستطع أن أفتحه،',1.4);sbt(31.92,'فأنا أحتاج مساعدتك، ساعدني رجاءً،',2.1);sbt(34.8,'ما هو الرقم الأول الذي ستبدأ به حتى نفتح الباب؟',2.8);
    cue(.2,async()=>{await camTo(V(0,9,-16),V(0,29,-58),4.6,64,ease.inOut);});
    cue(5.3,async()=>{await Promise.all([gTween(giant,'kneel',1,1.5,ease.in),gTween(giant,'lean',.12,1.5)]);snd.thud();shake(1);snd.dust();});
    cue(7.6,async()=>{await camTo(V(-7,6,-24),V(0,19,-58),3,60);});
    cue(13.9,()=>{giant.lookGoal=V(0,60,-50);giant.brow=-.5;});
    cue(15.9,async()=>{giant.brow=0;giant.lookGoal=V(0,26,-40);giant.setPose('point');giant.handR.rate=3.5;giant.handR.lookAt=V(0,24,-71);giant.handR.goal.set(-2,26,-75);camTo(V(-22,17,-26),V(0,24,-64),2,58);});
    cue(18.2,async()=>{giant.lookGoal=V(0,2,-27);giant.handR.lookAt=null;giant.setPose('palm');giant.handR.rate=3;giant.handR.goal.copy(READY);camTo(V(5,3.2,-22),V(0,8,-48),1.6,62);
      await walkPath(child,[V(0,0,-41)],5.6);});
    cue(20.5,async()=>{
      setCarried(true);giant.handR.mode='tween';const h=giant.handR;const to=slotHand(Math.min(W.door.numbers.length-1,2));
      snd.rumble(3,.6);
      const p0=h.pos.clone();
      await Promise.all([giantYaw(Math.PI,3.6),gZ(-52,3.6),gTween(giant,'kneel',.5,3.6),gTween(giant,'lean',.22,3.6),tween(3.6,k=>{h.pos.lerpVectors(p0,to,k);},ease.inOut)]);
      h.goal.copy(to);h.mode='follow';
      W.door.setCursor(-1);cam.mode=doorCam;});
    cue(27.3,()=>{giant.brow=.8;});cue(29.9,()=>{giant.brow=-.4;});cue(31.9,()=>{giant.brow=0;});
    // حجران يعطي الطفل السكيتبورد (أو الزلاجات للبنت) قبل أن يطلب منه اختيار الرقم الأول
    cue(31.7,()=>giveSkate());
    await A(snd.waitAudioTime(37.7));
    await A(sleep(.2));
  }catch(e){if(e!==SKIP)throw e;return endIntroSkipped();}
  subOff();show('skip',false);
  giant.lookGoal=null;
  await firstChoose();
}
async function firstChoose(){
  const D=W.door;
  if(!st.carried){setCarried(true);}
  if(!child.ride)grantRide();
  giant.lookGoal=V(0,24,-60);
  const idx=await doorChoose(0);
  giant.brow=.8;
  const first=st.nums[0];
  if(first===1&&snd.hasVoice('hajran_correct_first')){
    const v=snd.playVoice('hajran_correct_first');
    sub(`أحسنت أيها العبقري، أول رقم هو ${words(1,'ar')} أو one لم أكن أعرف ذلك!`,5.4);
    await sleep(7.4);
  }else{
    const v1=snd.playVoice('hajran_correct_first',{offset:0,dur:1.95});sub('أحسنت أيها العبقري!',1.6);await sleep(2.1);
    const txt=S.lang==='ar'?`أول رقم هو ${words(first,'ar')}`:`The first number is ${words(first,'en')}`;sub(txt,1.4);await snd.speakText(txt);
    snd.playVoice('hajran_correct_first',{offset:5.3,dur:1.3});sub('لم أكن أعرف ذلك!',1.2);await sleep(1.5);
  }
  giant.brow=0;
  const lowerP=lowerChild();
  if(snd.hasVoice('giant_lowering')){snd.playVoice('giant_lowering');}
  sub('هيا يا بطل! اذهب إلى المنجم وخذ الحروف من سعيد، ثم إلى المهندس عمر ليبني الرقم.',4.5);
  await lowerP;await sleep(1.2);subOff();
  startFree();
}
function endIntroSkipped(){
  subOff();show('skip',false);snd.stopSpeech();
  prepGiantStanding();giant.kneel=1;giant.lean=.1;giant.root.rotation.y=0;giant.root.position.z=LAYOUT.giantZ;giantRest();giant.handR.goal.copy(READY);giant.handR.pos.copy(READY);giant.setPose('palm');
  setCarried(false);player.root.position.set(0,0,-33);child.root.rotation.y=0;child.mv=0;st.skipped=false;grantRide();startFree();
}
function prepGiantStanding(){giant.kneel=0;giant.lean=.1;giant.root.rotation.y=0;giant.root.position.set(0,0,LAYOUT.giantZ);giantRest();giant.handR.pos.copy(giant.handR.goal);giant.lookGoal=null;}

// ================= اللعب الحر =================
function startFree(){
  st.mode='free';st.heading=0;st.camYaw=0;st.ctrlYaw=0;st.introDone=true;st.armed=false;st.busy=false;st.zone=zoneOf(player.root.position);st.prevZ=player.root.position.z;
  show('hud');['joy','inv','pauseBtn','prog'].forEach(x=>show(x,true));renderInv();
  giant.lookGoal=null;camFollow();
  hint(st.stage===0&&st.placed===0?'اتبع الطريق إلى المفترق، ثم اختر المنجم أو ورشة الهندسة':'',6);
}
function updateFree(dt){
  moveFree(dt);
  const p=player.root.position,z=zoneOf(p);
  if(!st.busy){
    if(z!==st.zone){st.zone=z;
      if(z==='mine'){st.heading=-Math.PI/2;snd.setZone('mine');}else if(z==='work'){st.heading=Math.PI/2;snd.setZone('work');}else if(z==='hub'){st.heading=0;snd.setZone('tunnel');}else if(z==='chamber')snd.setZone('chamber');else snd.setZone('tunnel');}
    if(st.prevZ>=-12&&p.z<-12&&z==='chamber')st.heading=Math.PI;
    if(st.prevZ<-12&&p.z>=-12)st.heading=0;
    st.prevZ=p.z;
  }
  const zz=st.zone;
  show('arrows',zz==='hub'&&!st.busy);show('back',(zz==='mine'||zz==='work')&&!st.busy);
  const dh=Math.hypot(p.x-READY.x,p.z-READY.z);
  if(dh>7)st.armed=true;
  if(zz==='chamber'&&st.armed&&dh<2.6&&!st.busy){st.armed=false;onHand();}
  let t=null;
  if(!st.busy){
    if(zz==='mine'&&Math.hypot(p.x-saeed.root.position.x,p.z-saeed.root.position.z)<11)t={obj:saeed.root,label:'تكلم مع سعيد',cb:talkSaeed};
    if(zz==='work'&&Math.hypot(p.x-omar.root.position.x,p.z-omar.root.position.z)<11)t={obj:omar.root,label:'تكلم مع عمر',cb:talkOmar};
  }
  st.talk=t;show('talk',!!t);if(t)$('talk').textContent=t.label;
}
async function lockUI(){st.busy=true;st.mode='cinematic';['talk','arrows','back','joy'].forEach(x=>show(x,false));child.mv=0;}
function unlockUI(){st.busy=false;st.mode='free';show('joy');camFollow();st.zone=zoneOf(player.root.position);}
$('talk').onclick=()=>{snd.tap();st.talk&&st.talk.cb();};
$('aMine').onclick=()=>goRoom('mine');$('aWork').onclick=()=>goRoom('work');
$('aGiant').onclick=async()=>{snd.tap();await lockUI();await fade(1,.6);player.root.position.set(0,0,-24);child.root.rotation.y=Math.PI;st.heading=Math.PI;st.camYaw=Math.PI;st.ctrlYaw=Math.PI;st.prevZ=-24;cam.pos.set(0,6.5,-13);snd.setZone('chamber');await sleep(.1);unlockUI();st.zone='chamber';await fade(0,.8);hint('امشِ نحو يد العملاق حجران ✋',5);};
async function goRoom(r){
  snd.tap();await lockUI();const s=r==='mine'?-1:1;
  st.heading=s*Math.PI/2;
  await walkPath(child,[V(s*16,0,108),V(s*(r==='mine'?66:62),0,108)],child.ride?20:10);
  st.zone=r;snd.setZone(r);unlockUI();
  hint(r==='mine'?'اقترب من سعيد وتكلم معه':'اقترب من عمر وتكلم معه',5);
}
$('back').onclick=async()=>{snd.tap();await lockUI();const s=st.zone==='mine'?-1:1;st.heading=0;await walkPath(child,[V(player.root.position.x,0,108),V(s*18,0,108),V(0,0,104)],child.ride?22:12);st.zone='hub';unlockUI();};

// ---- العملاق (حلقة اللعب) ----
const PRAISE=[
 'إنك تعرف العد بشكل بارع جداً! أحسنت','لقد أبهرتني بمهاراتك، استمر!','ممتاز أحسنت هذا هو الرقم الصحيح!','رائع سنفتح الباب وأخيراً!..','يا لك من رائع! استمر هكذا حتى يفتح الباب!','أنت حقاً مستكشف مميز وبارع!',
 'يا سلام! أنت تتقدم بسرعة مذهلة!','أحسنت! لقد اقتربنا من هدفنا!','عبقري صغير! لقد أتقنت هذا الرقم!','مذهل! لم أتوقع أن تكون بهذه البراعة!','عمل رائع! هيا بنا إلى الرقم التالي!','أنت تبلي بلاءً حسناً، واصل التقدم!','رائع! كل رقم يقربنا أكثر من فتح الباب!',
 'يا لها من مهارة! أنت تتعلم بسرعة!','أحسنت الاختيار! لقد وضعت الحرف في مكانه الصحيح!','نحن فريق رائع! لنكمل المغامرة!','أنت بطل حقيقي! لا تتوقف الآن!','مذهل! لقد أصبحت خبيراً في الأرقام!','خطوة أخرى ونحقق حلمنا!','أنا فخور بك أيها المستكشف الشجاع!'];
const POWER_TEXT='أيها المستكشف الصغير.. أنت بطل حقاً! لقد صدمتني مهاراتك! تستحق قوة تليق بك! تفضل!!';
function nextPraise(){if(!st.bag.length){st.bag=[...Array(20).keys()].map(i=>i+1).sort(()=>Math.random()-.5);}return st.bag.pop();}
function powerDue(){const N=st.nums.length;return N<3?st.placed===1:st.placed%3===0;}
function nextCostume(){const list=COSTUME_IDS.filter(c=>S.costumes.includes(c));const id=list[st.powerIdx%list.length];st.powerIdx++;return id;}
async function praise(last){
  const i=nextPraise(),clip='hajran_praise_'+i;giant.brow=.8;
  const v=snd.playVoice(clip);sub(PRAISE[i-1],Math.max(1.2,(v?v.dur:2.4)-.3));
  const lowerP=last?Promise.resolve():lowerChild();
  await Promise.all([lowerP,v?v.done:sleep(2.4)]);
  await sleep(.25);subOff();giant.brow=0;
}
let bannerT=0;
function banner(def){const b=$('pBanner');b.innerHTML=`<span class="ic">${def.icon}</span><span>${def.name}</span>`;b.style.setProperty('--c',def.css);b.classList.remove('hide');b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');clearTimeout(bannerT);bannerT=setTimeout(()=>b.classList.add('hide'),2600);}
async function powerSequence(){
  const id=nextCostume(),def=costumeById(id);let applied=false;
  const apply=()=>{if(applied)return;applied=true;setCostume(child,id);};
  const A=async p=>{await p;if(st.skipped)throw SKIP;};
  st.skipped=false;st.mode='cinematic';show('skip');
  const v=snd.playVoice('hajran_power');giant.brow=.8;sub(POWER_TEXT,8.4);
  const cp=player.root.position;let y0=0;
  try{
    await A(lowerChild());
    y0=cp.y;giant.lookGoal=V(cp.x,3,cp.z);
    await A(camTo(V(cp.x+2.4,2.0,cp.z+4.4),V(cp.x,1.45,cp.z),1.3,50));
    if(v)await A(snd.waitAudioTime(7.3));else await A(sleep(.8));
    snd.powerUp();W.lamp.color.setHex(def.acc);W.lamp.intensity=2.6;
    const orbit=tween(3.7,k=>{const a=.4+k*2.0,r=4.6-k*.7;cam.pos.set(cp.x+Math.sin(a)*r,1.8+k*.5,cp.z+Math.cos(a)*r);cam.look.set(cp.x,1.45+k*.25,cp.z);cam.fov=50-k*6;},ease.linear);
    await A(tween(1.15,k=>{child.root.rotation.y=k*k*Math.PI*4;cp.y=y0+k*.9;},ease.inOut));
    apply();burstFx(scene,V(cp.x,cp.y+1.2,cp.z),def.acc,80);shake(.6);
    await A(tween(.8,k=>{child.root.scale.setScalar(1+.3*Math.sin(k*Math.PI));cp.y=y0+.9*(1-k);child.root.rotation.y=0;},ease.out));
    banner(def);
    await A(orbit);
    await A(v?v.done:sleep(.3));
    await A(sleep(1.6));
  }catch(e){if(e!==SKIP)throw e;}
  apply();child.root.scale.setScalar(1);child.root.rotation.y=0;cp.y=0;W.lamp.color.setHex(0xfff0c8);W.lamp.intensity=1.35;
  snd.stopVoice();subOff();show('skip',false);giant.lookGoal=null;giant.brow=0;st.skipped=false;
  if(!$('pBanner').classList.contains('pop'))banner(def);
}
async function onHand(){
  await lockUI();
  if(st.stage!==2){
    giant.lookGoal=V(0,3,-38);camTo(V(5,5,-27),V(0,16,-56),1.2,60);
    await say('giant',st.stage===0?'أحتاج رقماً جاهزاً لأضعه على الباب! اذهب إلى المنجم وخذ الحروف من سعيد.':'معك الحروف! اذهب إلى المهندس عمر ليبني لك الرقم.',[{label:'حسناً',v:1}]);
    giant.lookGoal=null;unlockUI();return;
  }
  giant.lookGoal=V(0,3,-38);
  await walkPath(child,[V(0,0,-41)],4);setCarried(true);
  await Promise.all([giantYaw(Math.PI,3),gZ(-52,3),gTween(giant,'kneel',.5,3),gTween(giant,'lean',.22,3),giantOpenHandTo(slotHand(2%st.nums.length),3)]);
  giant.lookGoal=V(0,24,-60);
  await doorChoose(st.need);
  const D=W.door;if(st.tablet){player.root.remove(st.tablet);st.tablet=null;}
  D.place(st.need);snd.stoneKnock();snd.sparkle();snd.dust();shake(.5);
  st.placed++;st.need++;st.stage=0;renderInv();
  const last=st.need>=st.nums.length;
  await sleep(.5);
  if(S.costumes.length&&powerDue())await powerSequence();else await praise(last);
  if(last){await win();return;}
  startFree();
}
async function win(){
  hide2D();subOff();hint('');
  await sleep(.8);giant.brow=1;snd.doorGrind(9);
  await camTo(V(0,26,-30),V(0,24,-72),2,64);
  W.door.open();shake(1.5);
  await sleep(9.5);snd.sparkle();
  show('win');
}

// ---- سعيد ----
function pickNumber(target){
  return new Promise(res=>{
    const g=$('grid');g.innerHTML='';$('mTitle').textContent='اختر الرقم الذي سأنجّم حروفه';show('mine');
    st.nums.forEach((n,i)=>{const b=document.createElement('button');b.textContent=digits(n,S.lang);b.onclick=()=>{
      if(i===target){snd.crystal();show('mine',false);res(true);}else{snd.wrong();b.classList.add('bad');b.innerHTML=digits(n,S.lang)+'<small>خطأ</small>';}};g.appendChild(b);});
    $('mListen').onclick=()=>snd.speakNumber(st.nums[target]);$('mClose').onclick=()=>{snd.tap();show('mine',false);res(false);};
  });
}
async function shotNpc(npc,dx){const p=npc.root.position;faceTo(npc,player.root.position.x,player.root.position.z);await camTo(V(p.x+dx,3.8,p.z+3.5),V(p.x,3.3,p.z),1.1,52);}
async function talkSaeed(){
  await lockUI();await shotNpc(saeed,6);
  for(;;){
    const c=await say('saeed','أهلاً أنا المُعَدِّن سعيد. كيف يمكنني مساعدتك؟',[{label:'إغلاق',v:'close',cls:'red'},{label:'تنجيم الأحرف',v:'mine'}],0,'saeed_1');
    if(c==='close')break;
    if(st.stage===1){await say('saeed','عندك الحروف بالفعل! اذهب الى المهندس عمر ليبني لك الرقم.',undefined,0,'saeed_4');continue;}
    if(st.stage===2){await say('saeed','رقمك جاهز! خذه إلى العملاق حجران.');continue;}
    const ok=await pickNumber(st.need);if(!ok)continue;
    await say('saeed','حسناً! سأذهب وأجلب لك الحروف.',[],.5,'saeed_2');
    await doMining();
    await say('saeed','تفضل الحروف! خذها إلى المهندس عمر',undefined,0,'saeed_3');break;
  }
  unlockUI();
}
async function doMining(){
  const p=saeed.root.position,home=p.clone();const spot=LAYOUT.mineSpot;
  camTo(V(-86,4.5,101),V(-98,3,103),1.2,58);
  await walkPath(saeed,[V(spot.x+2.4,0,spot.z+.5)],6);faceTo(saeed,spot.x-4,spot.z);
  saeed.setAct('mine');
  for(let i=0;i<5;i++){await sleep(.9);snd.pickaxe();shake(.15);}
  saeed.setAct(null);snd.pebbles(6);await sleep(.5);
  await walkPath(saeed,[home],6);faceTo(saeed,player.root.position.x,player.root.position.z);
  const num=curNum();const L=lettersOf(num,S.lang);const map=new Map();L.chars.forEach(c=>map.set(c,(map.get(c)||0)+1));
  st.letters=[...map].map(([ch,n])=>({ch,n}));st.stage=1;snd.pebbles(8);snd.sparkle();renderInv();show('inv');
  await camTo(V(home.x+6,3.8,home.z+3.5),V(home.x,3.3,home.z),.9,52);
}
// ---- عمر ----
async function talkOmar(){
  await lockUI();await shotNpc(omar,-6);
  for(;;){
    const c=await say('omar','أهلاً، أنا المهندس عمر. كيف يمكنني مساعدتك؟',[{label:'إغلاق',v:'close',cls:'red'},{label:'هندسة رقم',v:'build'}],0,'omar_1');
    if(c==='close')break;
    if(st.stage===0){await say('omar','أنا آسف، لا أستطيع مساعدتك بدون حروف. اذهب إلى المنجم وخذ الحروف من سعيد.');continue;}
    if(st.stage===2){await say('omar','رقمك جاهز! خذه إلى العملاق حجران.');continue;}
    await buildNumber();await say('omar','تم بناء الرقم! خذه إلى العملاق حجران ليضعه على الباب.',undefined,0,'omar_2');break;
  }
  unlockUI();
}
function buildNumber(){
  return new Promise(async res=>{
    const L=lettersOf(curNum(),S.lang);const rtl=S.lang==='ar';
    await camTo(V(86,5.5,100),V(97,3.8,108),1,58);
    const tiles=$('tiles'),slots=$('wslots');tiles.innerHTML='';slots.innerHTML='';tiles.style.direction=slots.style.direction=rtl?'rtl':'ltr';
    let pos=0,wrong=0;const order=L.chars.map((c,i)=>i).sort(()=>Math.random()-.5);
    const slotEls=[];L.chars.forEach((c,i)=>{if(L.gaps.includes(i)){const g=document.createElement('div');g.className='gap';slots.appendChild(g);}const d=document.createElement('div');d.className='wslot';slots.appendChild(d);slotEls.push(d);});
    const help=document.createElement('button');help.className='big blue hide wbtn wr';help.textContent='💡 مساعدة';$('work').appendChild(help);
    const lis=document.createElement('button');lis.className='big blue wbtn wl';lis.textContent='🔊 سماع';$('work').appendChild(lis);lis.onclick=()=>snd.speakNumber(curNum());
    const tEls=order.map(i=>{const b=document.createElement('button');b.className='tile';b.textContent=L.chars[i];tiles.appendChild(b);return b;});
    const upd=()=>slotEls.forEach((s,i)=>s.classList.toggle('cur',i===pos));upd();show('work');show('prog',false);hint('');
    const place=async(b)=>{
      if(pos>=L.chars.length)return;
      if(b.textContent===L.chars[pos]){b.classList.add('used');const s=slotEls[pos];s.textContent=b.textContent;s.classList.add('f');pos++;wrong=0;help.classList.add('hide');snd.stoneKnock();upd();
        if(pos>=L.chars.length){finish();}}
      else{wrong++;snd.wrong();b.classList.add('shake');slotEls[pos].classList.add('shake');setTimeout(()=>{b.classList.remove('shake');slotEls[pos]&&slotEls[pos].classList.remove('shake');},380);if(wrong>=3)help.classList.remove('hide');}
    };
    tEls.forEach(b=>b.onclick=()=>place(b));
    help.onclick=()=>{const ch=L.chars[pos];const b=tEls.find(t=>!t.classList.contains('used')&&t.textContent===ch);b&&place(b);};
    const finish=async()=>{
      await sleep(.5);show('work',false);show('prog');help.remove();lis.remove();hint('');
      await camTo(V(90,5,101),V(97,4,108),.8,56);
      omar.setAct('hammer');snd.saw(1.6);await sleep(1.7);for(let i=0;i<6;i++){snd.hammer();shake(.1);await sleep(.5);}
      omar.setAct(null);snd.sparkle();
      st.stage=2;st.letters=[];st.tablet=makeTablet(digits(curNum(),S.lang));player.root.add(st.tablet);renderInv();
      await camTo(V(86,4,104),V(94,3.8,108),.9,54);res();
    };
  });
}
function makeTablet(txt){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,256,256);gr.addColorStop(0,'#c9a25a');gr.addColorStop(1,'#8a6430');g.fillStyle=gr;g.fillRect(0,0,256,256);g.strokeStyle='#4a3010';g.lineWidth=14;g.strokeRect(7,7,242,242);
  g.fillStyle='#fff3c4';g.font=`800 ${txt.length>2?100:txt.length>1?130:170}px Baloo,Tahoma`;g.textAlign='center';g.textBaseline='middle';g.shadowColor='#000';g.shadowBlur=6;g.fillText(txt,128,138);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.2,.2),[0,1,2,3,5].map(()=>new THREE.MeshLambertMaterial({color:0x8a6430})).concat([new THREE.MeshBasicMaterial({map:t})]));
  m.userData.tab=true;m.position.y=2.6;return m;
}

// ================= الإدخال =================
const joyEl=$('joy'),knob=joyEl.firstElementChild;let jid=null;
function joyMove(e){const r=joyEl.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}joy.x=dx;joy.y=-dy;knob.style.transform=`translate(${dx*52}%,${dy*52}%)`;}
joyEl.addEventListener('pointerdown',e=>{jid=e.pointerId;joyEl.setPointerCapture(jid);joyMove(e);});
joyEl.addEventListener('pointermove',e=>{if(e.pointerId===jid)joyMove(e);});
const joyEnd=e=>{if(e.pointerId===jid){jid=null;joy.x=joy.y=0;knob.style.transform='';}};
joyEl.addEventListener('pointerup',joyEnd);joyEl.addEventListener('pointercancel',joyEnd);
addEventListener('keydown',e=>{keys[e.key]=true;keys[e.key.toLowerCase()]=true;
  if(st.mode==='door'){if(e.key==='ArrowLeft')doorMove(-1);if(e.key==='ArrowRight')doorMove(1);if(e.key==='ArrowUp')doorMove(-W.door.cols);if(e.key==='ArrowDown')doorMove(W.door.cols);if(e.key==='Enter')doorConfirm();if(e.key===' ')listenCurrent();}});
addEventListener('keyup',e=>{keys[e.key]=false;keys[e.key.toLowerCase()]=false;});
function holdRepeat(id,fn){const b=$(id);let iv=null,to=null;const stop=()=>{clearInterval(iv);clearTimeout(to);};b.addEventListener('pointerdown',e=>{e.preventDefault();fn();to=setTimeout(()=>{iv=setInterval(fn,130);},380);});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,stop));}
holdRepeat('dLeft',()=>doorMove(-1));holdRepeat('dRight',()=>doorMove(1));holdRepeat('dUp',()=>doorMove(-W.door.cols));holdRepeat('dDown',()=>doorMove(W.door.cols));
$('dOk').onclick=doorConfirm;$('dListen').onclick=listenCurrent;
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
canvas.addEventListener('pointerdown',e=>{if(st.mode!=='door')return;ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const h=ray.intersectObject(W.door.panel)[0];if(h){const i=W.door.slotAt(h.point.x,h.point.y);if(i>=0)doorSet(i);}});
$('skip').onclick=()=>{st.skipped=true;snd.stopSpeech();flushTweens();flushAudioWaiters();};
$('pauseBtn').onclick=()=>{st.paused=true;show('pause');snd.snd.ctx&&snd.snd.ctx.suspend();};
$('pResume').onclick=()=>{st.paused=false;show('pause',false);snd.snd.ctx&&snd.snd.ctx.resume();};
$('pMenu').onclick=()=>location.reload();$('wMenu').onclick=()=>location.reload();

// ================= أزياء القوة (القائمة) =================
function previewApply(){
  child.setRide(rideKind());
  if(st.prevId)setCostume(child,st.prevId);else clearCostume(child);
}
function renderCostumeUI(){
  $('gBoy').classList.toggle('on',S.gender==='boy');$('gGirl').classList.toggle('on',S.gender==='girl');
  const g=$('cGrid');g.innerHTML='';
  const mk=(id,icon,name,css,enabled)=>{
    const d=document.createElement('div');d.className='card'+(st.prevId===id?' sel':'')+(enabled===false?' off':'');d.style.setProperty('--c',css);
    d.innerHTML=`<div class="ic">${icon}</div><div class="nm">${name}</div>`;
    if(id){const t=document.createElement('button');t.className='chk'+(enabled?' on':'');t.textContent=enabled?'✓':'';t.setAttribute('aria-label','تفعيل');
      t.onclick=e=>{e.stopPropagation();snd.tap();const i=S.costumes.indexOf(id);if(i>=0)S.costumes.splice(i,1);else S.costumes.push(id);saveSettings();renderCostumeUI();};d.appendChild(t);}
    d.onclick=()=>{snd.tap();st.prevId=id;previewApply();renderCostumeUI();if(id)snd.sparkle();};
    g.appendChild(d);
  };
  mk(null,'🧒','بدون زي','#8aa',null);
  COSTUMES.forEach(c=>mk(c.id,c.icon,c.name,c.css,S.costumes.includes(c.id)));
  const n=S.costumes.length;$('cInfo').textContent=n?`الأزياء المفعّلة (${digits(n,'ar')}) يمنحها حجران بالترتيب بعد كل ثلاثة أرقام صحيحة.`:'لا يوجد زي مفعّل: لن يمنح حجران قوى.';
}
async function openCostumes(){
  await snd.initAudio();snd.tap();show('menu',false);show('costumes');st.mode='costumes';
  if(child.gender!==S.gender)spawnChild(S.gender);
  child.root.position.set(0,0,-24);child.root.rotation.y=0;child.mv=0;st.prevYaw=0;
  st.prevId=S.costumes[0]||null;previewApply();renderCostumeUI();cam.mode='manual';
}
function closeCostumes(){
  snd.tap();saveSettings();clearCostume(child);child.setRide(null);child.root.rotation.y=0;child.root.position.set(0,0,-30);show('costumes',false);show('menu');st.mode='menu';
}
$('btnCost').onclick=openCostumes;$('cBack').onclick=closeCostumes;
function setGender(g){if(S.gender===g)return;snd.tap();S.gender=g;spawnChild(g);child.root.rotation.y=0;previewApply();renderCostumeUI();saveSettings();}
$('gBoy').onclick=()=>setGender('boy');$('gGirl').onclick=()=>setGender('girl');
let dragX=null;
canvas.addEventListener('pointerdown',e=>{if(st.mode==='costumes')dragX=e.clientX;});
addEventListener('pointermove',e=>{if(dragX!==null&&st.mode==='costumes'){st.prevYaw+=(e.clientX-dragX)*.012;dragX=e.clientX;}});
addEventListener('pointerup',()=>{dragX=null;});

// ================= القوائم والإعدادات =================
function syncSettingsUI(){
  $('sLang').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.lang));
  $('sMode').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.mode));
  $('sSkip').classList.toggle('on',S.skipIntro);$('sFS').classList.toggle('on',S.autoFS);$('sVol').value=S.volume;$('inFrom').value=S.from;$('inTo').value=S.to;$('inList').value=S.list;
  show('rowRange',S.mode==='range');show('rowList',S.mode==='list');
  const n=getNumbers();$('sInfo').textContent=`عدد الأرقام: ${n.length} — ${n.slice(0,12).join('، ')}${n.length>12?' …':''}`;
}
$('sLang').onclick=e=>{const v=e.target.dataset.v;if(v){S.lang=v;syncSettingsUI();snd.tap();}};
$('sMode').onclick=e=>{const v=e.target.dataset.v;if(v){S.mode=v;syncSettingsUI();snd.tap();}};
$('sSkip').onclick=()=>{S.skipIntro=!S.skipIntro;syncSettingsUI();};
$('sFS').onclick=()=>{S.autoFS=!S.autoFS;syncSettingsUI();};
$('sVol').oninput=e=>{snd.setVolume(+e.target.value);};
$('inFrom').oninput=e=>{S.from=+e.target.value;syncSettingsUI();};$('inTo').oninput=e=>{S.to=+e.target.value;syncSettingsUI();};$('inList').oninput=e=>{S.list=e.target.value;const i=$('sInfo');const n=getNumbers();i.textContent=`عدد الأرقام: ${n.length} — ${n.slice(0,12).join('، ')}`;};
$('sTest').onclick=async()=>{await snd.initAudio();const n=getNumbers();snd.speakNumber(n[Math.floor(Math.random()*n.length)]);};
$('btnSet').onclick=async()=>{await snd.initAudio();snd.tap();syncSettingsUI();show('menu',false);show('settings');};
$('sBack').onclick=()=>{saveSettings();show('settings',false);show('menu');snd.tap();};
$('btnPlay').onclick=startGame;

async function startGame(){
  if(S.autoFS)goFullscreen();
  await snd.initAudio();snd.tap();saveSettings();
  show('menu',false);await fade(1,.5);
  if(child.gender!==S.gender)spawnChild(S.gender);
  clearCostume(child);child.setRide(null);child.root.scale.setScalar(1);dropProp();st.powerIdx=0;st.bag=[];
  st.nums=getNumbers();st.need=0;st.stage=0;st.placed=0;st.letters=[];
  W.door.setup(st.nums,S.lang);
  show('hud');['hint','joy','inv','talk','arrows','back','prog','pauseBtn'].forEach(x=>show(x,false));
  if(S.skipIntro){endIntroSkipped();await fade(0,.8);}
  else{intro();}
}

// ================= الحلقة =================
const clock=new THREE.Clock();
function loop(){
  requestAnimationFrame(loop);
  let dt=Math.min(clock.getDelta(),.1);if(st.paused)dt=0;
  updateTweens(dt);snd.updateAudioWaiters();
  if(st.mode==='free')updateFree(dt);
  if(st.mode==='menu'){const t=performance.now()/1000;cam.pos.set(Math.sin(t*.08)*10,5+Math.sin(t*.15)*1,-12);cam.look.set(Math.sin(t*.1)*3,27,-58);cam.fov=60;}
  if(st.mode==='costumes'){
    const asp=camera.aspect,fov=asp<1?44:31;const d=Math.max(6.4,1.75/(Math.tan(fov*Math.PI/360)*asp));
    child.root.rotation.y=st.prevYaw+Math.sin(performance.now()/1400)*.5;
    const cx=child.root.position.x,cz=child.root.position.z;
    const sx=asp>1?Math.min(1.9,1.1*(asp-.9)):0,sy=asp>1?0:-.55*d*.12;
    cam.pos.set(cx+sx*.0,1.35+d*.03,cz+d);cam.look.set(cx+(asp>1?sx*d/6.6:0),1.05+sy,cz);cam.fov=fov;
  }
  for(const p of[child,saeed,omar]){p.update(dt,p.mv||0);}
  for(const n of[saeed,omar]){if(!n.act&&!(n.mv>0)&&st.mode!=='loading'){const p=player.root.position,d=Math.hypot(p.x-n.root.position.x,p.z-n.root.position.z);if(d<22){const ta=Math.atan2(p.x-n.root.position.x,p.z-n.root.position.z);n.root.rotation.y+=angDiff(n.root.rotation.y,ta)*(1-Math.exp(-4*dt));}}}
  giant.update(dt,snd.voiceLevel());
  if(st.carried){giant.root.updateMatrixWorld(true);giant.handR.updateMatrixWorld(true);giant.handR.anchor.getWorldPosition(player.root.position);player.root.rotation.y=giant.handR.rotation.y;child.mv=0;}
  if(st.propHold&&st.prop){giant.root.updateMatrixWorld(true);giant.handL.updateMatrixWorld(true);giant.palmWorldL(st.prop.position);st.prop.position.y+=1.1;st.prop.rotation.y+=dt*1.8;}
  updateFx(dt,scene);
  player.shadow.position.set(player.root.position.x,st.carried?player.root.position.y-.7:.09,player.root.position.z);
  if(st.tablet){st.tablet.position.y=2.6+Math.sin(performance.now()/400)*.12;st.tablet.rotation.y=camera.rotation.y-player.root.rotation.y;}
  if(st.mode!=='loading'){
    if(typeof cam.mode==='function')cam.mode(dt);
    camera.fov=damp(camera.fov,cam.fov,6,dt);camera.updateProjectionMatrix();
    camera.position.copy(cam.pos);
    if(cam.shake>.01){camera.position.x+=(Math.random()-.5)*cam.shake;camera.position.y+=(Math.random()-.5)*cam.shake;cam.shake*=Math.pow(.02,dt);}
    camera.lookAt(cam.look);
  }
  if(st.mode!=='costumes'&&!(W.lamp.userData.keep))W.lamp.position.set(player.root.position.x,player.root.position.y+3,player.root.position.z);
  else W.lamp.position.set(player.root.position.x+1,player.root.position.y+3.2,player.root.position.z+3);
  W.update(dt,camera.position);
  if(st.talk&&!$('talk').classList.contains('hide')){tmpV.copy(st.talk.obj.position);tmpV.y+=4.6;tmpV.project(camera);$('talk').style.left=((tmpV.x*.5+.5)*innerWidth)+'px';$('talk').style.top=((-tmpV.y*.5+.5)*innerHeight)+'px';}
  // خطوات / عجلات
  if(child.mv>.5&&!st.carried){stepT-=dt;if(stepT<=0){if(child.ride){stepT=.13;snd.roll(child.mv);}else{stepT=.36*6.8/Math.max(child.mv,2.5);snd.step();}}}
  renderer.render(scene,camera);
}

// ================= الإقلاع =================
async function boot(){
  try{await Promise.all([document.fonts.load('800 40px Baloo','٠١٢٣ أب'),document.fonts.load('800 40px Baloo','0123 AB')]);}catch(e){}
  await new Promise(r=>setTimeout(r,30));
  W=buildWorld(scene);
  saeed=makeSaeed();omar=makeOmar();giant=makeGiant(W,scene);
  player={root:null};spawnChild(S.gender);child.root.position.set(0,0,-30);
  saeed.mv=0;omar.mv=0;
  player.shadow=W.makeShadow(.8);scene.add(player.shadow);
  const ground=(o,x,z,ry)=>{o.root.position.set(x,0,z);o.root.rotation.y=ry;scene.add(o.root);const s=W.makeShadow(1.4);s.position.set(x,.09,z);scene.add(s);};
  ground(saeed,LAYOUT.saeed.x,LAYOUT.saeed.z,Math.PI/2);ground(omar,LAYOUT.omar.x,LAYOUT.omar.z,-Math.PI/2);
  prepGiantStanding();
  W.door.setup([1,2,3],'ar');
  st.mode='menu';cam.mode='manual';cam.pos.set(0,7,-20);cam.look.set(0,22,-58);
  loop();
  show('loading',false);show('menu');
  if(location.search.includes('dbg')){
    window.__d={lettersOf,curNum,st,cam,giant,get child(){return child;},player,W,snd,scene,COSTUMES,setCostume,clearCostume,startGame,startFree,fade,
      setStage(n){st.stage=n;if(n===1){st.letters=[{ch:'و',n:1},{ch:'ا',n:2}];}renderInv();},
      at(x,z,h){setCarried(false);hide2D();st.door=null;show('dialog',false);st.nums=getNumbers();W.door.setup(st.nums,S.lang);show('menu',false);show('hud');player.root.position.set(x,0,z);st.heading=h;st.camYaw=h;st.ctrlYaw=h;snd.initAudio();endFast();},
      doorNow(){st.nums=getNumbers();W.door.setup(st.nums,S.lang);show('menu',false);snd.initAudio();giant.root.rotation.y=Math.PI;giant.root.position.z=-52;giant.kneel=.5;giant.lean=.22;giant.setPose('palm');giant.handR.goal.copy(slotHand(2));giant.handR.pos.copy(slotHand(2));setCarried(true);firstChoose();},
      talkSaeed,talkOmar,firstChoose,intro,doorMove,onHand,openCostumes,setGender,previewApply,grantRide,giveSkate,powerSequence,spawnChild,
      power(){st.nums=getNumbers();W.door.setup(st.nums,S.lang);show('menu',false);show('costumes',false);snd.initAudio();endFast();st.placed=3;return powerSequence().then(()=>startFree());}};
  }
}
function endFast(){st.nums=getNumbers();st.need=0;st.placed=0;prepGiantStanding();giant.kneel=1;giant.handR.goal.copy(READY);giant.handR.pos.copy(READY);giant.setPose('palm');grantRide();startFree();}
boot();
