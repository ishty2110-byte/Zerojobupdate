/* Phone checks for the fixes from the live phone test (docs/qa/phone-live-*.md), fixes 1–13.
   usage: node phone.js            (app served at http://localhost:8765/ from kathakaar/)
   env:   KQD_URL=http://localhost:8765/   SHOTS=<folder for screenshots>   TAG=after (prefix for screenshot names)
   Netlify adds a 201x64 badge (iframe #nl-badge-frame, z-index 2147483645) at the bottom-right of the live site;
   here a stand-in of the same size is injected so we can check that none of our own buttons sit under it. */
const SHOTS = process.env.SHOTS || require("os").tmpdir() + "/kqd-shots/phone/"; require("fs").mkdirSync(SHOTS, {recursive:true});
const U = (process.env.KQD_URL || "http://localhost:8765/") + "index.html";
const TAG = process.env.TAG || "after";
const {chromium, devices} = require("playwright");
const ANDROID = {viewport:{width:360, height:740}, deviceScaleFactor:3, isMobile:true, hasTouch:true,
  userAgent:"Mozilla/5.0 (Linux; Android 13; SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"};
const PHONES = {pixel7:devices["Pixel 7"], a360:ANDROID, se:devices["iPhone SE"], land:devices["Pixel 7 landscape"]};
const errs = [], fails = [], passes = [];
const ok = (name, cond, extra) => { (cond ? passes : fails).push(name + (extra !== undefined ? "  " + (typeof extra === "string" ? extra : JSON.stringify(extra)) : "")); console.log((cond ? "PASS " : "FAIL ") + name + (extra !== undefined && !cond ? "  " + JSON.stringify(extra) : "")); };
const shot = (p, name, o={}) => p.screenshot({path:`${SHOTS}${TAG}-${name}.png`, ...o}).catch(e => console.log("shot failed", name, e.message));
const BADGE = () => { const add = () => { if (document.getElementById("nl-badge-frame")) return; const d = document.createElement("div"); d.id = "nl-badge-frame";
  d.style.cssText = "position:fixed;right:0;bottom:0;width:201px;height:64px;z-index:2147483645;background:rgba(220,40,40,.55);color:#fff;font:11px sans-serif;display:grid;place-items:center;pointer-events:auto";
  d.textContent = "badge stand-in 201x64"; document.documentElement.appendChild(d); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add(); };
/* seed a returning learner (opening skipped) unless fresh */
const SEED = ([lang, extra]) => { sessionStorage.setItem("kq.intro","1"); if (!sessionStorage.getItem("t.init")) { sessionStorage.setItem("t.init","1");
  localStorage.setItem("kathakaar.v1", JSON.stringify(Object.assign({lang, name:"Asha", welcomed:true}, extra||{}))); } };
async function ctx(b, phone, lang, {fresh=false, extra=null, locale}={}) {
  const c = await b.newContext({...PHONES[phone], locale: locale || (lang==="hi" ? "hi-IN" : "en-IN")});
  await c.addInitScript(BADGE); if (!fresh) await c.addInitScript(SEED, [lang, extra]);
  const p = await c.newPage(); p.on("pageerror", e => errs.push(`${phone}/${lang}: ${e.message}`)); return [c, p]; }
const nav = async (p, r, w=350) => { await p.evaluate(r => location.hash = "#/" + r, r); await p.waitForTimeout(w); };
/* geometry helpers (in page) */
const GEO = () => { window.__r = el => { const r = el.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, r:r.right, b:r.bottom}; };
  window.__hit = (a, b) => a && b && a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b && a.w > 0 && b.w > 0;
  window.__badge = () => { const e = document.getElementById("nl-badge-frame"); return e && __r(e); };
  window.__saathi = () => { const e = document.getElementById("qsBtn"); return e && e.offsetParent !== null && getComputedStyle(e).display !== "none" ? __r(e) : null; };
  /* is el clear of the badge and the Saathi button, and is its centre really tappable? */
  window.__clear = el => { const r = __r(el), bd = __badge(), qs = __saathi(); const cx = r.x + r.w/2, cy = r.y + r.h/2;
    const top = document.elementFromPoint(cx, cy); return {underBadge: __hit(r, bd), underSaathi: __hit(r, qs), tappable: !!top && (top === el || el.contains(top)), r}; }; };
