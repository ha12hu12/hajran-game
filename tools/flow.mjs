import {createRequire} from 'module';const require=createRequire('/usr/lib/node_modules/');
const {chromium}=require('playwright');
const [,, w='844', h='390', out='/tmp/claude-0/shots']=process.argv;
const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const ctx=await br.newContext({viewport:{width:+w,height:+h},hasTouch:true,isMobile:true});
const page=await ctx.newPage();const errs=[];
page.on('console',m=>{if(m.type()==='error'&&!/ERR_FILE|logo/.test(m.text()))errs.push(m.text().slice(0,300));});
page.on('pageerror',e=>errs.push('PAGEERR '+e.message.slice(0,400)));
await page.goto('file:///home/claude/hajran/dist/index.html?dbg');
await page.waitForFunction(()=>window.__d,{timeout:60000});await page.waitForTimeout(1000);
const shot=async n=>page.screenshot({path:`${out}/flow_${n}_${w}x${h}.png`});
// free play with ride
await page.evaluate(()=>window.__d.at(0,-20,0));await page.waitForTimeout(2500);await shot('free');
// door ui
await page.evaluate(()=>window.__d.doorNow());await page.waitForTimeout(3500);await shot('door');
// power sequence
await page.evaluate(()=>{window.__d.power();});
for(const t of [2500,3500,4000,4000]){await page.waitForTimeout(t);await shot('power'+t+'_'+Date.now()%1000);}
await page.waitForTimeout(8000);await shot('after');
// intro skate gift
await page.evaluate(()=>{window.__d.giveSkate&&window.__d.giveSkate();});
await page.waitForTimeout(1500);await shot('gift1');await page.waitForTimeout(1500);await shot('gift2');
console.log(errs.slice(0,15).join('\n')||'no errors');await br.close();
