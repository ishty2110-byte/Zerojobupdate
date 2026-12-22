const APP=process.env.APP_DIR||require("path").resolve(__dirname,"../../../../kathakaar")+"/"; const SHOTS=process.env.SHOTS||require("os").tmpdir()+"/kqd-shots/"; require("fs").mkdirSync(SHOTS,{recursive:true});
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const bm=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const R=[];const errs=[];
const mk=async(state,opts={})=>{const c=await b.newContext({viewport:{width:1280,height:860},...opts});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(s=>{ if(!sessionStorage.getItem('t.init')){sessionStorage.setItem('t.init','1');localStorage.setItem('kathakaar.v1',JSON.stringify(s));}},state);return [c,p];};
const base={welcomed:true,name:"Seema",lang:"en"};
// opening timeline: a MutationObserver logs every phase class (ms since the overlay switched on) and every play() call
const TL=()=>{window.__tl=[];window.__plays=[];const t0={v:0};
 new MutationObserver(()=>{const el=document.querySelector('#intro');if(!el)return;const c=el.className;if(c.includes('on')&&!t0.v)t0.v=performance.now();
  if(c.includes('p-book')&&!window.__tb)window.__tb=performance.now();if(window.__tl.length&&window.__tl[window.__tl.length-1][1]===c)return;window.__tl.push([Math.round(performance.now()-(t0.v||performance.now())),c]);}).observe(document,{subtree:true,attributes:true,attributeFilter:['class']});
 window.__beats=[];window.__fl=[];window.__tw=[];const ms=()=>Math.round(performance.now()-(window.__tb||performance.now()));
 new MutationObserver(rs=>{for(const r of rs){const el=r.target;if(el.id==='intro'&&r.attributeName==='data-beat'&&el.dataset.beat)window.__beats.push([ms(),+el.dataset.beat,el.querySelectorAll('.kq-sp.on').length]);
  if(el.id==='intro'&&r.attributeName==='class'&&el.classList.contains('fl')&&!(r.oldValue||'').split(' ').includes('fl')&&!(window.__fl.length&&ms()-window.__fl[window.__fl.length-1]<60))window.__fl.push(ms());
  if(el.classList&&el.classList.contains('kq-sp')&&r.attributeName==='data-tw')window.__tw.push([ms(),+el.dataset.tw]);}}).observe(document,{subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['class','data-beat','data-tw']});
 const pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const r=pl.call(this);window.__au=this;window.__plays.push([this.dataset.clip||String(this.src).split('/').pop().slice(0,40),+this.currentTime.toFixed(2)]);r&&r.then(()=>window.__plays.push(['ok']),e=>window.__plays.push(['rejected:'+e.name]));return r;};};
const at=(tl,k)=>{const x=tl.find(e=>e[1].includes(k));return x?x[0]:-1;};
const rel=(tl,k,book=0)=>at(tl,k)<0?-1:at(tl,k)-(at(tl,'p-book')-book); // ms on the music's clock (origin = the book cue at 0 s)
// the cue lists in app.js (CUTS): stars twinkle on each beat, a soft gold flash on the clearest accents
const BEATS=[800,1270,1910,2550,3350,3680,4190,4820,5530], FLASH=[120,1270,2220,3350];
const near=(got,want,tol=130)=>want.every(w=>got.some(g=>Math.abs(g-w)<tol));
const beatCheck=async(p,label,want,fl)=>{const bt=await p.evaluate(()=>window.__beats),f=await p.evaluate(()=>window.__fl),tw=await p.evaluate(()=>window.__tw);
 R.push(label+' beats (ms, n, lit stars): '+JSON.stringify(bt)+' flashes: '+JSON.stringify(f));
 ok(label+': a beat cue on every beat', bt.length===want.length && near(bt.map(b=>b[0]),want), bt.map(b=>b[0]).join(' '));
 ok(label+': each beat lights a star or twinkles the lit ones', bt.every((b,i)=>i===0||b[2]>bt[i-1][2]||tw.some(t=>Math.abs(t[0]-b[0])<60)) && tw.length>=want.length-2, tw.length+' twinkles');
 ok(label+': soft gold flashes on the accents', f.length===fl.length && near(f,fl), f.join(' '));
 const gaps=f.slice(1).map((x,i)=>x-f[i]); ok(label+': flashes are photosensitivity-safe (under 3 per second)', gaps.every(g=>g>=333), 'min gap '+Math.min(...gaps)+' ms');};
