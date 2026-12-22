/* In-app feedback form (#/feedback) → Netlify Forms (form "feedback").
   usage: node feedback.js            (app served at http://localhost:8765/ from kathakaar/)
   env:   KQD_URL=http://localhost:8765/   SHOTS=<folder for screenshots>
   Python's http.server rejects POST, so the POST to "/" is intercepted with page.route and its urlencoded body checked.
   Checks: hidden Netlify form lists every field we post · validation · send OK (+10 XP once) · send fails → queued → online → sent once ·
   offline (navigator.onLine false) → queued without a request · queue retried on app start · details checkbox · nothing private posted ·
   module-end link prefills the page · menu link prefills the page · English + Hindi · Pixel 7, 360x740 Android, iPhone SE (no overflow,
   tap targets >= 40 px, Saathi and badge clear of Send) · service worker lets the POST through · file:// shows the copy fallback. */
const path = require("path"), fs = require("fs");
const SHOTS = process.env.SHOTS || require("os").tmpdir() + "/kqd-shots/feedback/"; fs.mkdirSync(SHOTS, {recursive:true});
const BASE = process.env.KQD_URL || "http://localhost:8765/", U = BASE + "index.html";
const APP = process.env.APP_DIR || path.resolve(__dirname, "../../../../kathakaar") + "/";
const {chromium, devices} = require("playwright");
const ANDROID = {viewport:{width:360, height:740}, deviceScaleFactor:3, isMobile:true, hasTouch:true,
  userAgent:"Mozilla/5.0 (Linux; Android 13; SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"};
