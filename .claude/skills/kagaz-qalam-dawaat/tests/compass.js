const APP=process.env.APP_DIR||require("path").resolve(__dirname,"../../../../kathakaar")+"/"; const SHOTS=process.env.SHOTS||require("os").tmpdir()+"/kqd-shots/"; require("fs").mkdirSync(SHOTS,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const out=[];
for (const lang of ["en","hi"]) for (const mob of [false,true]) {
 const ctx=await b.newContext(mob?{viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}:{viewport:{width:1280,height:900}});
 const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(lang+mob+':'+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(lang+mob+':console:'+m.text())});
 await p.addInitScript(()=>sessionStorage.setItem('kq.intro','1'));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForSelector('#wplan',{timeout:5000});
 if (lang==="hi") await p.click('[data-wl=hi]'); else await p.click('[data-wl=en]');
 await p.fill('#wname','Seema');
 if(!mob) await p.screenshot({path:`${SHOTS}c-welcome-${lang}.png`});
 await p.click('#wplan'); await p.waitForTimeout(lang==="hi"?1500:400);
 if (lang==="hi" && !(await p.$('.cmp'))) { await p.goto('http://localhost:8765/index.html#/compass'); await p.waitForTimeout(500);}
 out.push(lang+mob+' route '+await p.evaluate(()=>location.hash));
 if(!mob) await p.screenshot({path:`${SHOTS}c-q1-${lang}.png`});
 await p.click('[data-co=heart]'); await p.click('[data-co=memory]'); await p.click('#cnext');
 await p.click('[data-co=poetry]'); await p.click('[data-co=essay]'); await p.click('#cnext');
 await p.click('[data-co=s1]'); await p.waitForTimeout(400);
 await p.click('[data-co=t2]'); await p.waitForTimeout(400);
 await p.click('[data-co=ur]'); await p.waitForTimeout(400); await p.click('#cnext'); await p.waitForTimeout(500);
 const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('kathakaar.v1')));
 out.push(lang+mob+' type '+st.compass.type+' mix '+st.compass.mix+' tracks '+st.compass.tracks+' lv '+st.compass.lv+' xp '+st.xp+' name '+st.name);
 await p.screenshot({path:`${SHOTS}c-result-${lang}${mob?'-m':''}.png`,fullPage:true});
 await p.fill('#cline','So my grandmother\'s stories live on'); await p.fill('[data-gt="0"]','Write 5 nazms'); await p.check('[data-gd="1"]');
 await p.click('#cplan'); await p.waitForTimeout(400);
 out.push(lang+mob+' planner tracks '+await p.$$eval('.ptrack:checked',x=>x.map(c=>c.value).join(','))+' goal '+await p.inputValue('#pgoal')+' days '+await p.inputValue('#pdays')+' min '+await p.inputValue('#pmin'));
 await p.click('#pmake'); await p.waitForTimeout(300);
 await p.goto('http://localhost:8765/index.html#/home'); await p.waitForTimeout(500);
 out.push(lang+mob+' home has compass '+!!(await p.$('.cmp-home'))+' spark '+(await p.textContent('.quote')).slice(0,60));
 if(!mob) await p.screenshot({path:`${SHOTS}c-home-${lang}.png`});
 await p.goto('http://localhost:8765/index.html#/sparks'); await p.waitForTimeout(300);
 out.push(lang+mob+' sparks cards '+(await p.$$('#view .card')).length);
 if(!mob) await p.screenshot({path:`${SHOTS}c-sparks-${lang}.png`,fullPage:false});
 await p.goto('http://localhost:8765/index.html#/me'); await p.waitForTimeout(300);
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#nics')]); const f=await dl.path(); const ics=require('fs').readFileSync(f,'utf8');
 out.push(lang+mob+' ics events '+(ics.match(/BEGIN:VEVENT/g)||[]).length+' alarms '+(ics.match(/BEGIN:VALARM/g)||[]).length);
 if(!mob&&lang==="en") require('fs').writeFileSync(SHOTS+'spark.ics',ics);
 await p.goto('http://localhost:8765/index.html#/planner'); await p.waitForTimeout(300);
 const [d2]=await Promise.all([p.waitForEvent('download'),p.click('#pics')]); const i2=require('fs').readFileSync(await d2.path(),'utf8');
 out.push(lang+mob+' plan ics alarms '+(i2.match(/BEGIN:VALARM/g)||[]).length);
 // saathi greeting
 await p.goto('http://localhost:8765/index.html#/home'); await p.waitForTimeout(300); await p.click('#qsBtn'); await p.waitForTimeout(300);
 out.push(lang+mob+' saathi '+(await p.$$eval('#qsLog .qsm',x=>x.map(e=>e.textContent.slice(0,70)).join(' || '))));
 await ctx.close();
}
console.log(out.join('\n')); console.log('ERRORS',JSON.stringify(errs)); await b.close();})();
