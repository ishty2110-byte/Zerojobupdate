const APP=process.env.APP_DIR||require("path").resolve(__dirname,"../../../../kathakaar")+"/"; const SHOTS=process.env.SHOTS||require("os").tmpdir()+"/kqd-shots/"; require("fs").mkdirSync(SHOTS,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const url='file://'+APP+'KagazQalamDawaat-offline.html';
const routes=["home","planner","weekly","track/content","track/lang","guides?psych","track/story","track/novel","track/radio","track/creative","track/poetry","track/copy","track/reels","track/viral","money","guides?earn","writers?q=bukowski","track/film","genres","desk","beats","tests","library","works","methods","readroom","history","writers","advice","arabic","forms","guides?grammar","guides?copyright","guides?courses","talks","me"];
for(const lang of ["en","hi"]){
 const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>errs.push(lang+": "+e.message));
 /* seed state before the app loads: setting it after load and reloading lets the app's pagehide save overwrite it */
 await p.addInitScript(l=>{sessionStorage.setItem("kq.intro","1");if(!sessionStorage.getItem("t.init")){sessionStorage.setItem("t.init","1");localStorage.setItem("kathakaar.v1",JSON.stringify({lang:l,name:"Asha",welcomed:true}));}},lang);
 await p.goto(url);if(await p.evaluate(()=>document.documentElement.lang)!==lang)errs.push(lang+": language not applied");
 for(const r of routes){await p.evaluate(r=>location.hash="#/"+r,r);await p.waitForTimeout(120);}
 await p.evaluate(()=>location.hash="#/forms");await p.waitForTimeout(150);await p.click('[data-f="0"]');await p.waitForTimeout(150);
 await p.screenshot({path:`${SHOTS}${lang}-formmodal.png`});
 await p.click('[data-close]');
 for(const r of ["home","track/content","track/lang","guides?psych","track/story","talks","guides?copyright","me"]){await p.evaluate(r=>location.hash="#/"+r,r);await p.waitForTimeout(200);
  await p.screenshot({path:`${SHOTS}${lang}-${r.replace(/[\/?]/g,'_')}.png`,fullPage:r!=="home"&&r!=="talks"});}
 if(lang==="hi"){ // list leftover english text nodes on a few views
  for(const r of ["home","planner","tests","desk","me","weekly"]){await p.evaluate(r=>location.hash="#/"+r,r);await p.waitForTimeout(150);
   const left=await p.evaluate(()=>{const w=document.createTreeWalker(document.querySelector('#view'),NodeFilter.SHOW_TEXT);const o=[];let n;while(n=w.nextNode()){const t=n.nodeValue.trim();if(/[A-Za-z]{3,}/.test(t)&&!/[\u0900-\u097F]/.test(t)&&n.parentNode.nodeName!=="TEXTAREA")o.push(t.slice(0,70));}return [...new Set(o)].slice(0,40);});
   console.log(r, JSON.stringify(left));}
 }
 await p.close();}
console.log("ERRORS",errs);await b.close();})();