const PHONES = {pixel7:devices["Pixel 7"], a360:ANDROID, se:devices["iPhone SE"]};
const FIELDS = ["form-name","bot-field","kind","rating","message","page","lang","device","app-version","contact","fid"];
const errs = [], fails = [], passes = [];
const ok = (name, cond, extra) => { (cond ? passes : fails).push(name); console.log((cond ? "PASS " : "FAIL ") + name + (extra !== undefined && !cond ? "  " + JSON.stringify(extra) : "")); };
const BADGE = () => { const add = () => { if (document.getElementById("nl-badge-frame")) return; const d = document.createElement("div"); d.id = "nl-badge-frame";
  d.style.cssText = "position:fixed;right:0;bottom:0;width:201px;height:64px;z-index:2147483645;background:rgba(220,40,40,.55);pointer-events:auto"; document.documentElement.appendChild(d); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add(); };
const SEED = ([lang, extra]) => { sessionStorage.setItem("kq.intro","1"); if (!sessionStorage.getItem("t.init")) { sessionStorage.setItem("t.init","1");
  localStorage.setItem("kathakaar.v1", JSON.stringify(Object.assign({lang, name:"Asha", welcomed:true, ex:{"story:0":"MY SECRET DRAFT about the river"}}, extra||{}))); } };
/* posts: every POST to "/" lands here; mode "ok" | "fail" decides the answer */
async function ctx(b, phone, lang, {sw="block", extra=null}={}) {
  const c = await b.newContext({...PHONES[phone], locale: lang==="hi" ? "hi-IN" : "en-IN", serviceWorkers: sw});
  await c.addInitScript(BADGE); await c.addInitScript(SEED, [lang, extra]);
  const net = {mode:"ok", posts:[]};
  await c.route(u => new URL(u).pathname === "/", async (route, req) => { if (req.method() !== "POST") return route.continue();
    net.posts.push({body:req.postData()||"", ct:req.headers()["content-type"]||""}); return route.fulfill(net.mode === "ok" ? {status:200, body:"ok"} : {status:500, body:"err"}); });
  const p = await c.newPage(); p.on("pageerror", e => errs.push(`${phone}/${lang}: ${e.message}`)); return [c, p, net]; }
const nav = async (p, r, w=400) => { await p.evaluate(r => location.hash = "#/" + r, r); await p.waitForTimeout(w); };
const parse = s => Object.fromEntries(new URLSearchParams(s));
const state = p => p.evaluate(() => JSON.parse(localStorage.getItem("kathakaar.v1")));
const queue = p => p.evaluate(() => JSON.parse(localStorage.getItem("kq.fbq") || "[]"));
async function fill(p, {kind="bug", rate=4, msg="The Hindi example in this module stops halfway.", contact=""}={}) {
  if (kind) await p.click(`.fbc:has(input[name=fbkind][value=${kind}])`); if (rate) await p.click(`.fbc:has(input[name=fbrate][value="${rate}"])`);
  await p.fill("#fbmsg", msg); if (contact) await p.fill("#fbct", contact); }

(async () => {
 const b = await chromium.launch();
 const html = fs.readFileSync(APP + "index.html", "utf8"), hid = (html.match(/<form name="feedback"[\s\S]*?<\/form>/)||[""])[0];
 ok("hidden Netlify form in index.html (data-netlify, honeypot)", /data-netlify="true"/.test(hid) && /netlify-honeypot="bot-field"/.test(hid));
 ok("hidden form lists every field the app posts", FIELDS.filter(f => f !== "form-name").every(f => new RegExp(`name="${f}"`).test(hid)), FIELDS.filter(f => f !== "form-name" && !new RegExp(`name="${f}"`).test(hid)));
 const sw = fs.readFileSync(APP + "sw.js", "utf8"); ok("service worker leaves non-GET requests to the network", /method\s*!==\s*"GET"[^;]*return/.test(sw));

 /* ---------- English, Pixel 7: module-end link, validation, send, XP once, privacy ---------- */
 {
  const [c, p, net] = await ctx(b, "pixel7", "en"); await p.goto(U + "#/track/story?m=2"); await p.waitForTimeout(800);
  const link = p.locator('details.lesson[data-i="2"] .fbmod a'); ok("module end has the feedback link", await link.count() === 1);
  const lh = await link.evaluate(a => a.getBoundingClientRect().height); ok("module-end link is a 40 px tap target", lh >= 40, lh);
  await link.scrollIntoViewIfNeeded(); await link.click(); await p.waitForTimeout(500);
  const pg = await p.inputValue("#fbpg"); ok("module-end link opens #/feedback", await p.evaluate(() => location.hash) === "#/feedback");
  ok("page field prefilled with the module", pg.includes("#/track/story?m=2") && /Module/.test(pg), pg);
  await p.screenshot({path:SHOTS + "en-pixel7-top.png"});
  /* validation */
  await p.click("#fbsend"); await p.waitForTimeout(200);
  ok("empty message is stopped with a message", net.posts.length === 0 && (await p.textContent("#fberr")).length > 5);
  await p.fill("#fbmsg", "too short"); await p.click("#fbsend"); await p.waitForTimeout(200);
  ok("message under 10 letters is stopped", net.posts.length === 0 && await p.getAttribute("#fbmsg", "aria-invalid") === "true");
  await fill(p); ok("counter counts", (await p.textContent("#fbcnt")).startsWith("47 /"), await p.textContent("#fbcnt"));
  const xp0 = (await state(p)).xp || 0;
  await p.locator("#fbsend").scrollIntoViewIfNeeded(); await p.screenshot({path:SHOTS + "en-pixel7-filled.png"});
  await p.click("#fbsend"); await p.waitForTimeout(700);
  ok("one POST sent", net.posts.length === 1, net.posts.length);
  const f = parse(net.posts[0].body);
  ok("urlencoded content type", net.posts[0].ct.includes("application/x-www-form-urlencoded"));
  ok("form-name=feedback", f["form-name"] === "feedback");
  ok("honeypot empty", f["bot-field"] === "");
  ok("only the listed fields", Object.keys(f).every(k => FIELDS.includes(k)), Object.keys(f));
  ok("fields carry kind, rating, message, page, lang, device, version, id",
    f.kind === "bug" && f.rating === "4" && f.message.startsWith("The Hindi example") && f.page.includes("track/story?m=2") && f.lang === "en" && /Android phone · \d+×\d+/.test(f.device) && f["app-version"] && f.fid && f.contact === "", f);
  ok("nothing private: no name, writing or saved state", !/Asha|SECRET|kathakaar\.v1|"xp"/.test(decodeURIComponent(net.posts[0].body)));
  ok("thank-you shown", /Thank you/.test(await p.textContent("#fbstat")));
  ok("form cleared after sending", await p.inputValue("#fbmsg") === "" && await p.locator(".fbc.on").count() === 0);
  const s1 = await state(p); ok("+10 XP once", s1.xp - xp0 === 10 && s1.ticks["xp:feedback"], s1.xp - xp0);
  await p.waitForTimeout(2600); await p.screenshot({path:SHOTS + "en-pixel7-sent.png"});
  await fill(p, {kind:"idea", rate:0, msg:"Second message, a nice idea for the desk."}); await p.uncheck("#fbinc"); await p.click("#fbsend"); await p.waitForTimeout(600);
  const f2 = parse(net.posts[1] ? net.posts[1].body : "");
  ok("details checkbox off → no language/device/version", f2.message && f2.lang === "" && f2.device === "" && f2["app-version"] === "" && f2.rating === "", f2);
  ok("second message gives no more XP", (await state(p)).xp - xp0 === 10);
  ok("ids differ", f.fid !== f2.fid);
  /* menu link prefills too */
  await nav(p, "desk"); await p.click("#menuBtn"); await p.waitForTimeout(300); await p.click('.side a[href="#/feedback"]'); await p.waitForTimeout(500);
  ok("menu link prefills the page it was tapped on", (await p.inputValue("#fbpg")).includes("#/desk"), await p.inputValue("#fbpg"));
  await c.close();
 }

 /* ---------- failure → queue → online → sent once; offline; retry on app start ---------- */
 {
  const [c, p, net] = await ctx(b, "a360", "en"); await p.goto(U + "#/feedback"); await p.waitForTimeout(600);
  net.mode = "fail"; await fill(p, {msg:"Server error test message one."}); await p.click("#fbsend"); await p.waitForTimeout(700);
  let q = await queue(p); ok("server error → saved in kq.fbq", q.length === 1 && q[0].id && q[0].f.message.startsWith("Server error"), q.length);
  ok("user told it will be sent later", /sent automatically/.test(await p.textContent("#fbstat")) && await p.isVisible("#fbq"));
  ok("no XP for a message not yet sent", !((await state(p)).ticks||{})["xp:feedback"]);
  await c.setOffline(true); const n0 = net.posts.length;
  await fill(p, {kind:"hindi", msg:"Offline test message number two."}); await p.click("#fbsend"); await p.waitForTimeout(500);
  q = await queue(p); ok("offline → queued without a request", q.length === 2 && net.posts.length === n0, {q:q.length, posts:net.posts.length});
  await p.screenshot({path:SHOTS + "en-a360-queued.png", fullPage:false});
  net.mode = "ok"; const n1 = net.posts.length; await c.setOffline(false); await p.waitForTimeout(1500);
  q = await queue(p); const sent = net.posts.slice(n1).map(x => parse(x.body));
  ok("back online → both sent, queue empty", q.length === 0 && sent.length === 2, {q:q.length, sent:sent.length});
  ok("each queued message sent once (unique ids)", new Set(sent.map(x => x.fid)).size === 2);
  await p.evaluate(() => { dispatchEvent(new Event("online")); }); await p.waitForTimeout(800);
  ok("another online event sends nothing again", net.posts.length === n1 + 2);
  await p.waitForTimeout(2500); ok("XP given once after the queued send", ((await state(p)).ticks||{})["xp:feedback"] === 1);
  /* app start retry + cap */
  await p.evaluate(() => { const q = []; for (let i = 0; i < 3; i++) q.push({id:"t"+i, t:Date.now(), f:{kind:"other", rating:"", message:"queued before reload "+i, page:"", lang:"en", device:"x", "app-version":"v", contact:"", fid:"t"+i}}); localStorage.setItem("kq.fbq", JSON.stringify(q)); });
  const n2 = net.posts.length; await p.reload(); await p.waitForTimeout(4500);
  ok("queue retried on app start", net.posts.length === n2 + 3 && (await queue(p)).length === 0, net.posts.length - n2);
  const capped = await p.evaluate(() => { localStorage.removeItem("kq.fbq"); return null; });
  await c.setOffline(true);
  for (let i = 0; i < 22; i++) { await p.fill("#fbmsg", "Cap test message number " + i); await p.click("#fbsend"); await p.waitForTimeout(60); }
  ok("queue capped at 20", (await queue(p)).length === 20, (await queue(p)).length);
  await c.setOffline(false); await p.waitForTimeout(3000); await c.close();
 }

 /* ---------- Hindi ---------- */
 {
  const [c, p, net] = await ctx(b, "pixel7", "hi"); await p.goto(U + "#/track/poetry?m=0"); await p.waitForTimeout(800);
  const lk = p.locator('details.lesson[data-i="0"] .fbmod a'); ok("hi: module-end link in Hindi", /हमें बताइए/.test(await lk.textContent()));
  await lk.scrollIntoViewIfNeeded(); await lk.click(); await p.waitForTimeout(500);
  const txt = await p.evaluate(() => { const f = document.querySelector("#fbf"); const w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT); let n, out = [];
    while ((n = w.nextNode())) { if (n.parentNode.closest("#fbautol")) continue; const v = n.nodeValue.trim(); if (/[A-Za-z]{3,}/.test(v) && !/[\u0900-\u097F]/.test(v)) out.push(v); } /* a Hindi line may name a brand (Netlify, IP) */
    [...f.querySelectorAll("[placeholder]")].forEach(e => { if (/[A-Za-z]{3,}/.test(e.placeholder)) out.push(e.placeholder); }); return out; });
  ok("hi: no English words left in the form", !txt.length, txt);
  ok("hi: heading in Hindi", /अपनी राय भेजें/.test(await p.textContent("h1")));
  ok("hi: page prefilled", (await p.inputValue("#fbpg")).includes("#/track/poetry?m=0"));
  await p.screenshot({path:SHOTS + "hi-pixel7-top.png"});
  await fill(p, {kind:"lesson", rate:5, msg:"इस मॉड्यूल में एक उदाहरण अधूरा है।"}); await p.locator("#fbsend").scrollIntoViewIfNeeded(); await p.screenshot({path:SHOTS + "hi-pixel7-filled.png"});
  await p.click("#fbsend"); await p.waitForTimeout(700);
  const f = parse(net.posts[0] ? net.posts[0].body : ""); ok("hi: sent with lang=hi and Hindi message", f.lang === "hi" && f.message === "इस मॉड्यूल में एक उदाहरण अधूरा है।" && f.kind === "lesson", f);
  ok("hi: thank-you in Hindi", /शुक्रिया/.test(await p.textContent("#fbstat")));
  await p.waitForTimeout(2600); await p.screenshot({path:SHOTS + "hi-pixel7-sent.png"});
  net.mode = "fail"; await fill(p, {msg:"दूसरा संदेश, सर्वर की गड़बड़ी जाँचने के लिए।"}); await p.click("#fbsend"); await p.waitForTimeout(600);
  ok("hi: queued message in Hindi", /अपने-आप भेज दी जाएगी/.test(await p.textContent("#fbstat")) && /इंटरनेट आते ही/.test(await p.textContent("#fbq")));
  await p.screenshot({path:SHOTS + "hi-pixel7-queued.png"});
  await c.close();
 }

 /* ---------- phone layouts: overflow, tap targets, Saathi and badge clear of Send ---------- */
 for (const phone of ["pixel7", "a360", "se"]) for (const lang of ["en", "hi"]) {
  const [c, p] = await ctx(b, phone, lang); await p.goto(U + "#/feedback"); await p.waitForTimeout(700);
  const r = await p.evaluate(() => { const vw = innerWidth, over = document.scrollingElement.scrollWidth > vw + 1;
    const wide = [...document.querySelectorAll("#fbf *")].filter(e => e.offsetParent !== null && e.getBoundingClientRect().right > vw + 1).map(e => e.tagName + "." + e.className).slice(0, 4);
    const small = [...document.querySelectorAll("#fbf .fbc, #fbf .btn, #fbf input[type=text], #fbf textarea, #fbf label.fbinc")].filter(e => e.offsetParent !== null)
      .map(e => { const b = e.getBoundingClientRect(); return {t:(e.textContent||e.id||"").trim().slice(0,18), w:Math.round(b.width), h:Math.round(b.height)}; }).filter(o => o.h < 40 || o.w < 40);
    const send = document.querySelector("#fbsend"); window.scrollTo(0, 1e6); const s = send.getBoundingClientRect(), cx = s.left + s.width/2, cy = s.top + s.height/2;
    const top = document.elementFromPoint(cx, cy), qs = document.getElementById("qsBtn"), q = qs && qs.offsetParent !== null ? qs.getBoundingClientRect() : null, bd = document.getElementById("nl-badge-frame").getBoundingClientRect();
    const hit = (a, b) => b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    send.scrollIntoView({block:"end"}); const s2 = send.getBoundingClientRect(), top2 = document.elementFromPoint(s2.left + s2.width/2, s2.top + s2.height/2);
    return {over, wide, small, endTap: !!top && send.contains(top), underSaathi: hit(s, q), underBadge: hit(s, bd), scrolledTap: !!top2 && send.contains(top2)}; });
  ok(`${phone}/${lang}: no sideways overflow`, !r.over && !r.wide.length, r.wide);
  ok(`${phone}/${lang}: tap targets >= 40 px`, !r.small.length, r.small);
  ok(`${phone}/${lang}: Send clear of Saathi and badge, tappable`, r.endTap && r.scrolledTap && !r.underSaathi && !r.underBadge, r);
  if (phone !== "pixel7") { await p.screenshot({path:SHOTS + `${lang}-${phone}-full.png`, fullPage:true}); }
  await c.close();
 }

 /* ---------- with the service worker on: the POST still reaches the network ---------- */
 {
  const [c, p, net] = await ctx(b, "pixel7", "en", {sw:"allow"}); await p.goto(U + "#/feedback"); await p.waitForTimeout(600);
  await p.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready); await p.reload(); await p.waitForTimeout(800);
  const ctl = await p.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller));
  await fill(p, {msg:"Sent while the service worker controls the page."}); await p.click("#fbsend"); await p.waitForTimeout(800);
  ok("service worker controls the page and the POST goes through", ctl && net.posts.length === 1 && /Thank you/.test(await p.textContent("#fbstat")), {ctl, posts:net.posts.length});
  const ver = parse(net.posts[0] ? net.posts[0].body : "")["app-version"]; ok("app version = service-worker cache name", /^kqd-v\d+$/.test(ver), ver);
  await c.close();
 }

 /* ---------- file:// (the offline single file works the same way): copy fallback, no Send ---------- */
 for (const file of ["index.html", "KagazQalamDawaat-offline.html"]) {
  const c = await b.newContext({...PHONES.pixel7, locale:"en-IN"}); await c.addInitScript(SEED, ["en"]); await c.grantPermissions(["clipboard-read","clipboard-write"]).catch(()=>{});
  const p = await c.newPage(); p.on("pageerror", e => errs.push(`file/${file}: ${e.message}`)); let posted = 0; p.on("request", r => { if (r.method() === "POST") posted++; });
  await p.goto("file://" + APP + file + "#/feedback"); await p.waitForTimeout(1200);
  const has = await p.evaluate(() => !!document.getElementById("fbf"));
  if (!has) { console.log(`NOTE ${file}: no built-in form yet (rebuild the offline file with build_offline.py)`); await c.close(); continue; }
  ok(`file:// ${file}: no Send button, copy fallback + note`, await p.locator("#fbsend").count() === 0 && await p.isVisible("#fbcpy") && /offline file/.test(await p.textContent(".fbfile")));
  await p.fill("#fbmsg", "Feedback from the offline file, copy please."); await p.click("#fbcpy"); await p.waitForTimeout(500);
  const copied = await p.evaluate(() => navigator.clipboard.readText().catch(() => "")) || await p.evaluate(() => (document.getElementById("fbcopytxt")||{}).value || "");
  ok(`file:// ${file}: copy gives the message text, nothing posted`, copied.includes("Feedback from the offline file") && !posted, {copied:copied.slice(0,60), posted});
  if (file === "index.html") await p.screenshot({path:SHOTS + "en-file-fallback.png"});
  await c.close();
 }

 await b.close();
 console.log(`\n${passes.length} pass, ${fails.length} fail`); if (fails.length) console.log("FAILED:\n " + fails.join("\n "));
 console.log("ERRORS", JSON.stringify(errs)); console.log("shots:", SHOTS);
 process.exit(fails.length || errs.length ? 1 : 0);
})();
