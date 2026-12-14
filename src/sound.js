// محرك الصوت: أجواء كهف طبيعية (بدون أي موسيقى) + مؤثرات + أصوات العملاق + قارئ الأرقام TTS
import{S}from'./settings.js';
import{words}from'./numbers.js';
import{audioWaiters}from'./util.js';
import AUDIO from'./audio_manifest.js';

let ctx=null,master,dry,wet,conv,voiceBus,analyser,ambBus;
const bufs={};
let noiseW,noiseB;
export const snd={get ctx(){return ctx;},ready:false,voiceStart:0,voiceEnd:0,zone:'chamber'};

function mkNoise(type,sec){
  const n=Math.floor(ctx.sampleRate*sec),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);
  let last=0;
  for(let i=0;i<n;i++){const w=Math.random()*2-1;if(type==='brown'){last=(last+0.02*w)/1.02;d[i]=last*3.5;}else d[i]=w;}
  return b;
}
function mkImpulse(sec,decay){
  const n=Math.floor(ctx.sampleRate*sec),b=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/n;const w=(Math.random()*2-1);lp+=(w-lp)*(0.35+0.5*t);d[i]=lp*Math.pow(1-t,decay);}}
  return b;
}
export async function initAudio(){
  if(ctx){if(ctx.state!=='running')try{await ctx.resume();}catch(e){}return;}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  ctx=new AC();
  master=ctx.createGain();master.gain.value=S.volume;master.connect(ctx.destination);
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;comp.connect(master);
  dry=ctx.createGain();dry.connect(comp);
  conv=ctx.createConvolver();conv.buffer=mkImpulse(3.4,2.6);
  wet=ctx.createGain();wet.gain.value=0.5;conv.connect(wet);wet.connect(comp);
  ambBus=ctx.createGain();ambBus.gain.value=1;ambBus.connect(dry);ambBus.connect(conv);
  voiceBus=ctx.createGain();voiceBus.gain.value=1.15;voiceBus.connect(comp);
  const vr=ctx.createGain();vr.gain.value=0.18;voiceBus.connect(vr);vr.connect(conv);
  analyser=ctx.createAnalyser();analyser.fftSize=512;voiceBus.connect(analyser);
  noiseW=mkNoise('white',3);noiseB=mkNoise('brown',4);
  try{await ctx.resume();}catch(e){}
  // فك ضغط الأصوات المرفقة
  await Promise.all(Object.entries(AUDIO).map(async([k,url])=>{
    try{const ab=await (await fetch(url)).arrayBuffer();bufs[k]=await new Promise((res,rej)=>ctx.decodeAudioData(ab,res,rej));}catch(e){console.warn('audio decode failed',k,e);}
  }));
  startAmbient();snd.ready=true;
}
export function setVolume(v){S.volume=v;if(master)master.gain.value=v;}
export const hasVoice=k=>!!bufs[k];
export const voiceLen=k=>bufs[k]?bufs[k].duration:0;

// -------- أدوات --------
function out(pan=0,reverb=0.3,gain=1){
  const g=ctx.createGain();g.gain.value=gain;
  let last=g;
  if(ctx.createStereoPanner&&pan){const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);last=p;}
  last.connect(dry);
  if(reverb>0){const r=ctx.createGain();r.gain.value=reverb;last.connect(r);r.connect(conv);}
  return g;
}
function noiseSrc(buf,t0,dur,loop=false){const s=ctx.createBufferSource();s.buffer=buf;s.loop=loop;if(buf.duration>dur+0.1||loop)s.loopStart=0;s.start(t0,Math.random()*Math.max(0.01,buf.duration-dur-0.05));if(!loop)s.stop(t0+dur+0.05);return s;}
function burst(t0,dur,type,f1,f2,q,gain,dest,buf=noiseW){
  const s=noiseSrc(buf,t0,dur);const f=ctx.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f1,t0);if(f2)f.frequency.exponentialRampToValueAtTime(f2,t0+dur);f.Q.value=q;
  const g=ctx.createGain();g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(gain,t0+Math.min(0.01,dur/3));g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  s.connect(f);f.connect(g);g.connect(dest);return g;
}
function tone(t0,dur,f1,f2,type,gain,dest){
  const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f1,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);
  const g=ctx.createGain();g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(gain,t0+0.006);g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  o.connect(g);g.connect(dest);o.start(t0);o.stop(t0+dur+0.05);return g;
}
const now=()=>ctx.currentTime;

