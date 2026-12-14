import {createRequire} from 'module';const require=createRequire('/usr/lib/node_modules/');
let pw;try{pw=require('playwright');}catch(e){pw=createRequire(process.cwd()+'/')('playwright-core');}
const {chromium}=pw;
const [,, mode='menu', w='844', h='390', outdir='/tmp/claude-0/shots']=process.argv;
const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const ctx=await br.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:1,hasTouch:true,isMobile:true});
const page=await ctx.newPage();const errs=[];
page.on('console',m=>{if(['error','warning'].includes(m.type()))errs.push(m.type()+': '+m.text().slice(0,300));});
page.on('pageerror',e=>errs.push('PAGEERR '+e.message.slice(0,400)));
await page.goto('file:///home/claude/hajran/dist/index.html?dbg');
await page.waitForFunction(()=>window.__d,{timeout:60000});
await page.waitForTimeout(1500);
const shot=async n=>{await page.screenshot({path:`${outdir}/${n}.png`});};
if(mode==='menu'){await shot(`menu_${w}x${h}`);}
if(mode==='costumes'){
  await page.evaluate(()=>window.__d.openCostumes());await page.waitForTimeout(1200);
  const ids=await page.evaluate(()=>window.__d.COSTUMES.map(c=>c.id));
  const g=process.argv[6]||'boy';
  if(g==='girl'){await page.evaluate(()=>window.__d.setGender('girl'));await page.waitForTimeout(500);}
  for(const id of ids){await page.evaluate(i=>{window.__d.st.prevId=i;window.__d.previewApply();},id);await page.waitForTimeout(900);await shot(`cos_${g}_${id}_${w}x${h}`);}
}
console.log(errs.slice(0,15).join('\n')||'no errors');
await br.close();