const ok=(name,cond,info='')=>R.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
let [c,p]=await mk(base); await p.addInitScript(TL); await p.goto('http://localhost:8765/index.html');
let t0=Date.now(); const shotAt=async ms=>{const w=ms-(Date.now()-t0); if(w>0) await p.waitForTimeout(w); await p.screenshot({path:`${SHOTS}intro-${ms}.png`});};
let op=[]; for (const ms of [300,1000,1500,3000,4400,5400]) { await shotAt(ms); op.push(await p.evaluate(()=>{const i=document.querySelector('#intro .kq-emblem img');return i?(+getComputedStyle(i).opacity).toFixed(2):'-';})); }
ok('logo picture rises on the first hit, fully shown after it', +op[2]>0.95, 'img opacity at 0.3/1.0/1.5/3.0 s: '+op.slice(0,4).join(' / '));
await p.waitForTimeout(1600);
let tl=await p.evaluate(()=>window.__tl); R.push('timeline (blocked autoplay, full cut): '+JSON.stringify(tl.map(e=>[e[0],e[1].replace(/\bon\b ?/,'')])));
ok('logo arrives on the 0.12 s hit', Math.abs(rel(tl,'p-arrive')-120)<120, rel(tl,'p-arrive')+' ms');
ok('nib glow on 1.27 s', Math.abs(rel(tl,'p-nib')-1270)<120, rel(tl,'p-nib')+' ms');
ok('name with the lift, 3.35 s', Math.abs(rel(tl,'p-name')-3350)<120, rel(tl,'p-name')+' ms');
ok('fades on the last beat (5.53 s), gone with the music (~6.3 s)', Math.abs(rel(tl,'out')-5530)<130 && rel(tl,'out')+750<6400, (rel(tl,'out')+750)+' ms after the first cue; the story started '+at(tl,'p-book')+' ms after the overlay');
await beatCheck(p,'timer path',BEATS,FLASH);
ok('closed now', !(await p.evaluate(()=>document.querySelector('#intro').classList.contains('on'))));
ok('blocked autoplay: play rejected, no page error', JSON.stringify(await p.evaluate(()=>window.__plays)).includes('NotAllowedError'), JSON.stringify(await p.evaluate(()=>window.__plays)));
// replay on reload same session? should not
await p.reload(); await p.waitForTimeout(300); ok('no second opening in the same session', !(await p.evaluate(()=>document.querySelector('#intro').classList.contains('on'))));
// hint is shown when blocked, and tapping it starts the music in step with the animation
await c.close(); [c,p]=await mk(base); await p.addInitScript(TL); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(700);
ok('"tap for sound" hint shown when blocked', await p.isVisible('#intro .kq-snd'));
await p.screenshot({path:SHOTS+'intro-hint.png'});
await p.waitForTimeout(800); await p.click('#intro .kq-snd'); await p.waitForTimeout(400);
let pl=await p.evaluate(()=>window.__plays); const lastPlay=pl.filter(x=>x.length===2).pop();
const sync=await p.evaluate(()=>[window.__au.currentTime,(performance.now()-window.__tb)/1000]);
ok('hint tap starts the music in step with the animation', pl.some(x=>x[0]==='ok') && sync[0]>1.2 && Math.abs(sync[0]-sync[1])<0.3, 'music '+sync[0].toFixed(2)+' s vs animation '+sync[1].toFixed(2)+' s');
ok('hint tap does not skip the opening', await p.evaluate(()=>document.querySelector('#intro').classList.contains('on')));
await p.waitForTimeout(800); ok('music clock drives the cues after the hint', await p.evaluate(()=>{const a=document.querySelector('#intro');return a.classList.contains('p-nib');}));
// tap to skip
await c.close(); [c,p]=await mk(base); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(500); await p.click('#intro .box'); await p.waitForTimeout(700); ok('tap skips', !(await p.evaluate(()=>document.querySelector('#intro').classList.contains('on'))));
// returning user: the 2.3 s sound-logo cut
await c.close(); [c,p]=await mk(base); await p.addInitScript(()=>{ if(!localStorage.getItem('kq.fullOpen')) localStorage.setItem('kq.fullOpen',String(Date.now()-864e5)); }); await p.addInitScript(TL); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(3300);
tl=await p.evaluate(()=>window.__tl); R.push('timeline (short cut): '+JSON.stringify(tl.map(e=>[e[0],e[1].replace(/\bon\b ?/,'')])));
ok('short cut: arrive on 0.12 s, gone with the sound logo (2.84 s)', Math.abs(rel(tl,'p-arrive')-120)<120 && at(tl,'out')+550<3300 && rel(tl,'out')+550<2950, rel(tl,'p-arrive')+' / '+(rel(tl,'out')+550)+' ms of music, '+(at(tl,'out')+550)+' ms on screen');
await beatCheck(p,'short cut',[310,800,1270,1910,2220],[120,1270]);
ok('short cut uses the sound logo', JSON.stringify(await p.evaluate(()=>window.__plays)).includes('"mark"'));
// sound off: no music, same timeline
await c.close(); [c,p]=await mk({...base,fx:{sound:true,music:false,haptic:true,vol:.5}}); await p.addInitScript(TL); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(6500);
tl=await p.evaluate(()=>window.__tl); ok('opening music off: silent timeline still runs', at(tl,'p-arrive')>0 && at(tl,'out')>0 && (await p.evaluate(()=>window.__beats.length))===9 && !(await p.evaluate(()=>window.__plays.length)) && !(await p.isVisible('#intro .kq-snd').catch(()=>false)), at(tl,'out')+' ms');
// old saved settings (sound switched off before the music existed) keep a silent opening
await c.close(); [c,p]=await mk({...base,fx:{sound:false,haptic:true,vol:.5}}); await p.addInitScript(TL); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(1200);
ok('old "sound off" setting → no opening music', !(await p.evaluate(()=>window.__plays.length)));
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
await c.close(); [c,p]=await mk({...base,lang:'hi'}); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(5300); R.push('hindi intro typed: '+await p.evaluate(()=>document.querySelector('.kq-once')?.textContent)+' sub: '+await p.evaluate(()=>document.querySelector('.kq-sub')?.textContent)); await p.screenshot({path:SHOTS+'intro-hi.png'});
// mobile intro
await c.close(); [c,p]=await mk(base,{viewport:{width:390,height:844},isMobile:true,hasTouch:true}); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(4600); await p.screenshot({path:SHOTS+'intro-mobile.png'});