// -------- أجواء الكهف --------
function startAmbient(){
  const t=now();
  const w=noiseSrc(noiseW,t,1,true);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=420;bp.Q.value=0.6;
  const lfo=ctx.createOscillator();lfo.frequency.value=0.06;const lg=ctx.createGain();lg.gain.value=170;lfo.connect(lg);lg.connect(bp.frequency);lfo.start();
  const g1=ctx.createGain();g1.gain.value=0.05;const lfo2=ctx.createOscillator();lfo2.frequency.value=0.11;const lg2=ctx.createGain();lg2.gain.value=0.025;lfo2.connect(lg2);lg2.connect(g1.gain);lfo2.start();
  w.connect(bp);bp.connect(g1);g1.connect(ambBus);
  const b=noiseSrc(noiseB,t,1,true);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=130;
  const g2=ctx.createGain();g2.gain.value=0.16;b.connect(lp);lp.connect(g2);g2.connect(ambBus);
  const h=noiseSrc(noiseW,t,1,true);const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=3800;const g3=ctx.createGain();g3.gain.value=0.0035;h.connect(hp);hp.connect(g3);g3.connect(ambBus);
  scheduleEvents();
}
function scheduleEvents(){
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const loop=()=>{
    if(ctx&&ctx.state==='running'){
      const z=snd.zone;const r=Math.random();
      if(r<0.55)drip(rnd(-0.7,0.7));
      else if(r<(z==='chamber'?0.85:0.72))bats(rnd(-0.8,0.8));
      else if(r<0.93)rockTick();
      else distantRumble();
    }
    setTimeout(loop,rnd(1400,4800));
  };
  setTimeout(loop,1500);
}
export function drip(pan=0){if(!ctx)return;const t=now();const d=out(pan,0.9,0.35*(0.6+Math.random()*0.6));const f=900+Math.random()*1300;tone(t,0.09,f*1.7,f*0.8,'sine',0.5,d);burst(t,0.02,'highpass',4000,null,0.5,0.1,d);}
export function bats(pan=0){
  if(!ctx)return;const t=now();const d=out(pan,0.7,0.12);
  const n=2+Math.floor(Math.random()*4);
  for(let i=0;i<n;i++){const t0=t+i*(0.08+Math.random()*0.07);const f=5200+Math.random()*3500;tone(t0,0.05,f*1.3,f*0.75,'sawtooth',0.18,d);}
  for(let i=0;i<6;i++)burst(t+0.05+i*0.075,0.06,'bandpass',900+Math.random()*300,500,1.1,0.12,d);
}
function rockTick(){const t=now();const d=out((Math.random()-0.5)*1.4,0.8,0.18);burst(t,0.05,'bandpass',1800+Math.random()*900,900,2,0.35,d);burst(t+0.11,0.04,'bandpass',1300,700,2,0.2,d);}
function distantRumble(){const t=now();const d=out(0,0.9,0.5);const s=noiseSrc(noiseB,t,3.4);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=110;const g=ctx.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.6,t+1.2);g.gain.linearRampToValueAtTime(0.0001,t+3.2);s.connect(lp);lp.connect(g);g.connect(d);}
export function setZone(z){snd.zone=z;}

