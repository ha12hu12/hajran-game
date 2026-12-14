// أدوات عامة: رياضيات، ضوضاء، تويين (Tween) يعتمد زمن اللعبة
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const damp=(a,b,l,dt)=>a+(b-a)*(1-Math.exp(-l*dt));
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export const ease={
  inOut:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,
  out:t=>1-Math.pow(1-t,3),
  in:t=>t*t*t,
  linear:t=>t,
  back:t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);}
};
export function angDiff(a,b){let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;}
export function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function h2(ix,iy){let n=Math.imul(ix,374761393)+Math.imul(iy,668265263);n=Math.imul(n^(n>>>13),1274126177);n^=n>>>16;return(n>>>0)/4294967295;}
export function vnoise(x,y){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);const a=h2(ix,iy),b=h2(ix+1,iy),c=h2(ix,iy+1),d=h2(ix+1,iy+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
export function fbm(x,y,o=4){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*vnoise(x*f,y*f);f*=2.03;a*=.5;}return s/0.9375;}
// ---- Tween ----
let tweens=[];
export function tween(dur,fn,easing=ease.inOut){return new Promise(res=>{if(dur<=0){fn(1,1);res();return;}tweens.push({t:0,dur,fn,easing,res});});}
export const sleep=s=>tween(s,()=>{},ease.linear);
export function updateTweens(dt){for(let i=tweens.length-1;i>=0;i--){const w=tweens[i];w.t+=dt;const k=Math.min(1,w.t/w.dur);w.fn(w.easing(k),k);if(k>=1){tweens.splice(i,1);w.res();}}}
export function flushTweens(){const a=tweens;tweens=[];for(const w of a){try{w.fn(1,1);}catch(e){}w.res();}}
// مؤقتات تنتظر زمن الصوت
export const audioWaiters=[];
export function flushAudioWaiters(){const a=audioWaiters.splice(0);a.forEach(w=>w.res());}
