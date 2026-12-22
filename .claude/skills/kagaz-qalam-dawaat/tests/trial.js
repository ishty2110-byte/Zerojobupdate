/* Tester trial (#/trial), install button and "Share my progress".
   usage: node trial.js            (app served at http://localhost:8765/ from kathakaar/)
   env:   KQD_URL=http://localhost:8765/   SHOTS=<folder for screenshots>
   Python's http.server rejects POST, so POSTs to "/" are intercepted with page.route and their urlencoded bodies checked.
   Checks: hidden Netlify forms list every field · data-trial.js loads only on #/trial · personal link sets the code (start kept, change asks) ·
   bad code refused · menu entry only for testers · consent first · day N from the start date (fake clock) and "finished" after 14 ·
   task Done + XP once · check-in POST (form-name, fields, no writing), one per day, editable, resend · survey locked before day 12, required
   answers, POST body, XP once, no score shown · offline → queued → sent once online · old feedback entries still sent · install: prompt
   captured and used, iPhone Safari / iPhone Chrome / Android steps, installed hides card and button, appinstalled toast, Home card once a day
   and not before the welcome box · share card PNG en + hi, no Writing Desk / exercise / beat / plan text, the share code never reads them ·
   Pixel 7, 360x740, iPhone SE layouts (overflow, tap targets, badge corner) · offline single file shows the copy fallback. */
const path = require("path"), fs = require("fs");
const SHOTS = process.env.SHOTS || require("os").tmpdir() + "/kqd-shots/trial/"; fs.mkdirSync(SHOTS, {recursive:true});
const BASE = process.env.KQD_URL || "http://localhost:8765/", U = BASE + "index.html";
const APP = process.env.APP_DIR || path.resolve(__dirname, "../../../../kathakaar") + "/";
const {chromium, devices} = require("playwright");
const ANDROID = {viewport:{width:360, height:740}, deviceScaleFactor:3, isMobile:true, hasTouch:true,
  userAgent:"Mozilla/5.0 (Linux; Android 13; SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"};
const IPHONE_CHROME = {...devices["iPhone SE"], userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1"};
const PHONES = {pixel7:devices["Pixel 7"], a360:ANDROID, se:devices["iPhone SE"], ichrome:IPHONE_CHROME};
const CI = ["form-name","bot-field","code","day","opened","minutes","did","confusing","mood","lang","device","app-version","fid"];
const SV = ["form-name","bot-field","code",...Array.from({length:10}, (_, i) => "sus" + (i+1)),"feels_like_me","hindi_clear","hindi_natural","most_useful","most_confusing","wrong_fact","recommend","pay","price","lang","device","app-version","fid"];
const MARK = "ZQX-DESK-MARKER-7731";
const errs = [], fails = [], passes = [];
const ok = (name, cond, extra) => { (cond ? passes : fails).push(name); console.log((cond ? "PASS " : "FAIL ") + name + (extra !== undefined && !cond ? "  " + JSON.stringify(extra).slice(0, 400) : "")); };
const BADGE = () => { const add = () => { if (document.getElementById("nl-badge-frame")) return; const d = document.createElement("div"); d.id = "nl-badge-frame";
  d.style.cssText = "position:fixed;right:0;bottom:0;width:201px;height:64px;z-index:2147483645;background:rgba(220,40,40,.55);pointer-events:none"; document.documentElement.appendChild(d); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add(); };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };
/* state seeded once per tab: a unique marker in the Writing Desk, an exercise answer, a beat and a plan note (none may ever leave the phone) */
const SEED = ([lang, extra]) => { sessionStorage.setItem("kq.intro","1"); if (!sessionStorage.getItem("t.init")) { sessionStorage.setItem("t.init","1");
  localStorage.setItem("kathakaar.v1", JSON.stringify(Object.assign({lang, name:"Asha Rao", welcomed:true, modV:1, xp:340, streak:{last:"", count:0},
    done:{story:[0,1,2,5], poetry:[0]}, desk:{mode:"prose", docs:{prose:"ZQX-DESK-MARKER-7731 my secret draft", screen:"", standup:""}},
    ex:{"story:0":"ZQX-DESK-MARKER-7731 exercise answer"}, beats:{struct:"Three-Act", title:"ZQX-DESK-MARKER-7731", data:{"Three-Act":["ZQX-DESK-MARKER-7731 beat"]}}}, extra||{}))); } };
async function ctx(b, phone, lang, {extra=null, clock=null, sw="block"}={}) {
  const c = await b.newContext({...PHONES[phone], locale: lang==="hi" ? "hi-IN" : "en-IN", serviceWorkers: sw, acceptDownloads: true});
  await c.addInitScript(BADGE); await c.addInitScript(SEED, [lang, extra]);
  const net = {mode:"ok", posts:[]};
  await c.route(u => new URL(u).pathname === "/", async (route, req) => { if (req.method() !== "POST") return route.continue();
    net.posts.push({body:req.postData()||"", ct:req.headers()["content-type"]||""}); return route.fulfill(net.mode === "ok" ? {status:200, body:"ok"} : {status:500, body:"err"}); });
  const p = await c.newPage(); if (clock) await p.clock.setFixedTime(clock);
  p.on("pageerror", e => errs.push(`${phone}/${lang}: ${e.message}`)); return [c, p, net]; }
const nav = async (p, r, w=500) => { await p.evaluate(r => location.hash = "#/" + r, r); await p.waitForTimeout(w); };
const parse = s => Object.fromEntries(new URLSearchParams(s));
const state = p => p.evaluate(() => JSON.parse(localStorage.getItem("kathakaar.v1")));
const queue = p => p.evaluate(() => JSON.parse(localStorage.getItem("kq.fbq") || "[]"));
const scripts = p => p.evaluate(() => [...document.scripts].map(s => (s.getAttribute("src")||"")).filter(Boolean));
async function pngOut(p, file) { const src = await p.getAttribute("#shImg", "src");
  const data = await p.evaluate(async s => { const b = await (await fetch(s)).blob(); return await new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); }); }, src);
  const buf = Buffer.from(data.split(",")[1], "base64"); fs.writeFileSync(SHOTS + file, buf); return buf; }