// -------- مؤثرات --------
export function step(heavy=false){if(!ctx)return;const t=now();const d=out((Math.random()-0.5)*0.2,0.25,heavy?0.5:0.22);burst(t,0.07,'lowpass',heavy?500:900,300,0.8,0.7,d,noiseB);burst(t,0.025,'highpass',2500,null,0.5,0.12,d);}
// صوت عجلات السكيتبورد على البلاط
export function roll(speed=10){if(!ctx)return;const t=now();const d=out((Math.random()-0.5)*0.15,0.3,Math.min(.38,.14+speed*.012));burst(t,0.11,'bandpass',1400+speed*40,900,1.2,0.55,d,noiseB);if(Math.random()<.4)burst(t,0.03,'highpass',3000,null,.6,.12,d);}
export function tap(){if(!ctx)return;const t=now();const d=out(0,0.25,0.5);tone(t,0.09,240,110,'sine',0.7,d);burst(t,0.04,'bandpass',1500,800,1,0.3,d);}
export function stoneKnock(){if(!ctx)return;const t=now();const d=out(0,0.5,0.6);tone(t,0.16,150,60,'sine',0.8,d);burst(t,0.05,'bandpass',1100,500,1.5,0.35,d);}
export function crystal(){if(!ctx)return;const t=now();const d=out(0,0.9,0.4);[3300,4400,5600,7100].forEach((f,i)=>{burst(t+i*0.055,0.22,'bandpass',f,f*0.97,38,0.75,d);});}
export function wrong(){if(!ctx)return;const t=now();const d=out(0,0.4,0.55);tone(t,0.28,170,70,'triangle',0.7,d);burst(t,0.18,'lowpass',500,150,0.8,0.5,d);}
export function pebbles(n=5){if(!ctx)return;const t=now();for(let i=0;i<n;i++){const d=out((Math.random()-0.5)*0.6,0.5,0.35);burst(t+i*(0.05+Math.random()*0.06),0.05,'bandpass',2200+Math.random()*1800,1200,3,0.5,d);}}
export function pickaxe(){if(!ctx)return;const t=now();const d=out(0,0.7,0.65);burst(t,0.03,'highpass',2500,null,0.7,0.6,d);tone(t,0.35,1450,1380,'sine',0.25,d);tone(t,0.2,2900,2800,'sine',0.1,d);tone(t,0.12,130,55,'sine',0.6,d);burst(t+0.03,0.15,'bandpass',1600,600,1,0.3,d);}
export function hammer(){if(!ctx)return;const t=now();const d=out(0,0.45,0.6);tone(t,0.1,220,95,'sine',0.9,d);burst(t,0.035,'bandpass',2200,1200,1.2,0.5,d);tone(t,0.07,900,500,'triangle',0.2,d);}
export function saw(sec=2){if(!ctx)return;const t=now();const d=out(0,0.35,0.35);const strokes=Math.floor(sec/0.38);for(let i=0;i<strokes;i++){const t0=t+i*0.38;const s=noiseSrc(noiseW,t0,0.34);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1700;bp.Q.value=0.9;const g=ctx.createGain();g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(0.9,t0+0.09);g.gain.linearRampToValueAtTime(0.2,t0+0.19);g.gain.linearRampToValueAtTime(0.9,t0+0.28);g.gain.linearRampToValueAtTime(0.0001,t0+0.34);s.connect(bp);bp.connect(g);g.connect(d);}}
export function thud(big=1){if(!ctx)return;const t=now();const d=out(0,0.8,0.9*big);tone(t,0.9,70,26,'sine',1,d);burst(t,0.7,'lowpass',420,90,0.8,0.9,d,noiseB);burst(t+0.05,0.35,'bandpass',1200,300,0.9,0.25*big,d);}
export function rumble(sec=3,gain=0.9){if(!ctx)return;const t=now();const d=out(0,0.8,gain);const s=noiseSrc(noiseB,t,sec);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(90,t);lp.frequency.linearRampToValueAtTime(220,t+sec*0.5);lp.frequency.linearRampToValueAtTime(100,t+sec);const g=ctx.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(1,t+Math.min(0.6,sec/3));g.gain.linearRampToValueAtTime(0.0001,t+sec);s.connect(lp);lp.connect(g);g.connect(d);const tr=ctx.createOscillator();tr.frequency.value=11;const tg=ctx.createGain();tg.gain.value=0.25;tr.connect(tg);tg.connect(g.gain);tr.start(t);tr.stop(t+sec);}
export function whoosh(){if(!ctx)return;const t=now();const d=out(0,0.4,0.35);burst(t,0.6,'bandpass',300,1400,0.8,0.5,d);}
export function sparkle(){if(!ctx)return;const t=now();const d=out(0,0.9,0.28);for(let i=0;i<7;i++)burst(t+i*0.045,0.12,'bandpass',4200+Math.random()*3500,4000,30,0.5,d);}
export function dust(){if(!ctx)return;const t=now();const d=out(0,0.6,0.4);burst(t,1.3,'bandpass',700,250,0.6,0.5,d);}
export function doorGrind(sec=6){if(!ctx)return;rumble(sec,1);const t=now();const d=out(0,0.7,0.5);const s=noiseSrc(noiseW,t,sec);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=380;bp.Q.value=2.2;const g=ctx.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.45,t+1);g.gain.linearRampToValueAtTime(0.0001,t+sec);s.connect(bp);bp.connect(g);g.connect(d);}
// صوت التحوّل: صعود لامع + دوي + تلألؤ
export function powerUp(){if(!ctx)return;const t=now();const d=out(0,0.8,0.7);
  tone(t,1.1,180,1400,'sawtooth',0.18,d);tone(t,1.1,360,2800,'triangle',0.18,d);
  burst(t,1,'bandpass',400,5000,1.2,0.5,d);
  tone(t+1.0,0.9,110,40,'sine',0.9,d);burst(t+1.0,.7,'lowpass',900,120,.8,.7,d,noiseB);
  [1760,2349,2637,3136,3520].forEach((f,i)=>tone(t+1.05+i*.08,.6,f,f*1.01,'sine',.22,d));
  for(let i=0;i<10;i++)burst(t+1.1+i*.05,.15,'bandpass',5000+Math.random()*3000,4800,30,.45,d);}
