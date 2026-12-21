const APP=process.env.APP_DIR||require("path").resolve(__dirname,"../../../../kathakaar")+"/"; const SHOTS=process.env.SHOTS||require("os").tmpdir()+"/kqd-shots/"; require("fs").mkdirSync(SHOTS,{recursive:true});
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const R=[];const errs=[];
const mk=async(state,opts={})=>{const c=await b.newContext({viewport:{width:1280,height:860},...opts});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(s=>{ if(!sessionStorage.getItem('t.init')){sessionStorage.setItem('t.init','1');localStorage.setItem('kathakaar.v1',JSON.stringify(s));}},state);return [c,p];};
const base={welcomed:true,name:"Seema",lang:"en"};
// 1 intro frames
let [c,p]=await mk(base); await p.goto('http://localhost:8765/index.html');
for (const t of [200,900,1600,2400,3300]) { await p.waitForTimeout(t-(t>200?[200,900,1600,2400][[900,1600,2400,3300].indexOf(t)]:0)); await p.screenshot({path:`${SHOTS}intro-${t}.png`}); }
R.push('intro visible at 3.3s: '+await p.evaluate(()=>document.querySelector('#intro').classList.contains('on'))+' typed: '+await p.evaluate(()=>document.querySelector('.kq-once')?.textContent));
await p.waitForTimeout(1200); R.push('intro closed by 4.5s: '+!(await p.evaluate(()=>document.querySelector('#intro').classList.contains('on'))));
// replay on reload same session? should not
await p.reload(); await p.waitForTimeout(300); R.push('intro again same session: '+await p.evaluate(()=>document.querySelector('#intro').classList.contains('on')));
// tap to skip
await c.close(); [c,p]=await mk(base); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(500); await p.click('#intro'); await p.waitForTimeout(700); R.push('tap skips: '+!(await p.evaluate(()=>document.querySelector('#intro').classList.contains('on'))));
// stars with streak
const td=new Date();const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
for (const n of [0,5,20]) { await c.close(); [c,p]=await mk({...base,streak:{last:ymd(td),count:n}}); await p.addInitScript(()=>sessionStorage.setItem('kq.intro','1')); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(400);
  R.push(`streak ${n}: stars on home ${await p.$$eval('#heroEmb .kq-sp',x=>x.length)}; caption: ${await p.textContent('.emb-cap')}`); }
await p.locator('#heroEmb').screenshot({path:SHOTS+'home-emblem-20.png'});
// tap emblem replays
await p.click('#heroEmb'); await p.waitForTimeout(100); R.push('tap emblem adds play: '+await p.$eval('#heroEmb .kq-emblem',e=>e.classList.contains('play')));
await p.waitForTimeout(500); await p.locator('#heroEmb').screenshot({path:SHOTS+'home-replay-mid.png'});
// glow position vs image: capture glow center
R.push('glow box '+JSON.stringify(await p.$eval('#heroEmb .kq-glow',g=>{const r=g.getBoundingClientRect(),e=g.parentElement.getBoundingClientRect();return [((r.left+r.width/2-e.left)/e.width*100).toFixed(1),((r.top+r.height/2-e.top)/e.height*100).toFixed(1)]})));
// ink drop on button
await p.goto('http://localhost:8765/index.html#/home'); await p.waitForTimeout(300);
const bb=await p.locator('.hero .btn.ghost').boundingBox(); await p.mouse.move(bb.x+20,bb.y+10); await p.mouse.down(); await p.waitForTimeout(60);
R.push('ink drop appears: '+(await p.$$('.kq-drop')).length+' ripple '+(await p.$$('.kq-ripple')).length); await p.screenshot({path:SHOTS+'inkdrop.png',clip:{x:bb.x-60,y:bb.y-60,width:200,height:140}}); await p.mouse.up();
// xp spark & scroll: tick a lesson
await p.goto('http://localhost:8765/index.html#/track/story'); await p.waitForTimeout(400);
const before=JSON.parse(await p.evaluate(()=>localStorage.getItem('kathakaar.v1'))).xp||0;
await p.evaluate(()=>{const d=document.querySelector('details.lesson'); d.open=true;});
const btn=await p.$('details.lesson [data-done], details.lesson .done-btn, details.lesson button.pri');
R.push('done button found: '+!!btn);
if(btn){ await btn.click(); await p.waitForTimeout(250); R.push('spark flying: '+(await p.$$('.kq-spark')).length); await p.screenshot({path:SHOTS+'spark.png'}); await p.waitForTimeout(1200); R.push('scroll shown: '+(await p.$$('.kq-scroll')).length+' '+(await p.$eval('.kq-scroll',e=>e.textContent).catch(()=>'')).slice(0,80)); await p.screenshot({path:SHOTS+'scroll.png'});}
R.push('xp gained '+((JSON.parse(await p.evaluate(()=>localStorage.getItem('kathakaar.v1'))).xp||0)-before));
// page turn class
await p.goto('http://localhost:8765/index.html#/library'); await p.waitForTimeout(50); R.push('page turn class: '+await p.$eval('#view',v=>v.classList.contains('turn')));
// level-up: set xp just below level 2
await c.close(); [c,p]=await mk({...base,xp:0}); await p.addInitScript(()=>sessionStorage.setItem('kq.intro','1'));
await p.goto('http://localhost:8765/index.html#/track/story'); await p.waitForTimeout(400);
const lv=await p.evaluate(()=>KK.levels.slice(0,3)); R.push('levels '+JSON.stringify(lv));
await c.close(); [c,p]=await mk({...base,xp:lv[1][0]-5}); await p.addInitScript(()=>sessionStorage.setItem('kq.intro','1'));
await p.goto('http://localhost:8765/index.html#/track/story'); await p.waitForTimeout(400); await p.evaluate(()=>{document.querySelector('details.lesson').open=true});
const b2=await p.$('details.lesson [data-done], details.lesson .done-btn, details.lesson button.pri'); if(b2){await b2.click(); await p.waitForTimeout(2300); R.push('level-up intro: '+await p.evaluate(()=>document.querySelector('#intro').classList.contains('on'))+' text: '+await p.evaluate(()=>document.querySelector('#intro .lvl-up')?.textContent)); await p.screenshot({path:SHOTS+'levelup.png'});}
// reduced motion
await c.close(); [c,p]=await mk(base,{reducedMotion:'reduce'}); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(500); R.push('reduced motion intro: '+await p.evaluate(()=>document.querySelector('#intro').classList.contains('on')));
const bb2=await p.locator('.hero .btn.ghost').boundingBox(); await p.mouse.click(bb2.x+5,bb2.y+5); R.push('reduced motion ink drop: '+(await p.$$('.kq-drop')).length);
// hindi intro
await c.close(); [c,p]=await mk({...base,lang:'hi'}); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(3300); R.push('hindi intro typed: '+await p.evaluate(()=>document.querySelector('.kq-once')?.textContent)+' sub: '+await p.evaluate(()=>document.querySelector('.kq-sub')?.textContent)); await p.screenshot({path:SHOTS+'intro-hi.png'});
// mobile intro
await c.close(); [c,p]=await mk(base,{viewport:{width:390,height:844},isMobile:true,hasTouch:true}); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(3000); await p.screenshot({path:SHOTS+'intro-mobile.png'});
console.log(R.join('\n')); console.log('ERRORS',JSON.stringify(errs)); await b.close();})();