async function geo(p){ await p.evaluate(GEO); }
/* mode "end": scroll the page (and the pop-up or menu it sits in) all the way down, as a reader who reached the end; "center": bring it to the middle */
async function clearOf(p, sel, name, {mode="end", all=false}={}) {
  await geo(p);
  const res = await p.evaluate(([sel, mode, all]) => { const els = [...document.querySelectorAll(sel)].filter(e => e.offsetParent !== null); if (!els.length) return {none:true};
    const list = all ? els : [els[els.length-1]]; const out = [];
    for (const el of list) { if (mode === "end") { window.scrollTo(0, 1e6); const sc = el.closest("#modalBody, .side"); if (sc) sc.scrollTop = 1e6; } else el.scrollIntoView({block:"center"});
      const c = __clear(el); out.push({t:(el.textContent||"").trim().slice(0,30), ...c}); }
    return {out}; }, [sel, mode, all]);
  if (res.none) { ok(`${name}: found ${sel}`, false); return; }
  const bad = res.out.filter(o => o.underBadge || o.underSaathi || !o.tappable);
  ok(`${name}: ${sel} clear of badge and Saathi, tappable`, !bad.length, bad.slice(0,3));
}
const T0 = Date.now();
(async () => {
 const b = await chromium.launch();

 /* ---------- 1. quizzes: shuffled, same order en/hi, stable, roughly uniform; answers still score ---------- */
 const orders = {};
 for (const lang of ["en","hi"]) {
  const [c, p] = await ctx(b, "pixel7", lang); await p.goto(U + "#/home"); await p.waitForTimeout(500);
  const data = await p.evaluate(async () => { const out = {quiz:{}, fix:{}};
   for (const t of KK.tracks) { if (!t.mods) continue; for (const lv of ["b","a","p"]) { sessionStorage.setItem("kq.lv."+t.id, lv); location.hash = "#/track/"+t.id+"?lv="+lv; await new Promise(r => setTimeout(r, 40)); while (document.querySelector("#view .kq-loading")) await new Promise(r => setTimeout(r, 30)); /* the track's file loads on demand */
     document.querySelectorAll(".mq").forEach(box => { out.quiz[box.dataset.mq] = [...box.querySelectorAll(".opt")].map(o => +o.dataset.oi + (o.dataset.qa==="1"?"*":"")).join(","); });
     document.querySelectorAll(".mfix").forEach(box => { out.fix[box.dataset.fix] = [...box.querySelectorAll(".mfo")].findIndex(o => o.dataset.good==="1"); }); } }
   out.tq = Object.fromEntries(Object.entries(KK.quizzes).map(([k,qs]) => [k, qs.map(q => q[2])])); return out; });
  orders[lang] = data; await c.close(); }
 const en = orders.en, hi = orders.hi, keys = Object.keys(en.quiz);
 ok("1 all 285 module quizzes rendered", keys.length === 285, keys.length);
 ok("1 same option order in English and Hindi", keys.every(k => en.quiz[k] === hi.quiz[k]) && Object.keys(en.fix).every(k => en.fix[k] === hi.fix[k]));
 const pos = [0,0,0,0]; keys.forEach(k => pos[en.quiz[k].split(",").findIndex(x => x.endsWith("*"))]++);
 ok("1 correct answer position roughly uniform (each 15–35%)", pos.every(n => n >= 0.15*keys.length && n <= 0.35*keys.length), pos);
 const tq = [0,0,0,0]; Object.values(en.tq).flat().forEach(i => tq[i]++);
 ok("1 track quizzes use the same shuffle (each 15–35%)", tq.every(n => n >= 0.15*285 && n <= 0.35*285), tq);
 const fixB = Object.values(en.fix).filter(x => x === 1).length, fk = Object.keys(en.fix);
 ok("1 A/B exercise: stronger version on B 35–65% of the time", fixB >= 0.35*fk.length && fixB <= 0.65*fk.length, fixB + "/" + fk.length);
 ok("1 A/B exercise no longer strictly alternates", fk.some(k => en.fix[k] !== (+k.split(":")[1] % 2 === 1 ? 0 : 1)));
 {
  const [c, p] = await ctx(b, "pixel7", "en", {extra:{ticks:{"mqa:story:2":1}}}); await p.goto(U + "#/track/story"); await p.waitForTimeout(500);
  const again = await p.evaluate(() => [...document.querySelectorAll('.mq[data-mq="story:0"] .opt')].map(o => o.dataset.oi).join(","));
  await p.reload(); await p.waitForTimeout(500);
  ok("1 order stable after reload", again === await p.evaluate(() => [...document.querySelectorAll('.mq[data-mq="story:0"] .opt')].map(o => o.dataset.oi).join(",")));
  const xp0 = await p.evaluate(() => JSON.parse(localStorage.getItem("kathakaar.v1")).xp || 0);
  await p.click('details.lesson[data-i="0"] > summary'); await p.click('.mq[data-mq="story:0"] .opt[data-qa="1"]'); await p.waitForTimeout(400);
  const st = await p.evaluate(() => { const b = document.querySelector('.mq[data-mq="story:0"] .opt[data-qa="1"]'); return {right:b.classList.contains("right"), oi:+b.dataset.oi}; });
  await p.evaluate(() => dispatchEvent(new Event("pagehide"))); const S1 = await p.evaluate(() => JSON.parse(localStorage.getItem("kathakaar.v1")));
  ok("1 right answer marked green and +5 XP", st.right && S1.xp - xp0 === 5, {st, xp:S1.xp});
  ok("1 saved answer is the option's own index", S1.ticks["mqa:story:0"] === st.oi, S1.ticks["mqa:story:0"]);
  await p.click('details.lesson[data-i="1"] > summary'); const wrongOi = await p.evaluate(() => { const w = document.querySelector('.mq[data-mq="story:1"] .opt[data-qa="0"]'); w.click(); return +w.dataset.oi; }); await p.waitForTimeout(300);
  await p.evaluate(() => dispatchEvent(new Event("pagehide"))); await p.reload(); await p.waitForTimeout(500);
  const back = await p.evaluate(() => ({w:[...document.querySelectorAll('.mq[data-mq="story:1"] .opt.wrong')].map(o => +o.dataset.oi), r:document.querySelectorAll('.mq[data-mq="story:1"] .opt.right').length,
    old:[...document.querySelectorAll('.mq[data-mq="story:2"] .opt')].map(o => (o.classList.contains("wrong")?"w":o.classList.contains("right")?"r":"-") + o.dataset.oi + (o.dataset.qa==="1"?"*":""))}));
  ok("1 wrong answer remembered on the same option after reload", back.w.length === 1 && back.w[0] === wrongOi && back.r === 1, back);
  const oldOk = back.old.some(x => x.includes("1")) && back.old.filter(x => x[0] !== "-").length >= 1 && (back.old.find(x => x.slice(1,2) === "1")[0] !== "-");
  ok("1 old save (mqa stored as unshuffled index 1) still shows on option 1", oldOk, back.old);
  /* track quiz: all correct = full score */
  await nav(p, "tests?story", 500); await p.evaluate(() => { const qs = KK.quizzes[document.querySelector("#qtabs .on").dataset.qt]; qs.forEach((q,i) => document.querySelector(`#quiz .opt[data-q="${i}"][data-o="${q[2]}"]`).click()); });
  await p.waitForTimeout(300); const res = await p.textContent("#qres"); ok("1 track quiz: all correct scores 15/15", /15\/15/.test(res), res);
  await c.close();
 }

 /* ---------- per phone and language ---------- */
 for (const phone of ["pixel7","a360","se"]) for (const lang of ["en","hi"]) {
  const tag = `${phone}-${lang}`;
  const [c, p] = await ctx(b, phone, lang); await p.goto(U + "#/home"); await p.waitForTimeout(600);
  /* 4. top bar stays after scrolling (topbar on phones) */
  await nav(p, "track/novel?m=3", 700); await p.evaluate(() => window.scrollTo(0, 3000)); await p.waitForTimeout(200);
  const tb = await p.evaluate(() => { const r = document.querySelector(".topbar").getBoundingClientRect(); return {top:r.top, sy:scrollY}; });
  ok(`4 ${tag} top bar pinned after scrolling`, tb.sy > 1000 && Math.abs(tb.top) < 1, tb);
  if (phone === "se") await shot(p, `topbar-after-scroll-${tag}`);
  /* 9. app name fits the top bar */
  const nm = await p.evaluate(() => { const e = document.querySelector(".topbar b"), t = document.querySelector(".topbar"); return {sw:e.scrollWidth, cw:e.clientWidth, sh:e.scrollHeight, ch:e.clientHeight, tw:t.scrollWidth, tcw:t.clientWidth, th:t.offsetHeight}; });
  ok(`9 ${tag} app name not cut off, top bar fits`, nm.sw <= nm.cw + 1 && nm.sh <= nm.ch + 2 && nm.tw <= nm.tcw + 1 && nm.th <= 70, nm);
  /* 2/3/6. end of a module: Mark complete clear; Next module appears */
  await nav(p, "track/story", 500); await p.click('details.lesson[data-i="4"] > summary'); await p.waitForTimeout(200);
  await clearOf(p, 'details.lesson[data-i="4"] [data-done]', `2/3 ${tag} last module of the page: Mark complete`);
  await p.click('details.lesson[data-i="4"] > summary'); await p.click('details.lesson[data-i="0"] > summary'); await p.waitForTimeout(200);
  await clearOf(p, 'details.lesson[data-i="0"] [data-done]', `2/3 ${tag} module`, {mode:"center"});
  await p.click('details.lesson[data-i="0"] [data-done]'); await p.waitForTimeout(500);
  const nx = await p.evaluate(() => { const c = document.getElementById("modnext"); return c ? c.textContent.replace(/\s+/g," ").trim() : null; });
  ok(`6 ${tag} "Next module" after Mark complete`, !!nx && (lang==="en" ? /Next module/.test(nx) : /अगला मॉड्यूल/.test(nx)), nx);
  await clearOf(p, "#modnext [data-nx]", `6 ${tag} next button`, {mode:"center"});
  await p.waitForTimeout(2600);
  if (phone === "pixel7") { await p.evaluate(() => document.getElementById("modnext") && document.getElementById("modnext").scrollIntoView({block:"center"})); await p.waitForTimeout(150); await shot(p, `module-end-next-${tag}`); }
  await p.click("#modnext [data-nx]"); await p.waitForTimeout(700);
  const n1 = await p.evaluate(() => ({h:location.hash, open:!!document.querySelector('details.lesson[data-i="1"][open]')}));
  ok(`6 ${tag} Next module opens module 2`, /m=1/.test(n1.h) && n1.open, n1);
  /* finish the Beginner level without ever tapping a level tab */
  for (const i of [1,2,3,4]) { await p.evaluate(i => { const d = document.querySelector(`details.lesson[data-i="${i}"]`); d.open = true; d.querySelector("[data-done]").click(); }, i); await p.waitForTimeout(150); }
  await p.waitForTimeout(900);
  const up = await p.evaluate(() => { const c = document.getElementById("modnext"); return c ? c.textContent.replace(/\s+/g," ").trim() : null; });
  ok(`6 ${tag} level finished: "Go to Advanced"`, !!up && (lang==="en" ? /Go to Advanced/.test(up) : /उन्नत स्तर पर चलें/.test(up)), up);
  await p.evaluate(() => document.querySelector("#modnext .btn.pri").click()); await p.waitForTimeout(700);
  const adv = await p.evaluate(() => ({tab:(document.querySelector(".lvtabs button.on")||{}).dataset, open:[...document.querySelectorAll("details.lesson[open]")].map(d => d.dataset.i)}));
  ok(`6 ${tag} goes to the Advanced level, first module open`, adv.tab && adv.tab.lv === "a" && adv.open.length === 1, adv);
  /* 2. bottom padding: last buttons on Home, Compass, Writing Desk are clear */
  await nav(p, "home", 500); await clearOf(p, "#view a, #view button", `2 ${tag} home last link`);
  await nav(p, "compass", 500); await p.evaluate(() => { const o = document.querySelectorAll(".cmp-o"); if (o[0]) o[0].click(); if (o[1]) o[1].click(); }); await p.waitForTimeout(200);
  await clearOf(p, "#cnext", `2 ${tag} compass Next`);
  await nav(p, "desk", 500); await clearOf(p, "#view button", `2 ${tag} desk last button`);
  await nav(p, "weekly", 400);
  /* 7. long toast: wraps in a readable box, clear of Saathi, badge and edges */
  await nav(p, "home", 400);
  await p.evaluate(l => { const t = document.getElementById("toast"); clearTimeout(t._h); /* an app toast (e.g. "saving for offline") must not hide ours mid-check */ t.textContent = l==="hi" ? "ऐप ऑफ़लाइन इस्तेमाल के लिए सेव हो रहा है… पेज थोड़ी देर खुला रखें (Wi-Fi सबसे अच्छा)।" : "Saving the app for offline use… keep this page open for a moment (Wi-Fi is best)."; t.classList.add("on"); clearTimeout(t._h); }, lang);
  await p.waitForTimeout(450); await geo(p);
  const ts = await p.evaluate(() => { const t = document.getElementById("toast"); clearTimeout(t._h); t.style.transition = "none"; t.classList.add("on"); /* an app toast that came in meanwhile (e.g. "ready offline") may have started hiding ours: measure it shown */ const r = __r(t); t.style.transition = ""; return {r, vw:innerWidth, lines:Math.round(t.clientHeight / parseFloat(getComputedStyle(t).lineHeight)), badge:__hit(r, __badge()), saathi:__hit(r, __saathi())}; });
  ok(`7 ${tag} long toast wide and readable`, ts.r.w >= Math.min(300, ts.vw - 48) && ts.r.x >= 8 && ts.r.r <= ts.vw - 8 && ts.lines <= 4, ts);
  ok(`7 ${tag} toast clear of Saathi and badge`, !ts.badge && !ts.saathi, ts);
  if (phone === "a360") await shot(p, `long-toast-${tag}`);
  await p.evaluate(() => document.getElementById("toast").classList.remove("on"));
  /* 2/3/5. writer pop-up: Saathi hidden, Close clear of the badge; Back closes the pop-up first */
  await nav(p, "writers", 500); await p.fill("#wq", lang==="hi" ? "प्रेमचन्द" : "Premchand"); await p.waitForTimeout(200);
  const nW = await p.evaluate(() => document.querySelectorAll("[data-wr]").length); ok(`17 ${tag} writer search finds Premchand (spelling variant in Hindi)`, nW >= 1, nW);
  await p.click("[data-wr]"); await p.waitForTimeout(300);
  const qsHidden = await p.evaluate(() => getComputedStyle(document.getElementById("qsBtn")).display === "none");
  ok(`2 ${tag} Saathi hidden while a pop-up is open`, qsHidden);
  await clearOf(p, "#modalBody [data-close]", `3 ${tag} pop-up Close`);
  if (phone === "se") await shot(p, `writer-popup-close-${tag}`);
  await p.evaluate(() => history.back()); await p.waitForTimeout(500);
  const bk = await p.evaluate(() => ({on:document.getElementById("modal").classList.contains("on"), h:location.hash, q:document.getElementById("wq") && document.getElementById("wq").value}));
  ok(`5 ${tag} Back closes the pop-up and stays on the page`, !bk.on && /writers/.test(bk.h) && !!bk.q, bk);
  await p.evaluate(() => history.back()); await p.waitForTimeout(500);
  ok(`5 ${tag} next Back leaves the page as usual`, !/writers/.test(await p.evaluate(() => location.hash)), await p.evaluate(() => location.hash));
  await nav(p, "writers", 400); await p.fill("#wq", "Premchand"); await p.waitForTimeout(150); await p.click("[data-wr]"); await p.waitForTimeout(250);
  await p.evaluate(() => document.querySelector("#modalBody [data-close]").click()); await p.waitForTimeout(500);
  const cl = await p.evaluate(() => ({on:document.getElementById("modal").classList.contains("on"), h:location.hash}));
  await p.evaluate(() => history.back()); await p.waitForTimeout(500);
  const afterClose = await p.evaluate(() => location.hash);
  ok(`5 ${tag} Close leaves no extra history step`, !cl.on && /writers/.test(cl.h) && !/writers/.test(afterClose), {cl, afterClose});
  await nav(p, "genres", 400); await p.click("[data-g]"); await p.waitForTimeout(250); await p.click('#modalBody a[href="#/desk"]'); await p.waitForTimeout(600);
  const g1 = await p.evaluate(() => ({h:location.hash, on:document.getElementById("modal").classList.contains("on")})); await p.evaluate(() => history.back()); await p.waitForTimeout(500);
  const g2 = await p.evaluate(() => location.hash);
  ok(`5 ${tag} link inside a pop-up: goes there, Back returns to the page`, /desk/.test(g1.h) && !g1.on && /genres/.test(g2), {g1, g2});
  /* 2. menu drawer hides Saathi */
  await p.click("#menuBtn"); await p.waitForTimeout(350);
  ok(`2 ${tag} Saathi hidden while the menu is open`, await p.evaluate(() => getComputedStyle(document.getElementById("qsBtn")).display === "none"));
  await clearOf(p, "#nav a", `3 ${tag} last menu item`);
  await p.click("#scrim", {position:{x:330 > 300 ? 300 : 300, y:300}}).catch(() => p.evaluate(() => document.getElementById("scrim").click())); await p.waitForTimeout(300);
  ok(`2 ${tag} Saathi back after the menu closes`, await p.evaluate(() => getComputedStyle(document.getElementById("qsBtn")).display !== "none"));
  /* 8. tap targets */
  const small = [];
  for (const r of ["top100","methods","history","talks","readroom","me","planner","tests"]) { await nav(p, r, 350);
    small.push(...await p.evaluate(r => [...document.querySelectorAll("#view .tabs button, #view label.chip, #view label, #view select, #view .btn, #view input[type=range]")]
      .filter(e => e.offsetParent !== null && (e.tagName !== "LABEL" || e.querySelector("input[type=checkbox]"))).map(e => [r, e.tagName, (e.textContent||e.id||"").trim().slice(0,20), Math.round(e.getBoundingClientRect().height)]).filter(x => x[3] < 40), r)); }
  await nav(p, "home", 300); await p.click("#qsBtn"); await p.waitForTimeout(300);
  small.push(...await p.evaluate(() => [...document.querySelectorAll(".qschips button")].map(e => ["saathi", "chip", e.textContent.slice(0,16), Math.round(e.getBoundingClientRect().height)]).filter(x => x[3] < 40)));
  ok(`8 ${tag} tabs, chips, filters, checkboxes at least 40 px tall`, !small.length, small.slice(0,6));
  /* 13. Saathi on a short screen (keyboard that resizes the page): the chat keeps room */
  const vp = PHONES[phone].viewport; await p.setViewportSize({width:vp.width, height:400}); await p.focus("#qsIn"); await p.waitForTimeout(400);
  const kb = await p.evaluate(() => ({log:document.getElementById("qsLog").clientHeight, panel:document.getElementById("qsPanel").getBoundingClientRect().bottom, ih:innerHeight}));
  ok(`13 ${tag} Saathi with a 400 px tall screen: chat at least 150 px`, kb.log >= 150 && kb.panel <= kb.ih, kb);
  await p.setViewportSize(vp); await p.evaluate(() => document.getElementById("qsX").click());
  await c.close();
 }

 /* ---------- 13. keyboard over the page (visualViewport shrinks, the page does not) ---------- */
 { const c = await b.newContext({...PHONES.pixel7}); await c.addInitScript(BADGE); await c.addInitScript(SEED, ["en"]);
   await c.addInitScript(() => { const vv = new EventTarget(); vv.height = innerHeight || 839; vv.width = innerWidth || 412; vv.offsetTop = 0; vv.offsetLeft = 0; vv.scale = 1;
     Object.defineProperty(window, "visualViewport", {get:() => vv, configurable:true}); window.__kb = h => { vv.height = h; vv.dispatchEvent(new Event("resize")); }; });
   const p = await c.newPage(); p.on("pageerror", e => errs.push("kb: " + e.message)); await p.goto(U + "#/home"); await p.waitForTimeout(500);
   await p.click("#qsBtn"); await p.waitForTimeout(300); await p.evaluate(() => __kb(430)); await p.waitForTimeout(200);
   const k = await p.evaluate(() => { const P = document.getElementById("qsPanel").getBoundingClientRect(); return {top:P.top, bottom:P.bottom, log:document.getElementById("qsLog").clientHeight, chips:getComputedStyle(document.querySelector(".qschips")).display}; });
   ok("13 keyboard open: Saathi panel fits above the keyboard, chat ≥ 200 px", k.bottom <= 430 && k.top >= 0 && k.log >= 200 && k.chips === "none", k);
   await p.evaluate(() => __kb(839)); await p.waitForTimeout(200);
   ok("13 keyboard closed: panel back to normal", await p.evaluate(() => !document.getElementById("qsPanel").style.height && document.querySelector(".qschips").offsetHeight > 0));
   await c.close(); }

 /* ---------- first visits: opening and welcome (10, 11, 12, 2, 3) ---------- */
 for (const [phone, lang] of [["a360","en"],["a360","hi"],["se","hi"],["land","hi"],["land","en"]]) {
  const tag = `${phone}-${lang}`;
  const [c, p] = await ctx(b, phone, lang, {fresh:true}); await p.goto(U + "#/home");
  await p.waitForSelector("#intro.on", {timeout:15000}).catch(() => {}); await p.waitForTimeout(1500); await geo(p);
  const io = await p.evaluate(() => { const sk = document.querySelector("#intro .kq-skip"), sub = document.querySelector("#intro .kq-sub"), snd = document.querySelector("#intro .kq-snd");
    return {skip:sk && sk.textContent, sub:sub && sub.textContent, snd:snd && snd.textContent, skipClear:sk && !__hit(__r(sk), __badge()), qs:!!__saathi()}; });
  ok(`3 ${tag} opening: "tap to skip" not under the badge`, io.skipClear, io);
  ok(`2 ${tag} opening: Saathi hidden`, !io.qs);
  if (lang === "hi") ok(`12 ${tag} Hindi phone: opening words in Hindi`, /छोड़ने/.test(io.skip) && /दवात/.test(io.sub) && /आवाज़/.test(io.snd), io);
  else ok(`12 ${tag} English phone: opening words in English`, /tap to skip/.test(io.skip), io);
  await p.waitForTimeout(2900); /* the name lands on the lift (3.35 s) and the first line types */
  const fit = await p.evaluate(() => { const n = document.querySelector("#intro .kq-name"), o = document.querySelector("#intro .kq-once"), e = document.querySelector("#intro .kq-emblem"); if (!n) return null;
    return {name:n.getBoundingClientRect().bottom, once:o.getBoundingClientRect().bottom, emb:e.getBoundingClientRect().top, ih:innerHeight}; });
  if (fit) ok(`10 ${tag} opening fits the screen (name and first line visible)`, fit.once <= fit.ih && fit.emb >= -1, fit);
  if (phone === "land") await shot(p, `landscape-opening-${tag}`);
  await p.waitForSelector("#wbox", {timeout:15000}).catch(() => {}); await p.waitForTimeout(700); await geo(p);
  const wb = await p.evaluate(() => { const mb = document.getElementById("modalBody"); return {fits:mb.scrollHeight <= mb.clientHeight + 2, sh:mb.scrollHeight, ch:mb.clientHeight, qs:!!__saathi(), pre:(document.querySelector("[data-wl].pri")||{}).textContent}; });
  ok(`2 ${tag} welcome: Saathi hidden`, !wb.qs);
  ok(`11 ${tag} welcome preselects the phone's language`, lang === "hi" ? wb.pre === "हिन्दी" : wb.pre === "English", wb.pre);
  if (phone === "land") ok(`10 ${tag} welcome box fits without scrolling`, wb.fits, wb);
  for (const s of ["#wplan", "#wgo", "#modalBody [data-close]"]) await clearOf(p, s, `3 ${tag} welcome`);
  if (phone === "a360") await shot(p, `welcome-360-${tag}`);
  if (lang === "hi" && phone !== "land") {
   /* 11. choosing Hindi reloads: the "ready offline" note still comes, in Hindi */
   await p.waitForTimeout(2500); await p.click("#wgo");
   let note = ""; for (let i = 0; i < 24 && !/ऑफ़लाइन तैयार/.test(note); i++) { await p.waitForTimeout(500); note = await p.evaluate(() => { const t = document.getElementById("toast"); return t && t.classList.contains("on") ? t.textContent : ""; }).catch(() => ""); }
   ok(`11 ${tag} Hindi chosen: "ready offline" note shown after the reload`, /ऑफ़लाइन तैयार/.test(note), note);
   if (phone === "a360") await shot(p, `offline-note-after-hindi-${tag}`);
  }
  await c.close();
 }

 /* ---------- 15. .ics: folded at 75 octets, CRLF, balanced ---------- */
 { const [c, p] = await ctx(b, "pixel7", "hi", {extra:{plan:{name:"Asha", goal:"पहली कहानी पूरी करना, बिना रुके, हर दिन थोड़ा-थोड़ा, जब तक कि वह सचमुच पूरी न हो जाए", tracks:["story","novel"], start:"2027-01-04", weeks:12, days:5, minutes:30}}});
   await p.goto(U + "#/planner"); await p.waitForTimeout(600);
   const grab = async (click) => { const [d] = await Promise.all([p.waitForEvent("download"), click()]); return require("fs").readFileSync(await d.path(), "utf8"); };
   const files = {plan: await grab(() => p.click("#pics"))};
   await nav(p, "me", 500); files.spark = await grab(() => p.click("#nics"));
   for (const [k, txt] of Object.entries(files)) {
     const lines = txt.split("\r\n"); const bare = txt.replace(/\r\n/g, "").includes("\n");
     const long = lines.filter(l => Buffer.byteLength(l, "utf8") > 75), unf = []; lines.forEach(l => { if (l.startsWith(" ")) unf[unf.length-1] += l.slice(1); else unf.push(l); });
     const be = unf.filter(l => /^BEGIN:/.test(l)).length, en2 = unf.filter(l => /^END:/.test(l)).length, ev = unf.filter(l => l === "BEGIN:VEVENT").length, al = unf.filter(l => l === "BEGIN:VALARM").length;
     const props = unf.filter(l => l).every(l => /^[A-Z][A-Z0-9-]*(;[^:]+)?:/.test(l)), broken = /\uFFFD/.test(unf.join(""));
     ok(`15 ${k}.ics: CRLF only, every line ≤ 75 octets, continuation lines start with a space`, !bare && !long.length && txt.endsWith("\r\n"), {long:long.length, bare});
     ok(`15 ${k}.ics: unfolds to valid content lines, BEGIN/END balanced, 60 events and alarms, Hindi intact`, props && be === en2 && ev === 60 && al === 60 && !broken && /[\u0900-\u097F]/.test(unf.join("")) && unf[0] === "BEGIN:VCALENDAR" && unf.includes("METHOD:PUBLISH"), {be, en2, ev, al, props, broken});
     require("fs").writeFileSync(`${SHOTS}${TAG}-${k}.ics`, txt);
   }
   await c.close(); }

 /* ---------- 14, 16. Settings note and Hindi strings ---------- */
 { const [c, p] = await ctx(b, "a360", "hi", {extra:{plan:{name:"Asha", goal:"x", tracks:["story"], start:"2027-01-04", weeks:4, days:5, minutes:30}}}); await p.goto(U + "#/me"); await p.waitForTimeout(500);
   ok("14 Settings: note that the home-screen icon stays the same (Hindi)", /होम स्क्रीन/.test(await p.textContent("#view")));
   const eng = {};
   for (const r of ["home","planner","weekly","desk","methods"]) { await nav(p, r, 450);
     eng[r] = await p.evaluate(() => ["Update my plan","Take the","Read:","Continue:","min screen","on stage","Once upon a time","descriptions","अभी अंग्रेज़ी में"].filter(s => document.getElementById("view").innerText.includes(s) || [...document.querySelectorAll("#view [placeholder]")].some(e => e.placeholder.includes(s)))); }
   await nav(p, "desk", 400); for (const m of ["screen","standup"]) { await p.click(`[data-mode="${m}"]`); await p.waitForTimeout(300); await p.fill("#dtext", "INT. घर - रात\n\nराजू\nचलो।"); await p.waitForTimeout(200); eng["desk-"+m] = /words|min/.test(await p.textContent("#dstat")) ? [await p.textContent("#dstat")] : []; }
   await nav(p, "track/story", 400); await p.click('details.lesson[data-i="0"] > summary'); eng.refs = await p.evaluate(() => [...document.querySelectorAll('details.lesson[data-i="0"] .mref a')].map(a => a.textContent).filter(t => /\((free|Hindi|search|in this app)\b/.test(t)));
   const left = Object.entries(eng).filter(([,v]) => v.length); ok("16 Hindi mode: the reported English strings are gone", !left.length, left);
   await c.close(); }

 /* ---------- 17. search: Hindi spelling variants, English words on Methods in Hindi mode ---------- */
 { const [c, p] = await ctx(b, "pixel7", "hi"); await p.goto(U + "#/methods"); await p.waitForTimeout(500); const m = {};
   for (const q of ["Japan","ads","comedy"]) { await p.fill("#mq", q); await p.waitForTimeout(100); m[q] = parseInt(await p.textContent("#mcount")); }
   ok("17 Methods in Hindi mode: English words still match", m.Japan >= 3 && m.ads >= 5 && m.comedy >= 3, m);
   await nav(p, "top100?l=world", 500); const t = {}; for (const q of ["टॉल्स्टॉय","टॉलस्टॉय","टालस्टाय"]) { await p.fill("#tpq", q); await p.waitForTimeout(100); t[q] = parseInt(await p.textContent("#tpc")); }
   ok("17 Top 100: टॉल्स्टॉय / टॉलस्टॉय / टालस्टाय all find Tolstoy", Object.values(t).every(n => n >= 1), t);
   await nav(p, "writers", 500); const w = {}; for (const q of ["प्रेमचन्द","प्रेमचंद","ग़ालिब","गालिब","हिन्दी","हिंदी"]) { await p.fill("#wq", q); await p.waitForTimeout(100); w[q] = parseInt(await p.textContent("#wcount")); }
   ok("17 Writers: nukta, anusvara and half-न variants match", w["प्रेमचन्द"] === w["प्रेमचंद"] && w["प्रेमचंद"] >= 1 && w["ग़ालिब"] === w["गालिब"] && w["हिन्दी"] === w["हिंदी"], w);
   await c.close(); }

 /* ---------- 4. desktop: sidebar and layout unchanged by min-height ---------- */
 { const c = await b.newContext({viewport:{width:1280, height:800}}); await c.addInitScript(BADGE); await c.addInitScript(SEED, ["en"]); const p = await c.newPage(); p.on("pageerror", e => errs.push("desktop: " + e.message));
   await p.goto(U + "#/track/novel?m=3"); await p.waitForTimeout(800); await p.evaluate(() => scrollTo(0, 3000)); await p.waitForTimeout(200);
   const d = await p.evaluate(() => ({side:document.getElementById("side").getBoundingClientRect().top, sy:scrollY, topbar:getComputedStyle(document.querySelector(".topbar")).display, hw:document.documentElement.scrollWidth <= innerWidth}));
   ok("4 desktop: sidebar stays in view after scrolling, no top bar, no sideways scroll", Math.abs(d.side) < 1 && d.sy > 1000 && d.topbar === "none" && d.hw, d);
   await shot(p, "desktop-after-scroll"); await c.close(); }

 console.log(`\n${passes.length} pass, ${fails.length} fail (${Math.round((Date.now()-T0)/1000)} s)`); if (fails.length) console.log("FAILS\n" + fails.join("\n"));
 console.log("ERRORS", errs); await b.close(); process.exit(fails.length || errs.length ? 1 : 0);
})();
