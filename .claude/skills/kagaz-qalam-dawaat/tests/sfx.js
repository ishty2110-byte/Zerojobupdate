// Tap notes and page-turn phrases from the tune's sound sprite (audio/kqd-sfx.mp3): order, no stacking, switches, offline file.
const APP=process.env.APP_DIR||require("path").resolve(__dirname,"../../../../kathakaar")+"/"; const SHOTS=process.env.SHOTS||require("os").tmpdir()+"/kqd-shots/"; require("fs").mkdirSync(SHOTS,{recursive:true});
const {chromium}=require('playwright');const fs=require('fs');
const SP=JSON.parse(fs.readFileSync(APP+'audio/kqd-sfx.json','utf8'));
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const R=[];const errs=[];
const ok=(name,cond,info='')=>R.push((cond?'PASS ':'FAIL ')+name+(info?' — '+info:''));
// app.js carries the sprite map inline: it must match the JSON next to the sound file
const m=fs.readFileSync(APP+'app.js','utf8').match(/const SPRITE = (\{.*?\});/);
ok('SPRITE in app.js matches audio/kqd-sfx.json', m && JSON.stringify(JSON.parse(m[1]))===JSON.stringify({taps:SP.taps,phrases:SP.phrases}));
// every buffer source that starts or stops is logged; the sprite is the only long buffer (> 10 s)
const HOOK=()=>{window.__src=[];let n=0;const S=AudioBufferSourceNode.prototype,st=S.start,sp=S.stop;
 S.start=function(w,off,dur){this.__id=++n;window.__src.push({ev:'start',id:this.__id,t:performance.now(),bd:this.buffer?this.buffer.duration:0,off:off||0,dur:dur||0,rate:this.playbackRate.value});return st.apply(this,arguments);};
 S.stop=function(w){window.__src.push({ev:'stop',id:this.__id,t:performance.now(),when:w,now:this.context.currentTime});return sp.apply(this,arguments);};};
const mk=async(url,state)=>{const c=await b.newContext({viewport:{width:1280,height:860}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(s=>{sessionStorage.setItem('kq.intro','1');if(!sessionStorage.getItem('t.init')){sessionStorage.setItem('t.init','1');localStorage.setItem('kathakaar.v1',JSON.stringify(s));}},state);
 await p.addInitScript(HOOK);await p.goto(url);await p.waitForTimeout(600);return [c,p];};
const spr=x=>x.ev==='start'&&x.bd>10, isTap=x=>spr(x)&&x.dur<0.6, isPhr=x=>spr(x)&&x.dur>1;
const idx=(arr,x)=>arr.findIndex(a=>Math.abs(a[0]-x.off)<1e-3&&Math.abs(a[1]-x.dur)<1e-3);
const log=p=>p.evaluate(()=>window.__src.splice(0));
const base={welcomed:true,name:"Seema",lang:"en"};
const navTo=async(p,r)=>{await p.click(`#nav a[href="#/${r}"]`);};
for (const [label,url] of [['site','http://localhost:8765/index.html#/me'],['offline file','file://'+APP+'KagazQalamDawaat-offline.html#/me']]) {
 let [c,p]=await mk(url,base);
 // first tap wakes the sound and decodes the sprite (the synth note covers it); then each tap plays the next note of the tune
 await p.click('#fxh'); await p.waitForTimeout(1200); await log(p);
 for (let i=0;i<10;i++){ await p.click('#fxh'); await p.waitForTimeout(180); }
 let L=(await log(p)).filter(isTap), ix=L.map(x=>idx(SP.taps,x));
 ok(label+': 10 taps → 10 notes of the sprite, in melody order (wrapping)', L.length===10 && ix.every((v,i)=>v>=0&&(i===0||v===(ix[i-1]+1)%SP.taps.length)), 'notes '+ix.join(','));
 ok(label+': tap notes vary their speed by at most ±1%', L.every(x=>Math.abs(x.rate-1)<=0.0101), L.map(x=>x.rate.toFixed(3)).join(' '));
 // a link that turns the page: the page sound + one phrase, no tap note
 await navTo(p,'library'); await p.waitForTimeout(500); L=await log(p);
 ok(label+': a navigation click plays one phrase and no tap note', L.filter(isPhr).length===1 && L.filter(isTap).length===0 && idx(SP.phrases,L.find(isPhr))>=0, JSON.stringify(L.filter(spr).map(x=>[x.off,x.dur])));
 // a button whose own handler moves to another page (Compass "skip" sets location.hash): also one phrase, no tap note
 await p.goto(url.replace('#/me','#/compass')); await p.waitForTimeout(500); await p.click('#fxh').catch(()=>{}); await log(p);
 if (await p.$('#cskip')) { await p.click('#cskip'); await p.waitForTimeout(500); L=await log(p);
  ok(label+': a button that changes page in its handler plays one phrase and no tap note', L.filter(isPhr).length===1 && L.filter(isTap).length===0, JSON.stringify(L.filter(spr).map(x=>[x.off,x.dur]))); }
 else R.push('(no #cskip on the compass page)');
 await navTo(p,'library'); await p.waitForTimeout(300); await log(p);
 // quick page turns: each new phrase stops the one before (never two at once), phrases rotate
 const routes=['methods','readroom','writers','home','library'];
 for (const r of routes){ await navTo(p,r); await p.waitForTimeout(220); } await p.waitForTimeout(400); L=await log(p);
 const ph=L.filter(isPhr); let stacked=0;
 ph.forEach((x,i)=>{ if(!i) return; const prev=ph[i-1], stop=L.find(y=>y.ev==='stop'&&y.id===prev.id&&y.t<=x.t+5); const endedBy=prev.t+prev.dur*1000; if(!stop && endedBy>x.t) stacked++; if(stop && stop.when-stop.now>0.25) stacked++; });
 ok(label+': quick page turns never stack phrases', ph.length===routes.length && stacked===0 && L.filter(isTap).length===0, ph.length+' phrases, rotating '+ph.map(x=>idx(SP.phrases,x)).join(','));
 // the switch: no phrases, notes still play
 await navTo(p,'me'); await p.waitForTimeout(400); await p.uncheck('#fxp'); await p.waitForTimeout(300); await log(p);
 await navTo(p,'library'); await p.waitForTimeout(400); L=await log(p);
 ok(label+': "Soft melody when pages turn" off → no phrase', L.filter(isPhr).length===0);
 await navTo(p,'me'); await p.waitForTimeout(400); await p.click('#fxh'); await p.waitForTimeout(250); L=await log(p);
 ok(label+': with the melody off, taps still play notes', L.filter(isTap).length===1);
 await p.check('#fxp'); await p.uncheck('#fxs'); await p.waitForTimeout(300); await log(p);
 for (let i=0;i<3;i++){ await p.click('#fxh'); await p.waitForTimeout(150); } await navTo(p,'library'); await p.waitForTimeout(400); L=await log(p);
 ok(label+': "Sound effects" off silences notes and phrases', L.filter(spr).length===0);
 if (label==='site') { await navTo(p,'me'); await p.waitForTimeout(400); await p.locator('#fxp').scrollIntoViewIfNeeded(); await p.screenshot({path:SHOTS+'sfx-settings-en.png'}); }
 await c.close();
}
// old saves (no melody setting) default to on
let [c,p]=await mk('http://localhost:8765/index.html#/me',{...base,fx:{sound:true,music:true,haptic:true,vol:.5}});
ok('old saves: page-turn melody defaults on', await p.isChecked('#fxp'));
await c.close(); console.log(R.join('\n')); console.log('ERRORS',JSON.stringify(errs)); await b.close();})();