// صوت ظهور السكيتبورد
export function gift(){if(!ctx)return;const t=now();const d=out(0,0.8,0.5);[880,1175,1568,2093].forEach((f,i)=>tone(t+i*.09,.5,f,f,'sine',.26,d));burst(t,.5,'bandpass',3000,6000,2,.25,d);}

// -------- أصوات مسجّلة --------
let curVoice=null;
export function playVoice(name,{offset=0,dur,exclusive=true}={}){
  if(!ctx||!bufs[name])return null;
  if(exclusive&&curVoice)curVoice.stop();
  const s=ctx.createBufferSource();s.buffer=bufs[name];s.connect(voiceBus);
  const t0=ctx.currentTime+0.06;const d=dur??(bufs[name].duration-offset);
  s.start(t0,offset,d);snd.voiceStart=t0-offset;snd.voiceEnd=t0+d;
  const v={src:s,t0,dur:d,stop:()=>{try{s.stop();}catch(e){}if(curVoice===v)curVoice=null;},done:new Promise(res=>{s.onended=()=>res();setTimeout(res,(d+.5)*1000);})};
  curVoice=v;return v;
}
export function stopVoice(){if(curVoice)curVoice.stop();}
export const voiceActive=()=>ctx&&ctx.currentTime<snd.voiceEnd;
const ab=new Uint8Array(256);
export function voiceLevel(){
  if(!analyser||!voiceActive())return 0;
  analyser.getByteTimeDomainData(ab);let m=0;for(let i=0;i<ab.length;i++){const v=Math.abs(ab[i]-128)/128;if(v>m)m=v;}return Math.min(1,m*2.2);
}
// ينتظر حتى الثانية t من الملف الصوتي المُشغّل (بالنسبة لبدايته الأصلية)
export function waitAudioTime(t){
  return new Promise(res=>{audioWaiters.push({t,res});});
}
export function updateAudioWaiters(){
  if(!ctx)return;const ct=ctx.currentTime-snd.voiceStart;
  for(let i=audioWaiters.length-1;i>=0;i--){if(ct>=audioWaiters[i].t){const w=audioWaiters.splice(i,1)[0];w.res();}}
}
// -------- قارئ الأرقام (TTS الجوال) --------
let voices=[];
function loadVoices(){try{voices=speechSynthesis.getVoices()||[];}catch(e){}}
if('speechSynthesis'in window){loadVoices();speechSynthesis.onvoiceschanged=loadVoices;}
export function ttsAvailable(lang){loadVoices();return'speechSynthesis'in window&&(voices.length===0||voices.some(v=>v.lang.toLowerCase().startsWith(lang==='ar'?'ar':'en')));}
export function speakText(text,lang=S.lang){
  if(!('speechSynthesis'in window))return Promise.resolve(false);
  loadVoices();
  try{speechSynthesis.cancel();}catch(e){}
  const u=new SpeechSynthesisUtterance(text);const l=lang==='ar'?'ar':'en';
  const v=voices.find(v=>v.lang.toLowerCase().replace('_','-').startsWith(l)&&/google|natural|enhanced|majed|maged|laila|samantha/i.test(v.name))||voices.find(v=>v.lang.toLowerCase().startsWith(l));
  if(v)u.voice=v;u.lang=v?v.lang:(lang==='ar'?'ar-SA':'en-US');
  u.rate=lang==='ar'?0.82:0.85;u.pitch=1;u.volume=Math.min(1,S.volume*1.1);
  return new Promise(res=>{u.onend=()=>res(true);u.onerror=()=>res(false);try{speechSynthesis.speak(u);}catch(e){res(false);}setTimeout(()=>res(true),6000);});
}
export const speakNumber=n=>speakText(words(n,S.lang),S.lang);
export function stopSpeech(){try{speechSynthesis.cancel();}catch(e){}}
