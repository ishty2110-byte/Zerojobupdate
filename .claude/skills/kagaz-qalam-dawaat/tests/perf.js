const APP=process.env.APP_DIR||require("path").resolve(__dirname,"../../../../kathakaar")+"/"; const SHOTS=process.env.SHOTS||require("os").tmpdir()+"/kqd-shots/"; require("fs").mkdirSync(SHOTS,{recursive:true});
const CURV=(require('fs').readFileSync(require('path').join(__dirname,'../../../../kathakaar/sw.js'),'utf8').match(/const C = "(kqd-v\d+)"/)||[])[1];
/* First-visit speed on slow 4G (1.6 Mbps down, 150 ms) + lazy-loading safety checks.
   usage: node perf.js                 timings for this build + all the checks
          OLD_DIR=/path/to/old/kathakaar node perf.js   also times an older build (before vs after) and tests the upgrade from it
            (make one with: git archive <old-commit> kathakaar | tar -x -C /tmp/old)
          PERF_ONLY=1 node perf.js     timings only · CHECKS_ONLY=1 node perf.js   checks only
   Timings use perfserve.py (one shared 1.6 Mbps pipe for the page AND the service worker, 150 ms per request),
   plain (like `python3 -m http.server`) and gzip (like Netlify, which sends brotli: a little smaller still),
   plus the CDP emulation the phone test used (page only; the worker is not throttled there).
   Checks (cold cache, gzip server): deep link to a module; search finds a writer and a module; every route renders in
   English and Hindi; after the first visit and the background warm-up, every route works offline; the single file works from file://. */
const {chromium}=require('playwright'); const {spawn}=require('child_process'); const path=require('path');
const OLD=process.env.OLD_DIR; const ONLY=process.env.PERF_ONLY; const SKIP=process.env.CHECKS_ONLY;
const srv=[]; const serve=(dir,port,gz)=>{const a=[path.join(__dirname,'perfserve.py'),dir,String(port)]; if(gz)a.push('--gzip'); const p=spawn('python3',a,{stdio:'ignore'}); srv.push(p); return `http://127.0.0.1:${port}/`;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ROUTES=["home","compass","planner","weekly","track/story","track/novel","track/creative","track/poetry","track/film","track/tv","track/radio","track/micro","track/doc","track/short","track/standup","track/indian","track/copy","track/reels","track/viral","track/content","track/lang","track/grammar","track/society","genres","desk","beats","tests","library","works","methods","readroom","history","writers","top100","arabic","advice","money","forms","guides","guides?psych","guides?grammar","talks","sparks","me","feedback","trial"];
const PHONE={viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36',locale:'en-IN'};
/* in-page clock: splash painted, Home usable (#view has its h1), opening on, welcome box shown */
const MARKS=()=>{const M=window.__kq={};const t=()=>Math.round(performance.now());
  new MutationObserver(()=>{const v=document.querySelector('#view');if(!M.splash&&document.querySelector('#splash'))M.splash=t();
    if(!M.usable&&v&&v.querySelector('h1')&&!document.querySelector('#splash'))M.usable=t();
    if(!M.intro&&document.querySelector('#intro.on'))M.intro=t(); if(!M.welcome&&document.querySelector('#wbox'))M.welcome=t();}).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});};
async function firstVisit(b,url,{cdp,skip}={}){
  const c=await b.newContext(PHONE); await c.addInitScript(MARKS); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  if(cdp){const s=await c.newCDPSession(p); await s.send('Network.enable'); await s.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6e6/8,uploadThroughput:750e3/8});}
  let warm=null; await p.exposeFunction('__kqWarm',ms=>{warm=ms;}); await p.addInitScript(()=>{navigator.serviceWorker&&navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.kqd==='warm-done')window.__kqWarm(Math.round(performance.now()));});});
  const t0=Date.now(); await p.goto(url,{waitUntil:'commit'});
  if(skip){await p.waitForSelector('#intro.on',{timeout:60000}).catch(()=>{}); await p.waitForFunction(()=>window.__kq.usable,null,{timeout:60000}).catch(()=>{}); await p.mouse.click(200,300);}
  await p.waitForFunction(()=>window.__kq.welcome,null,{timeout:90000,polling:50}).catch(()=>{});
  const m=await p.evaluate(()=>({...window.__kq,fcp:Math.round((performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime||0)}));
  /* how long until the whole app is cached for offline (old builds: the worker's install finishing) */
  const until=Date.now()+180000; let ready=null;
  while(Date.now()<until){ if(warm){ready=warm;break;}
    const st=await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();const n=(await caches.keys()).length;return {act:!!(r&&r.active&&!r.installing&&!r.waiting),n,warmable:!!(window.KQ&&window.KQ.lazy)};}).catch(()=>({}));
    if(st.act&&!st.warmable){ready=Date.now()-t0;break;} await sleep(250);}
  m.offlineReady=ready; m.errors=errs.length; await c.close(); return m;}