// music path (autoplay allowed): the clock follows the music, skip fades it, level-up plays its own clip
const mkm=async(state,opts={})=>{const c=await bm.newContext({viewport:{width:1280,height:860},deviceScaleFactor:1,...opts});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(s=>{ if(!sessionStorage.getItem('t.init')){sessionStorage.setItem('t.init','1');localStorage.setItem('kathakaar.v1',JSON.stringify(s));}},state);await p.addInitScript(TL);return [c,p];};
await c.close(); [c,p]=await mkm(base); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(2000);
ok('music path: opening music plays, no hint', JSON.stringify(await p.evaluate(()=>window.__plays)).includes('"ok"') && !(await p.isVisible('#intro .kq-snd')), JSON.stringify(await p.evaluate(()=>window.__plays)));
await p.waitForTimeout(4600); tl=await p.evaluate(()=>window.__tl); R.push('timeline (music clock): '+JSON.stringify(tl.map(e=>[e[0],e[1].replace(/\bon\b ?/,'')])));
ok('music path: arrive on 0.12 s of the music, name on the lift, gone by ~6.3 s', Math.abs(rel(tl,'p-arrive')-120)<120 && Math.abs(rel(tl,'p-name')-3350)<120 && at(tl,'out')>0 && rel(tl,'out')+750<6400, 'arrive '+rel(tl,'p-arrive')+' / name '+rel(tl,'p-name')+' / gone '+(rel(tl,'out')+750)+' ms of music; music started '+at(tl,'p-book')+' ms after the overlay');
await beatCheck(p,'music path',BEATS,FLASH);
ok('music path: music volume is soft (default 0.5 → ≈0.38)', Math.abs((await p.evaluate(()=>window.__au.volume))-0.375)<0.01, String(await p.evaluate(()=>window.__au.volume)));
await c.close(); [c,p]=await mkm(base); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(1500);
await p.evaluate(()=>{window.__vol=[];const a=[...document.querySelectorAll('audio')];}); 
await p.click('#intro .box'); await p.waitForTimeout(700);
ok('music path: tap skips', !(await p.evaluate(()=>document.querySelector('#intro').classList.contains('on'))));
// settings: switches persist, theme button toggles
await c.close(); [c,p]=await mkm(base); await p.addInitScript(()=>sessionStorage.setItem('kq.intro','1')); await p.goto('http://localhost:8765/index.html#/me'); await p.waitForTimeout(500);
await p.uncheck('#fxm'); await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(500);
ok('settings: opening-music switch persists', !(await p.isChecked('#fxm')) && await p.isChecked('#fxs') && (await p.evaluate(()=>JSON.parse(localStorage.getItem('kathakaar.v1')).fx.music))===false);
await p.check('#fxm'); await p.waitForTimeout(300);
const tb=p.locator('#fxm >> xpath=ancestor::div[contains(@class,"card")]//button[@data-kqtheme]').first();
await tb.click(); await p.waitForTimeout(600); const lbl=await tb.textContent();
ok('theme button plays and toggles to stop', /Stop/.test(lbl) && JSON.stringify(await p.evaluate(()=>window.__plays)).includes('"theme"'), lbl);
await p.locator('h3:has-text("Sound")').scrollIntoViewIfNeeded(); await p.screenshot({path:SHOTS+'settings-sound-en.png'});
await tb.click(); await p.waitForTimeout(500); ok('theme button stops', /Play/.test(await tb.textContent()));
// level-up clip
await c.close(); [c,p]=await mkm({...base,xp:(await (async()=>lv[1][0])())-5}); await p.addInitScript(()=>sessionStorage.setItem('kq.intro','1'));
await p.goto('http://localhost:8765/index.html#/track/story'); await p.waitForTimeout(400); await p.evaluate(()=>{document.querySelector('details.lesson').open=true});
const b3=await p.$('details.lesson [data-done], details.lesson .done-btn, details.lesson button.pri'); if(b3){await b3.click(); await p.waitForTimeout(2200);
 ok('level-up plays its own clip', JSON.stringify(await p.evaluate(()=>window.__plays)).includes('"level"'), JSON.stringify(await p.evaluate(()=>window.__plays)));}
// hindi: opening and settings
await c.close(); [c,p]=await mkm({...base,lang:'hi'}); await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(5000); await p.screenshot({path:SHOTS+'intro-hi-5000.png'});
await p.waitForTimeout(1600); await p.goto('http://localhost:8765/index.html#/me'); await p.waitForTimeout(500); await p.locator('#fxm').scrollIntoViewIfNeeded(); await p.screenshot({path:SHOTS+'settings-sound-hi.png'});
ok('hindi settings labels', /ओपनिंग संगीत/.test(await p.textContent('#view')) && /हमारी धुन सुनें/.test(await p.textContent('#view')) && /पन्ना पलटते समय धीमी धुन/.test(await p.textContent('#view')));
await c.close(); await bm.close(); console.log(R.join('\n')); console.log('ERRORS',JSON.stringify(errs)); await b.close();})();
