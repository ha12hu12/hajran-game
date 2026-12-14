import{parseList}from'./numbers.js';
const KEY='hajran_settings_v1';
export const COSTUME_IDS=['fox','shadow','candy','peacock','dragon','forest','crystal','galaxy','coral','sand'];
export const S={lang:'ar',skipIntro:false,volume:0.8,mode:'range',from:1,to:10,list:'1 2 3',
  gender:'boy',costumes:COSTUME_IDS.slice(),autoFS:true};
export function loadSettings(){try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');Object.assign(S,o);if(!Array.isArray(S.costumes))S.costumes=COSTUME_IDS.slice();S.costumes=S.costumes.filter(c=>COSTUME_IDS.includes(c));if(S.gender!=='girl')S.gender='boy';}catch(e){}}
export function saveSettings(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
export const MAX_NUMBERS=120;
// الأرقام التي سيحلها الطفل (مرتّبة تصاعدياً بلا تكرار)
export function getNumbers(){
  let arr=[];
  if(S.mode==='list'){arr=parseList(S.list);}
  else{let a=Math.max(0,Math.floor(+S.from||0)),b=Math.max(0,Math.floor(+S.to||0));if(a>b)[a,b]=[b,a];for(let i=a;i<=b&&arr.length<MAX_NUMBERS+1;i++)arr.push(i);}
  arr=[...new Set(arr.filter(n=>n>=0&&n<=999))].sort((x,y)=>x-y);
  if(arr.length>MAX_NUMBERS)arr=arr.slice(0,MAX_NUMBERS);
  if(!arr.length)arr=[1,2,3];
  return arr;
}