const fmt=m=>`splash ${(m.fcp/1000).toFixed(1)}s · usable ${m.usable?(m.usable/1000).toFixed(1)+'s':'–'} · opening ${m.intro?(m.intro/1000).toFixed(1)+'s':'–'} · welcome ${m.welcome?(m.welcome/1000).toFixed(1)+'s':'–'} · all cached ${m.offlineReady?(m.offlineReady/1000).toFixed(0)+'s':'–'}${m.errors?' · ERR '+m.errors:''}`;

(async()=>{const b=await chromium.launch(); const bad=[]; const log=(...a)=>console.log(...a);
 try{
  const builds=SKIP?[]:[...(OLD?[['before',OLD+'/']]:[]),['after',APP]]; let port=8790;
  for(const [name,dir] of builds){ const raw=serve(dir,port++,false), gz=serve(dir,port++,true); await sleep(600);
    for(const [lbl,u,o] of [['plain  ',raw,{}],['gzip   ',gz,{}],['gzip, tap skips opening',gz,{skip:true}]]) log(`${name} ${lbl}: ${fmt(await firstVisit(b,u+'index.html',o))}`); }
  /* the phone test's own method: CDP throttling on the page, plain local server */
  if(!SKIP) log(`after  CDP throttle (page only, plain server): ${fmt(await firstVisit(b,'http://localhost:8765/index.html',{cdp:true}))}`);
  if(ONLY) return;
  const U=serve(APP,port++,true); await sleep(600);
  const ctxFor=async(st)=>{const c=await b.newContext(PHONE); await c.addInitScript(s=>{sessionStorage.setItem('kq.intro','1'); if(s&&!sessionStorage.getItem('t.init')){sessionStorage.setItem('t.init','1');localStorage.setItem('kathakaar.v1',JSON.stringify(s));}},st||null); const p=await c.newPage(); p.errs=[]; p.on('pageerror',e=>p.errs.push(e.message)); return [c,p];};
  const base={name:'Asha',welcomed:true,themeV:2,modV:1};
  /* 1. deep link to a module on a cold cache */
  { const [c,p]=await ctxFor({...base,lang:'en'}); const t=Date.now(); await p.goto(U+'index.html#/track/novel?m=7');
    const ok=await p.waitForSelector('details.lesson[data-i="7"][open] .msteps li',{timeout:30000}).then(()=>true,()=>false);
    log(`deep link #/track/novel?m=7 cold: ${ok?'opened module 8 in '+(Date.now()-t)+' ms':'FAIL'}`); if(!ok||p.errs.length)bad.push('deep link '+p.errs.join('|')); await c.close(); }
  /* 2. search on a cold cache: a writer and a module (Qalam Saathi's search covers every page) */
  for(const lang of ['en','hi']){ const [c,p]=await ctxFor({...base,lang}); await p.goto(U+'index.html#/home'); await p.waitForSelector('#view h1');
    const res=await p.evaluate(async lang=>{const a=await window.KQ.search('bukowski'), m=await window.KQ.search(lang==='hi'?'तस्वीरों में सोचना':'thinking in pictures'), h=await window.KQ.search('प्रेमचंद'); return [a,m,h].map(x=>x.slice(0,3).map(r=>r[1]).join(' , '));},lang);
    const ok=/writers\?q=Charles%20Bukowski/.test(res[0]) && /track\/film/.test(res[1]) && /writers\?q=/.test(res[2]);
    log(`search cold (${lang}): bukowski → ${res[0]} | module 'Thinking in pictures' → ${res[1]} | प्रेमचंद → ${res[2]}`); if(!ok||p.errs.length)bad.push('search '+lang+' '+p.errs.join('|'));
    /* the Writers page filter and the Saathi box too */
    await p.goto(U+'index.html#/writers?q=bukowski'); const w=await p.waitForFunction(()=>/Bukowski|बुकोव्स्की/.test((document.querySelector('#wres')||document.querySelector('#view')).innerText),null,{timeout:20000}).then(()=>true,()=>false); if(!w)bad.push('writers?q cold '+lang);
    await c.close(); }
  /* 3. every route on a cold cache, English and Hindi */
  for(const lang of ['en','hi']){ const [c,p]=await ctxFor({...base,lang}); await p.goto(U+'index.html#/home'); await p.waitForSelector('#view h1'); const slow=[];
    for(const r of ROUTES){ const t=Date.now(); await p.evaluate(r=>location.hash='#/'+r,r);
      const ok=await p.waitForFunction(()=>{const v=document.querySelector('#view');return v&&v.querySelector('h1')&&!v.querySelector('.kq-loading');},null,{timeout:30000,polling:50}).then(()=>true,()=>false);
      const ms=Date.now()-t; if(!ok)bad.push(`cold ${lang} ${r}`); if(ms>700)slow.push(`${r} ${ms}ms`);
      if(lang==='hi'&&r.startsWith('track/')){const hiOk=await p.evaluate(()=>/[\u0900-\u097F]/.test(document.querySelector('#view .lesson summary, #view h1').innerText)); if(!hiOk)bad.push('hindi missing on '+r);} }
    log(`cold routes (${lang}): ${ROUTES.length} rendered${slow.length?'; waited for data: '+slow.join(', '):''}${p.errs.length?' ERR '+p.errs.join('|'):''}`); if(p.errs.length)bad.push(lang+' route errors');
    await c.close(); }
  /* 4. first visit, wait for the background warm-up, then offline: every route still works (en + hi) */
  { const c=await b.newContext(PHONE); await c.addInitScript(()=>sessionStorage.setItem('kq.intro','1')); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    const t=Date.now(); await p.goto(U+'index.html#/home'); await p.waitForSelector('#view h1');
    const warm=await p.waitForFunction(()=>window.KQ&&window.KQ.warmed,null,{timeout:180000,polling:250}).then(()=>Date.now()-t,()=>null);
    const nCached=await p.evaluate(async()=>{const k=(await caches.keys()).filter(k=>/^kqd-v/.test(k)); return k.join(',')+': '+(await (await caches.open(k[0])).keys()).length+' files';});
    log(`background warm-up: ${warm?'everything cached '+(warm/1000).toFixed(1)+' s after the first visit started ('+nCached+')':'FAIL (not finished in 180 s)'}`); if(!warm){bad.push('warm-up');}
    await c.setOffline(true);
    for(const lang of ['en','hi']){ const q=await c.newPage(); q.on('pageerror',e=>errs.push('offline '+lang+': '+e.message));
      await q.addInitScript(l=>{if(!sessionStorage.getItem('t.l')){sessionStorage.setItem('t.l','1');localStorage.setItem('kathakaar.v1',JSON.stringify({name:'Asha',welcomed:true,themeV:2,modV:1,lang:l}));}},lang);
      await q.goto(U+'index.html#/home'); await q.waitForSelector('#view h1'); const fails=[];
      for(const r of ROUTES){ await q.evaluate(r=>location.hash='#/'+r,r); const ok=await q.waitForFunction(()=>{const v=document.querySelector('#view');return v&&v.querySelector('h1')&&!v.querySelector('.kq-loading,.kq-loadfail');},null,{timeout:8000,polling:50}).then(()=>true,()=>false); if(!ok)fails.push(r); }
      const fonts=await q.evaluate(async()=>{const r=await fetch('fonts/hind-devanagari-400-normal.woff2').then(x=>x.ok,()=>false); const a=await fetch('audio/kqd-theme.mp3').then(x=>x.ok,()=>false); return r&&a;});
      log(`offline after first visit (${lang}): ${ROUTES.length-fails.length}/${ROUTES.length} routes${fails.length?' FAILED: '+fails.join(', '):''} · fonts+audio cached ${fonts}`); if(fails.length||!fonts)bad.push('offline '+lang);
      await q.screenshot({path:SHOTS+`perf-offline-${lang}.png`}); await q.close(); }
    if(errs.length){bad.push('offline errors');log('offline errors',errs);} await c.close(); }
  /* 6. a returning user of the OLD version (its cache full) gets the new one cleanly, and stays fully offline-capable throughout (needs OLD_DIR) */
  if(OLD){ const up=port++; let s=spawn('python3',[path.join(__dirname,'perfserve.py'),OLD,String(up),'--gzip','--kbps','20000','--latency','20'],{stdio:'ignore'}); srv.push(s); await sleep(600); const UU=`http://127.0.0.1:${up}/`;
    const c=await b.newContext(PHONE); await c.addInitScript(()=>{sessionStorage.setItem('kq.intro','1'); if(!localStorage.getItem('kathakaar.v1'))localStorage.setItem('kathakaar.v1',JSON.stringify({name:'Asha',welcomed:true,themeV:2,modV:1,lang:'en',xp:120,done:{story:[0,1]}}));});
    const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.goto(UU+'index.html#/home'); await p.waitForSelector('#view h1');
    const swIdle=async want=>{for(let i=0;i<240;i++){const k=await p.evaluate(async w=>{const r=await navigator.serviceWorker.getRegistration(); const ks=await caches.keys(); return (r&&r.active&&!r.installing&&!r.waiting&&(!w||ks.includes(w)))?ks.filter(k=>/^kqd-v/.test(k)).join():'';},want).catch(()=>''); if(k)return k; await sleep(500);} return null;};
    const v0=await swIdle();
    s.kill(); await sleep(400); s=spawn('python3',[path.join(__dirname,'perfserve.py'),APP,String(up),'--gzip','--kbps','1600','--latency','150'],{stdio:'ignore'}); srv.push(s); await sleep(600); /* the new version goes live */
    await p.reload(); await p.waitForSelector('#view h1'); /* the old worker answers this one; the browser finds the new sw.js */
    await swIdle(CURV); /* the new worker installed and took over */
    await p.reload(); await p.waitForSelector('#view h1'); const lazyNow=await p.evaluate(()=>!!(window.KQ&&window.KQ.lazy));
    const mid=await p.evaluate(async()=>(await caches.keys()).join(','));
    /* offline before the new warm-up has finished: pages come from the old cache */
    await c.setOffline(true); await p.evaluate(()=>location.hash='#/track/film'); const midOk=await p.waitForFunction(()=>document.querySelector('#view .lesson summary'),null,{timeout:10000}).then(()=>true,()=>false);
    if(!midOk)log('  offline mid-way showed: '+(await p.textContent('#view')).replace(/\s+/g,' ').slice(0,160));
    await c.setOffline(false); const t=Date.now(); await p.reload(); await p.waitForSelector('#view h1');
    const warm=await p.waitForFunction(()=>window.KQ&&window.KQ.warmed,null,{timeout:180000,polling:250}).then(()=>Date.now()-t,()=>null);
    const end=await p.evaluate(async()=>(await caches.keys()).join(','));
    await c.setOffline(true); const fails=[]; for(const r of ROUTES){ await p.evaluate(r=>location.hash='#/'+r,r); const ok=await p.waitForFunction(()=>{const v=document.querySelector('#view');return v&&v.querySelector('h1')&&!v.querySelector('.kq-loading,.kq-loadfail');},null,{timeout:8000,polling:50}).then(()=>true,()=>false); if(!ok)fails.push(r); }
    const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('kathakaar.v1')));
    log(`upgrade ${v0}→${CURV}: new app ${lazyNow} · caches mid-way [${mid}] · offline mid-way ${midOk} · warm-up ${warm?(warm/1000).toFixed(0)+' s':'FAIL'} · caches after [${end}] · offline ${ROUTES.length-fails.length}/${ROUTES.length} · progress kept xp=${st.xp} done=${JSON.stringify(st.done)}${errs.length?' ERR '+errs.join('|'):''}`);
    if(!v0||!lazyNow||!midOk||!warm||end.split(',').filter(k=>/^kqd-v/.test(k)).join()!==CURV||fails.length||st.xp!==120||errs.length)bad.push('upgrade '+fails.join(','));
    await c.close(); }
  /* 5. single file from file:// with no network at all */
  { const c=await b.newContext({offline:true}); await c.addInitScript(()=>{sessionStorage.setItem('kq.intro','1');localStorage.setItem('kathakaar.v1',JSON.stringify({name:'Asha',welcomed:true,themeV:2,modV:1,lang:'en'}));}); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    const reqs=[]; p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))reqs.push(r.url());});
    await p.goto('file://'+APP+'KagazQalamDawaat-offline.html#/home'); await p.waitForSelector('#view h1'); const fails=[];
    for(const r of ROUTES){ await p.evaluate(r=>location.hash='#/'+r,r); const ok=await p.waitForFunction(()=>{const v=document.querySelector('#view');return v&&v.querySelector('h1')&&!v.querySelector('.kq-loading,.kq-loadfail');},null,{timeout:3000,polling:50}).then(()=>true,()=>false); if(!ok)fails.push(r); }
    const lazy=await p.evaluate(()=>window.KQ.lazy);
    log(`single file, file://, offline: ${ROUTES.length-fails.length}/${ROUTES.length} routes · loader ${lazy?'LAZY (wrong)':'off'} · network requests ${reqs.length}${errs.length?' ERR '+errs.join('|'):''}`);
    if(fails.length||lazy||errs.length)bad.push('single file '+fails.join(',')); await c.close(); }
 } finally { srv.forEach(s=>s.kill()); await b.close(); }
 console.log(bad.length?'FAIL '+JSON.stringify(bad):'ALL PERF CHECKS PASS'); process.exit(bad.length?1:0);
})();
