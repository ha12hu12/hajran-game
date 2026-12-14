// أسماء الأرقام بالعربية والإنجليزية + تقطيع الحروف + الأرقام الهندية
const AR_ONES=['صفر','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة','أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'];
const AR_TENS=['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'];
const AR_HUND=['','مائة','مائتان','ثلاثمائة','أربعمائة','خمسمائة','ستمائة','سبعمائة','ثمانمائة','تسعمائة'];
function arWords(n){
  if(n<20)return AR_ONES[n];
  if(n<100){const t=Math.floor(n/10),o=n%10;return o?AR_ONES[o]+' و'+AR_TENS[t]:AR_TENS[t];}
  const h=Math.floor(n/100),r=n%100;
  return r?AR_HUND[h]+' و'+arWords(r):AR_HUND[h];
}
const EN_ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const EN_TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function enWords(n){
  if(n<20)return EN_ONES[n];
  if(n<100){const t=Math.floor(n/10),o=n%10;return o?EN_TENS[t]+' '+EN_ONES[o]:EN_TENS[t];}
  const h=Math.floor(n/100),r=n%100;
  return EN_ONES[h]+' hundred'+(r?' '+enWords(r):'');
}
export const words=(n,lang)=>lang==='ar'?arWords(n):enWords(n);
const IND='٠١٢٣٤٥٦٧٨٩';
export const digits=(n,lang)=>lang==='ar'?String(n).replace(/\d/g,d=>IND[+d]):String(n);
// حروف الرقم: مصفوفة أحرف + مواضع الفواصل بين الكلمات
export function lettersOf(n,lang){
  const w=words(n,lang);const chars=[],gaps=[];
  for(const ch of w){
    if(ch===' '){if(chars.length)gaps.push(chars.length);continue;}
    chars.push(lang==='en'?ch.toUpperCase():ch);
  }
  return{chars,gaps,word:w};
}
export function parseList(str){
  const s=String(str||'').replace(/[٠-٩]/g,d=>IND.indexOf(d));
  const m=s.match(/\d+/g)||[];
  return m.map(Number);
}