async function fillSurvey(p, {en=false}={}) {
  for (let i = 1; i <= 10; i++) await p.click(`#tsv .fbc:has(input[name=sus${i}][value="${(i % 5) + 1}"])`);
  await p.click('#tsv .fbc:has(input[name=feels_like_me][value="4"])');
  if (en) await p.check("#tsEn"); else { await p.click('#tsv .fbc:has(input[name=hindi_clear][value="5"])'); await p.click('#tsv .fbc:has(input[name=hindi_natural][value="3"])'); }
  await p.fill("#tsU", "The Writer Compass and the module examples."); await p.fill("#tsC", "Finding the quiz at first.");
  await p.click('#tsv .fbc:has(input[name=recommend][value="8"])'); await p.click('#tsv .fbc:has(input[name=tsp][value="workshops"])'); await p.click('#tsv .fbc:has(input[name=tsp][value="feedback"])');
  await p.fill("#tsP", "about 99 a month"); }

(async () => {
 const b = await chromium.launch();
 /* ---------- static: hidden Netlify forms, wiring ---------- */
 const html = fs.readFileSync(APP + "index.html", "utf8"), sw = fs.readFileSync(APP + "sw.js", "utf8"), bo = fs.readFileSync(APP + "build_offline.py", "utf8");
 for (const [name, F] of [["trial-checkin", CI], ["trial-survey", SV]]) { const hid = (html.match(new RegExp(`<form name="${name}"[\\s\\S]*?<\\/form>`))||[""])[0];
   ok(`hidden form ${name}: data-netlify + honeypot`, /data-netlify="true"/.test(hid) && /netlify-honeypot="bot-field"/.test(hid));
   const miss = F.filter(f => f !== "form-name" && !new RegExp(`name="${f}"`).test(hid)); ok(`hidden form ${name} lists every field`, !miss.length, miss); }
 ok("data-trial.js not in the first-screen scripts", !/<script src="data-trial\.js"/.test(html));
 ok("data-trial.js in sw.js REST and build_offline.py ORDER", /"data-trial\.js"/.test(sw) && /'data-trial\.js'/.test(bo));

 /* ---------- personal link, consent, day 1, check-in (English, Pixel 7) ---------- */
 {
  const [c, p, net] = await ctx(b, "pixel7", "en"); await p.goto(U + "#/home"); await p.waitForTimeout(900);
  ok("no Trial menu entry without a code", await p.locator('#nav a[href="#/trial"]').count() === 0);
  ok("data-trial.js not loaded on Home", !(await scripts(p)).some(s => s.includes("data-trial.js")));
  await p.goto(U + "#/trial?code=p07"); await p.waitForTimeout(900);
  ok("data-trial.js loaded on #/trial", (await scripts(p)).some(s => s.includes("data-trial.js")));
  let s = await state(p); ok("personal link stores the code and today as start", s.trial && s.trial.code === "P07" && s.trial.start === daysAgo(0), s.trial);
  ok("code removed from the address", await p.evaluate(() => location.hash) === "#/trial");
  ok("consent shown first, no forms yet", await p.isVisible("#tconsent") && await p.locator("#tci").count() === 0);
  const ctext = await p.textContent("#tconsent");
  ok("consent: test of the app, writing stays, code not name, 90 days, stop anytime, Tele-MANAS 14416, gift, 18+",
    ["not a test of you","stays on your phone","not your name","90 days","stop at any time","painful","14416","24x7","gift does not depend","18"].every(w => ctext.includes(w)));
  await p.waitForTimeout(2500); await p.screenshot({path:SHOTS + "en-consent.png", fullPage:true});
  await p.click("#tagree"); await p.waitForTimeout(500);
  s = await state(p); ok("I agree stores consent", !!s.trial.consent);
  ok("Trial menu entry appears", await p.locator('#nav a[href="#/trial"]').count() === 1);
  ok("Day 1 of 14 + today's task + minutes", /Day 1 of 14/.test(await p.textContent(".tday")) && /home screen/.test(await p.textContent("#ttask")) && /about 20 minutes/.test(await p.textContent("#ttask")));
  ok("Day 1 task has the install button", await p.locator("#ttask [data-inst]").count() === 1);
  ok("14 dots, day 1 marked today", await p.locator(".tdot").count() === 14 && await p.locator(".tdot.now").textContent() === "1");
  ok("survey locked on day 1", await p.isVisible("#tsLock") && await p.locator("#tsv").count() === 0);
  const xp0 = s.xp; await p.click("#tdone"); await p.waitForTimeout(400); await p.click("#tdone"); await p.waitForTimeout(300); await p.click("#tdone"); await p.waitForTimeout(300);
  s = await state(p); ok("Done tick toggles, +5 XP once", s.trial.done[1] === 1 && s.xp - xp0 === 5, {done:s.trial.done, xp:s.xp - xp0});
  ok("done day shows a gold dot", await p.locator(".tdot.done").count() === 1);
  /* check-in */
  await p.click("#tciSend"); await p.waitForTimeout(300); ok("check-in needs the first answer", net.posts.length === 0 && (await p.textContent("#tciErr")).length > 5);
  await p.click('#tci .fbc:has(input[name=tco][value=yes])'); await p.click('#tci .fbc:has(input[name=tcm][value="15-30"])');
  await p.click('#tci .fbc:has(input[name=tcd][value=module])'); await p.click('#tci .fbc:has(input[name=tcd][value=desk])'); await p.fill("#tcx", "The quiz button was hard to find.");
  await p.click('#tci .fbc:has(input[name=tcmo][value="4"])');
  await p.screenshot({path:SHOTS + "en-checkin-filled.png", fullPage:true});
  await p.click("#tciSend"); await p.waitForTimeout(700);
  ok("one check-in POST", net.posts.length === 1, net.posts.length);
  let f = parse(net.posts[0] ? net.posts[0].body : "");
  ok("form-name=trial-checkin, urlencoded, honeypot empty", f["form-name"] === "trial-checkin" && net.posts[0].ct.includes("x-www-form-urlencoded") && f["bot-field"] === "");
  ok("check-in: only the listed fields", Object.keys(f).every(k => CI.includes(k)) && CI.every(k => k in f), Object.keys(f));
  ok("check-in values", f.code === "P07" && f.day === "1" && f.opened === "yes" && f.minutes === "15-30" && f.did === "module,desk" && f.confusing.startsWith("The quiz") && f.mood === "4" && f.lang === "en" && /Android phone/.test(f.device) && f.fid, f);
  ok("check-in: no name, no writing", !/Asha|MARKER|secret|kathakaar\.v1/.test(decodeURIComponent(net.posts[0].body)));
  s = await state(p); ok("check-in +5 XP and remembered as sent", s.trial.ci[1].st === "sent" && s.xp - xp0 === 10, {ci:s.trial.ci, xp:s.xp - xp0});
  ok("thank-you shown, form says sent and can be changed", /Thank you/.test(await p.textContent("#tciStat")) && /change your answers/.test(await p.textContent("#tci")));
  ok("answers kept for editing", await p.isChecked("input[name=tcd][value=desk]") && await p.inputValue("#tcx") === "The quiz button was hard to find.");
  await p.click('#tci .fbc:has(input[name=tcm][value="30+"])'); await p.click("#tciSend"); await p.waitForTimeout(600);
  const f2 = parse(net.posts[1] ? net.posts[1].body : "");
  ok("resend the same day: second POST, same day, new id, no more XP", f2.day === "1" && f2.minutes === "30+" && f2.fid !== f.fid && (await state(p)).xp - xp0 === 10, f2);
  await p.waitForTimeout(2500); await p.screenshot({path:SHOTS + "en-trial-day1.png", fullPage:true});
  /* same link again: nothing changes; a different code asks first */
  await p.goto(U + "#/trial?code=P07"); await p.waitForTimeout(700); ok("same link again: no question", !(await p.isVisible("#modal.on")));
  await p.goto(U + "#/trial?code=P12"); await p.waitForTimeout(800);
  ok("different code: asks before changing", await p.isVisible("#tcYes") && (await state(p)).trial.code === "P07");
  await p.click("#modalBody [data-close]"); await p.waitForTimeout(700); ok("No keeps the old code", (await state(p)).trial.code === "P07");
  await p.goto(U + "#/trial?code=P12"); await p.waitForTimeout(800); await p.click("#tcYes"); await p.waitForTimeout(900);
  s = await state(p); ok("Yes changes the code and keeps the start", s.trial.code === "P12" && s.trial.start === daysAgo(0), s.trial);
  await p.goto(U + "#/trial?code=X99"); await p.waitForTimeout(800); ok("bad code refused", (await state(p)).trial.code === "P12");
  /* Settings: tester code field */
  await nav(p, "me", 700); ok("Settings: tester code field filled", await p.inputValue("#mtcode") === "P12");
  await p.fill("#mtcode", "P1"); await p.click("#mtcodeGo"); ok("Settings: bad code message", /P07/.test(await p.textContent("#mtcodeSt")));
  ok("Settings has the install and share buttons", await p.locator("#minst [data-inst]").count() === 1 && await p.locator("#view [data-share]").count() >= 1);
  /* Home card for testers */
  await nav(p, "home", 700); ok("Home shows the tester card", /Day 1 of 14/.test(await p.textContent(".thome")));
  await c.close();
 }

 /* ---------- day maths with a fake clock; survey from day 12; finished after 14 ---------- */
 {
  const T = (day) => ({trial:{code:"P03", start:"2026-03-01", consent:"2026-03-01"}});
  for (const [now, want] of [["2026-03-01T10:00:00", 1], ["2026-03-05T23:30:00", 5], ["2026-03-11T08:00:00", 11], ["2026-03-12T08:00:00", 12], ["2026-03-14T20:00:00", 14], ["2026-03-20T09:00:00", 20]]) {
   const [c, p] = await ctx(b, "pixel7", "en", {extra:T(), clock:new Date(now)}); await p.goto(U + "#/trial"); await p.waitForTimeout(800);
   const d = await p.evaluate(() => KQ.trialDay()), head = await p.textContent(".tday");
   ok(`fake date ${now.slice(0,10)} → day ${want}`, d === want && (want > 14 ? /Trial finished/.test(head) : head.includes(`Day ${want} of 14`)), {d, head});
   if (want === 11) ok("day 11: survey still locked", await p.isVisible("#tsLock"));
   if (want === 12) ok("day 12: survey open", await p.isVisible("#tsv"));
   if (want === 20) ok("after day 14: no check-in, survey still there", await p.locator("#tci").count() === 0 && await p.isVisible("#tsv"));
   await c.close(); }
 }

 /* ---------- survey: required answers, POST body, XP once, no score ---------- */
 {
  const [c, p, net] = await ctx(b, "pixel7", "en", {extra:{trial:{code:"P09", start:daysAgo(13), consent:daysAgo(13)}}}); await p.goto(U + "#/trial"); await p.waitForTimeout(900);
  ok("day 14: task mentions the survey", /final survey/.test(await p.textContent("#ttask")));
  const sus = await p.locator("#tsv fieldset[data-req^=sus]").count(); ok("10 SUS statements with a 5-point scale", sus === 10 && await p.locator("#tsv input[name=sus1]").count() === 5);
  await p.click("#tsvSend"); await p.waitForTimeout(300); ok("empty survey refused, questions marked", net.posts.length === 0 && await p.locator(".tq.tmiss").count() >= 14);
  await p.screenshot({path:SHOTS + "en-survey-missing.png"});
  await fillSurvey(p, {en:true}); await p.screenshot({path:SHOTS + "en-survey-filled.png", fullPage:true});
  const xp0 = (await state(p)).xp; await p.click("#tsvSend"); await p.waitForTimeout(800);
  const f = parse(net.posts[0] ? net.posts[0].body : "");
  ok("form-name=trial-survey, every field, nothing else", f["form-name"] === "trial-survey" && SV.every(k => k in f) && Object.keys(f).every(k => SV.includes(k)), Object.keys(f));
  ok("survey values", f.code === "P09" && f.sus1 === "2" && f.sus5 === "1" && f.sus10 === "1" && f.feels_like_me === "4" && f.hindi_clear === "english-only" && f.hindi_natural === "english-only"
    && f.recommend === "8" && f.pay === "workshops,feedback" && f.price === "about 99 a month" && f.most_useful.startsWith("The Writer") && f.wrong_fact === "", f);
  ok("survey: no name, no writing", !/Asha|MARKER|secret/.test(decodeURIComponent(net.posts[0].body)));
  const s = await state(p); ok("survey +30 XP once, marked sent", s.xp - xp0 === 30 && s.trial.survey === "sent", {xp:s.xp - xp0, sv:s.trial.survey});
  const txt = await p.textContent("#view"); ok("thanks shown, no score shown", /Survey sent/.test(txt) && !/score|SUS|\b\d{2}(\.\d)?\s*\/\s*100/.test(txt));
  await c.close();
 }

 /* ---------- offline queue → sent once online; old feedback entries keep working; app start retry ---------- */
 {
  const [c, p, net] = await ctx(b, "a360", "en", {extra:{trial:{code:"P21", start:daysAgo(12), consent:daysAgo(12)}}}); await p.goto(U + "#/trial"); await p.waitForTimeout(900);
  await c.setOffline(true);
  await p.click('#tci .fbc:has(input[name=tco][value=no])'); await p.click("#tciSend"); await p.waitForTimeout(500);
  await p.click('#tci .fbc:has(input[name=tco][value=yes])'); await p.click("#tciSend"); await p.waitForTimeout(500);
  let q = await queue(p); ok("offline check-in queued, same day replaced (one entry)", q.length === 1 && q[0].form === "trial-checkin" && q[0].f.opened === "yes" && net.posts.length === 0, q);
  ok("page says saved, will send", /sent automatically/.test(await p.textContent("#tciStat")) && await p.isVisible("#trq"));
  await fillSurvey(p); await p.click("#tsvSend"); await p.waitForTimeout(500);
  q = await queue(p); ok("offline survey queued", q.length === 2 && q[1].form === "trial-survey" && (await state(p)).trial.survey === "queued");
  await p.evaluate(() => { const q = JSON.parse(localStorage.getItem("kq.fbq")); q.unshift({id:"old1", t:Date.now(), f:{kind:"bug", rating:"", message:"an old queued feedback entry", page:"", lang:"en", device:"x", "app-version":"v", contact:"", fid:"old1"}}); localStorage.setItem("kq.fbq", JSON.stringify(q)); });
  await p.screenshot({path:SHOTS + "en-a360-queued.png"});
  await c.setOffline(false); await p.waitForTimeout(2500);
  const sent = net.posts.map(x => parse(x.body));
  ok("online: all three sent once, queue empty", (await queue(p)).length === 0 && sent.length === 3, sent.map(x => x["form-name"]));
  ok("old entry without a form name is sent as feedback", sent.some(x => x["form-name"] === "feedback" && x.fid === "old1"));
  ok("trial entries carry their form names", sent.filter(x => x["form-name"] === "trial-checkin").length === 1 && sent.filter(x => x["form-name"] === "trial-survey").length === 1);
  await p.evaluate(() => dispatchEvent(new Event("online"))); await p.waitForTimeout(800); ok("another online event sends nothing again", net.posts.length === 3);
  const s = await state(p); ok("after the queued send: check-in and survey marked sent", s.trial.ci[13].st === "sent" && s.trial.survey === "sent", s.trial);
  /* app start retry */
  await p.evaluate(() => localStorage.setItem("kq.fbq", JSON.stringify([{id:"r1", t:Date.now(), form:"trial-checkin", f:{code:"P21", day:"13", opened:"yes", minutes:"", did:"", confusing:"", mood:"", lang:"en", device:"x", "app-version":"v", fid:"r1"}}])));
  await p.reload(); await p.waitForTimeout(4500);
  ok("queued trial answer retried on app start", net.posts.length === 4 && parse(net.posts[3].body)["form-name"] === "trial-checkin" && (await queue(p)).length === 0);
  await c.close();
 }

 /* ---------- install button ---------- */
 {
  const BIP = () => { const e = new Event("beforeinstallprompt", {cancelable:true}); window.__prompted = 0; e.prompt = () => { window.__prompted++; return Promise.resolve(); };
    e.userChoice = Promise.resolve({outcome:"accepted"}); dispatchEvent(e); return e.defaultPrevented; };
  let [c, p] = await ctx(b, "pixel7", "en"); await p.goto(U + "#/home"); await p.waitForTimeout(900);
  ok("Android without the prompt: Home card shows", await p.locator("#instCard").count() === 1);
  await p.click("#instCard [data-inst]"); await p.waitForTimeout(400);
  ok("Android without the prompt: menu steps", await p.isVisible("#isteps") && /Add to Home screen/.test(await p.textContent("#isteps ol")) && /menu/.test(await p.textContent("#isteps ol")));
  await p.screenshot({path:SHOTS + "en-install-android.png"}); await p.click("#modalBody [data-close]"); await p.waitForTimeout(500);
  const prevented = await p.evaluate(BIP); await p.waitForTimeout(200);
  ok("beforeinstallprompt captured (default prevented)", prevented && (await p.evaluate(() => KQ.installState())).bip);
  await p.click("#instCard [data-inst]"); await p.waitForTimeout(500);
  ok("the button uses the browser's prompt", await p.evaluate(() => window.__prompted) === 1 && !(await p.isVisible("#isteps")));
  await p.evaluate(() => dispatchEvent(new Event("appinstalled"))); await p.waitForTimeout(300);
  ok("appinstalled: thank-you toast, card gone", /Thank you for installing/.test(await p.textContent("#toast")) && await p.locator("#instCard").count() === 0);
  await nav(p, "me", 600); ok("Settings says installed", /Installed on this device/.test(await p.textContent("#minst")));
  await nav(p, "home", 500); ok("card stays hidden after install", await p.locator("#instCard").count() === 0);
  await c.close();
  /* Not now: hidden for the day; at most one session a day */
  [c, p] = await ctx(b, "a360", "en"); await p.goto(U + "#/home"); await p.waitForTimeout(800);
  await p.click("#instCard [data-instno]"); await p.waitForTimeout(200); await nav(p, "desk"); await nav(p, "home");
  ok("Not now hides the card for today", await p.locator("#instCard").count() === 0 && (await state(p)).inst.no);
  await c.close();
  [c, p] = await ctx(b, "a360", "en", {extra:{inst:{seen:daysAgo(0)}}}); await p.goto(U + "#/home"); await p.waitForTimeout(800);
  ok("already shown in another session today: not again", await p.locator("#instCard").count() === 0);
  await c.close();
  [c, p] = await ctx(b, "a360", "en", {extra:{inst:{seen:daysAgo(1)}}}); await p.goto(U + "#/home"); await p.waitForTimeout(800);
  ok("next day: shown again", await p.locator("#instCard").count() === 1); await c.close();
  /* first visit: never before the welcome box is done */
  c = await b.newContext({...PHONES.a360, serviceWorkers:"block"}); await c.addInitScript(BADGE); await c.addInitScript(() => sessionStorage.setItem("kq.intro","1"));
  p = await c.newPage(); p.on("pageerror", e => errs.push("first: " + e.message)); await p.goto(U); await p.waitForTimeout(1200);
  ok("first visit: welcome box mentions installing, no install card behind it", await p.isVisible("#wbox") && /home screen/.test(await p.textContent("#wbox")) && await p.locator("#instCard").count() === 0);
  await p.click("#wgo"); await p.waitForTimeout(900); ok("after the welcome box: card may show", await p.locator("#instCard").count() === 1);
  await c.close();
  /* iPhone Safari, iPhone Chrome, installed */
  for (const [ph, lang] of [["se", "en"], ["se", "hi"], ["ichrome", "en"]]) {
   [c, p] = await ctx(b, ph, lang); await p.goto(U + "#/me"); await p.waitForTimeout(800);
   await p.click("#minst [data-inst]"); await p.waitForTimeout(400); const t = await p.textContent("#isteps");
   if (ph === "se") ok(`iPhone Safari (${lang}): Share → Add to Home Screen → Add`, /Add to Home Screen/.test(t) && (lang === "en" ? /Share/.test(t) : /शेयर/.test(t)) && await p.locator("#isteps .istep").count() >= 3 && !(await p.locator(".iwarn").count()));
   else ok("iPhone Chrome: open in Safari first", /open this link in Safari/.test(t) && /Add to Home Screen/.test(t));
   await p.screenshot({path:SHOTS + `${lang}-install-${ph === "se" ? "iphone" : "iphone-chrome"}.png`}); await c.close(); }
  c = await b.newContext({...PHONES.pixel7, serviceWorkers:"block"}); await c.addInitScript(BADGE); await c.addInitScript(SEED, ["en"]);
  await c.addInitScript(() => { const mm = window.matchMedia.bind(window); window.matchMedia = q => /display-mode: standalone/.test(q) ? {matches:true, media:q, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){}} : mm(q); });
  p = await c.newPage(); await p.goto(U + "#/home"); await p.waitForTimeout(800);
  ok("standalone (installed): no Home card", await p.locator("#instCard").count() === 0);
  await nav(p, "me", 600); ok("standalone: Settings says installed", /Installed/.test(await p.textContent("#minst")) && await p.locator("#minst [data-inst]").count() === 0);
  await c.close();
 }

 /* ---------- share my progress (en + hi) ---------- */
 for (const lang of ["en", "hi"]) {
  const [c, p] = await ctx(b, "pixel7", lang, {extra:{trial:{code:"P07", start:daysAgo(3), consent:daysAgo(3)}, compass:null}}); await p.goto(U + "#/home"); await p.waitForTimeout(900);
  await p.click("#view [data-share]"); await p.waitForSelector("#shImg", {timeout:8000}); await p.waitForTimeout(300);
  const buf = await pngOut(p, `${lang}-share-card.png`);
  ok(`${lang}: share card is a 1080x1350 PNG`, buf.slice(1, 4).toString() === "PNG" && buf.readUInt32BE(16) === 1080 && buf.readUInt32BE(20) === 1350);
  await p.screenshot({path:SHOTS + `${lang}-share-modal.png`});
  const d = await p.evaluate(() => ({data:KQ.shareData(), text:KQ.shareText(KQ.shareData(), true), alt:document.querySelector("#shImg").alt, src:KQ.shareSrc}));
  ok(`${lang}: share text has level, XP, code, tracks; first name only`, d.text.includes("340 XP") && d.text.includes("P07") && /Asha/.test(d.text) && !/Rao/.test(d.text) && d.data.tracks.length === 2, d.text);
  ok(`${lang}: no Writing Desk / exercise / beat text anywhere`, !JSON.stringify(d.data).includes(MARK) && !d.text.includes(MARK) && !d.alt.includes(MARK));
  ok(`${lang}: the share code never reads desk, exercises, beats, plan, sprints, log or backup`, !/S\.(desk|ex|beats|plan|sprints|log|lastBackup)\b|localStorage|JSON\.stringify\(S/.test(d.src), (d.src.match(/S\.(desk|ex|beats|plan|sprints|log)\b/g)||[]));
  if (lang === "hi") { ok("hi: Hindi text on the card", /प्रगति/.test(d.text) && /लगातार/.test(d.text));
    ok("hi: Devanagari font ready before drawing", await p.evaluate(() => document.fonts.check('400 40px "Tiro Devanagari Hindi"', "क़लम") && document.fonts.check("700 40px Mukta", "क़लम"))); }
  /* name off → redraw without it */
  await p.uncheck("#shName"); await p.waitForTimeout(1500); const alt2 = await p.getAttribute("#shImg", "alt"); ok(`${lang}: name checkbox off → no name`, !/Asha/.test(alt2));
  /* download (Chromium has no file share) */
  ok(`${lang}: Share hidden where files can't be shared, Download works`, !(await p.isVisible("#shGo")));
  const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#shDl")]); ok(`${lang}: download is the PNG`, dl.suggestedFilename() === "kagaz-qalam-dawaat-progress.png");
  await c.grantPermissions(["clipboard-read","clipboard-write"]).catch(()=>{}); await p.click("#shTxt"); await p.waitForTimeout(300);
  const clip = await p.evaluate(() => navigator.clipboard.readText().catch(() => "")); ok(`${lang}: copy as text`, clip.includes("kagaz-qalam-dawaat.netlify.app") && !clip.includes(MARK), clip.slice(0, 80));
  await c.close();
 }
 /* Web Share with files where available */
 {
  const [c, p] = await ctx(b, "pixel7", "en"); await p.addInitScript(() => { navigator.canShare = o => !!(o && o.files); navigator.share = o => { window.__shared = {n:o.files.length, type:o.files[0].type, text:o.text}; return Promise.resolve(); }; });
  await p.goto(U + "#/me"); await p.waitForTimeout(800); await p.click("#view [data-share]"); await p.waitForSelector("#shImg"); await p.waitForTimeout(200);
  await p.click("#shGo"); await p.waitForTimeout(300); const sh = await p.evaluate(() => window.__shared);
  ok("Web Share gets the PNG file and the text, never the desk text", sh && sh.n === 1 && sh.type === "image/png" && !sh.text.includes(MARK), sh); await c.close();
 }

 /* ---------- Hindi trial page ---------- */
 {
  const [c, p, net] = await ctx(b, "pixel7", "hi", {extra:{trial:{code:"P05", start:daysAgo(11), consent:daysAgo(11)}}}); await p.goto(U + "#/trial"); await p.waitForTimeout(1000);
  ok("hi: heading and day in Hindi", /टेस्टर ट्रायल/.test(await p.textContent("h1")) && /14 में से दिन 12/.test(await p.textContent(".tday")));
  const eng = await p.evaluate(() => { const w = document.createTreeWalker(document.querySelector("#view"), NodeFilter.SHOW_TEXT); let n, out = [];
    while ((n = w.nextNode())) { const v = n.nodeValue.trim(); if (/[A-Za-z]{3,}/.test(v) && !/^(Netlify|Tele-MANAS|kagaz-qalam-dawaat\.netlify\.app|XP)$/.test(v)) out.push(v); } return out.filter(v => !/^[^A-Za-z]*(Netlify|Tele-MANAS|IP|XP|Instagram|WhatsApp|kagaz-qalam-dawaat\.netlify\.app)/.test(v) && !/[\u0900-\u097F]/.test(v)); });
  ok("hi: no English-only text on the trial page", !eng.length, eng);
  await p.waitForTimeout(2500); await p.screenshot({path:SHOTS + "hi-trial-day12.png", fullPage:true});
  await p.locator("#tsv").scrollIntoViewIfNeeded(); await p.screenshot({path:SHOTS + "hi-survey.png"});
  await p.click('#tci .fbc:has(input[name=tco][value=yes])'); await p.click("#tciSend"); await p.waitForTimeout(600);
  const f = parse(net.posts[0] ? net.posts[0].body : ""); ok("hi: check-in sent with lang=hi", f["form-name"] === "trial-checkin" && f.lang === "hi" && f.day === "12");
  ok("hi: thank-you in Hindi", /शुक्रिया/.test(await p.textContent("#tciStat")));
  await nav(p, "me", 700); await p.locator("#minstc").scrollIntoViewIfNeeded(); await p.screenshot({path:SHOTS + "hi-settings-install.png"});
  await c.close();
  const [c2, p2] = await ctx(b, "pixel7", "hi"); await p2.goto(U + "#/trial?code=P44"); await p2.waitForTimeout(3000); await p2.screenshot({path:SHOTS + "hi-consent.png", fullPage:true});
  ok("hi: consent in Hindi", /शुरू करने से पहले/.test(await p2.textContent("#tconsent")) && /14416/.test(await p2.textContent("#tconsent"))); await c2.close();
  const [c3, p3] = await ctx(b, "pixel7", "en"); await p3.goto(U + "#/trial"); await p3.waitForTimeout(900); ok("no code: page explains and offers the code field", await p3.isVisible("#tcode"));
  await p3.fill("#tcode", "p33"); await p3.click("#tcodeGo"); await p3.waitForTimeout(600); ok("code field starts the trial", (await state(p3)).trial.code === "P33" && await p3.isVisible("#tconsent"));
  await p3.screenshot({path:SHOTS + "en-nocode-then-consent.png"}); await c3.close();
 }

 /* ---------- phone layouts ---------- */
 for (const phone of ["pixel7", "a360", "se"]) for (const lang of ["en", "hi"]) {
  const [c, p] = await ctx(b, phone, lang, {extra:{trial:{code:"P08", start:daysAgo(12), consent:daysAgo(12)}}}); await p.goto(U + "#/trial"); await p.waitForTimeout(900);
  const r = await p.evaluate(() => { const vw = innerWidth, over = document.scrollingElement.scrollWidth > vw + 1;
    const wide = [...document.querySelectorAll("#view *")].filter(e => e.offsetParent !== null && e.getBoundingClientRect().right > vw + 1).map(e => e.tagName + "." + e.className).slice(0, 4);
    const small = [...document.querySelectorAll("#view .fbc, #view .btn, #view input[type=text], #view textarea, #view label.tenonly")].filter(e => e.offsetParent !== null)
      .map(e => { const b = e.getBoundingClientRect(); return {t:(e.textContent||e.id||"").trim().slice(0,18), w:Math.round(b.width), h:Math.round(b.height)}; }).filter(o => o.h < 40 || o.w < 40);
    const bd = document.getElementById("nl-badge-frame").getBoundingClientRect(), hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const under = []; for (const id of ["tciSend", "tsvSend"]) { const e = document.getElementById(id); e.scrollIntoView({block:"center"}); let s = e.getBoundingClientRect(), t = document.elementFromPoint(s.left + s.width/2, s.top + s.height/2);
      if (!t || !e.contains(t)) under.push(id + ":center");
      window.scrollTo(0, 1e6); s = e.getBoundingClientRect(); if (s.bottom <= innerHeight && s.top >= 0 && hit(s, bd)) under.push(id + ":end"); }
    return {over, wide, small, under}; });
  ok(`${phone}/${lang}: trial page, no sideways overflow`, !r.over && !r.wide.length, r.wide);
  ok(`${phone}/${lang}: trial page tap targets >= 40 px`, !r.small.length, r.small);
  ok(`${phone}/${lang}: Send buttons clear of the badge and tappable`, !r.under.length, r.under);
  if (phone === "se") await p.screenshot({path:SHOTS + `${lang}-se-trial.png`, fullPage:true});
  /* share modal and install steps fit */
  await p.click(".thead2 [data-share]"); await p.waitForSelector("#shImg"); await p.waitForTimeout(200);
  const m = await p.evaluate(() => { const card = document.getElementById("modalBody").getBoundingClientRect(), bd = document.getElementById("nl-badge-frame").getBoundingClientRect();
    const btns = [...document.querySelectorAll("#shbox .btn")].filter(e => e.offsetParent !== null).map(e => e.getBoundingClientRect());
    return {fits: card.right <= innerWidth + 1 && card.left >= -1, small: btns.filter(b => b.height < 40).length, overBadge: card.bottom > bd.top && card.right > bd.left}; });
  ok(`${phone}/${lang}: share pop-up fits, big buttons, clear of the badge`, m.fits && !m.small && !m.overBadge, m);
  if (phone === "a360") await p.screenshot({path:SHOTS + `${lang}-a360-share-modal.png`});
  await c.close();
 }

 /* ---------- offline single file: copy fallback, share still works ---------- */
 {
  const c = await b.newContext({...PHONES.pixel7, locale:"en-IN"}); await c.addInitScript(SEED, ["en", {trial:{code:"P02", start:daysAgo(12), consent:daysAgo(12)}}]);
  await c.grantPermissions(["clipboard-read","clipboard-write"]).catch(()=>{});
  const p = await c.newPage(); p.on("pageerror", e => errs.push("file: " + e.message)); let posted = 0; p.on("request", r => { if (r.method() === "POST") posted++; });
  await p.goto("file://" + APP + "KagazQalamDawaat-offline.html#/trial"); await p.waitForTimeout(1500);
  const has = await p.evaluate(() => !!document.getElementById("tci"));
  if (!has) console.log("NOTE offline file: no trial page yet (rebuild with build_offline.py)");
  else {
   ok("offline file: trial page, no Send, copy fallback + note", await p.locator("#tciSend").count() === 0 && await p.isVisible("#tciCopy") && /offline file/.test(await p.textContent(".fbfile")));
   await p.click('#tci .fbc:has(input[name=tco][value=yes])'); await p.click("#tciCopy"); await p.waitForTimeout(400);
   const copied = await p.evaluate(() => navigator.clipboard.readText().catch(() => "")) || await p.evaluate(() => (document.getElementById("tcopytxt")||{}).value || "");
   ok("offline file: copy gives the check-in, nothing posted", /P02/.test(copied) && /Day 13/.test(copied) && !posted, copied.slice(0, 80));
   await nav(p, "home", 600); ok("offline file: no install card", await p.locator("#instCard").count() === 0);
   await p.click("#view [data-share]"); await p.waitForSelector("#shImg", {timeout:8000}); await p.waitForTimeout(300);
   const buf = await pngOut(p, "en-offline-file-share-card.png"); ok("offline file: share card PNG made offline (logo inside the file)", buf.slice(1, 4).toString() === "PNG" && buf.length > 50000, buf.length);
  }
  await c.close();
 }

 await b.close();
 console.log(`\n${passes.length} pass, ${fails.length} fail`); if (fails.length) console.log("FAILED:\n " + fails.join("\n "));
 console.log("ERRORS", JSON.stringify(errs)); console.log("shots:", SHOTS);
 process.exit(fails.length || errs.length ? 1 : 0);
})();
