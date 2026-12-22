const APP=process.env.APP_DIR||require("path").resolve(__dirname,"../../../../kathakaar")+"/"; const SHOTS=process.env.SHOTS||require("os").tmpdir()+"/kqd-shots/"; require("fs").mkdirSync(SHOTS,{recursive:true});
const {chromium}=require('playwright');(async()=>{const PX=process.env.HTTPS_PROXY||process.env.https_proxy;const b=await chromium.launch(PX?{proxy:{server:PX}}:{});const c=await b.newContext({ignoreHTTPSErrors:false});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='https://kagaz-qalam-dawaat.netlify.app/';
for (const f of ['sw.js','manifest.webmanifest','img/kqd-icon-192.png','img/kqd-maskable-512.png','img/kqd-apple-180.png','data-quotes.js','data-compass.js','KagazQalamDawaat-offline.html']) { const r=await p.request.get(U+f); console.log(f,r.status(), f==='sw.js'?(await r.text()).slice(80,110):''); }
await p.addInitScript(()=>sessionStorage.setItem('kq.intro','1'));
await p.goto(U);await p.waitForSelector('#wplan',{timeout:15000});await p.click('[data-wl=en]');await p.click('#wplan');await p.waitForTimeout(600);
console.log('compass:',await p.textContent('#view h1'));
await p.goto(U+'#/home');await p.waitForTimeout(500);console.log('spark card:',(await p.textContent('.quote')).slice(0,60),'| urdu in brand:',/[\u0600-\u06FF]/.test(await p.textContent('.brand')));
await p.waitForTimeout(2000);const sw=c.serviceWorkers()[0];console.log('sw cache:',sw?await sw.evaluate(async()=>(await caches.keys()).join(',')):'none');
await p.addInitScript(()=>localStorage.setItem('kathakaar.v1',JSON.stringify({welcomed:true,lang:'hi',streak:{last:'2026-12-20',count:3}})));
const q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(U+'#/home');await q.waitForTimeout(800);console.log('returning hi user streak:',await q.textContent('#topXp'));
console.log('ERRORS',JSON.stringify(errs));await b.close();})();
