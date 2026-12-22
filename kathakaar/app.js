/* Kagaz Qalam Dawaat — app logic. No dependencies, no network: everything runs and saves locally. */
(function(){
"use strict";
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY = "kathakaar.v1"; // storage key kept from the first version so existing progress survives the rename
const T = Object.fromEntries(KK.tracks.map(t => [t.id, t]));
let DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
let MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

/* ---------------- state ---------------- */
const blank = () => ({name:"", theme:"dark", themeV:2, xp:0, done:{}, ex:{}, quiz:{}, streak:{last:"",count:0}, plan:null, ticks:{},
  desk:{mode:"prose", docs:{prose:"", screen:"", standup:""}}, beats:{struct:"Three-Act", title:"", data:{}}, sprints:[], log:[]});
let S;
let FRESH = false; try { FRESH = !localStorage.getItem(KEY); } catch(e) {}
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch(e){ S = blank(); }
let saveT;
if (S.themeV !== 2) { S.theme = "dark"; S.themeV = 2; } // new night theme becomes the default once
if (S.lang !== "hi") S.lang = "en";
const HI = S.lang === "hi" && !!KK.hi;
if (HI) document.documentElement.lang = "hi";
const Lh = (en, hi) => HI ? hi : en;
/* before a language is chosen, a Hindi phone gets the opening's words in Hindi too (the splash and the welcome box guess the same way) */
let LANG0 = ""; try { LANG0 = (JSON.parse(localStorage.getItem(KEY) || "{}") || {}).lang || ""; } catch(e) {}
const IH = HI || (!LANG0 && /^hi\b/i.test(navigator.language || ""));
/* answer order: each question gets its own fixed shuffle (seeded by track, module and the English question), the same in English and Hindi and after a reload */
const hash32 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function perm(seed, n){ let a = hash32(seed) || 1;
  const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const p = Array.from({length:n}, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; }
const qPerm = (id, i, m) => perm(`q:${id}:${i}:${m.q[0]}`, m.q[2].length);
const fixSwap = (id, i, m) => hash32(`fix:${id}:${i}:${m.f[0]}`) % 2 === 1; /* which side the stronger version of "Fix it" sits on */
if (HI) { DAYS = ["सोम","मंगल","बुध","गुरु","शुक्र","शनि","रवि"]; MONTHS = ["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"]; }
const QT = q => (HI && KK.quotesHi && KK.quotesHi[q[0]]) || q[0];
const UIT = m => (HI && KK.ui && KK.ui[m]) || m;
const tx = o => (o && (o[S.lang] || o.en)) || {};
/* ---------------- content on demand ----------------
   The first screen needs only logo.js, icons.js, data.js, data-modules.js, data-index.js (module titles + counts, made by build_index.js),
   data-quotes.js and data-compass.js (+ data-hi.js and i18n.js for Hindi users, see index.html). Every other file loads when a page needs it:
   need([files]) adds each script once, in order, and resolves when they have run; afterLoad() hooks then prepare the new data (Hindi swaps,
   module lessons…). After the first visit the service worker caches every file in the background, so later visits and offline use stay instant.
   The single offline file sets KK.inline (every file is already inside it): need() does nothing there. */
const IDX = KK.idx || null, INLINE = !!KK.inline;
const LOADED = new Set(), PENDING = {}, HOOKS = [];
const fileOf = s => String(s||"").split(/[?#]/)[0].split("/").pop();
document.querySelectorAll("script[src]").forEach(s => LOADED.add(fileOf(s.getAttribute("src"))));
const isLoaded = f => INLINE || LOADED.has(f);
function afterLoad(files, fn){ HOOKS.push({files, fn, done:false}); }
function runHooks(){ HOOKS.forEach(h => { if (!h.done && h.files.every(isLoaded)) { h.done = true; try { h.fn(); } catch(e) { console.error(e); } } }); }
function need(files){
  const miss = [...new Set(files)].filter(f => !isLoaded(f)); if (!miss.length) return Promise.resolve();
  return Promise.all(miss.map(f => PENDING[f] || (PENDING[f] = new Promise((ok, no) => {
    const s = document.createElement("script"); s.src = f; s.async = false; /* async=false: files run in the order they were asked for */
    s.onload = () => { LOADED.add(f); delete PENDING[f]; ok(); };
    s.onerror = () => { delete PENDING[f]; s.remove(); no(new Error("could not load " + f)); };
    document.body.appendChild(s); })))).then(runHooks, e => { runHooks(); throw e; });
}
const RES = ["data2.js","data-methods2.js","data-writers2.js","data-writers3.js","data-research-hi.js"]; /* methods, read room, history, writers (+ their Hindi) */
const FORMS = ["data3.js","data-money.js","data-psych.js"]; /* forms, guides, talks, Money Desk, reader psychology (this order: money resets guideField, psych adds to it) */
const MODT = IDX ? Object.keys(IDX.mods) : Object.keys(KK.mods||{});
const TRK = id => MODT.includes(id) ? [`data-mod-${id}.js`, `ex-${id}.js`] : [];
const ALLDATA = () => [...RES, ...FORMS, "data-arabic.js", ...MODT.flatMap(TRK)];
const CNT = k => IDX ? IDX.n[k] : (KK[k]||[]).length; /* Home counts without loading the pages */
const GUIDES = () => (KK.guides && isLoaded("data-psych.js")) ? KK.guides : (IDX ? IDX.guides : (KK.guides||[]));
/* Hindi for the research pages (data-research-hi.js): swap display text, keep English names as keys */
/* voices: tags for the writers filter (women, Dalit & Adivasi, LGBTQ+, in translation) */
afterLoad(RES, () => {
Object.entries(KK.voicesIdx||{}).forEach(([v, ids]) => ids.forEach(i => { const w = KK.writers[i]; if (w) { w.vo = w.vo || []; if (!w.vo.includes(v)) w.vo.push(v); } }));
if (HI) KK.writers.forEach(w => { if (w.lifeHi && !w.lifeEn) { w.lifeEn = w.life; w.life = w.lifeHi; w.kEn = w.k; w.k = w.kHi || w.k; } });
if (HI && KK.resHi) { const R = KK.resHi;
  (R.writers||[]).forEach(h => { const w = KK.writers[h.i]; if (w && h.life) { w.nh = h.n; w.gh = h.g; w.lifeEn = w.life; w.life = h.life; w.kEn = w.k; w.k = h.k; } });
  (R.methods||[]).forEach(h => { const m = KK.methods[h.i]; if (m && h.how) { m.nh = h.n; m.kh = h.k; m.en = {o:m.o, how:m.how, use:m.use, eg:m.eg, pit:m.pit}; Object.assign(m, {o:h.o, how:h.how, use:h.use, ex:h.ex, eg:h.eg||m.eg, pit:h.pit||m.pit}); } });
  (R.history||[]).forEach(h => { const x = KK.history[h.i]; if (x && h.x) Object.assign(x, {e:h.e, d:h.d, t:h.t, x:h.x}); });
  (R.read||[]).forEach(h => { const r = KK.read[h.i]; if (r && h.w) { r.nh = h.n; r.fh = h.f; r.lh = h.l; r.wEn = r.w; r.w = h.w; } });
  (R.freeLibs||[]).forEach(h => { const l = KK.freeLibs[h.i]; if (l && h.d) { l.nh = h.n; l[1] = h.d; } });
}
/* English mode: Hindi names stay searchable (a Hindi query still finds टॉल्स्टॉय), they are not shown */
if (!HI && KK.resHi) (KK.resHi.writers||[]).forEach(h => { const w = KK.writers[h.i]; if (w && h.n && !w.nh) w.nh = h.n; });
});
afterLoad(["data2.js"], () => { if (HI && KK.hi) ["dos","donts"].forEach(k => { if (KK.hi[k]) KK[k] = KK.hi[k]; }); }); /* Hindi do's & don'ts replace the English ones from data2.js */
const NM = o => HI && o.nh ? `${esc(o.nh)}<span class="tiny muted" style="display:block;font-weight:400">${esc(o.n)}</span>` : esc(o.n);
if (HI) {
  const H = KK.hi;
  KK.tracks.forEach(t => { const h = H.tracks[t.id]; if (!h) return; t.name = h.name; t.tag = h.tag;
    t.lessons.forEach((L,i) => { const x = h.lessons[i]; if (x) [L.t, L.core, L.in, L.gl, L.ex] = x; }); });
  KK.genres.forEach((g,i) => { const x = H.genres[i]; if (x) [g.n, g.c] = x; });
  Object.keys(H.quizzes).forEach(k => { if (KK.quizzes[k]) KK.quizzes[k] = H.quizzes[k]; });
  ["challenges","prompts"].forEach(k => { if (H[k]) KK[k] = H[k]; }); /* dos/donts: when data2.js arrives (afterLoad above) */
  const LV = {"Shishya (Student)":"शिष्य","Lekhak (Writer)":"लेखक","Kathakaar (Storyteller)":"कथाकार","Patkatha Lekhak (Screenwriter)":"पटकथा लेखक","Ustad (Master)":"उस्ताद","Maha-Kathakaar (Legend)":"महा-कथाकार"};
  KK.levels = KK.levels.map(([x,n]) => [x, LV[n] || n]);
}
/* in-depth modules: tracks with KK.mods get their lessons and quiz from the modules.
   Until a track's file has loaded, its modules are stubs from data-index.js ({lv, m, t, stub}): enough for progress, titles and levels. */
function fillTrack(t){ const full = (KK.mods||{})[t.id], ix = IDX && IDX.mods[t.id];
  const M = full || (ix && ix.map(([lv, m, te, th]) => ({lv, m, t:[te, th], stub:true}))); if (!M) return;
  if (HI && t.hiName) { t.name = t.hiName; t.tag = t.hiTag; }
  t.mods = M;
  t.lessons = M.map(m => ({t: m.t[HI?1:0], core: m.w ? m.w[HI?1:0] : "", in:"", gl:"", ex: m.y ? m.y[HI?1:0] : ""}));
  if (full) KK.quizzes[t.id] = M.map((m,i) => { const P = qPerm(t.id, i, m), o = HI?m.q[3]:m.q[2]; return [HI?m.q[1]:m.q[0], P.map(j=>o[j]), P.indexOf(m.q[4])]; }); }
KK.tracks.forEach(t => { fillTrack(t); if (MODT.includes(t.id)) afterLoad([`data-mod-${t.id}.js`], () => fillTrack(t)); });
const qLen = k => (T[k] && T[k].mods) ? T[k].mods.length : (KK.quizzes[k]||[]).length;
/* the older short quizzes (tracks without modules) get the same fixed shuffle */
Object.keys(KK.quizzes).forEach(k => { if ((KK.mods||{})[k] || MODT.includes(k)) return; KK.quizzes[k] = KK.quizzes[k].map((q,i) => { const P = perm(`oq:${k}:${i}`, q[1].length); return [q[0], P.map(j=>q[1][j]), P.indexOf(q[2])]; }); });
if (S.modV !== 1) { ["story","film"].forEach(k => { delete S.done[k];
  Object.keys(S.ex).forEach(x => { if (x.startsWith(k+":")) { S.ex["old-"+x] = S.ex[x]; delete S.ex[x]; } }); }); S.modV = 1; }
document.documentElement.lang = HI ? "hi" : "en";
const saveNow = () => { clearTimeout(saveT); try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} };
const save = () => { clearTimeout(saveT); saveT = setTimeout(saveNow, 150); };
addEventListener("pagehide", saveNow); document.addEventListener("visibilitychange", () => { if (document.visibilityState==="hidden") saveNow(); });

/* ---------------- dates ---------------- */
const pad = n => String(n).padStart(2,"0");
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y, m-1, d); };
const addDays = (d,n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
const dow = d => (d.getDay()+6)%7; // Mon=0
const monday = d => addDays(d, -dow(d));
const today = () => ymd(new Date());
if (S.streak && S.streak.last && S.streak.last < ymd(addDays(new Date(), -1))) S.streak.count = 0; // streak broken while away
const nice = d => `${d.getDate()} ${HI?MONTHS[d.getMonth()]:MONTHS[d.getMonth()].slice(0,3)}`;

/* ---------------- xp, streak, toast ---------------- */
function toast(msg){ const t=$("#toast"); t.textContent=UIT(msg); if (typeof HI!=="undefined" && HI) translate(t); t.classList.add("on"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("on"),2400); }
function touchStreak(){
  const t = today(); if (S.streak.last === t) return;
  const y = ymd(addDays(new Date(), -1));
  S.streak.count = (S.streak.last === y) ? S.streak.count + 1 : 1; S.streak.last = t;
}
function addXP(n, why){ if(n<=0) return; const lvBefore = level().cur; S.xp += n; touchStreak(); why = UIT(why); S.log.unshift({d:today(), n, why}); S.log = S.log.slice(0,60); save(); toast(`+${n} XP · ${why}`); renderSide(); onXP(lvBefore); }
function level(){ let cur=KK.levels[0], next=null; for(const l of KK.levels){ if(S.xp>=l[0]) cur=l; else { next=l; break; } } return {cur,next}; }
function trackPct(id){ const n=T[id].lessons.length; return Math.round(((S.done[id]||[]).length/n)*100); }
function totalLessons(){ return KK.tracks.reduce((a,t)=>a+t.lessons.length,0); }
function doneLessons(){ return KK.tracks.reduce((a,t)=>a+(S.done[t.id]||[]).length,0); }

/* ---------------- navigation ---------------- */
/* UI icons (icons.js): svg line icons for chrome; the emoji stays as fallback. lvName stays emoji (it goes into toasts and the log) */
const ICO = (k, fb) => (KK.icoFor ? KK.icoFor(k, fb) : fb);
const lvI = k => ICO("lv-"+k, KK.levelsMeta[k].i);
const lvNameI = k => `${lvI(k)} ${KK.levelsMeta[k][HI?"hi":"en"]}`;
const NAV = [
 ["Start", [["home","🏠","Home"],["compass","🧭","Writer Compass"],["planner","🗓️","My Plan & Wall Calendar"],["weekly","✅","Weekly Tasks"]]],
 ["Learn", KK.tracks.filter(t=>!t.digital).map(t=>["track/"+t.id, t.icon, t.name]).concat([["genres","🎭","Genre Lab"]])],
 ["Digital & Brands", KK.tracks.filter(t=>t.digital).map(t=>["track/"+t.id, t.icon, t.name])],
 ["Practice", [["desk","✍️","Writing Desk"],["beats","🧩","Beat Board"],["tests","🏆","Tests & Sprints"]]],
 ["Explore", [["library","📚","Library: Books & Videos"],["works","⭐","Must-Study Works"]]],
 ["Research", [["methods","🧭","Methods Atlas"],["readroom","📖","Read & Watch Room"],["history","⏳","History of Storytelling"],["writers","🌏","Writers of the World"],["top100","🌐","Top 100 Translated Writers"],["arabic","🌙","Arabic Storytelling"],["advice","💡","Do's & Don'ts"]]],
 ["Grow", [["money","💰","Money Desk"],["forms","🖋️","Forms Academy"],["guides","🗺️","Career & Craft Guides"],["talks","🎙️","Conferences, Lectures & Podcasts"]]],
 ["You", [["sparks","✨","Daily Sparks"],["me","👤","Portfolio & Settings"],["trial","🧪","Tester trial"],["feedback","💬","Send feedback"]]]
];
function renderNav(){
  const r = route();
  $("#nav").innerHTML = NAV.map(([g,items]) => `<div class="nav-group">${g}</div>` + items.filter(x => x[0] !== "trial" || S.trial).map(([id,ic,label]) => {
    const pc = id.startsWith("track/") ? `<span class="pc">${trackPct(id.slice(6))}%</span>` : "";
    return `<a href="#/${id}" class="${r===id?"on":""}"><span class="ic">${ICO(id, ic)}</span>${esc(label)}${pc}</a>`;
  }).join("")).join("");
}
function renderSide(){
  const {cur,next} = level();
  const pct = next ? Math.round((S.xp-cur[0])/(next[0]-cur[0])*100) : 100;
  $("#sideLvl").innerHTML = `<div class="row between"><b>${esc(cur[1])}</b><span>${ICO("flame","🔥")} ${S.streak.count||0}</span></div>
   <div class="bar" style="margin:8px 0"><i style="width:${pct}%"></i></div>
   <div class="tiny muted">${S.xp} XP${next?` · ${next[0]-S.xp} to ${esc(next[1].split(" ")[0])}`:" · max level!"}</div>`;
  $("#topXp").innerHTML = `<span>${S.xp} XP</span><span class="sep"> · </span><span>🔥${S.streak.count||0}</span>`;
  renderNav();
}
/* search: case/diacritic-insensitive, understands Hindi names via the Saathi alias list */
/* Hindi spellings vary (प्रेमचन्द/प्रेमचंद, टॉल्स्टॉय/टॉलस्टॉय, हँसी/हंसी, क़/क): fold them all to one form before comparing.
   nukta and zero-width joiners go; chandrabindu → anusvara; a half nasal (ङ् ञ् ण् न् म्) before a consonant → anusvara; the halant goes; ॉ → ा, ॅ → े */
const foldHi = t => t.replace(/[\u093C\u200C\u200D]/g,"").replace(/\u0901/g,"\u0902").replace(/[\u0919\u091E\u0923\u0928\u092E]\u094D(?=[\u0915-\u0939])/g,"\u0902")
  .replace(/\u094D/g,"").replace(/\u0949/g,"\u093E").replace(/\u0911/g,"\u0906").replace(/\u0945/g,"\u0947").replace(/\u090D/g,"\u090F");
const fold = t => foldHi((t||"").toString().normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase());
let FALIAS = null; /* the Saathi alias list (Hindi name → English), with folded keys */
function srch(hay, q){ q=(q||"").trim(); if (!q) return true; const h=fold(hay);
  if (h.includes(fold(q))) return true;
  if (!FALIAS && typeof QS_ALIAS!=="undefined") { FALIAS = {}; Object.entries(QS_ALIAS).forEach(([k,v]) => { FALIAS[fold(k)] = fold(v); }); }
  const ws = fold(q).split(/[\s,]+/).filter(Boolean);
  return ws.every(w => h.includes(w) || (FALIAS && FALIAS[w] && h.includes(FALIAS[w]))); }
const route = () => (location.hash.replace(/^#\/?/,"").split("?")[0] || "home");
go._n = 0;
/* what each page needs beyond the first-screen files (see need() above) */
const PLANF = () => S.plan ? ["data2.js", ...S.plan.tracks.flatMap(TRK)] : []; /* buildPlan: lesson texts + works from the Read & Watch Room */
const quizSel = () => (location.hash.split("?")[1]) || sessionStorage.getItem("kk.qt") || "story";
const NEEDS = {home:PLANF, planner:PLANF, weekly:PLANF, tests:() => TRK(quizSel()), desk:["data-grammar.js"], beats:["data-beats.js"],
  methods:RES, readroom:RES, history:RES, advice:RES, writers:RES, top100:[...RES, "data-top100.js"], arabic:["data-arabic.js"],
  money:FORMS, forms:FORMS, guides:FORMS, talks:FORMS, trial:["data-trial.js"], me:() => Object.keys(S.ex).some(k => /^f:/.test(k)) ? FORMS : []};
function needsFor(r){ if (r.startsWith("track/")) return T[r.slice(6)] ? [...TRK(r.slice(6)), ...FORMS, "data-lang-lens.js"] : [];
  const n = NEEDS[VIEWS[r] ? r : "home"]; return (typeof n === "function" ? n() : n) || []; }
/* a page whose files are still on their way: its title and a small gold line, then the page itself (go(true)) */
function pageTitle(r){ const tr = r.startsWith("track/") && T[r.slice(6)], nav = !tr && NAV.flatMap(g => g[1]).find(x => x[0] === r);
  return tr ? `${ICO(tr.id, tr.icon)} ${esc(tr.name)}` : nav ? `${ICO(nav[0], nav[1])} ${esc(UIT(nav[2]))}` : ""; }
const loadingHTML = r => `<div class="kq-loading" role="status" aria-live="polite"><h1>${pageTitle(r)}</h1><p class="kq-ld"><i></i>${Lh("Opening this page…","यह पेज खुल रहा है…")}</p></div>`;
const failHTML = r => `<div class="kq-loadfail" role="alert"><h1>${pageTitle(r)}</h1><p>${Lh("This page could not be opened. Please check your internet connection and try again. (After one full visit online, every page works offline.)","यह पेज नहीं खुल सका। इंटरनेट देखकर फिर से कोशिश करें। (एक बार ऑनलाइन पूरा खुलने के बाद हर पेज बिना इंटरनेट के चलता है।)")}</p><button class="btn pri" type="button" id="kqRetry">${Lh("Try again","फिर कोशिश करें")}</button></div>`;
function go(late){
  late = late === true; /* late: the page's files just arrived; keep the welcome box, menu and pop-ups as they are */
  document.documentElement.dataset.theme = S.theme;
  const r = route(); const v = $("#view");
  if (!late) { sideOpen(false); modalHide(); stopSprint(); }
  const mq = (location.hash.match(/[?&]m=(\d+)/)||[])[1];
  if (r.startsWith("track/") && mq!=null && T[r.slice(6)] && T[r.slice(6)].mods && T[r.slice(6)].mods[+mq]) sessionStorage.setItem("kq.lv."+r.slice(6), T[r.slice(6)].mods[+mq].lv);
  const base = r.split("?")[0], turned = !late && go._n++ && base !== go._last; go._last = base;
  if (turned) { lastTurn = Date.now(); clearTimeout(tapWait); sfx("page"); pagePhrase(); } /* start the page sound (and a soft phrase of the tune) before a heavy page renders, so the tap never feels ignored */
  const deps = needsFor(r).filter(f => !isLoaded(f)), tok = go._tok = {};
  if (deps.length) { /* first visit: this page's content is still on its way */
    v.innerHTML = loadingHTML(r); if (turned) pageTurn(v); renderSide(); if (!late) window.scrollTo(0,0);
    const h = location.hash;
    need(deps).then(() => { if (go._tok === tok && location.hash === h) go(true); },
      () => { if (go._tok !== tok) return; v.innerHTML = failHTML(r); const b = $("#kqRetry"); if (b) b.onclick = () => go(true); });
    return; }
  if (r.startsWith("track/") && T[r.slice(6)]) v.innerHTML = vTrack(r.slice(6));
  else v.innerHTML = (VIEWS[r] || VIEWS.home)();
  (AFTER[r.startsWith("track/")?"track":r]||(()=>{}))(r);
  if (turned) pageTurn(v);
  $$(".card.click,[data-jump]", v).forEach(c => { if (!c.hasAttribute("tabindex") && c.tagName!=="BUTTON" && c.tagName!=="A") { c.tabIndex=0; c.setAttribute("role","button"); } });
  $$("label:not([for])", v).forEach(l => { const n = l.nextElementSibling; if (n && n.id && /^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName) && !l.querySelector("input,select,textarea")) l.htmlFor = n.id; }); /* screen readers: name each field by the label above it */
  renderSide(); if (!late || !v.contains(document.activeElement)) window.scrollTo(0,0);
  if (r.startsWith("track/") && mq!=null) { const d=$(`details.lesson[data-i="${mq}"]`); if (d) { d.open=true; setTimeout(()=>d.scrollIntoView({block:"start"}),60); } }
}
/* ---- Hindi interface: translate visible English UI strings after every render ---- */
const LEAD = /^([^A-Za-z0-9"'(“←+.,]*)(.*?)(\s*)$/s;
function trStr(t){
  const m = t.match(LEAD); if (!m || !m[2]) return null;
  const pre = m[1], body = m[2], post = m[3];
  if (KK.ui[t.trim()] != null) return t.replace(t.trim(), KK.ui[t.trim()]);
  if (KK.ui[body] != null) return pre + KK.ui[body] + post;
  for (const [re, rep] of KK.uiPat) if (re.test(body)) return pre + body.replace(re, rep) + post;
  return null;
}
function translate(root){
  if (!HI || !KK.ui || !root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const p = n.parentNode && n.parentNode.nodeName; if (p==="SCRIPT"||p==="STYLE"||p==="TEXTAREA") continue;
    const v = n.nodeValue; if (!/[A-Za-z]/.test(v)) continue; if (n.parentNode.closest && n.parentNode.closest("[data-notr]")) continue; const r = trStr(v); if (r != null && r !== v) n.nodeValue = r; }
  if (root.querySelectorAll) root.querySelectorAll("[placeholder],[title]").forEach(el => {
    ["placeholder","title"].forEach(a => { const v = el.getAttribute(a); if (v) { const r = trStr(v); if (r != null) el.setAttribute(a, r); } }); });
}
if (HI) new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(nd => { if (nd.nodeType===1) translate(nd); else if (nd.nodeType===3 && nd.parentNode) translate(nd.parentNode); }); })
  .observe(document.body, {childList:true, subtree:true});
function setLang(l){ S.lang = l; try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} location.reload(); }
$$("[data-lang]").forEach(b => { b.classList.toggle("on", b.dataset.lang===S.lang); b.onclick = () => { if (b.dataset.lang!==S.lang) setLang(b.dataset.lang); }; });
window.addEventListener("hashchange", go);
/* the menu drawer: body.side-open hides the Qalam Saathi button while it is open (CSS) */
function sideOpen(on){ $("#side").classList.toggle("open", on); document.body.classList.toggle("side-open", $("#side").classList.contains("open")); }
$("#menuBtn").onclick = () => sideOpen(!$("#side").classList.contains("open"));
$("#scrim").onclick = () => sideOpen(false);
document.addEventListener("keydown", e => { if (e.key==="Escape") { sideOpen(false); const qp=$("#qsPanel"); if (qp && qp.classList.contains("on")) { qp.classList.remove("on"); const qb=$("#qsBtn"); if (qb) qb.focus(); } } });
/* pop-ups: opening one adds a history step (same address), so the phone's Back button closes the pop-up first instead of leaving the page */
function modal(html, closeLabel){ $("#modalBody").innerHTML = html + `<div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-close${closeLabel?" data-notr":""}>${closeLabel||"Close"}</button></div>`;
  if (!$("#modal").classList.contains("on")) { modal.ret = document.activeElement; if (!(history.state && history.state.kqModal)) try { history.pushState({kqModal:1}, ""); } catch(e) {} }
  $("#modal").classList.add("on");
  const mb = $("#modalBody"); mb.tabIndex = -1; mb.focus({preventScroll:true}); } /* keyboard and screen-reader users land inside the dialog */
function modalHide(){ if (!$("#modal").classList.contains("on")) return false; $("#modal").classList.remove("on"); if (modal.ret && modal.ret.isConnected && modal.ret.focus) modal.ret.focus({preventScroll:true}); modal.ret = null; return true; }
/* close it and take back its history step; `then` runs once the step is gone (e.g. go to another page) */
function modalClose(then){ modalHide();
  if (history.state && history.state.kqModal) { modal.pop = then || true; clearTimeout(modal.popT); modal.popT = setTimeout(() => { const f = modal.pop; modal.pop = null; if (typeof f === "function") f(); }, 600); history.back(); }
  else if (typeof then === "function") then(); }
addEventListener("popstate", () => { if (modal.pop) { const f = modal.pop; modal.pop = null; clearTimeout(modal.popT); if (typeof f === "function") f(); return; } modalHide(); });
const goHash = h => { if (location.hash === h || (h === "" && !location.hash)) go(); else location.hash = h; };
$("#modal").addEventListener("click", e => {
  const a = e.target.closest && e.target.closest("a[href^='#']");
  if (a && !a.target) { e.preventDefault(); const h = a.getAttribute("href"); modalClose(() => goHash(h)); return; } /* a link inside the pop-up: leave the pop-up's history step first, then go */
  if (e.target.id==="modal" || (e.target.closest && e.target.closest("[data-close]"))) modalClose(); });
document.addEventListener("keydown", e => { if (e.key==="Escape") modalClose();
  if ((e.key==="Enter"||e.key===" ") && e.target.getAttribute && e.target.getAttribute("role")==="button" && e.target.tagName!=="BUTTON") { e.preventDefault(); e.target.click(); } });
/* iCalendar (.ics): CRLF line ends; text escaped; every line folded at 75 octets of UTF-8 (never inside a character), each continuation starting with a space (RFC 5545, 3.1) */
const cutC = (s, n) => Array.from(String(s)).slice(0, n).join(""); /* cut by characters, never inside an emoji */
const escI = s => String(s).replace(/([,;\\])/g,"\\$1").replace(/\r?\n/g,"\\n");
function icsFold(line){ const enc = new TextEncoder(); let out = "", n = 0;
  for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 75) { out += "\r\n "; n = 1; } out += ch; n += b; }
  return out; }
const icsDoc = (prodid, events, extra=[]) => ["BEGIN:VCALENDAR","VERSION:2.0",`PRODID:-//Kagaz Qalam Dawaat//${prodid}//EN`,"CALSCALE:GREGORIAN","METHOD:PUBLISH",...extra,...events.flat(),"END:VCALENDAR"].map(icsFold).join("\r\n") + "\r\n";
function download(name, text, type="text/plain"){
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text],{type})); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href); a.remove();}, 500);
}
const pick = a => a[Math.floor(Math.random()*a.length)];
const dayIndex = () => Math.floor((new Date(today()) - new Date("2024-01-01"))/864e5);

/* ---------------- plan engine ---------------- */
const WK = k => HI ? ({Read:"पढ़ें",Watch:"देखें",Binge:"सीरीज़ देखें",Listen:"सुनें"}[k]||k) : k;
function lessonSeq(tracks){
  const seq=[]; const max=Math.max(...tracks.map(t=>T[t].lessons.length));
  for(let i=0;i<max;i++) for(const t of tracks) if(T[t].lessons[i]) seq.push([t,i]);
  return seq;
}
function worksFor(track){
  const pool = KK.works.filter(w=>w.t===track || (track==="indian" && w.r==="india" && w.t==="film"));
  const ind = pool.filter(w=>w.r==="india"), glo = pool.filter(w=>w.r!=="india"); const out=[];
  for(let i=0;i<Math.max(ind.length,glo.length);i++){ if(ind[i]) out.push(ind[i]); if(glo[i]) out.push(glo[i]); }
  return out.length?out:KK.works;
}
function buildPlan(p){
  const seq = lessonSeq(p.tracks), start = parse(p.start), w0 = start;
  const words = Math.max(150, Math.round(p.minutes*12/50)*50);
  const weeks=[], days=[], used={}, seen=new Set();
  /* a work is used once per plan: the track's own list first, then the other tracks in the plan, then the Read & Watch Room; only a very long plan cycles again */
  const extra = p.tracks.flatMap(worksFor).concat((KK.read||[]).map(r => ({n:`${r.n} — ${r.by}`, k:/^(TV|OTT|Film)$/.test(r.f)?"Watch":"Read", r:"global"})));
  const pickW = tid => { const pool = worksFor(tid); used[tid]=used[tid]||0;
    for (let k=0; k<pool.length; k++) { const w = pool[(used[tid]+k) % pool.length]; if (!seen.has(w.n)) { used[tid] += k+1; seen.add(w.n); return w; } }
    const w = extra.find(x => !seen.has(x.n)); if (w) { seen.add(w.n); return w; }
    return pool[used[tid]++ % pool.length]; };
  for(let i=0;i<p.weeks;i++){
    const [tid,li] = seq[i % seq.length]; const L = T[tid].lessons[li];
    const w1 = pickW(tid), w2 = pickW(tid);
    const ch = KK.challenges[i % KK.challenges.length];
    weeks.push({i, start:ymd(addDays(w0,i*7)), tid, li, title:L.t, w1, w2, ch});
    const tasks = [
      ["📖",Lh("Learn","सीखें"),`${T[tid].icon} ${L.t}`],
      ["🔍",Lh("Study","अध्ययन"),`${WK(w1.k)}: ${w1.n}`],
      ["✏️",Lh("Exercise","अभ्यास"),L.ex],
      ["📝",Lh("Write","लिखें"),Lh(`${words} words / 2 pages on your project`,`अपने प्रोजेक्ट पर ${words} शब्द / 2 पेज`)],
      ["🏆",Lh("Creative test","रचनात्मक टेस्ट"),ch],
      ["🎬",Lh("Watch/Read","देखें/पढ़ें"),`${WK(w2.k)}: ${w2.n}`],
      ["🪷",Lh("Reflect","चिंतन"),Lh("Journal 1 page · take the quiz · plan next week","1 पेज डायरी · क्विज़ दें · अगले हफ़्ते की योजना")]
    ];
    for(let d=0; d<7; d++){
      const date = addDays(w0, i*7+d);
      const active = d < p.days; const [ic,lab,txt] = tasks[d];
      days.push({date:ymd(date), week:i, ic: active?ic:"☕", lab: active?lab:Lh("Rest","आराम"), txt: active?txt:Lh(`Free day — optional: ${tasks[5][2]}`,`छुट्टी — चाहें तो: ${tasks[5][2]}`), rest:!active});
    }
  }
  return {weeks, days};
}
function planData(){ return S.plan ? buildPlan(S.plan) : null; }
function weekOf(pd, dateStr){ const d = pd.days.find(x=>x.date===dateStr); return d ? d.week : (dateStr < pd.days[0].date ? 0 : pd.weeks.length-1); }

/* ---------------- views ---------------- */
const VIEWS = {}, AFTER = {};

/* ---- Feedback: a built-in form posted to Netlify Forms (form "feedback"; its hidden copy sits at the end of index.html so Netlify sees the fields).
   No email or phone number lives in the app: messages arrive in the site's Netlify dashboard. Offline or failed → kept in localStorage "kq.fbq"
   (max 20, each with an id) and sent once when the phone is online again. The offline single file (file://) can't post: it offers "Copy" instead. ---- */
const FBQ = "kq.fbq", FBFROM = "kq.fbFrom", FBMIN = 10, FBMAX = 2000, FBFILE = location.protocol === "file:";
const FBKIND = [["bug","🐞","Bug / something broken","गड़बड़ / कुछ काम नहीं कर रहा"],["idea","💡","Idea","सुझाव"],["lesson","📘","Lesson content","पाठ की सामग्री"],["hindi","🔤","Hindi / translation","हिंदी / अनुवाद"],["other","💬","Other","कुछ और"]];
const FBRATE = [["😞","Not for me","मेरे काम का नहीं"],["😕","Needs work","सुधार चाहिए"],["😐","Okay","ठीक है"],["🙂","Good","अच्छा है"],["😍","Love it","बहुत पसंद है"]];
let FBVER = FBFILE ? "offline-file" : "web";
try { if (!FBFILE && window.caches) caches.keys().then(ks => { const v = ks.filter(k => /^kqd-v\d+$/.test(k)).sort((a,b) => +b.slice(5) - +a.slice(5))[0]; if (v) { FBVER = v; const e = $("#fbver"); if (e) e.textContent = v; } }).catch(()=>{}); } catch(e) {}
/* device: type and size only (from the browser's user agent), never anything that identifies the person */
function fbDevice(){ const u = navigator.userAgent;
  const os = /iPhone|iPad|iPod/.test(u) ? "iOS" : /Android/.test(u) ? "Android" : /Windows/.test(u) ? "Windows" : /Mac OS X/.test(u) ? "Mac" : /CrOS/.test(u) ? "ChromeOS" : /Linux/.test(u) ? "Linux" : "";
  const type = /iPad|Tablet/.test(u) || (/Android/.test(u) && !/Mobile/.test(u)) ? "tablet" : /Mobi|iPhone|iPod/.test(u) ? "phone" : "computer";
  return `${os} ${type} · ${innerWidth}×${innerHeight}`.trim(); }
/* the page the person came from, as a readable name plus its address */
function fbPage(h){ h = String(h||"").replace(/^#\/?/, ""); if (!h || /^feedback/.test(h)) return "";
  const [r, q] = h.split("?"); let name = "";
  try { if (r.startsWith("track/") && T[r.slice(6)]) { const t = T[r.slice(6)], m = (q||"").match(/(?:^|&)m=(\d+)/), md = m && t.mods && t.mods[+m[1]];
      name = t.name + (md ? ` › ${HI?"मॉड्यूल":"Module"} ${t_modPos(r.slice(6), +m[1])}: ${L2(md.t)}` : ""); }
    else { const n = NAV.flatMap(g => g[1]).find(x => x[0] === r); if (n) name = UIT(n[2]); } } catch(e) {}
  return (name ? name + " · " : "") + "#/" + h; }
/* remember where "Send feedback" was tapped (menu, module end, anywhere) before the page changes */
document.addEventListener("click", e => { const a = e.target.closest && e.target.closest('a[href^="#/feedback"]'); if (!a || route() === "feedback") return;
  try { sessionStorage.setItem(FBFROM, a.dataset.fbfrom || location.hash); } catch(_) {} }, true);
addEventListener("hashchange", e => { if (route() !== "feedback") return; const pg = $("#fbpg"); if (pg && !pg.value) pg.value = fbPage((e.oldURL.split("#")[1]) || ""); });
const fbQ = () => { try { const q = JSON.parse(localStorage.getItem(FBQ) || "[]"); return Array.isArray(q) ? q : []; } catch(e) { return []; } };
/* each queued entry: {id, t, form, f}; entries from before the trial have no form name and are "feedback". Newest kept per form: FBCAP */
const FBCAP = {feedback:20, "trial-checkin":20, "trial-survey":3}, fbForm = en => en.form || "feedback";
const fbQset = q => { try { const n = {}, keep = q.slice().reverse().filter(en => { const k = fbForm(en); n[k] = (n[k]||0) + 1; return n[k] <= (FBCAP[k] || 10); }).reverse();
  if (keep.length) localStorage.setItem(FBQ, JSON.stringify(keep)); else localStorage.removeItem(FBQ); } catch(e) {} };
function fbPost(fields, form){ const ac = window.AbortController ? new AbortController() : null, tm = ac && setTimeout(() => ac.abort(), 15000);
  return fetch("/", {method:"POST", headers:{"Content-Type":"application/x-www-form-urlencoded"}, body:new URLSearchParams(Object.assign({"form-name":form || "feedback", "bot-field":""}, fields)).toString(), signal:ac?ac.signal:undefined})
    .then(r => { clearTimeout(tm); if (!r.ok) throw new Error("HTTP " + r.status); return true; }, err => { clearTimeout(tm); throw err; }); }
function fbThanksXP(){ if (S.ticks["xp:feedback"]) return; S.ticks["xp:feedback"] = 1; addXP(10, Lh("Feedback sent — thank you!","राय भेजी — शुक्रिया!")); }
function fbPendingNote(){ const n = fbQ().filter(x => fbForm(x) === "feedback").length, el = $("#fbq"); if (!el) return; el.hidden = !n;
  el.textContent = n ? Lh(`⏳ ${n} feedback message${n>1?"s are":" is"} saved on this device and will be sent when you are online.`, `⏳ ${n} संदेश इसी डिवाइस पर रखे हैं, इंटरनेट आते ही भेज दिए जाएँगे।`) : ""; }
/* send what is waiting, one at a time; a short lock stops two open tabs from sending the same message */
let fbBusy = false;
function fbFlush(){
  if (fbBusy || FBFILE || navigator.onLine === false || !fbQ().length) return Promise.resolve(0);
  try { const lk = +localStorage.getItem("kq.fbqLock") || 0; if (Date.now() - lk < 30000) return Promise.resolve(0); localStorage.setItem("kq.fbqLock", Date.now()); } catch(e) {}
  fbBusy = true; let sent = 0, sentT = 0;
  return fbQ().reduce((p, en) => p.then(() => { if (!fbQ().some(x => x.id === en.id)) return;
      return fbPost(en.f, fbForm(en)).then(() => { fbQset(fbQ().filter(x => x.id !== en.id)); if (fbForm(en) === "feedback") sent++; else { sentT++; trialSentLater(en); } }, () => { fbQset(fbQ().map(x => x.id === en.id ? Object.assign(x, {tries:(x.tries||0)+1}) : x)); }); }), Promise.resolve())
    .then(() => { fbBusy = false; try { localStorage.removeItem("kq.fbqLock"); } catch(e) {}
      if (sent) { toast(Lh("Your saved feedback has been sent. Thank you! 🙏","आपकी रखी हुई राय भेज दी गई। शुक्रिया! 🙏")); setTimeout(fbThanksXP, 2500); }
      else if (sentT) toast(Lh("Your saved trial answers have been sent. Thank you! 🙏","आपके रखे हुए ट्रायल जवाब भेज दिए गए। शुक्रिया! 🙏"));
      fbPendingNote(); if (typeof trialPendingNote === "function") trialPendingNote(); return sent + sentT; }); }
/* a trial answer that waited in the queue has now been sent: remember it, so the Trial page says "sent" */
function trialSentLater(en){ const T0 = S.trial; if (!T0 || en.f.code !== T0.code) return;
  if (en.form === "trial-checkin" && T0.ci && T0.ci[en.f.day]) T0.ci[en.f.day].st = "sent";
  if (en.form === "trial-survey" && T0.survey) T0.survey = "sent"; save(); if (route() === "trial" && !$("#modal").classList.contains("on")) go(true); }
addEventListener("online", () => fbFlush());
setTimeout(fbFlush, 3000); /* app start: try anything left from last time */

VIEWS.feedback = () => { let from = ""; try { from = sessionStorage.getItem(FBFROM) || ""; sessionStorage.removeItem(FBFROM); } catch(e) {}
  const chip = (name, val, inner, aria) => `<label class="fbc"${aria?` title="${esc(aria)}"`:""}><input type="radio" name="${name}" value="${val}"${aria?` aria-label="${esc(aria)}"`:""}>${inner}</label>`;
  return `<h1>${ICO("feedback","💬")} ${Lh("Send feedback","अपनी राय भेजें")}</h1>
  <p class="muted">${Lh("Tell us what helped, what confused you or what broke. Your message goes straight to the people who make this app.","बताइए क्या काम आया, क्या उलझा या क्या टूटा। आपका संदेश सीधे इस ऐप को बनाने वालों तक पहुँचता है।")}</p>
  <form class="card fbf" id="fbf" novalidate>
   <fieldset><legend>${Lh("What is it about?","किस बारे में है?")}</legend><div class="fbchips" role="radiogroup">${FBKIND.map(k => chip("fbkind", k[0], `<span aria-hidden="true">${k[1]}</span> ${Lh(k[2], k[3])}`)).join("")}</div></fieldset>
   <fieldset><legend>${Lh("How do you feel about the app? (optional)","ऐप आपको कैसा लगा? (ज़रूरी नहीं)")}</legend><div class="fbchips fbrate" role="radiogroup">${FBRATE.map((r,i) => chip("fbrate", i+1, `<span aria-hidden="true">${r[0]}</span>`, `${i+1}/5 · ${Lh(r[1], r[2])}`)).join("")}</div><div class="tiny muted" id="fbratel" aria-hidden="true"></div></fieldset>
   <label for="fbmsg">${Lh("Your message","आपका संदेश")} <span class="fbreq">*</span></label>
   <textarea id="fbmsg" rows="5" maxlength="${FBMAX}" required aria-describedby="fbcnt fberr" placeholder="${Lh("For example: In Story Writing, Module 3, the Hindi example stops halfway.","जैसे: कहानी लेखन के मॉड्यूल 3 में हिंदी उदाहरण बीच में ही रुक जाता है।")}"></textarea>
   <div class="row between tiny muted" style="gap:8px"><span id="fberr" class="fberr" role="alert"></span><span id="fbcnt">0 / ${FBMAX}</span></div>
   <label for="fbpg">${Lh("Which page or lesson?","कौन-सा पेज या पाठ?")}</label>
   <input type="text" id="fbpg" maxlength="300" value="${esc(fbPage(from))}" placeholder="${Lh("For example: Writing Desk","जैसे: लेखन डेस्क")}">
   <div class="tiny muted">${Lh("We filled in the page you came from. Change it if needed.","जिस पेज से आप आए, वह हमने भर दिया है। चाहें तो बदल दें।")}</div>
   <label for="fbct">${Lh("How can we reach you? (optional, only if you want a reply)","आप तक कैसे पहुँचें? (ज़रूरी नहीं, सिर्फ़ अगर आप जवाब चाहते हैं)")}</label>
   <input type="text" id="fbct" maxlength="200" autocomplete="off" placeholder="${Lh("Email or phone, if you like","चाहें तो ईमेल या फ़ोन")}">
   <p class="tiny fbwarn">🔒 ${Lh("Please don't share passwords, backup files or private writing here.","यहाँ पासवर्ड, बैकअप फ़ाइल या अपना निजी लेखन न डालें।")}</p>
   <div class="fbauto"><label class="fbinc"><input type="checkbox" id="fbinc" checked> ${Lh("Also send these details (they help us fix problems):","ये जानकारी भी भेजें (इनसे गड़बड़ी ठीक करने में मदद मिलती है):")}</label>
    <ul class="tiny" id="fbautol" data-notr><li>${Lh("Language","भाषा")}: ${HI?"हिंदी":"English"}</li><li>${Lh("Device","डिवाइस")}: ${esc(HI ? fbDevice().replace(" phone"," फ़ोन").replace(" tablet"," टैबलेट").replace(" computer"," कंप्यूटर") : fbDevice())}</li><li>${Lh("App version","ऐप वर्ज़न")}: <span id="fbver">${esc(FBVER)}</span></li></ul>
    <div class="tiny muted">${Lh("We never send your writing, your progress or your name. Like most websites, our host Netlify also records your IP address and browser type with each message.","आपका लेखन, प्रगति या नाम कभी नहीं भेजा जाता। ज़्यादातर वेबसाइटों की तरह, हमारी होस्टिंग सेवा Netlify हर संदेश के साथ आपका IP पता और ब्राउज़र की जानकारी भी दर्ज करती है।")}</div></div>
   ${FBFILE ? `<p class="fbfile small">📄 ${Lh("You are using the offline file, which cannot send messages by itself. Copy your feedback and send it to the person who shared the app with you, or open the online app: kagaz-qalam-dawaat.netlify.app","आप ऑफ़लाइन फ़ाइल चला रहे हैं, जो ख़ुद संदेश नहीं भेज सकती। अपनी राय कॉपी करके उस व्यक्ति को भेजें जिसने आपको ऐप दिया, या ऑनलाइन ऐप खोलें: kagaz-qalam-dawaat.netlify.app")}</p>` : ""}
   <div class="row fbbtns">${FBFILE ? "" : `<button class="btn pri fbsend" id="fbsend" type="submit">📨 ${Lh("Send feedback","राय भेजें")}</button>`}
    <button class="btn ${FBFILE?"pri":"ghost"}" id="fbcpy" type="button">📋 ${Lh("Copy my feedback","मेरी राय कॉपी करें")}</button>
    ${KK.feedbackForm?`<a class="btn ghost" href="${esc(KK.feedbackForm)}" target="_blank" rel="noopener">📝 ${Lh("Open feedback form","फ़ीडबैक फ़ॉर्म खोलें")} ↗</a>`:""}</div>
   <div id="fbstat" class="fbstat" role="status" aria-live="polite"></div>
   <p class="tiny muted fbq" id="fbq" hidden></p>
  </form>`; };
AFTER.feedback = () => {
  const f = $("#fbf"), msg = $("#fbmsg"), cnt = $("#fbcnt"), err = $("#fberr"), stat = $("#fbstat"), send = $("#fbsend");
  const pick = name => { const r = $(`input[name="${name}"]:checked`, f); return r ? r.value : ""; };
  const mark = () => $$(".fbc", f).forEach(l => l.classList.toggle("on", l.querySelector("input").checked));
  $$(".fbc input", f).forEach(i => i.addEventListener("change", () => { mark(); const r = +pick("fbrate"); $("#fbratel").textContent = r ? `${r}/5 · ${Lh(FBRATE[r-1][1], FBRATE[r-1][2])}` : ""; }));
  const count = () => { const n = msg.value.trim().length; cnt.textContent = `${n} / ${FBMAX}`; cnt.classList.toggle("fbok", n >= FBMIN); if (n >= FBMIN) { err.textContent = ""; msg.removeAttribute("aria-invalid"); } };
  msg.addEventListener("input", count);
  const fields = () => { const inc = $("#fbinc").checked;
    return {kind: pick("fbkind"), rating: pick("fbrate"), message: msg.value.trim().slice(0, FBMAX), page: $("#fbpg").value.trim().slice(0, 300), contact: $("#fbct").value.trim().slice(0, 200),
      lang: inc ? S.lang : "", device: inc ? fbDevice() : "", "app-version": inc ? FBVER : ""}; };
  const valid = () => { if (msg.value.trim().length >= FBMIN) return true;
    err.textContent = Lh(`Please write a little more (at least ${FBMIN} letters).`, `थोड़ा और लिखिए (कम से कम ${FBMIN} अक्षर)।`); msg.setAttribute("aria-invalid", "true"); msg.focus(); return false; };
  const text = () => { const d = fields(), k = FBKIND.find(x => x[0] === d.kind);
    return [`Kagaz Qalam Dawaat — feedback`, `About: ${k ? k[2] : "-"}`, `Feeling: ${d.rating || "-"}/5`, `Page: ${d.page || "-"}`, `Message: ${d.message || "-"}`, d.contact ? `Reply to: ${d.contact}` : "",
      d.lang ? `Language: ${d.lang} · Device: ${d.device} · Version: ${d["app-version"]}` : ""].filter(Boolean).join("\n"); };
  $("#fbcpy").onclick = () => { if (!msg.value.trim()) { valid(); return; }
    (navigator.clipboard && window.isSecureContext !== false ? navigator.clipboard.writeText(text()) : Promise.reject()).then(() => toast(Lh("Copied","कॉपी हो गया")), () => {
      modal(`<h3>${Lh("Copy your feedback","अपनी राय कॉपी करें")}</h3><textarea readonly rows="8" id="fbcopytxt">${esc(text())}</textarea>`); const t = $("#fbcopytxt"); if (t) { t.focus(); t.select(); } }); };
  const reset = () => { msg.value = ""; $("#fbct").value = ""; $$(".fbc input", f).forEach(i => i.checked = false); mark(); $("#fbratel").textContent = ""; count(); };
  f.addEventListener("submit", e => { e.preventDefault(); if (FBFILE || !send || send.disabled || !valid()) return;
    const en = {id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), t: Date.now(), f: fields()}; en.f.fid = en.id;
    send.disabled = true; send.classList.add("busy"); const lbl = send.innerHTML; send.textContent = Lh("Sending…","भेजा जा रहा है…"); stat.className = "fbstat"; stat.textContent = "";
    const done = ok => { send.disabled = false; send.classList.remove("busy"); send.innerHTML = lbl; stat.className = "fbstat " + (ok ? "good" : "wait");
      stat.innerHTML = ok ? `<b>${Lh("Thank you! 🙏","शुक्रिया! 🙏")}</b> ${Lh("Your feedback has reached us. Every message helps make this school better.","आपकी राय हम तक पहुँच गई। हर संदेश से यह स्कूल और बेहतर बनता है।")}`
        : `<b>${Lh("Saved on this device.","इसी डिवाइस पर रख ली गई।")}</b> ${Lh("We couldn't send it just now (maybe there is no internet). It will be sent automatically when you are online.","अभी भेज नहीं पाए (शायद इंटरनेट नहीं है)। इंटरनेट आते ही यह अपने-आप भेज दी जाएगी।")}`;
      reset(); fbPendingNote(); if (ok) fbThanksXP(); };
    const queue = () => { fbQset(fbQ().filter(x => x.id !== en.id).concat(en)); done(false); };
    if (navigator.onLine === false) { queue(); return; }
    fbPost(en.f).then(() => { done(true); fbFlush(); }, queue); });
  count(); fbPendingNote(); fbFlush();
};
function backupNow(){ S.lastBackup = today(); saveNow(); download(`kagaz-qalam-dawaat-backup-${today()}.json`, JSON.stringify(S,null,1), "application/json"); toast(Lh("Backup saved to your Downloads","बैकअप आपके डाउनलोड में सेव हो गया")); }
if (!S.firstDay) S.firstDay = (S.log && S.log.length && S.log[S.log.length-1].d) || ((S.xp > 0 || Object.keys(S.done||{}).length) ? ymd(addDays(new Date(), -30)) : today()); /* old saves: date from history so returning users get the backup nudge */
function backupNudge(){
  const old = S.firstDay <= ymd(addDays(new Date(), -3)), stale = !S.lastBackup || S.lastBackup <= ymd(addDays(new Date(), -14));
  if (!old || !stale || !(S.xp > 0) || S.ticks["nudge:"+today()]) return "";
  return `<div class="card" id="bkn" style="margin:14px 0;border-left:4px solid var(--accent)"><div class="row between" style="gap:10px;flex-wrap:wrap"><div><b>💾 ${Lh("Keep your progress safe","अपनी प्रगति सुरक्षित रखें")}</b><p class="small muted" style="margin:4px 0 0">${Lh("Everything you write here lives only in this browser on this device. Clearing browser data or changing phones will erase it. A backup file takes one tap.","यहाँ लिखा सब कुछ सिर्फ़ इसी डिवाइस के इसी ब्राउज़र में रहता है। ब्राउज़र का डेटा साफ़ करने या फ़ोन बदलने पर यह मिट जाएगा। बैकअप फ़ाइल बस एक टैप में बनती है।")}</p></div>
   <div class="row" style="gap:6px"><button class="btn sm pri" id="bknGo" type="button">⬇️ ${Lh("Back up now","अभी बैकअप लें")}</button><button class="btn sm ghost" id="bknNo" type="button">${Lh("Later","बाद में")}</button></div></div></div>`;
}
VIEWS.home = () => {
  const {cur} = level(); const sp = dayLine(dayIndex());
  const pd = planData(); const td = pd && pd.days.find(d=>d.date===today());
  const next = (()=>{ for(const t of KK.tracks){ const i=t.lessons.findIndex((_,k)=>!(S.done[t.id]||[]).includes(k)); if(i>=0 && (S.done[t.id]||[]).length) return [t,i]; } const t=KK.tracks[0]; return [t,t.lessons.findIndex((_,k)=>!(S.done[t.id]||[]).includes(k))]; })();
  const prompt = KK.prompts[dayIndex()%KK.prompts.length];
  return `
  <section class="hero"><div>
    <p class="small" style="opacity:.85;margin-bottom:4px">${S.name?`Namaste, ${esc(S.name)}`:"Namaste, writer"} · ${esc(cur[1])}${S.compass?` · ${CQ.types[S.compass.type][0]} ${esc(cName(S.compass.type))}`:""}</p>
    <h1>Learn to write anything that moves people.</h1>
    <p>Stories, films, series, documentaries, shorts and stand-up — Indian and global craft, commercial and art. Self-paced, gamified, and completely offline.</p>
    <div class="row" style="margin-top:16px">
      <a class="btn pri" href="#/${S.plan?"weekly":"planner"}">${S.plan?"Open this week's tasks":"Create my learning plan"}</a>
      <a class="btn ghost" href="#/desk">Start writing</a>
    </div></div>
    <div><div class="emb" id="heroEmb" title="${HI?"फिर से खोलें":"Open the story again"}">${emblemNow()}</div>
    <div class="emb-cap">${HI?`${doneLessons()}/${totalLessons()} पाठ · आसमान में ${Math.min(KK.emblemStars,2+(S.streak.count||0))} तारे · टैप करके कहानी फिर खोलें`:`${doneLessons()}/${totalLessons()} modules · ${Math.min(KK.emblemStars,2+(S.streak.count||0))} stars in your sky · tap to reopen the story`}</div></div>
  </section>
  ${backupNudge()}
  <div id="instSlot">${instCard()}</div>${trialHome()}
  <div class="grid g4" style="margin-top:16px">
    <div class="card"><div class="muted small">XP</div><div class="stat">${S.xp}</div></div>
    <div class="card"><div class="muted small">Day streak</div><div class="stat">${ICO("flame","🔥")} ${S.streak.count||0}</div></div>
    <div class="card"><div class="muted small">Modules done</div><div class="stat">${doneLessons()}<span class="muted" style="font-size:1rem">/${totalLessons()}</span></div></div>
    <div class="card"><div class="muted small">Writing sprints</div><div class="stat">${S.sprints.length}</div></div>
  </div>
  <div class="row" style="justify-content:flex-end;margin-top:8px">${shareBtn()}</div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card wk">
      <div class="muted small">TODAY</div>
      ${td ? `<h3>${td.ic} ${esc(td.lab)}</h3><p>${esc(td.txt)}</p><a class="btn sm" href="#/weekly">Go to weekly tasks →</a>`
           : `<h3>${Lh("Continue","जारी रखें")}: ${ICO(next[0].id, next[0].icon)} ${esc(next[0].lessons[Math.max(0,next[1])].t)}</h3><p class="muted small">${esc(next[0].name)}</p><a class="btn sm pri" href="#/track/${next[0].id}">Open lesson →</a>`}
    </div>
    <div class="card"><div class="row between"><div class="muted small">${ICO("sparks","✨")} ${Lh("TODAY'S SPARK","आज की चिंगारी")}</div><a class="tiny tap" href="#/sparks">${Lh("All sparks →","सभी चिंगारियाँ →")}</a></div>${sparkHTML(sp, true)}</div>
  </div>
  ${compassHome()}
  <div class="section-title"><h2>Learning tracks</h2><span class="muted small">Pick any. Mix freely.</span></div>
  <div class="grid auto">${KK.tracks.map(t=>`
    <a class="card click" href="#/track/${t.id}" style="text-decoration:none;color:inherit">
      <div class="row between"><span class="kq-cardico">${ICO(t.id, t.icon)}</span><div class="ring" style="--p:${trackPct(t.id)};--c:${t.color}"><span>${trackPct(t.id)}%</span></div></div>
      <h3 style="margin-top:8px">${esc(t.name)}</h3><p class="small muted" style="margin:0">${esc(t.tag)}</p>
      <div class="tiny muted" style="margin-top:8px">${t.mods?`${t.mods.length} ${HI?"गहन मॉड्यूल · 3 स्तर":"in-depth modules · 3 levels"}`:`${t.lessons.length} lessons · quiz · references`}</div>
    </a>`).join("")}
    <a class="card click" href="#/genres" style="text-decoration:none;color:inherit"><span class="kq-cardico">${ICO("genres","🎭")}</span><h3 style="margin-top:8px">Genre Lab</h3><p class="small muted" style="margin:0">${KK.genres.length} genres with conventions, rasa, Indian & global examples and prompts.</p></a>
  </div>
  <div class="section-title"><h2>Research library</h2><span class="muted small">The world of storytelling</span></div>
  <div class="grid auto">${[["methods","🧭","Methods Atlas",CNT("methods")+" storytelling methods from every culture"],["readroom","📖","Read & Watch Room",CNT("read")+" works + "+CNT("freeLibs")+" free libraries"],["history","⏳","History of Storytelling","Cave walls → OTT → AI"],["writers","🌏","Writers of the World",CNT("writers")+" life stories, 30+ languages"],["top100","🌐",Lh("Top 100 Translated Writers","सबसे ज़्यादा अनूदित 100 लेखक"),Lh("India 100 + World 100, with where to read them free","भारत के 100 + दुनिया के 100, मुफ़्त कहाँ पढ़ें")],["arabic","🌙","Arabic Storytelling","Hakawati, 1001 Nights, maqama, Mahfouz → today"],["advice","💡","Do's & Don'ts","Rules for beginner writers"]].map(([h,i,t,d])=>`<a class="card click" href="#/${h}" style="text-decoration:none;color:inherit"><span class="kq-cardico">${ICO(h, i)}</span><h3 style="margin:6px 0 2px">${t}</h3><p class="small muted" style="margin:0">${d}</p></a>`).join("")}</div>
  <div class="section-title"><h2>Grow your career</h2><span class="muted small">Skills, money, rights, courses, events</span></div>
  <div class="grid auto">${[["forms","🖋️","Forms Academy",CNT("forms")+(HI?" लेखन-रूप: अकादमिक, पत्रकारिता, प्रोफ़ेशनल, रचनात्मक":" forms of writing: academic, journalism, professional, creative")],
    ...GUIDES().map(g=>["guides?"+g.id,g.i,tx(g).t,tx(g).d.slice(0,90)+"…"]),
    ["talks","🎙️","Conferences, Lectures & Podcasts",CNT("talks")+(HI?" — SWA, महोत्सव, व्याख्यान, पॉडकास्ट":" — SWA, festivals, lectures, podcasts")]].map(([h,i,t,d])=>`<a class="card click" href="#/${h}" style="text-decoration:none;color:inherit"><span class="kq-cardico">${ICO(h, i)}</span><h3 style="margin:6px 0 2px">${esc(t)}</h3><p class="small muted" style="margin:0">${esc(d)}</p></a>`).join("")}</div>
  ${brandStory()}
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><div class="muted small">PROMPT OF THE DAY</div><p class="quote" style="font-style:normal">${esc(prompt)}</p><a class="btn sm" href="#/tests">Write it as a 10-minute sprint →</a></div>
    <div class="card"><div class="muted small">WORKS OFFLINE</div><p class="small">Save this page (or install it from your browser menu → "Install app" / "Add to Home screen"). All lessons, tools, tests and your progress work without internet. Back up your progress anytime from <a href="#/me">Settings</a>.</p></div>
  </div>`;
};

AFTER.home = () => { const bg = $("#bknGo"); if (bg) { bg.onclick = () => { backupNow(); $("#bkn").remove(); }; $("#bknNo").onclick = () => { S.ticks["nudge:"+today()] = true; save(); $("#bkn").remove(); }; }
  $$("[data-hgd]").forEach(i => i.onchange = () => { goalTick(+i.dataset.hgd, i.checked); go(); }); instRefresh(); const h = $("#heroEmb"); if (h) h.onclick = () => { const e = $(".kq-emblem", h); e.classList.remove("play"); void e.getBoundingClientRect(); e.classList.add("play"); }; };
/* ---- track ---- */
function vTrack(id){
  if (T[id].mods) return vModTrack(id);
  const t = T[id], done = S.done[id]||[];
  const refs = KK.library.filter(b=>b.t.includes(id));
  const works = KK.works.filter(w=>w.t===id).slice(0,12);
  return `
  <section class="thead" style="background:linear-gradient(120deg,${t.color},#0B1430 75%)"><div class="big">${ICO(t.id, t.icon)}</div>
    <div class="small" style="opacity:.85">LEARNING TRACK</div><h1>${esc(t.name)}</h1><p style="max-width:640px;margin:.3em 0 0">${esc(t.tag)}</p>
    <div class="row" style="margin-top:14px"><div class="bar" style="width:220px;background:rgba(255,255,255,.25)"><i style="width:${trackPct(id)}%;background:#fff"></i></div><span class="small">${done.length}/${t.lessons.length} lessons</span>
    <a class="btn sm" style="margin-left:auto" href="#/tests?${id}">Take the ${esc(t.name)} quiz</a></div>
  </section>
  ${psychCard(id)}
  ${lensCard(id)}
  ${["b","a","p"].map(lv=>{ const OL=(KK.oldLevels||{})[id]||[], idx=t.lessons.map((_,i)=>i).filter(i=>(OL[i]||"b")===lv); if(!idx.length) return ""; const me=KK.levelsMeta[lv];
  return `<div class="card lvintro" style="margin-top:16px"><div><b>${lvI(lv)} ${me[HI?"hi":"en"]}</b> · <span class="small">${esc(me.sub[HI?"hi":"en"])}</span><div class="tiny muted">${idx.length} ${HI?"पाठ":"lessons"} · ${HI?"हर पाठ में भारतीय और विश्व की असली रचनाओं से उदाहरण":"each lesson has examples from real Indian and global works"}</div></div></div>`
  + idx.map(i=>{const L=t.lessons[i]; return `
  <details class="lesson ${done.includes(i)?"done":""}" data-i="${i}">
    <summary><span class="num">${done.includes(i)?"✓":i+1}</span><div><span class="lvbadge lv-${lv}">${lvI(lv)} ${me[HI?"hi":"en"]}</span><b>${esc(L.t)}</b><div class="tiny muted">${esc(L.core.slice(0,90))}…</div></div></summary>
    <div class="body">
      <p>${esc(L.core)}</p>
      <div class="lens"><b>🪔 Indian example</b>${esc(L.in)}</div>
      <div class="lens gl"><b>🌍 Global example</b>${esc(L.gl)}</div>
      <label>✏️ Try it: ${esc(L.ex)}</label>
      <textarea data-ex="${id}:${i}" placeholder="Write here — saved automatically on this device.">${esc(S.ex[id+":"+i]||"")}</textarea>
      <div class="row between" style="margin-top:10px"><span class="tiny muted" data-wc="${id}:${i}"></span>
        <button class="btn ${done.includes(i)?"":"pri"}" data-done="${i}">${done.includes(i)?"Completed ✓":"Mark complete (+20 XP)"}</button></div>
    </div>
  </details>`;}).join(""); }).join("")}
  <div class="section-title"><h2>Best references</h2><a class="small" href="#/library">Full library →</a></div>
  <div class="grid auto">${refs.map(cardRes).join("")}</div>
  <div class="section-title"><h2>Study these works</h2><a class="small" href="#/works">All must-study works →</a></div>
  <div class="grid auto">${works.map(w=>`<div class="card"><span class="chip ${w.r==="india"?"india":"global"}">${w.r==="india"?"India":"Global"}</span><span class="chip">${esc(w.k)}</span><div style="margin-top:6px"><b>${esc(w.n)}</b></div></div>`).join("")}</div>`;
}
AFTER.track = r => {
  const id = r.slice(6); if (!T[id]) return; if (T[id].mods) modAfter(id);
  $$("textarea[data-ex]").forEach(ta => { const k=ta.dataset.ex; const wc=$(`[data-wc="${k}"]`);
    const upd=()=>{ wc.textContent = `${(ta.value.trim().match(/\S+/g)||[]).length} words`; }; upd();
    ta.addEventListener("input", ()=>{ S.ex[k]=ta.value; upd(); save(); }); });
  $$("[data-done]").forEach(b => b.onclick = () => {
    const i=+b.dataset.done; S.done[id]=S.done[id]||[];
    if (!S.done[id].includes(i)) { S.done[id].push(i); addXP(20, "Lesson complete");
      if (T[id].mods) { const lv=T[id].mods[i].lv, [a,b]=lvDone(id,lv); if (a===b) setTimeout(()=>addXP(60, `${lvName(lv)} ${HI?"स्तर पूरा":"level complete"}! 🎉`), 700); }
      if (S.done[id].length===T[id].lessons.length) { setTimeout(()=>addXP(100, `${T[id].name} ${HI?"ट्रैक पूरा! 🎉":"track complete! 🎉"}`), 1400);
        setTimeout(()=>{ if (!$("#intro").classList.contains("on")) chime("close"); }, 2400); } }
    const d=b.closest("details"); d.classList.add("done"); d.querySelector(".num").textContent="✓"; b.textContent=HI?"पूरा ✓":"Completed ✓"; b.classList.remove("pri");
    refreshTrackHead(id, T[id].mods ? T[id].mods[i].lv : null);
    if (T[id].mods) nextStep(id, i, b);
  });
};
/* after "Mark complete": where to go next, right where the learner is reading */
function nextMod(id, i){ const M=T[id].mods, done=S.done[id]||[];
  const order = LVK.flatMap(k => M.map((m,j)=>[m,j]).filter(([m])=>m.lv===k).map(([,j])=>j)), at = order.indexOf(i);
  return order.slice(at+1).find(j=>!done.includes(j)) ?? order.find(j=>!done.includes(j)) ?? null; }
function nextStep(id, i, b){
  const M=T[id].mods, lv=M[i].lv, [a,n]=lvDone(id,lv), nx=nextMod(id,i), nlv=LVK[LVK.indexOf(lv)+1];
  const old=$("#modnext"); if (old) old.remove();
  const c=document.createElement("div"); c.className="card wk"; c.id="modnext"; c.style.marginTop="12px";
  const open = j => { sessionStorage.setItem("kq.lv."+id, M[j].lv); goHash(`#/track/${id}?m=${j}`); };
  if (a===n && nlv) { /* a level is finished: a clear way up, even when the next module left is somewhere else */
    const j = M.map((m,k)=>k).find(k=>M[k].lv===nlv && !(S.done[id]||[]).includes(k)) ?? M.findIndex(m=>m.lv===nlv);
    c.innerHTML = `<b>🎉 ${lvNameI(lv)} ${Lh("complete!","पूरा!")}</b><p class="small" style="margin:4px 0 10px">${Lh(`All ${n} ${KK.levelsMeta[lv].en} modules done. The next level goes deeper.`,`${KK.levelsMeta[lv].hi} स्तर के सभी ${n} मॉड्यूल पूरे। अगला स्तर और गहराई में ले जाता है।`)}</p>
      <button class="btn pri" data-nx="${j}">${Lh(`Go to ${KK.levelsMeta[nlv].en}`,`${KK.levelsMeta[nlv].hi} स्तर पर चलें`)} →</button>${nx!=null&&M[nx].lv!==nlv?` <button class="btn" data-nx="${nx}">${Lh("Next module","अगला मॉड्यूल")}: ${esc(L2(M[nx].t))} →</button>`:""}`;
  } else if (nx!=null) {
    c.innerHTML = `<div class="tiny muted">${Lh("Up next","अब आगे")} · ${lvNameI(M[nx].lv)} · ${Lh("Module","मॉड्यूल")} ${t_modPos(id,nx)}</div><b style="display:block;margin:2px 0 10px">${esc(L2(M[nx].t))}</b><button class="btn pri" data-nx="${nx}">${Lh("Next module","अगला मॉड्यूल")} →</button>`;
  } else {
    c.innerHTML = `<b>🏆 ${Lh("Track complete!","ट्रैक पूरा!")}</b><p class="small" style="margin:4px 0 10px">${Lh("Every module is done. Test yourself, then try another track.","सारे मॉड्यूल पूरे। अब अपनी जाँच करें, फिर कोई दूसरा ट्रैक आज़माएँ।")}</p><a class="btn pri" href="#/tests?${id}">${Lh("Take the track quiz","ट्रैक क्विज़ दें")} →</a> <a class="btn" href="#/">${Lh("All tracks","सारे ट्रैक")} →</a>`;
  }
  $$("[data-nx]", c).forEach(x => x.onclick = () => open(+x.dataset.nx));
  b.closest(".row").after(c);
}
function refreshTrackHead(id, justLv){
  const t=T[id], n=(S.done[id]||[]).length, tot=t.mods?t.mods.length:t.lessons.length;
  const bar=$(".thead .bar i"); if (bar) bar.style.width=trackPct(id)+"%";
  const sp=$(".thead .bar + .small"); if (sp) sp.textContent = `${n}/${tot} ${t.mods?(HI?"मॉड्यूल":"modules"):"lessons"}`;
  if (t.mods) $$(".lvtabs [data-lv]").forEach(btn=>{ const [a,b2]=lvDone(id,btn.dataset.lv); btn.querySelector(".tiny").textContent=`${a}/${b2} ${HI?"पूरे":"done"}`; btn.querySelector("i").style.width=(b2?Math.round(a/b2*100):0)+"%";
    if (btn.dataset.lv===(justLv||curLevel(id)) && a===b2) { const nx=LVK[LVK.indexOf(btn.dataset.lv)+1]; if (nx && !$("#lvnext")) { const c=document.createElement("div"); c.className="card"; c.id="lvnext"; c.style.marginTop="12px";
      c.innerHTML=`🎉 <b>${lvNameI(btn.dataset.lv)} ${HI?"पूरा!":"complete!"}</b> <button class="btn sm pri" style="margin-left:8px">${HI?"अगला स्तर":"Go to"} ${lvNameI(nx)} →</button>`;
      c.querySelector("button").onclick=()=>{ sessionStorage.setItem("kq.lv."+id, nx); if (/[?&]m=/.test(location.hash)) history.replaceState(null, "", "#/track/"+id); go(); }; $(".lvtabs").after(c); } } });
}
function cardRes(b){
  return `<div class="card"><div><span class="chip ${b.c}">${b.c==="free"?"Free":"Paid"}</span><span class="chip ${b.r}">${b.r==="india"?"India":"Global"}</span><span class="chip">${esc(b.ty)}</span></div>
  <h3 style="margin:8px 0 2px">${esc(b.n)}</h3>${b.by?`<div class="small muted">${esc(b.by)}</div>`:""}<p class="small" style="margin:6px 0">${esc(b.d)}</p>
  ${b.u?`<a class="btn sm" href="${esc(b.u)}" target="_blank" rel="noopener">Open ↗</a>`:`<span class="tiny muted">Find at your library / bookstore / e-book store</span>`}</div>`;
}

/* ---- genres ---- */
VIEWS.genres = () => `
  <h1>${ICO("genres","🎭")} Genre Lab</h1><p class="muted">Every genre is a promise to the audience. Learn its conventions, its core rasa, and how Indian and global writers deliver it. Tap a genre for a writing prompt.</p>
  <div class="grid auto" style="margin-top:14px">${KK.genres.map((g,i)=>`
   <div class="card click" data-g="${i}"><div class="row between"><h3 style="margin:0">${esc(g.n)}</h3><span class="chip">${esc(g.r)}</span></div>
   <p class="small">${esc(g.c)}</p><div class="tiny"><b>🪔</b> ${esc(g.in)}</div><div class="tiny" style="margin-top:4px"><b>🌍</b> ${esc(g.gl)}</div></div>`).join("")}</div>`;
AFTER.genres = () => $$("[data-g]").forEach(c => c.onclick = () => {
  const g = KK.genres[+c.dataset.g]; const p = pick(KK.prompts);
  modal(`<h2>${esc(g.n)}</h2><p><b>Core rasa:</b> ${esc(g.r)}</p><p><b>Conventions:</b> ${esc(g.c)}</p>
  <p><b>Study (India):</b> ${esc(g.in)}<br><b>Study (Global):</b> ${esc(g.gl)}</p>
  <div class="lens"><b>${Lh("Genre prompt","विधा का अभ्यास")}</b>${HI?`"${esc(p)}" को <b>${esc(g.n)}</b> की तरह लिखें। पहले ही पेज में उसकी मूल भावना दें।`:`Write "${esc(p)}" as a <b>${esc(g.n)}</b>. Deliver its core emotion in the first page.`}</div>
  <a class="btn pri" href="#/desk" data-close>Write it in the Desk</a>`);
});

/* ---- library ---- */
let LF = {q:"", ty:"", c:"", r:"", t:""};
VIEWS.library = () => `
  <h1>${ICO("library","📚")} Library</h1><p class="muted">Hand-picked books, scripts, courses, video channels and podcasts — free and paid, Indian and global. Links open online; everything else in this app works offline.</p>
  <div class="card" style="margin:14px 0"><div class="grid g4">
   <div><label>Search</label><input type="search" id="lq" placeholder="McKee, documentary, Hindi…" value="${esc(LF.q)}"></div>
   <div><label>Track</label><select id="lt"><option value="">All tracks</option>${KK.tracks.map(t=>`<option value="${t.id}" ${LF.t===t.id?"selected":""}>${esc(t.name)}</option>`).join("")}</select></div>
   <div><label>Type</label><select id="lty"><option value="">All types</option>${["book","script","video","course","site","podcast"].map(x=>`<option value="${x}" ${LF.ty===x?"selected":""}>${x}</option>`).join("")}</select></div>
   <div><label>Cost & region</label><div class="row"><select id="lc" style="flex:1"><option value="">Free+Paid</option><option value="free" ${LF.c==="free"?"selected":""}>Free</option><option value="paid" ${LF.c==="paid"?"selected":""}>Paid</option></select>
   <select id="lr" style="flex:1"><option value="">All</option><option value="india" ${LF.r==="india"?"selected":""}>India</option><option value="global" ${LF.r==="global"?"selected":""}>Global</option></select></div></div>
  </div></div>
  <div class="small muted" id="lcount"></div><div class="grid auto" id="lres" style="margin-top:8px"></div>`;
AFTER.library = () => {
  const run = () => {
    LF = {q:$("#lq").value.toLowerCase(), t:$("#lt").value, ty:$("#lty").value, c:$("#lc").value, r:$("#lr").value};
    const res = KK.library.filter(b => (!LF.t||b.t.includes(LF.t)) && (!LF.ty||b.ty===LF.ty) && (!LF.c||b.c===LF.c) && (!LF.r||b.r===LF.r) &&
      srch(b.n+" "+b.by+" "+b.d+" "+b.ty+" "+b.t, LF.q));
    $("#lcount").textContent = `${res.length} resources`; $("#lres").innerHTML = res.map(cardRes).join("") || `<div class="empty">Nothing matches — try fewer filters.</div>`;
  };
  ["lq","lt","lty","lc","lr"].forEach(id => $("#"+id).addEventListener("input", run)); run();
};
VIEWS.works = () => {
  const groups = KK.tracks.map(t=>[t, KK.works.filter(w=>w.t===t.id)]).filter(g=>g[1].length);
  return `<h1>${ICO("works","⭐")} Must-Study Works</h1><p class="muted">Best-selling, landmark and award-winning works to read, watch and binge — the same list that fills your wall calendar. Tick what you've finished.</p>
  ${groups.map(([t,ws])=>`<div class="section-title"><h2>${ICO(t.id, t.icon)} ${esc(t.name)}</h2><span class="small muted">${ws.filter(w=>S.ticks["w:"+w.n]).length}/${ws.length} done</span></div>
  <div class="grid auto">${ws.map(w=>`<label class="card row" style="margin:0;color:var(--ink);font-weight:500;cursor:pointer"><input type="checkbox" data-w="${esc(w.n)}" ${S.ticks["w:"+w.n]?"checked":""} style="width:20px;height:20px;accent-color:var(--good)">
  <span><b>${esc(w.n)}</b><br><span class="chip ${w.r==="india"?"india":"global"}">${w.r==="india"?"India":"Global"}</span><span class="chip">${esc(w.k)}</span></span></label>`).join("")}</div>`).join("")}`;
};
AFTER.works = () => $$("[data-w]").forEach(c => c.onchange = () => { S.ticks["w:"+c.dataset.w] = c.checked; if (c.checked && !S.ticks["xp:w:"+c.dataset.w]) { S.ticks["xp:w:"+c.dataset.w]=true; addXP(15, "Studied a great work"); } else save(); });

/* ---- planner ---- */
VIEWS.planner = () => {
  const C0 = S.compass, fromC = C0 && (!S.plan || S.planFromCompass);
  const p = Object.assign({name:S.name, goal:"", tracks:["story","film"], start:ymd(monday(addDays(new Date(),7))), weeks:12, days:6, minutes:45}, S.plan||{},
    fromC ? {name:S.name, goal:C0.goals[1].t, tracks:C0.tracks.slice(), days:Math.max(3,C0.days), minutes:Math.max(20,C0.minutes)} : {});
  const pd = S.plan ? buildPlan(S.plan) : null;
  return `<h1>${ICO("planner","🗓️")} My Plan & Wall Calendar</h1>${fromC?`<div class="card wk" style="margin:8px 0"><p class="small" style="margin:0">🧭 ${Lh("Filled in from your Writer Compass — change anything, then press the button below.","आपके क़लम-कम्पास से भरा गया — जो चाहें बदलिए, फिर नीचे का बटन दबाइए।")}</p></div>`:""}
  <p class="muted">Set your goal, choose what to learn, and get a week-by-week plan with daily tasks and a best-selling work to study every week. Then export a printable wall calendar (PDF).</p>
  <div class="grid g2" style="margin-top:14px">
   <div class="card">
    <h3>1 · Your goal</h3>
    <label>Your name</label><input type="text" id="pname" value="${esc(p.name||"")}" placeholder="e.g. Ishty">
    <label>My writing goal</label><input type="text" id="pgoal" value="${esc(p.goal)}" placeholder="e.g. Finish my first feature screenplay draft">
    <div class="row" style="margin-top:6px">${["Finish a short-film script","Write 10 short stories","Write a web-series pilot + bible","Build a tight 10-minute stand-up set","Make a 10-min documentary treatment","Write a feature screenplay"].map(g=>`<button class="btn sm" data-goal="${esc(g)}">${esc(g)}</button>`).join("")}</div>
    <h3 style="margin-top:18px">2 · What to learn</h3>
    <div class="row">${KK.tracks.map(t=>`<label class="chip" style="cursor:pointer;font-size:.85rem;padding:6px 12px;color:var(--ink)"><input type="checkbox" class="ptrack" value="${t.id}" ${p.tracks.includes(t.id)?"checked":""}> ${ICO(t.id, t.icon)} ${esc(t.name)}</label>`).join("")}</div>
    <h3 style="margin-top:18px">3 · Your rhythm</h3>
    <div class="grid g2">
     <div><label>Start date</label><input type="date" id="pstart" value="${p.start}"></div>
     <div><label>Length</label><select id="pweeks">${[4,8,12,16,24,36,52].map(w=>`<option value="${w}" ${p.weeks==w?"selected":""}>${w} ${Lh("weeks","हफ़्ते")}${w===52?Lh(" (1 year)"," (1 साल)"):""}</option>`).join("")}</select></div>
     <div><label>Days per week</label><select id="pdays">${[3,4,5,6,7].map(d=>`<option ${p.days==d?"selected":""}>${d}</option>`).join("")}</select></div>
     <div><label>Minutes per day</label><select id="pmin">${[20,30,45,60,90,120].map(m=>`<option ${p.minutes==m?"selected":""}>${m}</option>`).join("")}</select></div>
    </div>
    <div class="row" style="margin-top:16px"><button class="btn pri" id="pmake">${S.plan?Lh("Update my plan","मेरी योजना अपडेट करें"):Lh("Create my plan","मेरी योजना बनाएँ")} (+50 XP)</button>${S.plan?`<button class="btn ghost" id="pdel">Delete plan</button>`:""}</div>
   </div>
   <div class="card">
    <h3>4 · Export</h3>
    ${pd?`<p class="small">${Lh(`Your plan: <b>${pd.weeks.length} weeks</b>, ${pd.days.filter(d=>!d.rest).length} learning days, ${new Set(pd.weeks.flatMap(w=>[w.w1.n,w.w2.n])).size} great works to study.`,`आपकी योजना: <b>${pd.weeks.length} हफ़्ते</b>, सीखने के ${pd.days.filter(d=>!d.rest).length} दिन, पढ़ने-देखने लायक़ ${new Set(pd.weeks.flatMap(w=>[w.w1.n,w.w2.n])).size} बेहतरीन रचनाएँ।`)}</p>
    <div class="grid" style="gap:10px">
     <button class="btn pri" id="pprint">🖨️ Wall calendar → PDF</button>
     <button class="btn" id="pics">📅 Add to phone/Google calendar (.ics)</button>
     <button class="btn" id="ptxt">📄 Download plan as text</button>
    </div>
    <p class="tiny muted" style="margin-top:10px">${Lh(`PDF: in the print window choose <b>"Save as PDF"</b>, A4 or A3, <b>Landscape</b>, and turn on "Background graphics". Page 1 is a poster of your whole plan; then one calendar page per month.`,`PDF: प्रिंट वाली खिड़की में <b>"Save as PDF"</b> (PDF के रूप में सेव करें) चुनें, काग़ज़ A4 या A3, <b>Landscape</b> (आड़ा), और "Background graphics" चालू करें। पहले पेज पर पूरी योजना का पोस्टर है; फिर हर महीने का एक कैलेंडर पेज।`)}</p>`
    :`<div class="empty">Create your plan to unlock the wall calendar export.</div>`}
   </div>
  </div>
  ${pd?`<div class="section-title"><h2>Your weeks</h2></div><div class="grid auto">${pd.weeks.map(w=>`
    <div class="card wk" style="border-left-color:${T[w.tid].color}"><div class="tiny muted">${Lh(`WEEK ${w.i+1} · from ${nice(parse(w.start))}`,`हफ़्ता ${w.i+1} · ${nice(parse(w.start))} से`)}</div>
    <b>${ICO(w.tid, T[w.tid].icon)} ${esc(w.title)}</b><div class="small" style="margin-top:6px">⭐ ${esc(w.w1.n)}<br>⭐ ${esc(w.w2.n)}</div><div class="tiny muted" style="margin-top:6px">🏆 ${esc(w.ch)}</div></div>`).join("")}</div>`:""}`;
};
AFTER.planner = () => {
  $$("[data-goal]").forEach(b => b.onclick = () => { $("#pgoal").value = b.dataset.goal; });
  $("#pmake").onclick = () => {
    const tracks = $$(".ptrack:checked").map(c=>c.value);
    if (!tracks.length) return toast("Pick at least one track");
    if (!$("#pstart").value) return toast("Pick a start date");
    const first = !S.plan;
    S.plan = {name:$("#pname").value.trim(), goal:$("#pgoal").value.trim()||Lh("Become a better writer","बेहतर लेखक बनना"), tracks, start:$("#pstart").value, weeks:+$("#pweeks").value, days:+$("#pdays").value, minutes:+$("#pmin").value};
    if (S.plan.name) S.name = S.plan.name;
    S.planFromCompass = false; save(); if (first) addXP(50, "Plan created"); else toast("Plan updated"); go();
  };
  const del = $("#pdel"); if (del) del.onclick = () => { if (confirm(UIT("Delete your plan? (Your progress stays.)"))) { S.plan=null; save(); go(); } };
  const pr = $("#pprint"); if (!pr) return;
  pr.onclick = printCalendar;
  $("#pics").onclick = () => {
    const pd = buildPlan(S.plan); const st = new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
    const ev = pd.days.filter(d=>!d.rest).map((d,i)=>{ const n=ymd(addDays(parse(d.date),1)).replace(/-/g,"");
      return ["BEGIN:VEVENT",`UID:kqd-${d.date}-${i}`,`DTSTAMP:${st}`,`DTSTART;VALUE=DATE:${d.date.replace(/-/g,"")}`,`DTEND;VALUE=DATE:${n}`,`SUMMARY:${escI(cutC(`✍️ ${d.lab}: ${d.txt}`,240))}`,`DESCRIPTION:${escI((s=>`“${s.main}” — ${s.by}`)(dayLine(i)))}`,
        "BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${escI(`✍️ ${d.lab}`)}`,`TRIGGER:PT${(S.notif&&S.notif.hour)||8}H`,"END:VALARM","END:VEVENT"]; });
    download("kagaz-qalam-dawaat-plan.ics", icsDoc("Plan", ev), "text/calendar");
  };
  $("#ptxt").onclick = () => {
    const pd = buildPlan(S.plan);
    download("kagaz-qalam-dawaat-plan.txt", `${Lh("KAGAZ QALAM DAWAAT · LEARNING PLAN","काग़ज़ क़लम दवात · सीखने की योजना")}\n${Lh("Goal","लक्ष्य")}: ${S.plan.goal}\n\n` + pd.weeks.map(w=>
      `${Lh("WEEK","हफ़्ता")} ${w.i+1} (${w.start}) — ${T[w.tid].name}: ${w.title}\n` + pd.days.filter(d=>d.week===w.i).map(d=>`  ${DAYS[dow(parse(d.date))]} ${d.date}  ${d.lab}: ${d.txt}`).join("\n")).join("\n\n"));
  };
};
function printCalendar(){
  const p = S.plan, pd = buildPlan(p), map = Object.fromEntries(pd.days.map(d=>[d.date,d]));
  const q = KK.quotes; const start = parse(pd.days[0].date), end = parse(pd.days[pd.days.length-1].date);
  let html = `<section class="pp"><div class="pp-head"><div><div style="font-size:9pt;color:#777;letter-spacing:2px">KAGAZ QALAM DAWAAT · काग़ज़ क़लम दवात · ${Lh("SELF-PACED WRITERS' SCHOOL","अपनी रफ़्तार से सीखने वाला लेखन स्कूल")}</div>
    <h1>${HI?(p.name?esc(p.name)+" का रचनात्मक लर्निंग कैलेंडर":"मेरा रचनात्मक लर्निंग कैलेंडर"):esc(p.name?p.name+"'s":"My")+" Creative Learning Calendar"}</h1></div>
    <div class="g"><b>${Lh("Goal","लक्ष्य")}:</b> ${esc(p.goal)}<br>${Lh(`${p.weeks} weeks · ${p.days} days/week · ${p.minutes} min/day`,`${p.weeks} हफ़्ते · हफ़्ते में ${p.days} दिन · रोज़ ${p.minutes} मिनट`)}<br>${p.tracks.map(t=>T[t].icon+" "+esc(T[t].name)).join(" · ")}</div></div>
    <div class="poster-weeks">${pd.weeks.map(w=>`<div><b>W${w.i+1} · ${nice(parse(w.start))}</b><br>${T[w.tid].icon} ${esc(w.title)}<br>⭐ ${esc(w.w1.n)}<br>⭐ ${esc(w.w2.n)}</div>`).join("")}</div>
    <div class="pp-quote">${(s=>`“${esc(s.main)}” — ${esc(s.by)}`)(dayLine(0))}</div></section>`;
  let m = new Date(start.getFullYear(), start.getMonth(), 1), qi = 1;
  while (m <= end) {
    const y=m.getFullYear(), mo=m.getMonth(), dim=new Date(y,mo+1,0).getDate(), lead=dow(m);
    const inMonth = pd.days.filter(d=>{const x=parse(d.date); return x.getFullYear()===y && x.getMonth()===mo;});
    const wk = [...new Set(inMonth.map(d=>d.week))].map(i=>pd.weeks[i]);
    let cells = DAYS.map(d=>`<div class="dh">${d}</div>`).join("") + Array(lead).fill(`<div class="x"></div>`).join("");
    for (let d=1; d<=dim; d++){ const k=`${y}-${pad(mo+1)}-${pad(d)}`, t=map[k];
      cells += `<div class="${t&&t.rest?"rest":""}"><span class="n">${d}</span> ${t?`${t.ic} <b>${esc(t.lab)}</b><br>${esc(t.txt.length>80?t.txt.slice(0,78)+"…":t.txt)}`:""}</div>`; }
    const tail = (7 - (lead+dim)%7)%7; cells += Array(tail).fill(`<div class="x"></div>`).join("");
    const qq = dayLine(qi++);
    html += `<section class="pp"><div class="pp-head"><h1>${MONTHS[mo]} ${y}</h1><div class="g"><b>${Lh("Goal","लक्ष्य")}:</b> ${esc(p.goal)}</div></div>
      <div class="cal">${cells}</div>
      <div class="pp-foot"><div class="b"><b>${Lh("This month I learn","इस महीने मैं सीखूँगा/सीखूँगी")}</b><br>${wk.map(w=>`${T[w.tid].icon} ${esc(w.title)}`).join("<br>")}</div>
      <div class="b"><b>${Lh("Must read / watch","ज़रूर पढ़ें / देखें")}</b><br>${wk.map(w=>`⭐ ${esc(w.w1.n)}<br>⭐ ${esc(w.w2.n)}`).join("<br>")}</div>
      <div class="b"><b>${Lh("Creative tests","रचनात्मक टेस्ट")}</b><br>${wk.map(w=>`🏆 ${esc(w.ch.length>70?w.ch.slice(0,68)+"…":w.ch)}`).join("<br>")}<br><i>“${esc(qq.main)}” — ${esc(qq.by)}</i></div></div></section>`;
    m = new Date(y, mo+1, 1);
  }
  $("#print").innerHTML = html; if (!S.ticks["xp:cal:"+today()]) { S.ticks["xp:cal:"+today()]=true; addXP(10, "Calendar exported"); } setTimeout(()=>window.print(), 200);
}

/* ---- weekly ---- */
VIEWS.weekly = () => {
  if (!S.plan) return `<h1>${ICO("weekly","✅")} Weekly Tasks</h1><div class="card empty"><p>Your weekly tasks come from your learning plan.</p><a class="btn pri" href="#/planner">Create my plan (2 minutes)</a></div>`;
  const pd = buildPlan(S.plan); let wi = +(sessionStorage.getItem("kk.wk") ?? weekOf(pd, today())); wi = Math.max(0, Math.min(pd.weeks.length-1, wi));
  const w = pd.weeks[wi], days = pd.days.filter(d=>d.week===wi);
  const doneN = days.filter(d=>S.ticks[d.date]).length;
  return `<h1>${ICO("weekly","✅")} Weekly Tasks</h1>
  <div class="row between card" style="margin:12px 0"><button class="btn sm" id="wprev" ${wi?"":"disabled"}>← Prev</button>
   <div style="text-align:center"><div class="tiny muted">${Lh(`WEEK ${wi+1} OF ${pd.weeks.length} · from ${nice(parse(w.start))}`,`हफ़्ता ${wi+1} / ${pd.weeks.length} · ${nice(parse(w.start))} से`)}</div><b>${T[w.tid].icon} ${esc(w.title)}</b></div>
   <button class="btn sm" id="wnext" ${wi<pd.weeks.length-1?"":"disabled"}>Next →</button></div>
  <div class="grid g2">
   <div><div class="row between"><h3>Daily tasks</h3><span class="small muted" id="wdone">${doneN}/${days.length} ${Lh("done","पूरे")}</span></div>
   ${days.map(d=>`<label class="day ${d.date===today()?"today":""} ${S.ticks[d.date]?"ok":""}"><input type="checkbox" data-day="${d.date}" ${S.ticks[d.date]?"checked":""}>
     <div><div class="tiny muted">${DAYS[dow(parse(d.date))]} · ${nice(parse(d.date))}${d.date===today()?Lh(" · TODAY"," · आज"):""}</div><div class="txt"><b>${d.ic} ${esc(d.lab)}:</b> ${esc(d.txt)}</div></div></label>`).join("")}</div>
   <div>
    <div class="card"><h3>This week's lesson</h3><p class="small">${esc(T[w.tid].lessons[w.li].core)}</p><a class="btn sm pri" href="#/track/${w.tid}?m=${w.li}">Open lesson →</a></div>
    <div class="card" style="margin-top:12px"><h3>🏆 Weekly creative challenge</h3><p>${esc(w.ch)}</p><button class="btn sm" id="wsprint">Do it as a timed sprint</button></div>
    <div class="card" style="margin-top:12px"><h3>⭐ Works of the week</h3><p>${esc(WK(w.w1.k))}: <b>${esc(w.w1.n)}</b><br>${esc(WK(w.w2.k))}: <b>${esc(w.w2.n)}</b></p>
    <p class="tiny muted">${Lh("Study tip: watch/read once for pleasure, then a second time with a notebook — mark the inciting incident, midpoint, climax and your favourite line.","पढ़ने/देखने का तरीक़ा: पहली बार मज़े के लिए, दूसरी बार कॉपी लेकर — शुरुआती मोड़, बीच का मोड़, चरम और अपनी पसंदीदा पंक्ति लिख लें।")}</p></div>
    <div class="card" style="margin-top:12px"><h3>Quiz</h3><a class="btn sm" href="#/tests?${w.tid}">${Lh(`Take the ${esc(T[w.tid].name)} quiz →`,`${esc(T[w.tid].name)} की क्विज़ दें →`)}</a></div>
   </div></div>`;
};
AFTER.weekly = () => {
  const pd = S.plan && buildPlan(S.plan); if (!pd) return;
  const cur = () => +(sessionStorage.getItem("kk.wk") ?? weekOf(pd, today()));
  const p=$("#wprev"), n=$("#wnext");
  if (p) p.onclick = () => { sessionStorage.setItem("kk.wk", cur()-1); go(); };
  if (n) n.onclick = () => { sessionStorage.setItem("kk.wk", cur()+1); go(); };
  $$("[data-day]").forEach(c => c.onchange = () => { S.ticks[c.dataset.day]=c.checked; c.closest(".day").classList.toggle("ok", c.checked);
    const wkN = pd.days.find(d=>d.date===c.dataset.day).week, wkDays = pd.days.filter(d=>d.week===wkN);
    const cn=$("#wdone"); if (cn) cn.textContent = `${wkDays.filter(d=>S.ticks[d.date]).length}/${wkDays.length} ${Lh("done","पूरे")}`;
    if (c.checked && !S.ticks["xp:d:"+c.dataset.day]) { S.ticks["xp:d:"+c.dataset.day]=true; addXP(15, "Daily task done");
      const pk="xp:pw:"+S.plan.start+":"+wkN; if (!S.ticks[pk] && wkDays.every(d=>S.ticks[d.date])) { S.ticks[pk]=true; setTimeout(()=>addXP(50,"Perfect week! 🌟"),900); } } else save(); });
  $("#wsprint").onclick = () => { sessionStorage.setItem("kk.sprint", pd.weeks[cur()].ch); location.hash = "#/tests"; };
};

/* ---- tests ---- */
let sprintT = null;
function stopSprint(){ if (sprintT) { clearInterval(sprintT); sprintT=null; const ta=$("#stext"); if (ta && ta.value.trim()) { sessionStorage.setItem("kk.sdraft", ta.value); toast("Sprint paused — your text is kept"); } } }
VIEWS.tests = () => {
  const sel = (location.hash.split("?")[1]) || sessionStorage.getItem("kk.qt") || "story";
  return `<h1>${ICO("tests","🏆")} Tests & Sprints</h1><p class="muted">Knowledge quizzes for every track, plus timed creative sprints you score with a professional rubric.</p>
  <div class="grid g2" style="margin-top:14px">
   <div class="card"><h3>Knowledge quiz</h3><div class="tabs" id="qtabs">${KK.tracks.map(t=>`<button data-qt="${t.id}" class="${t.id===sel?"on":""}">${ICO(t.id, t.icon)} ${esc(t.name.split(" ")[0])}</button>`).join("")}</div><div id="quiz"></div></div>
   <div class="card"><h3>⏱️ Creative sprint</h3>
    <p class="small muted">Write against the clock, no editing. Then score yourself honestly.</p>
    <label for="sprompt">Prompt</label><div class="row"><input type="text" id="sprompt" value="${esc(sessionStorage.getItem("kk.sprint") || pick(KK.prompts))}" style="flex:1"><button class="btn sm" id="snew" title="New prompt">🎲</button></div>
    <div class="row" style="margin-top:10px"><select id="smin" style="width:auto">${[5,10,15,25].map(m=>`<option value="${m}" ${m===10?"selected":""}>${m} min</option>`).join("")}</select>
    <button class="btn pri" id="sgo">Start sprint</button><span class="timer" id="stime" style="margin-left:auto">10:00</span></div>
    <textarea id="stext" style="min-height:220px;margin-top:10px" placeholder="Press Start, then write without stopping…" disabled>${esc(sessionStorage.getItem("kk.sdraft")||"")}</textarea>
    <div id="srubric"></div>
   </div>
  </div>
  <div class="section-title"><h2>Sprint history</h2></div>
  ${S.sprints.length?`<table><tr><th>Date</th><th>Prompt</th><th>Words</th><th>Score</th></tr>${S.sprints.slice(0,12).map(s=>`<tr><td>${esc(s.d)}</td><td>${esc(s.p)}</td><td>${s.w}</td><td>${s.s}/25</td></tr>`).join("")}</table>`:`<div class="empty card">No sprints yet — your first one is 10 minutes away.</div>`}`;
};
AFTER.tests = () => {
  sessionStorage.removeItem("kk.sprint");
  const showQuiz = id => {
    sessionStorage.setItem("kk.qt", id); $$("#qtabs button").forEach(b=>b.classList.toggle("on", b.dataset.qt===id));
    const miss = TRK(id).filter(f => !isLoaded(f));
    if (miss.length) { $("#quiz").innerHTML = `<p class="kq-ld"><i></i>${Lh("Opening this quiz…","क्विज़ खुल रहा है…")}</p>`; /* the track's file loads first */
      need(miss).then(() => { if ($("#quiz") && sessionStorage.getItem("kk.qt") === id) showQuiz(id); }, () => { if ($("#quiz")) $("#quiz").innerHTML = `<p class="small">${Lh("This quiz could not be opened. Please check your internet connection and try again.","यह क्विज़ नहीं खुल सका। इंटरनेट देखकर फिर से कोशिश करें।")}</p>`; }); return; }
    const qs = KK.quizzes[id]; let ans = 0, right = 0;
    $("#quiz").innerHTML = qs.map((q,i)=>`<div style="margin-top:12px"><b>${i+1}. ${esc(q[0])}</b>${q[1].map((o,j)=>`<button class="opt" data-q="${i}" data-o="${j}">${esc(o)}</button>`).join("")}</div>`).join("")
      + `<p class="small muted" id="qres">Best score: ${S.quiz[id]??"–"}/${qs.length}</p>`;
    $$("#quiz .opt").forEach(b => b.onclick = () => {
      const i=+b.dataset.q, j=+b.dataset.o, q=qs[i]; const grp=$$(`#quiz .opt[data-q="${i}"]`); if (grp.some(x=>x.disabled)) return;
      grp.forEach((x,k)=>{ x.disabled=true; if(k===q[2]) x.classList.add("right"); }); if (j!==q[2]) { b.classList.add("wrong"); sfx("no"); } else { right++; sfx("ok"); }
      if (++ans === qs.length) { const prev=S.quiz[id]||0; $("#qres").innerHTML = `<b>${Lh("You scored","आपका स्कोर")} ${right}/${qs.length}</b> ${right===qs.length?Lh("— perfect! 🌟","— एकदम सही! 🌟"):""}`;
        if (right>prev) { S.quiz[id]=right; addXP((right-prev)*10, "Quiz personal best"); } }
    });
  };
  $$("#qtabs button").forEach(b => b.onclick = () => showQuiz(b.dataset.qt));
  showQuiz($("#qtabs .on").dataset.qt);
  $("#snew").onclick = () => { $("#sprompt").value = pick(KK.prompts.concat(KK.challenges)); };
  const fmt = s => `${pad(Math.floor(s/60))}:${pad(s%60)}`;
  $("#smin").onchange = () => { $("#stime").textContent = fmt(+$("#smin").value*60); };
  $("#sgo").onclick = () => {
    if (sprintT) return finish();
    let left = +$("#smin").value*60; const ta=$("#stext"); ta.disabled=false; ta.focus(); $("#sgo").textContent=Lh("Finish now","अभी ख़त्म करें"); $("#srubric").innerHTML="";
    sprintT = setInterval(()=>{ left--; $("#stime").textContent=fmt(Math.max(0,left)); if (left<=0) finish(); }, 1000);
  };
  function finish(){
    stopSprint(); const ta=$("#stext"); ta.disabled=true; $("#sgo").textContent=Lh("Start sprint","स्प्रिंट शुरू करें");
    const words=(ta.value.match(/\S+/g)||[]).length;
    const crit=HI?["हुक — क्या शुरुआत पकड़ती है?","किरदार — क्या पता है कि कौन क्या चाहता है?","टकराव — क्या कोई रुकावट है?","आवाज़ — क्या यह आप जैसा लगता है?","अंत/मोड़ — क्या कुछ बदलता है?"]:["Hook — does the opening grab?","Character — do we know who wants what?","Conflict — is there resistance?","Voice — does it sound like you?","Ending/turn — does something change?"];
    $("#srubric").innerHTML = `<p><b>${words} ${Lh("words","शब्द")}.</b> ${Lh("Rate 1–5:","1–5 में अंक दें:")}</p>` + crit.map((c,i)=>`<label>${c}</label><input type="range" min="1" max="5" value="3" data-r="${i}" style="width:100%">`).join("")
      + `<button class="btn pri" id="ssave" style="margin-top:10px">${Lh("Save to portfolio (+30 XP)","पोर्टफ़ोलियो में सेव करें (+30 XP)")}</button>`;
    $("#ssave").onclick = () => { if (words < 10) return toast("Write at least 10 words to save a sprint"); sessionStorage.removeItem("kk.sdraft"); const s=$$("[data-r]").reduce((a,r)=>a+ +r.value,0);
      S.sprints.unshift({d:today(), p:$("#sprompt").value, w:words, s, text:ta.value}); addXP(30, "Sprint saved"); go(); };
  }
};

/* ---- desk ---- */
VIEWS.desk = () => {
  const m = S.desk.mode;
  return `<h1>${ICO("desk","✍️")} Writing Desk</h1><p class="muted">A distraction-free desk with prose, screenplay and stand-up modes, plus idea tools. Autosaves on this device.</p>
  <div class="tabs" style="margin-top:12px">${[["prose","📖 Prose / Story"],["screen","🎬 Screenplay"],["standup","🎤 Stand-up bits"]].map(([k,l])=>`<button data-mode="${k}" class="${m===k?"on":""}">${l}</button>`).join("")}</div>
  <div class="desk">
   <div>
    <div class="fontbar"><label class="tiny" for="dfont">${HI?"फ़ॉन्ट":"Font"}</label><select id="dfont">${fontOptions(S.font.desk[m])}</select>
     <button class="btn sm" id="dfsDn" aria-label="Smaller text">A−</button><span class="tiny" id="dfsv">${S.font.size}px</span><button class="btn sm" id="dfsUp" aria-label="Bigger text">A+</button>
     <select id="dlh" aria-label="Line spacing">${[[1.4,HI?"घनी पंक्तियाँ":"Tight lines"],[1.7,HI?"सामान्य":"Normal lines"],[2,HI?"खुली पंक्तियाँ":"Airy lines"]].map(([v,l])=>`<option value="${v}" ${+S.font.lh===v?"selected":""}>${l}</option>`).join("")}</select></div>
    <div class="paper ${m==="screen"?"screen":""}"><textarea id="dtext" dir="auto" style="font-family:${FONT(S.font.desk[m])[2]}" spellcheck="true" placeholder="${m==="screen"?Lh("INT. CHAI STALL - NIGHT\n\nRain hammers the tin roof. RAJU (60s) wipes the same glass for the tenth time.\n\nRAJU\n(without looking up)\nWe're closed.\n\nTip: start scene headings with INT. or EXT.; write CHARACTER names in caps on their own line.","INT. चाय की टपरी - रात\n\nटीन की छत पर बारिश बरस रही है। राजू (60 के ऊपर) दसवीं बार वही गिलास पोंछ रहा है।\n\nराजू\n(बिना ऊपर देखे)\nदुकान बंद है।\n\nटिप: सीन का शीर्षक INT. (अंदर) या EXT. (बाहर) से शुरू करें; किरदार का नाम अपनी अलग लाइन पर लिखें।"):m==="standup"?Lh("PREMISE: My mom treats WhatsApp forwards like the Supreme Court.\nSETUP:\nPUNCH:\nTAG:\nACT-OUT:\n\nTip: one bit per block. Funniest word last.","प्रीमाइस (मूल बात): मेरी मम्मी WhatsApp फ़ॉरवर्ड को सुप्रीम कोर्ट का फ़ैसला मानती हैं।\nसेटअप:\nपंच:\nटैग:\nएक्ट-आउट:\n\nटिप: हर बिट अलग ब्लॉक में। सबसे मज़ेदार शब्द सबसे आख़िर में।"):Lh("Once upon a time…","किसी ज़माने में…")}">${esc(S.desk.docs[m]||"")}</textarea></div>
    <div class="row between" style="margin-top:10px"><span class="small muted" id="dstat"></span>
     <div class="row">${m==="screen"?`<button class="btn sm" id="dprev">👁️ Formatted preview</button>`:""}${m==="standup"?`<button class="btn sm" id="dbit">+ Joke template</button>`:""}
     <button class="btn sm" id="ddl">⬇️ Download</button><button class="btn sm" id="dclear">Clear</button></div></div>
    <div id="dpv"></div>
   </div>
   <div>
    ${lensPanel()}
    ${grammarPanel()}
    <div class="card" style="margin-top:12px"><h3>🎯 Logline builder</h3>
     <label>Protagonist (with a flaw)</label><input type="text" id="l1" placeholder="a timid bank clerk">
     <label>wants / must…</label><input type="text" id="l2" placeholder="win a dance competition">
     <label>but…</label><input type="text" id="l3" placeholder="her conservative family is the judge">
     <label>or else…</label><input type="text" id="l4" placeholder="she'll be married off in a month">
     <p class="quote" style="font-size:1rem" id="lout"></p><button class="btn sm" id="lins">Insert into desk</button></div>
    <div class="card" style="margin-top:12px"><h3>🎲 Idea spark</h3><p id="spark" class="small">${esc(pick(KK.prompts))}</p><div class="row"><button class="btn sm" id="sparkb">New idea</button><button class="btn sm" id="sparkg">+ random genre</button></div></div>
    <div class="card" style="margin-top:12px"><h3>🪔 Rasa wheel</h3><p class="tiny muted">Pick the emotion your scene must create.</p>
     <div class="wheel">${KK.rasas.map((r,i)=>`<button data-rasa="${i}" class="${lumDark(r[2])?"dk":""}" style="background:${r[2]}">${r[0]}<br><span style="font-weight:400">${r[1]}</span></button>`).join("")}</div><p class="small" id="rasaOut" style="margin-bottom:0"></p></div>
   </div>
  </div>`;
};
function fountain(src){
  const L = src.replace(/\r/g,"").split("\n"); let out="", prevBlank=true, inDia=false;
  for (let i=0;i<L.length;i++){ const s=L[i].trim();
    if (!s){ inDia=false; prevBlank=true; continue; }
    const next=(L[i+1]||"").trim();
    if (/^(INT|EXT|EST|INT\.?\/EXT|I\/E)[\.\s]/i.test(s) || /^\.[A-Z]/.test(s)) { out+=`<div class="sh">${esc(s.replace(/^\./,""))}</div>`; inDia=false; }
    else if (inDia && /^\(.*\)$/.test(s)) out+=`<div class="pa">${esc(s)}</div>`;
    else if (inDia) out+=`<div class="dl">${esc(s)}</div>`;
    else if (prevBlank && next && /[A-Z]/.test(s) && s===s.toUpperCase() && !/TO:$/.test(s) && s.length<40) { out+=`<div class="ch">${esc(s)}</div>`; inDia=true; }
    else if (/^[A-Z\s]+TO:$/.test(s) || /^>/.test(s)) out+=`<div class="tr">${esc(s.replace(/^>\s*/,""))}</div>`;
    else out+=`<div class="ac">${esc(s)}</div>`;
    prevBlank=false;
  }
  return out;
}
AFTER.desk = () => {
  const m=S.desk.mode, ta=$("#dtext");
  const lf=$("#lensFmt"); lf.value = {screen:"dialogue", standup:"standup"}[S.desk.mode] || "prose";
  $("#lensGo").onclick = () => { $("#lensOut").innerHTML = lensAnalyse(ta.value, lf.value); };
  lf.onchange = () => { if ($("#lensOut").innerHTML) $("#lensGo").onclick(); };
  const gg = $("#gramGo"); if (gg) gg.onclick = () => { $("#gramOut").innerHTML = grammarCheck(ta.value); };
  const stat = () => { const w=(ta.value.match(/\S+/g)||[]).length, lines=ta.value.split("\n").length;
    if (!w) { $("#dstat").textContent = Lh("0 words","0 शब्द"); return; }
    const sp = Math.max(1,Math.round(lines/55)), pp = Math.max(1,Math.ceil(w/250)), rd = Math.ceil(w/200), st = (w/150).toFixed(1);
    $("#dstat").textContent = m==="screen" ? Lh(`${w} words · ~${sp} page(s) ≈ ${sp} min screen time`,`${w} शब्द · ~${sp} पेज ≈ ${sp} मिनट स्क्रीन पर`)
      : m==="standup" ? Lh(`${w} words · ~${st} min on stage`,`${w} शब्द · मंच पर ~${st} मिनट`) : Lh(`${w} words · ~${pp} page(s) · ${rd} min read`,`${w} शब्द · ~${pp} पेज · पढ़ने में ${rd} मिनट`); };
  let xpGiven = false;
  ta.addEventListener("input", () => { S.desk.docs[m]=ta.value; save(); stat();
    if (!xpGiven && (ta.value.match(/\S+/g)||[]).length >= 300 && S.ticks["desk300:"+today()]!==true) { xpGiven=true; S.ticks["desk300:"+today()]=true; addXP(25,"300 words today"); } });
  stat();
  $$("[data-mode]").forEach(b => b.onclick = () => { S.desk.mode=b.dataset.mode; save(); go(); });
  $("#dfont").onchange = e => { S.font.desk[m]=e.target.value; save(); ta.style.fontFamily=FONT(e.target.value)[2]; ta.dir = RTL_FONTS.includes(e.target.value)?"rtl":"auto"; toast(`${HI?"फ़ॉन्ट":"Font"}: ${FONT(e.target.value)[1]}`); };
  if (RTL_FONTS.includes(S.font.desk[m])) ta.dir="rtl";
  const fs = d => { S.font.size=Math.max(13,Math.min(30,S.font.size+d)); save(); applyFonts(); $("#dfsv").textContent=S.font.size+"px"; };
  $("#dfsDn").onclick = () => fs(-1); $("#dfsUp").onclick = () => fs(1);
  $("#dlh").onchange = e => { S.font.lh=+e.target.value; save(); applyFonts(); };
  const pv=$("#dprev"); if (pv) pv.onclick = () => { const el=$("#dpv"); el.innerHTML = el.innerHTML ? "" : `<div class="card sp" style="margin-top:12px">${fountain(ta.value)||"<span class='muted'>Nothing yet.</span>"}</div>`; };
  const bit=$("#dbit"); if (bit) bit.onclick = () => { ta.value += `${ta.value?"\n\n":""}PREMISE:\nSETUP:\nPUNCH:\nTAG 1:\nTAG 2:\nACT-OUT:\nCALLBACK IDEA:`; ta.dispatchEvent(new Event("input")); ta.focus(); };
  $("#ddl").onclick = () => download(`kqd-${m}-${today()}.${m==="screen"?"fountain":"txt"}`, ta.value);
  $("#dclear").onclick = () => { if (confirm(UIT("Clear this page? Download it first if you want to keep it."))) { ta.value=""; ta.dispatchEvent(new Event("input")); } };
  const lb = () => { const v=[1,2,3,4].map(i=>$("#l"+i).value.trim()); $("#lout").textContent = v[0]||v[1] ? `When ${v[0]||"…"} must ${v[1]||"…"}, but ${v[2]||"…"}${v[3]?`, or else ${v[3]}`:""}.` : ""; };
  [1,2,3,4].forEach(i => $("#l"+i).addEventListener("input", lb));
  $("#lins").onclick = () => { if (!$("#lout").textContent) return toast("Fill the logline fields first"); ta.value = `LOGLINE: ${$("#lout").textContent}\n\n` + ta.value; ta.dispatchEvent(new Event("input")); addXP(5,"Logline written"); };
  $("#sparkb").onclick = () => { $("#spark").textContent = pick(KK.prompts); };
  $("#sparkg").onclick = () => { $("#spark").textContent = HI?`${pick(KK.prompts)} — ${pick(KK.genres).n} की तरह।`:`${pick(KK.prompts)} — as a ${pick(KK.genres).n.toUpperCase()}.`; };
  $$("[data-rasa]").forEach(b => b.onclick = () => { const r=KK.rasas[+b.dataset.rasa]; $("#rasaOut").innerHTML = `<b>${r[0]} (${r[1]})</b> — ${Lh("scene seed","दृश्य का बीज")}: ${esc(r[3])}`; });
};

/* ---- beat board ---- */
function lumDark(hex){ const m=(hex||"").match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i); if(!m) return false; const L=[1,2,3].map(i=>{let c=parseInt(m[i],16)/255; return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);}); const Y=0.2126*L[0]+0.7152*L[1]+0.0722*L[2]; return (1.05)/(Y+0.05) < (Y+0.05)/0.05; }
const bName = n => (HI && KK.beatsHi && KK.beatsHi[n]) ? KK.beatsHi[n][0] : n;
const bBeat = (n,i) => (HI && KK.beatsHi && KK.beatsHi[n]) ? KK.beatsHi[n][1][i] : KK.structures[n][i];
VIEWS.beats = () => {
  const B=S.beats, names=Object.keys(KK.structures), beats=KK.structures[B.struct]||KK.structures["Three-Act"];
  const vals = B.data[B.struct]||[]; const filled = beats.filter((_,i)=>(vals[i]||"").trim()).length;
  const exs = (KK.beatEx||{})[B.struct]||[]; B.ex = B.ex||{}; const ei = B.ex[B.struct]==null ? 0 : B.ex[B.struct]; const ex = exs[ei];
  const exLine = i => ex ? `<div class="bex"><span class="tiny">💡 ${esc(ex.w)}</span><p>${esc((ex[S.lang]||ex.en)[i]||"")}</p>${(vals[i]||"").trim()?"":`<button class="bexuse" data-use="${i}">${HI?"इससे शुरू करें":"Start from this"}</button>`}</div>` : "";
  return `<h1>${ICO("beats","🧩")} Beat Board</h1><p class="muted">Plan any story on proven structures — Hollywood, Japanese, Indian masala, documentary, stand-up. Each structure keeps its own cards.</p>
  <div class="card row" style="margin:14px 0">
   <div style="flex:2;min-width:200px"><label>Project title</label><input type="text" id="btitle" value="${esc(B.title)}" placeholder="My film / story / set"></div>
   <div style="flex:2;min-width:200px"><label>Structure</label><select id="bstruct">${names.map(n=>`<option value="${esc(n)}" ${n===B.struct?"selected":""}>${esc(bName(n))}</option>`).join("")}</select></div>
   <div style="flex:1;min-width:150px"><label>Progress</label><div class="bar"><i style="width:${Math.round(filled/beats.length*100)}%"></i></div><div class="tiny muted" id="bcount">${filled}/${beats.length} ${HI?"बीट":"beats"}</div></div>
   <div class="row" style="align-self:end"><button class="btn sm" id="bexp">⬇️ Text</button><button class="btn sm" id="bprint">🖨️ PDF</button></div>
  </div>
  ${exs.length?`<div class="card exbar"><div><b>💡 ${HI?"उदाहरण से सीखें":"Learn from an example"}</b><div class="tiny muted">${HI?"हर बीट में देखें कि किसी मशहूर कृति ने उसे कैसे भरा।":"See how a famous work fills each beat, then write your own."}</div></div>
   <div class="tabs">${exs.map((e,i)=>`<button data-ex="${i}" class="${ei===i?"on":""}">${esc(e.w)}${e.r?` <span class="tiny">· ${esc(HI?({india:"भारत",global:"विश्व"}[e.r]||e.r):e.r)}</span>`:""}</button>`).join("")}<button data-ex="-1" class="${ei===-1?"on":""}">${HI?"छिपाएँ":"Hide"}</button></div></div>`:""}
  <div class="beats">${beats.map((b,i)=>`<div class="beat ${(vals[i]||"").trim()?"filled":""} ${/INTERVAL/.test(b)?"interval":""}"><div class="bn">${i+1} · ${esc(bBeat(B.struct,i)||b)}</div><textarea data-b="${i}" placeholder="What happens here?">${esc(vals[i]||"")}</textarea>${exLine(i)}</div>`).join("")}</div>`;
};
AFTER.beats = () => {
  const B=S.beats;
  $("#btitle").oninput = e => { B.title=e.target.value; save(); };
  $("#bstruct").onchange = e => { B.struct=e.target.value; save(); go(); };
  $$("[data-ex]").forEach(b => b.onclick = () => { B.ex=B.ex||{}; B.ex[B.struct]=+b.dataset.ex; save(); go(); });
  $$("[data-use]").forEach(b => b.onclick = () => { const i=+b.dataset.use, ex=KK.beatEx[B.struct][B.ex[B.struct]||0], ta=$(`[data-b="${i}"]`);
    ta.value = (HI?"मेरी कहानी में: ":"In my story: ") ; ta.dispatchEvent(new Event("input")); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); b.remove(); });
  $$("[data-b]").forEach(t => t.oninput = () => { B.data[B.struct]=B.data[B.struct]||[]; const was=(B.data[B.struct][+t.dataset.b]||"").trim();
    B.data[B.struct][+t.dataset.b]=t.value; t.closest(".beat").classList.toggle("filled", !!t.value.trim()); save();
    const bs=KK.structures[B.struct], fl=bs.filter((_,i)=>(B.data[B.struct][i]||"").trim()).length; $("#bcount").textContent=`${fl}/${bs.length} ${HI?"बीट":"beats"}`; $(".beats").parentNode.querySelector(".card .bar i").style.width=Math.round(fl/bs.length*100)+"%";
    if (!was && t.value.trim().length>20 && !S.ticks[`beat:${B.struct}:${t.dataset.b}`]) { S.ticks[`beat:${B.struct}:${t.dataset.b}`]=true; addXP(5,"Beat planned"); } });
  const txt = () => { const beats=KK.structures[B.struct], v=B.data[B.struct]||[]; return `${B.title||(HI?"बिना शीर्षक":"Untitled")} — ${bName(B.struct)}\n\n`+beats.map((b,i)=>`${i+1}. ${bBeat(B.struct,i)}\n${v[i]||""}\n`).join("\n"); };
  $("#bexp").onclick = () => download(`beats-${(B.title||"untitled").replace(/[^\p{L}\p{M}\p{N}]+/gu,"-").replace(/^-|-$/g,"")||"untitled"}.txt`, txt());
  $("#bprint").onclick = () => { const beats=KK.structures[B.struct], v=B.data[B.struct]||[];
    $("#print").innerHTML = `<div class="printdoc"><h1 style="color:#0B1430;margin:0">${esc(B.title||(HI?"बिना शीर्षक":"Untitled"))}</h1><p>${esc(bName(B.struct))} · ${HI?"काग़ज़ क़लम दवात बीट बोर्ड":"Kagaz Qalam Dawaat Beat Board"}</p>${beats.map((b,i)=>`<div class="beatp"><b>${i+1}. ${esc(bBeat(B.struct,i))}</b><br>${esc(v[i]||"—")}</div>`).join("")}</div>`; window.print(); };
};

/* ---- me ---- */
const BADGES = [
 ["🌱","First step","Complete your first lesson", ()=>doneLessons()>=1],
 ["🗓️","Planner","Create a learning plan", ()=>!!S.plan],
 ["⏱️","Sprinter","Finish a creative sprint", ()=>S.sprints.length>=1],
 ["🔥","On fire","7-day streak", ()=>S.streak.count>=7],
 ["🎓","Track master","Complete any full track", ()=>KK.tracks.some(t=>trackPct(t.id)===100)],
 ["🧠","Quiz whiz","Perfect score on any quiz", ()=>Object.entries(S.quiz).some(([k,v])=>v===qLen(k))],
 ["🧩","Architect","Fill every beat of a structure", ()=>Object.entries(S.beats.data).some(([k,v])=>KK.structures[k] && KK.structures[k].every((_,i)=>(v[i]||"").trim()))],
 ["⭐","Cinephile","Study 10 must-study works", ()=>Object.keys(S.ticks).filter(k=>k.startsWith("w:")&&S.ticks[k]).length>=10],
 ["🪔","Kathakaar","Reach 600 XP", ()=>S.xp>=600],
 ["👑","Maha-Kathakaar","Complete all lessons", ()=>doneLessons()===totalLessons()]
];
VIEWS.me = () => {
  const ex = Object.entries(S.ex).filter(([,v])=>v.trim());
  return `<h1>${ICO("me","👤")} Portfolio & Settings</h1>
  <div class="grid g2" style="margin-top:12px">
   <div class="card"><h3>Profile</h3><label>Your name</label><input type="text" id="mname" value="${esc(S.name)}">
    <label>Theme</label><div class="tabs"><button data-th="light" class="${S.theme==="light"?"on":""}">📜 Kagaz (paper)</button><button data-th="dark" class="${S.theme==="dark"?"on":""}">🌙 Raat (night)</button></div>
    <label>${Lh("App logo (inside the app)","ऐप के अंदर का निशान (लोगो)")}</label><div class="tabs">${Object.entries(KK.marks).map(([k,v])=>`<button data-mark="${k}" class="${(S.mark||"a")===k?"on":""}" aria-label="${Lh(v[0],v[1])}"><img src="${KK.markSrc[k]}" alt="" style="width:22px;height:22px;vertical-align:middle;margin-right:6px">${Lh(v[0],v[1])}</button>`).join("")}</div>
    <p class="tiny muted" style="margin:-4px 0 0">${Lh("This changes the logo inside the app only. The icon on your phone's home screen stays the same: phones don't let a web app change it.","इससे सिर्फ़ ऐप के अंदर का निशान बदलता है। फ़ोन की होम स्क्रीन पर ऐप का आइकन वही रहता है: फ़ोन किसी वेब ऐप को उसे बदलने नहीं देते।")}</p>
    <label>Language</label><div class="tabs"><button data-lang2="en" class="${S.lang==="en"?"on":""}">English</button><button data-lang2="hi" class="${S.lang==="hi"?"on":""}">हिन्दी</button></div>
    <label>${HI?"ऐप पढ़ने का फ़ॉन्ट":"App reading font"}</label><select id="mread"><option value="default" ${S.font.read==="default"?"selected":""}>${HI?"डिफ़ॉल्ट (ऐप का अपना)":"Default (app style)"}</option>${FONTS.filter(f=>!RTL_FONTS.includes(f[0])&&f[0]!=="kalam"&&f[0]!=="courier").map(f=>`<option value="${f[0]}" ${S.font.read===f[0]?"selected":""}>${esc(f[1])} — ${esc(fnote(f))}</option>`).join("")}</select>
    <label>${HI?"लेखन-ख़ानों का फ़ॉन्ट (अभ्यास, बीट बोर्ड, स्प्रिंट)":"Font for writing boxes (exercises, Beat Board, sprints)"}</label><select id="mwrap">${fontOptions(S.font.wrap||"lora")}</select>
    <p class="tiny muted" style="margin:6px 0 0">${HI?"लेखन मेज़ में हर मोड (कहानी, पटकथा, स्टैंड-अप) का अपना फ़ॉन्ट, आकार और पंक्ति-अंतर चुनें। सभी फ़ॉन्ट मुफ़्त (SIL OFL) और ऑफ़लाइन हैं।":"In the Writing Desk, each mode (prose, screenplay, stand-up) has its own font, size and line spacing. All fonts are free (SIL OFL) and work offline."}</p>
    <h3 style="margin-top:14px">${Lh("Sound & vibration","आवाज़ और कंपन")}</h3>
    <label class="row" style="gap:8px;margin:4px 0;flex-wrap:nowrap"><input type="checkbox" style="flex:none" id="fxm" ${FX().music?"checked":""}> ${Lh("Opening music (our theme plays as the logo opens)","ओपनिंग संगीत (लोगो खुलते समय हमारी धुन)")}</label>
    <label class="row" style="gap:8px;margin:4px 0;flex-wrap:nowrap"><input type="checkbox" style="flex:none" id="fxs" ${FX().sound?"checked":""}> ${Lh("Sound effects (taps, page turns, XP, level-up)","साउंड इफ़ेक्ट (टैप, पन्ना पलटना, XP, नया लेवल)")}</label>
    <label class="row" style="gap:8px;margin:4px 0;flex-wrap:nowrap"><input type="checkbox" style="flex:none" id="fxp" ${FX().melody?"checked":""}> ${Lh("Soft melody when pages turn","पन्ना पलटते समय धीमी धुन")}</label>
    <label class="row" style="gap:8px;margin:4px 0;flex-wrap:nowrap"><input type="checkbox" style="flex:none" id="fxh" ${FX().haptic?"checked":""}> ${Lh("Vibration on taps (Android phones)","टैप पर कंपन (Android फ़ोन)")}</label>
    <label for="fxv">${Lh("Volume (music and sound effects)","आवाज़ का स्तर (संगीत और इफ़ेक्ट)")}</label><input type="range" id="fxv" min="0.1" max="1" step="0.1" value="${FX().vol}" style="width:100%;accent-color:var(--accent)">
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" id="fxt" type="button">🔔 ${Lh("Try the sounds","इफ़ेक्ट सुनकर देखें")}</button>${themeBtn()}</div>
    <p class="tiny muted" style="margin:6px 0 0">${Lh("Every sound comes from our theme: each tap plays its next note. iPhones don't allow websites to vibrate, and on an iPhone the music follows the phone's own volume buttons and silent switch. Music plays only after your first tap: browsers block sound before that.","हर आवाज़ हमारी धुन से आती है: हर टैप उसका अगला सुर बजाता है। iPhone पर वेबसाइटें कंपन नहीं कर सकतीं, और वहाँ संगीत फ़ोन के अपने वॉल्यूम बटन और साइलेंट स्विच से चलता है। संगीत आपके पहले टैप के बाद ही बजता है: ब्राउज़र उससे पहले आवाज़ रोकते हैं।")}</p>
    <h3 style="margin-top:14px">Backup (offline-safe)</h3><p class="small muted">Progress lives in this browser. Download a backup file to move to another device.</p>
    <div class="row"><button class="btn sm" id="mexp">⬇️ Export backup</button><label class="btn sm" style="margin:0;color:var(--ink)">⬆️ Import backup<input type="file" id="mimp" accept=".json" hidden></label><button class="btn sm" id="mreset">Reset all</button></div>
   </div>
   <div class="grid" style="gap:16px">${meExtra()}${notifCard()}<div class="card"><h3>${ICO("compass","🧭")} ${Lh("Writer Compass","क़लम-कम्पास")}</h3><p class="small muted">${S.compass?Lh(`You're ${CQ.types[S.compass.type][1]} ${CQ.types[S.compass.type][0]}. Your reasons can change — retake it anytime.`,`आप ${CQ.types[S.compass.type][2]} ${CQ.types[S.compass.type][0]} हैं। वजहें बदल सकती हैं — कभी भी फिर से दीजिए।`):Lh("Five easy questions that set your path and goals.","पाँच आसान सवाल जो आपकी राह और लक्ष्य तय करते हैं।")}</p><a class="btn sm" href="#/compass" id="mcmp">${S.compass?Lh("Retake","फिर से दें"):Lh("Start","शुरू करें")}</a></div></div>
   <div class="card"><h3>Badges</h3><div class="grid g2" style="gap:8px">${BADGES.map(b=>{const ok=b[3](); return `<div class="row" style="opacity:${ok?1:.4}"><span style="font-size:1.6rem">${b[0]}</span><div><b class="small">${b[1]}</b><div class="tiny muted">${b[2]}</div></div></div>`;}).join("")}</div></div>
  </div>
  <div class="section-title"><h2>My writing portfolio</h2><button class="btn sm" id="mport">⬇️ Download portfolio</button></div>
  ${ex.length||S.sprints.length ? `<div class="grid auto">${ex.map(([k,v])=>{const [t,i]=k.split(":"); if(t==="f"&&KK.forms[+i]) return `<div class="card"><div class="tiny muted">🖋️ ${esc(tx(KK.forms[+i]).n)}</div><p class="small" style="white-space:pre-wrap">${esc(v.slice(0,280))}</p></div>`; if(t==="m") return `<div class="card"><div class="tiny muted">🧭 Method · ${esc(k.slice(2))}</div><p class="small" style="white-space:pre-wrap">${esc(v.slice(0,280))}</p></div>`; return T[t]?`<div class="card"><div class="tiny muted">${T[t].icon} ${esc(T[t].lessons[+i].t)}</div><p class="small" style="white-space:pre-wrap">${esc(v.slice(0,280))}${v.length>280?"…":""}</p></div>`:"";}).join("")}
   ${S.sprints.map(s=>`<div class="card"><div class="tiny muted">⏱️ Sprint · ${esc(s.d)} · ${s.s}/25</div><b class="small">${esc(s.p)}</b><p class="small" style="white-space:pre-wrap">${esc((s.text||"").slice(0,240))}</p></div>`).join("")}</div>`
   : `<div class="card empty">Your exercises and sprints will collect here.</div>`}
  ${brandStory()}
  <div class="section-title"><h2>Recent XP</h2></div>
  <div class="card">${S.log.length?`<table>${S.log.slice(0,10).map(l=>`<tr><td>${esc(l.d)}</td><td>${esc(l.why)}</td><td>+${l.n}</td></tr>`).join("")}</table>`:`<span class="muted">Nothing yet.</span>`}</div>`;
};
AFTER.me = () => {
  $("#mname").oninput = e => { S.name=e.target.value; save(); }; notifWire(); meExtraWire();
  $("#fxm").onchange = e => { FX().music = e.target.checked; save(); if (!FX().music) stopClip("open", 300), stopClip("mark", 300); };
  $("#fxs").onchange = e => { FX().sound = e.target.checked; save(); if (FX().sound) { loadSprite(); sfx("ok"); } else stopPhrase(0.1); };
  $("#fxp").onchange = e => { FX().melody = e.target.checked; save(); if (!FX().melody) stopPhrase(0.1); };
  $("#fxh").onchange = e => { FX().haptic = e.target.checked; save(); buzz(20); };
  $("#fxv").oninput = e => { FX().vol = +e.target.value; save(); Object.keys(AUD).forEach(k => { if (!AUD[k].paused) try { AUD[k].volume = mVol(); } catch(x){} }); };
  $("#fxv").onchange = () => sfx("xp");
  $("#fxt").onclick = () => { if (!FX().sound) return toast(Lh("Sound effects are off.","साउंड इफ़ेक्ट बंद हैं।")); /* the click itself plays a tap note; then, on the theme's beat: */
    ["ok","xp"].forEach((k,i) => setTimeout(() => sfx(k), (i+1)*BEAT*1000)); setTimeout(pagePhrase, 3*BEAT*1000); };
  const mc = $("#mcmp"); if (mc && S.compass) mc.onclick = e => { e.preventDefault(); CP = {i:0, a:{why:S.compass.why.slice(), what:S.compass.what.slice(), stage:S.compass.stage, time:S.compass.time, lang:S.compass.lang}}; location.hash = "#/compass"; };
  $$("[data-th]").forEach(b => b.onclick = () => { S.theme=b.dataset.th; save(); go(); });
  $$("[data-mark]").forEach(b => b.onclick = () => { S.mark=b.dataset.mark; save(); const bi=$(".brand .kq-icon"); if (bi) bi.outerHTML = KK.iconOf(S.mark); go(); });
  $("#mread").onchange = e => { S.font.read=e.target.value; save(); applyFonts(); };
  $("#mwrap").onchange = e => { S.font.wrap=e.target.value; save(); applyFonts(); };
  $$("[data-lang2]").forEach(b => b.onclick = () => { if (b.dataset.lang2!==S.lang) setLang(b.dataset.lang2); });
  $("#mexp").onclick = backupNow;
  $("#mimp").onchange = e => { const f=e.target.files[0]; if(!f) return; e.target.value=""; f.text().then(t=>{ let d;
    try { d = JSON.parse(t); } catch(err){ d = null; }
    const ok = d && typeof d==="object" && !Array.isArray(d) && typeof d.xp==="number" && d.done && typeof d.done==="object" && !Array.isArray(d.done) && (d.ex==null || typeof d.ex==="object");
    if (!ok) return toast("That file isn't a backup from this app");
    if (!confirm(UIT("Replace everything on this device with this backup?"))) return;
    const lang=S.lang; S=Object.assign(blank(), d); if (!S.lang) S.lang=lang; ensureFont(); save(); toast("Backup restored"); go(); }); };
  $("#mreset").onclick = () => { if (confirm(UIT("Erase ALL progress, writing and plan on this device?"))) { const lang=S.lang; S=blank(); S.lang=lang; ensureFont(); save(); applyFonts(); go(); } };
  $("#mport").onclick = () => download(`kagaz-qalam-dawaat-portfolio-${today()}.txt`,
    Object.entries(S.ex).filter(([,v])=>v.trim()).map(([k,v])=>{const [t,i]=k.split(":"); return (T[t]&&T[t].lessons[+i])?`### ${T[t].name} — ${T[t].lessons[+i].t}\n${v}\n`:`### ${k.replace(/^m:/,"Method — ").replace(/^f:/,"Form — ")}\n${v}\n`;}).join("\n")
    + "\n" + S.sprints.map(s=>`### Sprint ${s.d} (${s.s}/25): ${s.p}\n${s.text||""}\n`).join("\n"));
};

/* ---- research: methods atlas ---- */
let MF = {k:"", q:"", l:""};
const LVM = () => KK.levelsMeta;
VIEWS.methods = () => {
  const L = LVM(), cnt = l => KK.methods.filter(m=>!l||m.lv===l).length, done = l => KK.methods.filter(m=>(!l||m.lv===l)&&S.ticks["m:"+m.n]).length;
  return `<h1>${ICO("methods","🧭")} ${HI?"विधि एटलस":"Methods Atlas"}</h1><p class="muted">${HI?`दुनिया भर में पेशेवर और कलात्मक रूप से इस्तेमाल होने वाली ${KK.methods.length} कथा-विधियाँ, नाट्यशास्त्र और अरस्तू से लेकर K-ड्रामा, कॉपीराइटिंग फ़ॉर्मूले, वायरल लेखन और बीट पीढ़ी तक। हर विधि का स्तर, भारतीय और विश्व उदाहरण, आम ग़लती और अभ्यास है।`:`${KK.methods.length} storytelling methods used professionally and artistically around the world, from the Natyashastra and Aristotle to K-drama, copywriting formulas, viral writing and the Beats. Each has a level, Indian and global examples, a common pitfall and a practice exercise.`}</p>
  <div class="grid g3" style="margin:14px 0" id="ml">${["b","a","p"].map(l=>`<button class="card click lvpick ${MF.l===l?"on":""}" data-l="${l}" style="text-align:left;font:inherit;color:inherit"><b>${lvI(l)} ${L[l][S.lang]||L[l].en}</b> <span class="tiny muted">${cnt(l)} ${HI?"विधियाँ":"methods"}</span>
    <div class="tiny muted" style="margin:4px 0 6px">${esc(L[l].sub[S.lang]||L[l].sub.en)}</div><div class="bar"><i style="width:${Math.round(done(l)/cnt(l)*100)}%"></i></div><div class="tiny">${done(l)}/${cnt(l)} ${HI?"अभ्यास किए":"practised"}</div></button>`).join("")}</div>
  <div class="card row" style="margin:0 0 14px"><input type="search" id="mq" placeholder="${HI?"खोजें: जापान, कॉमेडी, विज्ञापन, बीट…":"Search: Japan, comedy, ads, Beat, structure…"}" value="${esc(MF.q)}" style="flex:2;min-width:200px">
   <div class="tabs" style="margin:0" id="mk">${["","Structure","Craft","Form","Industry","Artistic"].map(k=>`<button data-k="${k}" class="${MF.k===k?"on":""}">${k||(HI?"सभी":"All")}</button>`).join("")}</div>
   ${MF.l?`<button class="btn sm" id="mlall">${HI?"सभी स्तर दिखाएँ":"Show all levels"}</button>`:""}</div>
  <div class="small muted" id="mcount"></div><div class="grid auto" id="mres" style="margin-top:8px"></div>`;
};
AFTER.methods = () => {
  const L = LVM();
  const run = () => { MF.q=$("#mq").value.toLowerCase();
    const ord={b:0,a:1,p:2};
    const res = KK.methods.filter(m => (!MF.k||m.k===MF.k) && (!MF.l||m.lv===MF.l) && srch(m.n+" "+(m.nh||"")+" "+(m.kh||"")+" "+m.o+" "+m.k+" "+m.how+" "+m.use+" "+(m.eg||[]).join(" ")+" "+(m.pit||"")+" "+JSON.stringify(m.hi||"")+" "+JSON.stringify(m.en||""), MF.q)).sort((a,b)=>(ord[a.lv]||0)-(ord[b.lv]||0));
    $("#mcount").textContent = `${res.length} ${HI?"विधियाँ":"methods"}`;
    $("#mres").innerHTML = res.map(m=>`<div class="card"><div><span class="chip">${L[m.lv]?L[m.lv].i+" "+(L[m.lv][S.lang]||L[m.lv].en):""}</span><span class="chip">${esc(m.kh||m.k)}</span>${S.ticks["m:"+m.n]?`<span class="chip free">${HI?"अभ्यास किया":"Practised"} ✓</span>`:""}</div>
      <h3 style="margin:8px 0 2px">${NM(m)}</h3><div class="tiny muted">${esc(m.o)}</div><p class="small">${esc(m.how)}</p>
      ${m.eg?`<div class="tiny"><b>🇮🇳</b> ${esc(m.eg[0])}</div>`:`<div class="tiny"><b>${HI?"कहाँ इस्तेमाल":"Used in"}:</b> ${esc(m.use)}</div>`}<button class="btn sm" style="margin-top:10px" data-m="${esc(m.n)}">📖 ${HI?"खोलें और अभ्यास करें":"Open & practise"}</button></div>`).join("") || `<div class="empty">${HI?"कुछ नहीं मिला।":"No match."}</div>`;
    $$("[data-m]").forEach(b => b.onclick = () => { const m = KK.methods.find(x=>x.n===b.dataset.m);
      modal(`<span class="chip">${L[m.lv]?L[m.lv].i+" "+(L[m.lv][S.lang]||L[m.lv].en):""}</span> <span class="chip">${esc(m.kh||m.k)}</span><h2>${NM(m)}</h2><p class="small muted">${esc(m.o)}</p><p>${esc(m.how)}</p>
      <p class="small"><b>${HI?"कहाँ इस्तेमाल":"Used in"}:</b> ${esc(m.use)}</p>
      ${m.eg?`<div class="lens"><b>🇮🇳 ${HI?"भारतीय उदाहरण":"Indian example"}</b>${esc(m.eg[0])}</div><div class="lens gl"><b>🌍 ${HI?"विश्व उदाहरण":"Global example"}</b>${esc(m.eg[1])}</div>`:""}
      ${m.pit?`<div class="lens" style="border-color:#e0533d"><b>⚠️ ${HI?"आम ग़लती":"Common pitfall"}</b>${esc(m.pit)}</div>`:""}
      <div class="lens"><b>✏️ ${HI?"अभ्यास":"Exercise"}</b>${esc(m.ex)}</div><textarea id="mtext" placeholder="${HI?"यहाँ लिखें…":"Write here…"}">${esc(S.ex["m:"+m.n]||"")}</textarea>
      <div class="row" style="margin-top:10px"><button class="btn pri" id="msave">${HI?"पोर्टफ़ोलियो में सेव करें (+10 XP)":"Save to portfolio (+10 XP)"}</button>${m.go?`<a class="btn" href="#/${esc(m.go[0])}" data-close>${HI?"ऐप में गहराई से सीखें":"Learn it in depth"}: ${esc(m.go[1])} →</a>`:""}</div>`);
      $("#msave").onclick = () => { const v=$("#mtext").value; if(!v.trim()) return toast(HI?"पहले कुछ लिखें":"Write something first");
        S.ex["m:"+m.n]=v; if(!S.ticks["m:"+m.n]){ S.ticks["m:"+m.n]=true; addXP(10, HI?"विधि का अभ्यास":"Method practised"); } else save();
        modalClose(go); }; }); };
  $("#mq").addEventListener("input", run);
  $$("#mk button").forEach(b => b.onclick = () => { MF.k=b.dataset.k; $$("#mk button").forEach(x=>x.classList.toggle("on",x===b)); run(); });
  $$("#ml [data-l]").forEach(b => b.onclick = () => { MF.l = MF.l===b.dataset.l ? "" : b.dataset.l; go(); });
  if ($("#mlall")) $("#mlall").onclick = () => { MF.l=""; go(); };
  run();
};

/* ---- research: read & watch room ---- */
let RF = {q:"", f:"", l:"", c:""};
VIEWS.readroom = () => {
  const forms=[...new Set(KK.read.map(r=>r.f))].sort(), langs=[...new Set(KK.read.map(r=>r.l.split(/[\/(]/)[0].trim()))].sort();
  return `<h1>${ICO("readroom","📖")} ${Lh("Read & Watch Room","पढ़ें और देखें")}</h1><p class="muted">${HI?`${KK.read.length} ज़रूरी रचनाएँ — महाकाव्य, उपन्यास, कहानियाँ और कविता से लेकर नाटक, रंगमंच, टीवी, OTT और फ़िल्में तक। हिंदी, अंग्रेज़ी, उर्दू और हर भारतीय भाषा से, साथ में फ़ारसी, अरबी, रूसी, फ़्रांसीसी, जर्मन, स्पेनिश, डच, जापानी, कोरियाई, चीनी, थाई, मलय और कई भाषाओं से अनूदित रचनाएँ। हर एक के साथ बताया गया है कि उसे कहाँ पढ़ें या देखें, मुफ़्त या सशुल्क।`:`${KK.read.length} essential works, from epics, novels, stories and poetry to plays, theatre, TV, OTT and films. They come from Hindi, English, Urdu and every Indian language, plus works translated from Persian, Arabic, Russian, French, German, Spanish, Dutch, Japanese, Korean, Chinese, Thai, Malay and more. Each one says where to read or watch it, free or paid.`}</p>
  <div class="section-title"><h2>Free libraries by language</h2></div>
  <div class="grid auto">${KK.freeLibs.map(l=>`<a class="card click" href="${esc(l[2])}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit;padding:12px 14px"><b>${esc(l.nh||l[0])} ↗</b><div class="tiny muted">${esc(l[1])}</div></a>`).join("")}</div>
  <div class="section-title"><h2>The list</h2><span class="tiny muted">Streaming availability changes by country; "Find where to watch" opens JustWatch.</span></div>
  <div class="card" style="margin-bottom:10px"><div class="grid g4">
   <div><label>Search</label><input type="search" id="rq" placeholder="Premchand, Korean, theatre…" value="${esc(RF.q)}"></div>
   <div><label>Form</label><select id="rf"><option value="">All forms</option>${forms.map(x=>`<option value="${esc(x)}" ${RF.f===x?"selected":""}>${esc(x)}</option>`).join("")}</select></div>
   <div><label>Original language</label><select id="rl"><option value="">All languages</option>${langs.map(x=>`<option value="${esc(x)}" ${RF.l===x?"selected":""}>${esc(GH(x))}</option>`).join("")}</select></div>
   <div><label>Cost</label><select id="rc"><option value="">Free + paid</option><option value="free" ${RF.c==="free"?"selected":""}>Free</option><option value="paid" ${RF.c==="paid"?"selected":""}>Paid</option></select></div>
  </div></div><div class="small muted" id="rcount"></div><div class="grid auto" id="rres" style="margin-top:8px"></div>`;
};
AFTER.readroom = () => {
  const run = () => { RF={q:$("#rq").value.toLowerCase(), f:$("#rf").value, l:$("#rl").value, c:$("#rc").value};
    const res = KK.read.filter(r => (!RF.f||r.f===RF.f) && (!RF.l||r.l.startsWith(RF.l)) && (!RF.c||r.c===RF.c) && srch(r.n+" "+(r.nh||"")+" "+r.by+" "+r.l+" "+r.f+" "+r.w+" "+(r.wEn||""), RF.q));
    $("#rcount").textContent = `${res.length} works · ${res.filter(r=>S.ticks["r:"+r.n]).length} done`;
    $("#rres").innerHTML = res.map(r=>`<div class="card"><div><span class="chip ${r.c}">${r.c==="free"?"Free":"Paid"}</span><span class="chip">${esc(r.fh||r.f)}</span><span class="chip">${esc(r.lh||r.l)}</span></div>
      <h3 style="margin:8px 0 2px">${NM(r)}</h3>${r.by?`<div class="small muted">${esc(r.by)}</div>`:""}<p class="small" style="margin:6px 0">📍 ${esc(r.w)}</p>
      <div class="row between">${r.u?`<a class="btn sm" href="${esc(r.u)}" target="_blank" rel="noopener">${/justwatch/.test(r.u)?"Find where to watch ↗":"Open ↗"}</a>`:`<span class="tiny muted">Bookstores · Kindle · libraries</span>`}
      <label class="small" style="margin:0;color:var(--ink);cursor:pointer"><input type="checkbox" data-r="${esc(r.n)}" ${S.ticks["r:"+r.n]?"checked":""}> Done</label></div></div>`).join("") || `<div class="empty">No match.</div>`;
    $$("[data-r]").forEach(c => c.onchange = () => { S.ticks["r:"+c.dataset.r]=c.checked; if (c.checked && !S.ticks["xp:r:"+c.dataset.r]) { S.ticks["xp:r:"+c.dataset.r]=true; addXP(15,"Read/watched a classic"); } else save(); }); };
  ["rq","rf","rl","rc"].forEach(id => $("#"+id).addEventListener("input", run)); run();
};

/* ---- research: history ---- */
let HF = "";
VIEWS.history = () => `
  <h1>${ICO("history","⏳")} ${Lh("History of Storytelling","क़िस्सागोई का इतिहास")}</h1><p class="muted">${Lh("From cave walls to OTT and AI: the past, present and future of how humans tell stories, in India and around the world.","गुफ़ा की दीवारों से OTT और AI तक: इंसान के कहानी कहने का अतीत, वर्तमान और भविष्य — भारत में और दुनिया भर में।")}</p>
  <div class="tabs" id="hf" style="margin-top:12px">${[["",Lh("All","सभी")],["india","🪔 "+Lh("India","भारत")],["global","🌍 "+Lh("World","दुनिया")],["future","🚀 "+Lh("Future","भविष्य")]].map(([k,l])=>`<button data-h="${k}" class="${HF===k?"on":""}">${l}</button>`).join("")}</div>
  <div class="tl" id="tl"></div>`;
AFTER.history = () => {
  const run = () => { let era="";
    $("#tl").innerHTML = KK.history.filter(h=>!HF||h.r===HF).map(h=>{ const head = h.e!==era ? `<div class="era">${esc(era=h.e)}</div>` : "";
      return head + `<div class="tli ${h.r}"><div class="tld">${esc(h.d)}</div><div class="card"><div class="row between"><h3 style="margin:0">${esc(h.t)}</h3><span class="chip ${h.r==="india"?"india":h.r==="global"?"global":""}">${h.r==="india"?"India":h.r==="global"?"World":"Forecast"}</span></div><p class="small" style="margin:6px 0 0">${esc(h.x)}</p></div></div>`; }).join(""); };
  $$("#hf button").forEach(b => b.onclick = () => { HF=b.dataset.h; $$("#hf button").forEach(x=>x.classList.toggle("on",x===b)); run(); }); run();
};

/* ---- research: advice ---- */
VIEWS.advice = () => `
  <h1>${ICO("advice","💡")} Do's & Don'ts for Beginner Writers</h1><p class="muted">Practical rules for aspiring writers in any language or format, for both craft and career.</p>
  <div class="grid g2" style="margin-top:14px">
   <div><h2 style="color:var(--good)">✅ Do</h2>${KK.dos.map(d=>`<div class="card" style="margin-bottom:10px;border-left:5px solid var(--good)"><b>${esc(d[0])}</b><p class="small" style="margin:4px 0 0">${esc(d[1])}</p></div>`).join("")}</div>
   <div><h2 style="color:var(--bad)">❌ Don't</h2>${KK.donts.map(d=>`<div class="card" style="margin-bottom:10px;border-left:5px solid var(--bad)"><b>${esc(d[0])}</b><p class="small" style="margin:4px 0 0">${esc(d[1])}</p></div>`).join("")}</div>
  </div>
  <div class="card" style="margin-top:16px"><h3>Lessons from the masters</h3><p class="small muted">One lesson from each writer in Writers of the World:</p>
   <div class="grid auto" style="gap:8px">${KK.writers.slice().sort(()=>Math.random()-.5).slice(0,9).map(w=>`<div class="small"><b>${esc(w.n)}:</b> ${esc(w.k)}</div>`).join("")}</div>
   <a class="btn sm" href="#/writers" style="margin-top:10px">Meet all ${KK.writers.length} writers →</a></div>`;

/* ---- research: writers of the world ---- */
const INDIAN = ["Hindi","Hindi/Urdu","Urdu","Urdu/Hindi","Urdu/Persian","Bengali","Sanskrit","Tamil","Malayalam","Malayalam/English","Kannada","Kannada/English","Telugu","Marathi","Gujarati","Punjabi","Odia","Indian English","Assamese","Marathi/English"];
let WF = {q:"", g:""};
const wgroup = w => w.g.split(" (")[0];
let GHM = null; /* language group → its Hindi name (from the writers' gh field), for Hindi mode */
const GH = g => { if (!HI) return g; if (!GHM) { GHM = {}; KK.writers.forEach(w => { if (w.gh && !GHM[wgroup(w)]) GHM[wgroup(w)] = w.gh.split(" (")[0]; }); } return GHM[g] || g; };
const VOICES = [["women","👩🏽","Women writers","महिला लेखक"],["dalit","✊🏽","Dalit & Adivasi writers","दलित और आदिवासी लेखक"],["queer","🏳️‍🌈","LGBTQ+ writers","LGBTQ+ लेखक"],["translation","🌐","Writers in translation","अनुवाद में पढ़े जाने वाले लेखक"]];
VIEWS.writers = () => {
  const pq = new URLSearchParams(location.hash.split("?")[1]||"").get("q"); if (pq) { WF.q = pq.toLowerCase(); WF.g = ""; WF.v = ""; }
  const groups=[...new Set(KK.writers.map(wgroup))];
  return `<h1>${ICO("writers","🌏")} ${Lh("Writers of the World","दुनिया के लेखक")}</h1><p class="muted">${HI?`${KK.writers.length} महान क़िस्सागोओं की जीवन-कथाएँ — भारत की अनेक भाषाओं से लेकर उर्दू, फ़ारसी, अरबी, रूसी, फ़्रांसीसी, जर्मन, स्पेनिश, डच, जापानी, कोरियाई, चीनी, थाई, मलय, इंडोनेशियाई, अफ़्रीकी और कई भाषाओं तक। हर एक के साथ उनकी ख़ास रचनाएँ और आपके लेखन के लिए एक सीख।`:`The life stories of ${KK.writers.length} great storytellers, from India's many languages to Urdu, Persian, Arabic, Russian, French, German, Spanish, Dutch, Japanese, Korean, Chinese, Thai, Malay, Indonesian, African and more. Each comes with their key works and one lesson for your own writing.`}</p>
  <div class="card" style="margin:14px 0"><div class="grid g2">
   <div><label>Search</label><input type="search" id="wq" placeholder="Name, work, country…" value="${esc(WF.q)}"></div>
   <div><label>Language</label><select id="wg"><option value="">All languages</option><option value="@india" ${WF.g==="@india"?"selected":""}>🪔 All Indian languages</option>${groups.map(g=>`<option value="${esc(g)}" ${WF.g===g?"selected":""}>${esc(GH(g))}</option>`).join("")}</select></div>
   <div><label>${Lh("Voices","आवाज़ें")}</label><select id="wv"><option value="">${Lh("All writers","सभी लेखक")}</option>${VOICES.map(v=>`<option value="${v[0]}" ${WF.v===v[0]?"selected":""}>${v[1]} ${Lh(v[2],v[3])}</option>`).join("")}</select></div>
   <div><label>Quick pick</label><div class="row">${[["@india",Lh("India","भारत")],["Russian"],["Persian"],["Japanese"],["Korean"],["Arabic"]].map(([v,l])=>`<button class="btn sm" data-wq="${v}">${esc(l||GH(v))}</button>`).join("")}</div></div>
  </div></div><div class="small muted" id="wcount"></div><div class="grid auto" id="wres" style="margin-top:8px"></div>`;
};
AFTER.writers = () => {
  const run = () => { WF={q:$("#wq").value.toLowerCase(), g:$("#wg").value, v:$("#wv").value};
    const res = KK.writers.filter(w => (!WF.v || (w.vo||[]).includes(WF.v)) && (!WF.g || (WF.g==="@india" ? INDIAN.includes(wgroup(w)) : wgroup(w)===WF.g)) && srch(w.n+" "+(w.nh||"")+" "+w.g+" "+(w.gh||"")+" "+w.w+" "+w.life+" "+(w.lifeEn||""), WF.q));
    $("#wcount").textContent = `${res.length} writers`;
    $("#wres").innerHTML = res.map(w=>`<div class="card click" data-wr="${esc(w.n)}"><div class="row between"><span class="chip ${INDIAN.includes(wgroup(w))?"india":"global"}">${esc(HI?(w.gh||w.g):w.g)}</span><span class="tiny muted">${esc(w.y)}</span></div>
      <h3 style="margin:8px 0 4px">${NM(w)}</h3><p class="small" style="margin:0 0 6px">${esc(w.life.length>150?w.life.slice(0,148)+"…":w.life)}</p><div class="tiny"><b>Works:</b> ${esc(w.w)}</div></div>`).join("") || `<div class="empty">No match.</div>`;
    $$("[data-wr]").forEach(c => c.onclick = () => { const w = KK.writers.find(x=>x.n===c.dataset.wr);
      modal(`<span class="chip">${esc(HI?(w.gh||w.g):w.g)}</span> <span class="tiny muted">${esc(w.y)}</span><h2>${NM(w)}</h2><p>${esc(w.life)}</p><p><b>Key works:</b> ${esc(w.w)}</p>
      <div class="lens"><b>${HI?"आपके लेखन के लिए सीख":"Lesson for your writing"}</b>${esc(w.k)}</div>
      ${w.r&&w.r.length?`<h3 style="margin:14px 0 6px">${HI?"पढ़ें, देखें, सुनें":"Read, watch, listen"}</h3><div class="row">${w.r.map(r=>`<a class="btn sm" href="${esc(r[2])}" target="_blank" rel="noopener"><span class="chip ${r[1]}" style="margin:0 4px 0 0">${r[1]==="free"?(HI?"मुफ़्त":"Free"):(HI?"सशुल्क":"Paid")}</span>${esc(r[0])} ↗</a>`).join("")}</div>`:""}
      ${w.m&&w.m.length?`<h3 style="margin:14px 0 6px">${HI?"ऐप में इनसे सीखें":"Learn from them in the app"}</h3><div class="row">${w.m.map(x=>`<a class="btn sm pri" href="#/${esc(x[0])}" data-close>${esc(x[1])} →</a>`).join("")}</div>`:""}`); }); };
  $("#wq").addEventListener("input", run); $("#wg").addEventListener("input", run); $("#wv").addEventListener("input", run);
  $$("[data-wq]").forEach(b => b.onclick = () => { $("#wg").value=b.dataset.wq; run(); });
  run();
};

/* ---- brand story ---- */
function brandStory(){
  const C = HI ? [
   ["📜","काग़ज़","सुनने वाला","काग़ज़ धैर्य से सुनता है। वह कभी नहीं हँसता, कभी नहीं टोकता, आपका हर पहला कच्चा ड्राफ़्ट चुपचाप सँभाल लेता है। लोगो में वह खुली किताब है, जिसके पन्ने पंखों की तरह फैले हैं — जैसे उड़ने को तैयार हों।","ऐप खोलते ही तस्वीर इसी किताब से उठती है: हर कहानी पन्ने से शुरू होती है।"],
   ["🖋️","क़लम","हिम्मत वाली","क़लम सबसे पहले बोलती है। जब आप झिझकते हैं, वह पहली लकीर खींच देती है। लोगो में वह सुनहरी निब है, पुरानी नक़्क़ाशी से सजी, किताब की जिल्द से सीधी खड़ी।","जब भी आप कोई बटन छूते हैं, क़लम स्याही में डुबकी लगाती है — और वहाँ एक सुनहरी बूँद गिरती है।"],
   ["🫙","दवात","याद रखने वाली","दवात गहरी और अँधेरी है, क्योंकि उसमें वे सब शब्द भरे हैं जो अभी लिखे नहीं गए — आपकी यादें, आपकी भाषा, आपकी दादी की कहानियाँ। लोगो में वह निब के नीचे की काली नली है।","आप जितना लिखते हैं, उतनी ही स्याही काग़ज़ तक पहुँचती है। दवात कभी ख़ाली नहीं होती।"],
   ["⭐","सितारा","ख़याल","निब की नोक पर चमकता सितारा वह पल है जब कोई ख़याल आता है। वह शरारती है — पल भर में आता है, पल भर में चला जाता है, इसलिए उसे फ़ौरन लिख लेना चाहिए।","जब आप XP कमाते हैं, सितारा एक चिंगारी बनकर आपके स्कोर तक उड़ता है। हर नए स्तर पर पूरी कहानी फिर से खुलती है।"]
  ] : [
   ["📜","Kagaz","the listener","Kagaz, the paper, is patient. It never laughs and never interrupts; it quietly keeps every rough first draft you give it. In the logo it's the open book, its pages spread like wings, as if ready to fly.","Each time you open the app, the picture rises out of this book: every story starts on a page."],
   ["🖋️","Qalam","the brave one","Qalam, the pen, always speaks first. When you hesitate, it draws the first line for you. In the logo it's the gold nib, engraved like old filigree, standing tall from the book's spine.","Whenever you tap a button, Qalam dips into the ink, and a small gold drop falls where you touched."],
   ["🫙","Dawaat","the one who remembers","Dawaat, the inkwell, is deep and dark because it holds every word not yet written: your memories, your language, your grandmother's stories. In the logo it's the black barrel beneath the nib.","The more you write, the more ink reaches the page. Dawaat never runs dry."],
   ["⭐","Sitara","the idea","The star at the nib's tip is the moment an idea arrives. It's mischievous: it comes in a flash and leaves in a flash, so you write it down at once.","When you earn XP, Sitara flies to your score as a spark. At each new level, the whole story opens again with your new title."]
  ];
  const intro = HI
   ? `<p><b>काग़ज़ क़लम दवात</b> का मतलब है <i>काग़ज़, क़लम और स्याही</i> — वे तीन साथी जिनकी ज़रूरत इतिहास की हर कहानी को पड़ी, कबीर के दोहों से लेकर आज की वेब-सीरीज़ तक। हमारे लोगो में ये तीनों एक परिवार की तरह रहते हैं, कहानीकारों के एक पुराने शहर के ऊपर, रात के आसमान तले। और हर रात वे एक ही चीज़ का इंतज़ार करते हैं: एक लेखक का।</p>`
   : `<p><b>Kagaz Qalam Dawaat</b> means <i>paper, pen and ink</i>: the three companions every story in history has needed, from Kabir's couplets to tonight's web series. In our logo they live together like a family, under a night sky above an old city of storytellers. And every night they wait for the same thing: a writer.</p>`;
  const outro = HI
   ? `<p><b>चौथा साथी आप हैं।</b> काग़ज़ सुनता है, क़लम हिम्मत देती है, दवात याद रखती है, सितारा ख़याल लाता है — पर कहानी तभी बनती है जब कोई लिखने बैठता है। जिस दिन आप लौटते हैं, आसमान में एक तारा और जल उठता है (लगातार दस दिनों तक, हर दिन एक)। अगर आप कुछ दिन न आएँ, तो तारे गिनती फिर से शुरू करते हैं — पर परिवार नाराज़ नहीं होता। वह बस इंतज़ार करता है। गहरा नीला लिखने की लंबी रातों का रंग है, सुनहरा हुनर का, और काग़ज़ी रंग उस पन्ने का जो आपका इंतज़ार कर रहा है।</p>`
   : `<p><b>The fourth companion is you.</b> Kagaz listens, Qalam dares, Dawaat remembers and Sitara brings the idea, but a story only happens when someone sits down to write. On each day you come back, one more star lights up in the logo's sky (one a day, for up to ten days in a row). If you miss a few days the count starts again, but the family isn't upset. It simply waits. Midnight blue is the colour of long writing nights, gold is the craft, and parchment is the page that's waiting for you.</p>`;
  return `<div class="card story-card" style="margin-top:16px"><div class="row" style="align-items:flex-start;gap:16px;flex-wrap:nowrap">
   <img class="kq-full" src="img/logo-full.jpg" alt="Kagaz Qalam Dawaat logo"><div><h3 style="margin-top:0">${HI?"हमारे नाम और लोगो की कहानी":"The story of our name & logo"}</h3>${intro}</div></div>
   <div class="grid" style="margin-top:12px;gap:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${C.map(c=>`<div class="card" style="margin:0"><div class="row" style="gap:8px;align-items:center"><span style="font-size:1.6rem">${c[0]}</span><div><b>${c[1]}</b> <span class="tiny muted">· ${c[2]}</span></div></div><p class="small" style="margin:8px 0 6px">${c[3]}</p><p class="tiny muted" style="margin:0">✨ ${c[4]}</p></div>`).join("")}</div>
   ${outro}
   <p>${HI?`<b>हमारी धुन।</b> इस ऐप की अपनी एक शांत धुन है, जो लोगो खुलते समय बजती है। पहला सुर वह पल है जब तस्वीर किताब से उठती है। फिर हर ताल पर आसमान में एक तारा जगमगाता है, सबसे गहरे सुरों पर निब की सुनहरी रोशनी चमकती है, और जब धुन ऊपर उठती है तो हमारा नाम आता है। ऐप में हर टैप इसी धुन का अगला सुर बजाता है, और हर पन्ना पलटते समय इसकी एक धीमी पंक्ति सुनाई देती है। हर तारा और हर नया लेवल इसी सुर (C) में है, ताकि पूरा ऐप एक ही कहानी जैसा सुनाई दे।`
     :`<b>Our sound.</b> The app has its own calm tune, and it plays as the logo opens. The first note is the moment the picture rises out of the book. Then a star twinkles in the sky on every beat, the nib's gold light flashes on the deepest notes, and as the music lifts, our name appears. In the app, every tap plays the next note of the same tune, and each page you turn carries a soft line of it. Every star and new level is tuned to the same key (C), so the whole app sounds like one story.`}</p>${themeBtn()}</div>`;
}
const LOGO = KK.iconOf(S.mark || "a");

/* ---- grow: forms academy ---- */
let FF = {c:"", q:""};
VIEWS.forms = () => `
  <h1>${ICO("forms","🖋️")} ${HI?"लेखन-रूप अकादमी":"Forms Academy"}</h1><p class="muted">${HI?`${KK.forms.length} लेखन-रूपों के प्रशिक्षण मॉड्यूल, जो विश्वविद्यालयों, न्यूज़रूम, एजेंसियों और स्वतंत्र लेखकों में इस्तेमाल होते हैं। हर मॉड्यूल बताता है कि रूप क्या है, कैसे बनता है, कौन-से कौशल चाहिए, कहाँ कमाई होती है, और एक अभ्यास देता है।`:`Training modules for ${KK.forms.length} forms of writing used in universities, newsrooms, agencies and by independent writers. Each module covers what the form is, how it is built, the key skills, where it pays, and a practice exercise.`}</p>
  <div class="card row" style="margin:14px 0"><input type="search" id="fq" placeholder="Search forms: essay, copywriting, lyrics…" value="${esc(FF.q)}" style="flex:2;min-width:200px">
   <div class="tabs" style="margin:0" id="fc"><button data-c="" class="${FF.c?"":"on"}">${HI?"सभी":"All"}</button>${Object.entries(KK.formCats).map(([k,c])=>`<button data-c="${k}" class="${FF.c===k?"on":""}">${c.i} ${esc(c[S.lang]||c.en)}</button>`).join("")}</div></div>
  <div class="small muted" id="fcount"></div><div class="grid auto" id="fres" style="margin-top:8px"></div>`;
AFTER.forms = () => {
  const run = () => { FF.q = $("#fq").value.toLowerCase();
    const res = KK.forms.map((f,i)=>[f,i]).filter(([f]) => (!FF.c||f.c===FF.c) && srch(JSON.stringify([f.en,f.hi]), FF.q));
    $("#fcount").textContent = `${res.length} modules`;
    $("#fres").innerHTML = res.map(([f,i])=>{ const x=tx(f), c=KK.formCats[f.c]; return `<div class="card click" data-f="${i}"><div><span class="chip">${c.i} ${esc(c[S.lang]||c.en)}</span>${S.ticks["f:"+i]?`<span class="chip free">✓</span>`:""}</div>
      <h3 style="margin:8px 0 2px">${f.i} ${esc(x.n)}</h3><p class="small" style="margin:6px 0">${esc(x.what)}</p><div class="tiny muted"><b>💰</b> ${esc(x.earn)}</div></div>`; }).join("") || `<div class="empty">No match.</div>`;
    $$("[data-f]").forEach(c => c.onclick = () => { const i=+c.dataset.f, f=KK.forms[i], x=tx(f);
      modal(`<span class="chip">${KK.formCats[f.c].i} ${esc(KK.formCats[f.c][S.lang]||KK.formCats[f.c].en)}</span><h2>${f.i} ${esc(x.n)}</h2>
      <p><b>${HI?"यह क्या है":"What it is"}:</b> ${esc(x.what)}</p><div class="lens"><b>${HI?"कैसे बनता है":"How it's built"}</b>${esc(x.how)}</div>
      <p><b>${HI?"मुख्य कौशल":"Key skills"}:</b> ${esc(x.skills)}</p><p><b>${HI?"कहाँ कमाई होती है":"Where it pays"}:</b> ${esc(x.earn)}</p>
      <div class="lens gl"><b>✏️ ${HI?"अभ्यास":"Exercise"}</b>${esc(x.ex)}</div><textarea id="ftext" placeholder="Write here…">${esc(S.ex["f:"+i]||"")}</textarea>
      <div class="row" style="margin-top:10px"><button class="btn pri" id="fsave">${HI?"पोर्टफ़ोलियो में सेव करें (+10 XP)":"Save to portfolio (+10 XP)"}</button></div>`);
      $("#fsave").onclick = () => { const v=$("#ftext").value; if(!v.trim()) return toast(HI?"पहले कुछ लिखें":"Write something first");
        S.ex["f:"+i]=v; if(!S.ticks["f:"+i]){ S.ticks["f:"+i]=true; addXP(10, HI?"लेखन-रूप अभ्यास":"Form practised"); } else save();
        modalClose(run); }; }); };
  $("#fq").addEventListener("input", run);
  $$("#fc button").forEach(b => b.onclick = () => { FF.c=b.dataset.c; $$("#fc button").forEach(x=>x.classList.toggle("on",x===b)); run(); });
  run();
};

/* ---- grow: career & craft guides ---- */
VIEWS.guides = () => {
  const id = location.hash.split("?")[1] || sessionStorage.getItem("kk.guide") || KK.guides[0].id;
  const g = KK.guides.find(x=>x.id===id) || KK.guides[0]; sessionStorage.setItem("kk.guide", g.id); const x = tx(g);
  return `<h1>${ICO("guides","🗺️")} ${HI?"करियर और शिल्प गाइड":"Career & Craft Guides"}</h1>
  <div class="tabs" style="margin:12px 0">${KK.guides.map(o=>`<a class="btn sm ${o.id===g.id?"pri":""}" href="#/guides?${o.id}">${ICO("guides?"+o.id, o.i)} ${esc(tx(o).t)}</a>`).join("")}</div>
  <section class="thead" style="background:linear-gradient(160deg,#0B1430,#14264A 60%,#1d3557)"><div class="big">${ICO("guides?"+g.id, g.i)}</div><h1>${esc(x.t)}</h1><p style="max-width:760px;margin:.3em 0 0">${esc(x.d)}</p></section>
  <div class="grid g2">${x.s.map(([h,pts])=>`<div class="card"><h3>${esc(h)}</h3><ul class="small" style="margin:0;padding-left:1.1em">${pts.map(p=>`<li style="margin:4px 0">${esc(p)}</li>`).join("")}</ul></div>`).join("")}</div>
  ${g.id==="earn"||g.id==="clients"?`<a class="card click" href="#/money" style="display:block;margin-top:14px;text-decoration:none;color:inherit;border-color:var(--gold,#F0A93B)"><b>💰 ${HI?"पैसे की मेज़ खोलें":"Open the Money Desk"} →</b><div class="small muted">${HI?"दर गाइड, दर कैलकुलेटर, बिल बनाने का टूल, अनुबंध की शर्तें, भुगतान वसूली के ईमेल, टैक्स की बुनियादी बातें।":"Rate guide, rate calculator, invoice maker, contract terms, payment-chasing emails and tax basics."}</div></a>`:""}
  ${(KK.guideField&&KK.guideField[g.id])?`<div class="section-title"><h2>🎬 ${HI?"असली दुनिया से":"From the real world"}</h2><span class="tiny muted">${HI?"सच्ची कहानियाँ और उनसे सीख":"True stories and what they teach"}</span></div>
  <div class="grid g3">${KK.guideField[g.id].map(f=>`<div class="card"><h3 style="margin-top:0">${esc(HI?f[1]:f[0])}</h3><p class="small">${esc(HI?f[3]:f[2])}</p><div class="lens gl" style="margin:0"><b>${HI?"सीख":"Takeaway"}</b>${esc(HI?f[5]:f[4])}</div></div>`).join("")}</div>`:""}
  ${["earn","clients","copyright"].includes(g.id)?`<p class="tiny muted" style="margin-top:14px">Notes: rates are approximate and change by city, client and experience. Legal and tax points are general information, not legal advice; confirm with SWA, a lawyer or a CA.</p>`:""}`;
};

/* ---- grow: money desk ---- */
VIEWS.money = () => {
  const M = KK.money, h = HI, L = KK.levelsMeta; S.money = S.money || {}; const v = S.money;
  const sec = (t, sub) => `<div class="section-title"><h2>${t}</h2>${sub?`<span class="tiny muted">${sub}</span>`:""}</div>`;
  return `<h1>${ICO("money","💰")} ${h?"पैसे की मेज़":"Money Desk"}</h1><p class="muted">${h?"लेखन से कमाने का व्यावहारिक हिस्सा: कितना माँगें, कैसे माँगें, लिखित में क्या लें, बिल कैसे बनाएँ, बकाया कैसे वसूलें और टैक्स की बुनियादी बातें।":"The practical side of earning from writing: what to charge, how to ask, what to get in writing, how to invoice, how to chase late payments, and tax basics."}</p>
  <div class="tabs" style="margin:12px 0">${[["mrate","📊",h?"दरें":"Rates"],["mcalc","🧮",h?"कैलकुलेटर":"Calculator"],["mterm","📝",h?"अनुबंध":"Contract"],["minv","🧾",h?"बिल":"Invoice"],["mchase","📬",h?"वसूली":"Get paid"],["mtax","🏛️",h?"टैक्स":"Tax"],["mwhere","🔎",h?"काम कहाँ":"Find work"],["mstory","🎬",h?"सच्ची कहानियाँ":"Stories"]].map(([id,i,t])=>`<a class="btn sm" href="javascript:void 0" data-jump="${id}">${i} ${t}</a>`).join("")}</div>

  <div id="mrate">${sec("📊 "+(h?"दर गाइड (लगभग, भारत 2026)":"Rate guide (approx., India 2026)"), h?"शहर, ग्राहक और अनुभव से बदलती हैं":"varies by city, client and experience")}
  <div class="card" style="overflow-x:auto"><table class="mtable"><thead><tr><th>${h?"काम":"Work"}</th><th>${lvI("b")} ${L.b[S.lang]||L.b.en}</th><th>${lvI("a")} ${L.a[S.lang]||L.a.en}</th><th>${lvI("p")} ${L.p[S.lang]||L.p.en}</th><th>${h?"आधार":"Basis"}</th></tr></thead>
  <tbody>${M.rates.map(r=>`<tr><td><b>${esc(h?r[1]:r[0])}</b><div class="tiny muted">${esc(h?r[8]:r[7])}</div></td><td>${esc(h&&r[9]||r[2])}</td><td>${esc(h&&r[10]||r[3])}</td><td>${esc(h&&r[11]||r[4])}</td><td class="tiny">${esc(h?r[6]:r[5])}</td></tr>`).join("")}</tbody></table>
  <p class="tiny muted">${h?"ये शुरुआती अनुमान हैं, सर्वे नहीं: 2026 की भारतीय फ़्रीलांस दर-गाइड, एजेंसी दरों और प्रेस रिपोर्टों पर आधारित। विदेशी ग्राहक अक्सर 2–4 गुना देते हैं।":"These are starting estimates, not survey data: based on 2026 Indian freelance rate guides, agency rates and press reports. International clients often pay 2–4×."}</p></div></div>

  <div id="mcalc">${sec("🧮 "+(h?"अपनी दर निकालें":"Work out your rate"))}
  <div class="grid g2"><div class="card"><h3 style="margin-top:0">${h?"घंटे की दर":"Hourly rate"}</h3>
   <label>${h?"महीने में कितना कमाना है (₹)":"Monthly income you need (₹)"}</label><input type="number" id="cInc" value="${v.inc||40000}">
   <label>${h?"महीने के ख़र्च: इंटरनेट, सॉफ़्टवेयर, आदि (₹)":"Monthly work costs: internet, software, etc. (₹)"}</label><input type="number" id="cCost" value="${v.cost||3000}">
   <label>${h?"हफ़्ते में भुगतान वाले घंटे (कुल समय का लगभग 60%)":"Paid hours a week (about 60% of your working time)"}</label><input type="number" id="cHrs" value="${v.hrs||20}">
   <div class="lens" id="cOut" style="margin-top:10px"></div></div>
   <div class="card"><h3 style="margin-top:0">${h?"प्रोजेक्ट का दाम":"Project quote"}</h3>
   <label>${h?"अनुमानित घंटे (शोध + लेखन + संपादन)":"Estimated hours (research + writing + editing)"}</label><input type="number" id="pHrs" value="${v.phrs||10}">
   <label>${h?"संशोधन और बैठकों के लिए बफ़र (%)":"Buffer for revisions and calls (%)"}</label><input type="number" id="pBuf" value="${v.pbuf||25}">
   <label>${h?"अधिकार / उपयोग (विज्ञापन, फ़िल्म, बिना श्रेय)":"Rights / usage (ads, film, no credit)"}</label><select id="pUse"><option value="1">${h?"सामान्य":"Standard"}</option><option value="1.3">${h?"बिना श्रेय / घोस्ट (+30%)":"No credit / ghost (+30%)"}</option><option value="1.5">${h?"विज्ञापन / व्यापक उपयोग (+50%)":"Ads / wide usage (+50%)"}</option></select>
   <div class="lens gl" id="pOut" style="margin-top:10px"></div></div></div></div>

  <div id="mterm">${sec("📝 "+(h?"काम शुरू करने से पहले":"Before you start any job"))}
  <div class="card"><ul class="small" style="margin:0;padding-left:1.1em">${M.terms[S.lang==="hi"?"hi":"en"].map(t=>`<li style="margin:6px 0">${esc(t)}</li>`).join("")}</ul></div></div>

  <div id="minv">${sec("🧾 "+(h?"बिल बनाएँ (छापें या PDF में सेव करें)":"Make an invoice (print or save as PDF)"), h?"आपके डिवाइस पर ही सेव होता है":"saved only on this device")}
  <div class="card"><div class="grid g2">
   <div><label>${h?"आपका नाम / ब्रांड":"Your name / brand"}</label><input id="iMe" value="${esc(v.me||"")}"></div>
   <div><label>PAN · GSTIN (${h?"अगर हो":"if any"})</label><input id="iTax" value="${esc(v.tax||"")}" placeholder="ABCDE1234F · 24ABCDE1234F1Z5"></div>
   <div><label>${h?"ग्राहक का नाम और पता":"Client name and address"}</label><input id="iCl" value="${esc(v.cl||"")}"></div>
   <div><label>${h?"बिल क्रमांक":"Invoice no."}</label><input id="iNo" value="${esc(v.no||"KQD-001")}"></div>
   <div><label>${h?"भुगतान विवरण (बैंक, IFSC, UPI)":"Payment details (bank, IFSC, UPI)"}</label><input id="iPay" value="${esc(v.pay||"")}"></div>
   <div><label>GST</label><select id="iGst"><option value="0">${h?"GST नहीं (पंजीकृत नहीं)":"No GST (not registered)"}</option><option value="c" ${v.gst==="c"?"selected":""}>CGST 9% + SGST 9% (${h?"उसी राज्य में":"same state"})</option><option value="i" ${v.gst==="i"?"selected":""}>IGST 18% (${h?"दूसरे राज्य में":"other state"})</option><option value="x" ${v.gst==="x"?"selected":""}>${h?"निर्यात, LUT के तहत 0%":"Export under LUT, 0%"}</option></select></div>
  </div><label>${h?"काम (हर पंक्ति: विवरण | राशि)":"Items (one per line: description | amount)"}</label>
  <textarea id="iItems" style="min-height:90px">${esc(v.items||(h?"वेबसाइट कॉपी, 5 पेज | 25000\nअतिरिक्त संशोधन दौर | 3000":"Website copy, 5 pages | 25000\nExtra revision round | 3000"))}</textarea>
  <div class="row" style="margin-top:10px"><button class="btn pri" id="iPrint">🖨️ ${h?"बिल छापें / PDF":"Print / save PDF"}</button><span class="small" id="iTot"></span></div>
  <p class="tiny muted">${h?"TDS: ग्राहक 10% काट सकता है; बिल पूरी राशि का बनाएँ और उनसे TDS प्रमाणपत्र (फ़ॉर्म 16A) माँगें।":"TDS: your client may deduct 10%; invoice the full amount and ask them for the TDS certificate (Form 16A)."}</p></div></div>

  <div id="mchase">${sec("📬 "+(h?"भुगतान पाने के ईमेल और वसूली की सीढ़ी":"Emails that get you paid, and the escalation ladder"), h?"टैप करें, कॉपी करें, नाम बदलें":"tap to copy, then fill in the brackets")}
  <div class="card"><ol class="small" style="margin:0 0 6px;padding-left:1.2em">${(h?["नियत तारीख़ पर विनम्र रिमाइंडर","7 दिन बाद: तारीख़ पूछें और देरी शुल्क याद दिलाएँ","15 दिन बाद: फ़ोन करें, लिखित में पुष्टि लें","30 दिन बाद: अंतिम सूचना","उद्यम में पंजीकृत हैं तो MSME समाधान पोर्टल पर शिकायत; फ़िल्म/टीवी लेखक SWA की विवाद निपटारा समिति से","आख़िर में: वकील से क़ानूनी नोटिस या उपभोक्ता/दीवानी अदालत"]:["Polite reminder on the due date","After 7 days: ask for a date and mention the late fee","After 15 days: call, then confirm in writing","After 30 days: final notice","If registered on Udyam, file on the MSME Samadhaan portal; film/TV writers can go to SWA's Dispute Settlement Committee","Last resort: a lawyer's legal notice, then civil court"]).map(x=>`<li style="margin:4px 0">${esc(x)}</li>`).join("")}</ol>
  <div class="row"><a class="btn sm" href="https://samadhaan.msme.gov.in/" target="_blank" rel="noopener">MSME Samadhaan ↗</a><a class="btn sm" href="https://udyamregistration.gov.in/" target="_blank" rel="noopener">${h?"उद्यम पंजीकरण":"Udyam registration"} ↗</a><a class="btn sm" href="https://www.swaindia.org/" target="_blank" rel="noopener">SWA ↗</a></div></div>
  <div class="grid auto" style="margin-top:10px">${M.scripts.map((x,i)=>{const t=h?x.hi:x.en;return `<div class="card"><h3 style="margin-top:0">${esc(t[0])}</h3><p class="small" style="white-space:pre-wrap">${esc(t[1])}</p><button class="btn sm" data-copy="${i}">📋 ${h?"कॉपी":"Copy"}</button></div>`;}).join("")}</div></div>

  <div id="mtax">${sec("🏛️ "+(h?"भारत में टैक्स की बुनियादी बातें (2026)":"India tax basics (2026)"), h?"सामान्य जानकारी, टैक्स सलाह नहीं":"general information, not tax advice")}
  <div class="grid g2">${M.tax[S.lang==="hi"?"hi":"en"].map(([t,d])=>`<div class="card"><h3 style="margin-top:0">${esc(t)}</h3><p class="small" style="margin:0">${esc(d)}</p></div>`).join("")}</div>
  <p class="tiny muted">${h?"आयकर अधिनियम, 2025 1 अप्रैल 2026 से लागू है और धारा संख्याएँ बदल गई हैं। नियम हर बजट में बदलते हैं; किसी CA से पुष्टि करें।":"The Income-tax Act, 2025 applies from 1 April 2026, and section numbers have changed. Rules change every budget; confirm with a CA."} <a href="https://www.incometax.gov.in/" target="_blank" rel="noopener">incometax.gov.in ↗</a> · <a href="https://www.gst.gov.in/" target="_blank" rel="noopener">gst.gov.in ↗</a></p></div>

  <div id="mwhere">${sec("🔎 "+(h?"भुगतान वाला काम कहाँ मिलता है":"Where paid work comes from"))}
  <div class="grid auto">${M.where.map(w=>`<a class="card click" href="${esc(w[3])}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><b>${esc(h?w[1]:w[0])} ↗</b><div class="small muted">${esc(w[2])}</div></a>`).join("")}</div>
  <div class="lens gl" style="margin-top:10px"><b>${h?"पहले 5 ग्राहकों का रास्ता":"The first-5-clients plan"}</b>${h?"1) एक ख़ास क्षेत्र चुनें (जैसे स्थानीय रेस्तराँ, एडटेक, रियल एस्टेट)। 2) 3 नमूने लिखें, भले ख़ुद के लिए। 3) हर हफ़्ते 10 व्यक्तिगत संदेश भेजें जिनमें उनके लिए एक ठोस सुधार सुझाया हो। 4) पहले ग्राहक से लिखित प्रशंसा और रेफ़रल माँगें। 5) हर तीसरे ग्राहक के बाद दर 10–20% बढ़ाएँ।":"1) Pick a niche (e.g. local restaurants, edtech, real estate). 2) Write 3 samples, even for yourself. 3) Send 10 personal messages a week, each suggesting one concrete improvement for them. 4) Ask your first client for a written testimonial and a referral. 5) Raise your rate 10–20% after every third client."}</div></div>

  <div id="mstory">${sec("🎬 "+(h?"पैसे और लेखकों की सच्ची कहानियाँ":"True stories about writers and money"))}
  <div class="grid g3">${M.stories.map(s=>`<div class="card"><h3 style="margin-top:0">${esc(h?s[1]:s[0])}</h3><p class="small">${esc(h?s[3]:s[2])}</p><div class="lens gl" style="margin:0"><b>${h?"सीख":"Takeaway"}</b>${esc(h?s[5]:s[4])}</div></div>`).join("")}</div></div>
  <p class="tiny muted" style="margin-top:14px">${h?"दरें अनुमानित हैं। क़ानूनी और टैक्स बिंदु सामान्य जानकारी हैं, सलाह नहीं; SWA, वकील या CA से पुष्टि करें।":"Rates are approximate. Legal and tax points are general information, not advice; confirm with SWA, a lawyer or a CA."}</p>`;
};
AFTER.money = () => {
  const v = S.money, h = HI, inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
  $$("[data-jump]").forEach(b => b.onclick = () => { const el = $("#"+b.dataset.jump); if (el) el.scrollIntoView({behavior:"smooth"}); });
  const calc = () => { const nn = id => Math.max(0, +$("#"+id).value||0);
    v.inc=nn("cInc"); v.cost=nn("cCost"); v.hrs=nn("cHrs"); v.phrs=nn("pHrs"); v.pbuf=nn("pBuf");
    if (!v.hrs) { $("#cOut").innerHTML = h?"<b>पहले हफ़्ते में काम के घंटे भरें (0 से ज़्यादा)।</b>":"<b>Enter your working hours per week (more than 0).</b>"; $("#pOut").innerHTML=""; save(); return; }
    const rate = (v.inc + v.cost) / (v.hrs * 4.3);
    $("#cOut").innerHTML = `<b>${h?"आपकी न्यूनतम घंटे की दर":"Your minimum hourly rate"}: ${inr(rate)}</b>${h?`दिन (6 घंटे): ${inr(rate*6)} · इससे कम पर काम न लें; विदेशी ग्राहकों को ज़्यादा बताएँ।`:`Day (6 hours): ${inr(rate*6)} · don't go below this; quote higher to international clients.`}`;
    const q = rate * v.phrs * (1 + v.pbuf/100) * +$("#pUse").value;
    $("#pOut").innerHTML = `<b>${h?"सुझाया दाम":"Suggested quote"}: ${inr(Math.ceil(q/500)*500)}</b>${h?`50% अग्रिम: ${inr(Math.ceil(q/500)*250)}। राउंड नंबर बताएँ और संशोधन दौर लिखें।`:`50% advance: ${inr(Math.ceil(q/500)*250)}. Quote a round number and state the revision rounds.`}`;
    save(); };
  ["#cInc","#cCost","#cHrs","#pHrs","#pBuf","#pUse"].forEach(id => $(id).addEventListener("input", calc)); calc();
  const items = () => $("#iItems").value.split("\n").map(l=>l.split("|")).filter(p=>p.length>1&&p[0].trim()).map(p=>[p[0].trim(), +p[1].replace(/[^\d.]/g,"")||0]);
  const totals = () => { const sub = items().reduce((a,i)=>a+i[1],0), g=$("#iGst").value, tax = (g==="c"||g==="i") ? sub*0.18 : 0; return {sub, g, tax, tot: sub+tax}; };
  const keep = () => { Object.assign(v, {me:$("#iMe").value, tax:$("#iTax").value, cl:$("#iCl").value, no:$("#iNo").value, pay:$("#iPay").value, gst:$("#iGst").value, items:$("#iItems").value});
    const t = totals(); $("#iTot").textContent = (h?"कुल: ":"Total: ") + inr(t.tot); save(); };
  ["#iMe","#iTax","#iCl","#iNo","#iPay","#iGst","#iItems"].forEach(id => $(id).addEventListener("input", keep)); keep();
  $("#iPrint").onclick = () => { keep(); const t = totals(), it = items();
    const rows = it.map(i=>`<tr><td>${esc(i[0])}</td><td style="text-align:right">${inr(i[1])}</td></tr>`).join("")
      + (t.g==="c" ? `<tr><td>CGST 9%</td><td style="text-align:right">${inr(t.tax/2)}</td></tr><tr><td>SGST 9%</td><td style="text-align:right">${inr(t.tax/2)}</td></tr>` : t.g==="i" ? `<tr><td>IGST 18%</td><td style="text-align:right">${inr(t.tax)}</td></tr>` : "");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(v.no)}</title><style>body{font-family:Georgia,serif;color:#0B1430;max-width:720px;margin:40px auto;padding:0 24px}h1{color:#0B1430;border-bottom:3px solid #F0A93B;padding-bottom:8px}table{width:100%;border-collapse:collapse;margin:20px 0}td,th{padding:8px;border-bottom:1px solid #ddd;text-align:left}.tot td{font-weight:bold;border-top:2px solid #0B1430}.muted{color:#666;font-size:.85em}</style></head><body>
      <h1>${h?"बिल / INVOICE":"INVOICE"}</h1><p><b>${esc(v.me||"")}</b><br><span class="muted">${esc(v.tax||"")}</span></p>
      <p>${h?"बिल क्रमांक":"Invoice no."}: <b>${esc(v.no)}</b> · ${h?"तारीख़":"Date"}: ${new Date().toLocaleDateString("en-IN")}</p><p>${h?"ग्राहक":"Bill to"}: <b>${esc(v.cl||"")}</b></p>
      <table><tr><th>${h?"विवरण":"Description"}</th><th style="text-align:right">${h?"राशि":"Amount"}</th></tr>${rows}<tr class="tot"><td>${h?"कुल":"Total"}</td><td style="text-align:right">${inr(t.tot)}</td></tr></table>
      ${t.g==="x"?`<p class="muted">${h?"सेवाओं का निर्यात, LUT के तहत बिना IGST भुगतान।":"Export of services under LUT without payment of IGST."}</p>`:""}
      <p>${h?"भुगतान विवरण":"Payment details"}: ${esc(v.pay||"")}</p><p class="muted">${h?"कृपया 15 दिनों में भुगतान करें। धन्यवाद!":"Payment due within 15 days. Thank you!"}</p></body></html>`;
    const w = window.open("", "_blank"); if (!w) return toast(h?"पॉप-अप की अनुमति दें":"Allow pop-ups to print"); w.document.write(html); w.document.close(); w.focus(); setTimeout(()=>w.print(), 300);
    addXP(5, h?"बिल बनाया":"Invoice made"); };
  $$("[data-copy]").forEach(b => b.onclick = () => { const x = KK.money.scripts[+b.dataset.copy], t = (h?x.hi:x.en)[1];
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(()=>toast(h?"कॉपी हो गया":"Copied"), ()=>{ prompt(h?"कॉपी करें:":"Copy this:", t); }); });
};

/* ---- grow: conferences, lectures & podcasts ---- */
let TF = {g:"", c:""};
VIEWS.talks = () => `
  <h1>${ICO("talks","🎙️")} ${HI?"सम्मेलन, व्याख्यान और पॉडकास्ट":"Conferences, Lectures & Podcasts"}</h1><p class="muted">${HI?"SWA इंडिया के आयोजन, भारतीय और विश्व साहित्य महोत्सव, पटकथा-लेखन व्याख्यान, नोबेल व्याख्यान, लेखकों के वीडियो साक्षात्कार और लेखन पर मुफ़्त पॉडकास्ट — सबके लिंक के साथ।":"SWA India events, Indian and world literary festivals, screenwriting lectures, Nobel lectures, video interviews with writers, and free podcasts on writing, each with a link."}</p>
  <div class="tabs" id="tg" style="margin-top:12px"><button data-g="" class="${TF.g?"":"on"}">${HI?"सभी":"All"}</button>${Object.entries(KK.talkGroups).map(([k,c])=>`<button data-g="${k}" class="${TF.g===k?"on":""}">${c.i} ${esc(c[S.lang]||c.en)}</button>`).join("")}</div>
  <label class="small" style="cursor:pointer;color:var(--ink)"><input type="checkbox" id="tfree" ${TF.c?"checked":""}> Free only</label>
  <div id="tres"></div><p class="tiny muted">Event dates, prices and online availability change every year; check each site before you plan.</p>`;
AFTER.talks = () => {
  const run = () => { TF.c = $("#tfree").checked ? "free" : "";
    $("#tres").innerHTML = Object.entries(KK.talkGroups).filter(([k])=>!TF.g||TF.g===k).map(([k,c])=>{
      const items = KK.talks.filter(t=>t.g===k && (!TF.c||t.c===TF.c)); if (!items.length) return "";
      return `<div class="section-title"><h2>${c.i} ${esc(c[S.lang]||c.en)}</h2><span class="tiny muted">${items.length}</span></div>
      <div class="grid auto">${items.map(t=>`<div class="card"><span class="chip ${t.c}">${t.c==="free"?"Free":"Paid"}</span><h3 style="margin:8px 0 2px">${esc(t.n)}</h3><p class="small" style="margin:6px 0">${esc(t[S.lang]||t.en)}</p><a class="btn sm" href="${esc(t.u)}" target="_blank" rel="noopener">Visit ↗</a></div>`).join("")}</div>`; }).join(""); };
  $("#tfree").onchange = run;
  $$("#tg button").forEach(b => b.onclick = () => { TF.g=b.dataset.g; $$("#tg button").forEach(x=>x.classList.toggle("on",x===b)); run(); });
  run();
};

/* ---------------- living logo: the story opens with every action ---------------- */
/* ---- Sound & touch feedback: the signature tune (audio/*.mp3), its notes as tap sounds and its soft phrases under page turns (audio/kqd-sfx.mp3),
   plus soft effects made in the browser, tuned to the theme's key (C mixolydian).
   Opening music, sound effects, the page-turn melody and vibration each have their own switch in Settings. ---- */
const FX = () => { /* fills gaps too: old saved state or a backup may have no fx, or only part of it */
  const f = (S.fx && typeof S.fx === "object") ? S.fx : (S.fx = {});
  if (typeof f.sound !== "boolean") f.sound = true; if (typeof f.haptic !== "boolean") f.haptic = true; if (!(f.vol > 0 && f.vol <= 1)) f.vol = 0.5;
  if (typeof f.music !== "boolean") f.music = f.sound; /* the old "soft sounds" switch also covered the logo opening: someone who turned it off keeps a silent opening */
  if (typeof f.melody !== "boolean") f.melody = true; /* soft melody under page turns: on unless switched off */
  return f; };
FX();
let AC = null;
const EFX = 0.7; /* every synth effect sits a little under the music */
function ac(){ if (!FX().sound) return null; try { AC = AC || new (window.AudioContext||window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch(e){ return null; } return AC; }
function tone(f, t0, dur, type, g, f2){ const c = ac(); if (!c || c.state !== "running") return; const o = c.createOscillator(), v = c.createGain(), t = c.currentTime + t0;
  o.type = type||"sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t+dur);
  const peak = (g||0.12) * FX().vol * EFX; v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(peak, t+0.012); v.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  o.connect(v).connect(c.destination); o.start(t); o.stop(t+dur+0.02); }
function rustle(t0, dur, g){ const c = ac(); if (!c || c.state !== "running") return; const n = Math.floor(c.sampleRate*dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i=0;i<n;i++) d[i] = (Math.random()*2-1) * Math.pow(1-i/n, 2);
  const src = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(), t = c.currentTime + t0; src.buffer = b; f.type = "bandpass"; f.frequency.value = 2600; f.Q.value = 0.7;
  v.gain.value = (g||0.08) * FX().vol * EFX; src.connect(f).connect(v).connect(c.destination); src.start(t); }
function flip(t0, dur, g){ const c = ac(); if (!c || c.state !== "running") return; const n = Math.floor(c.sampleRate*dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i=0;i<n;i++) { const u = i/n; d[i] = (Math.random()*2-1) * Math.sin(Math.PI*u) * (0.6 + 0.4*Math.sin(u*38)); }  /* papery flutter */
  const src = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(), t = c.currentTime + t0; src.buffer = b;
  f.type = "bandpass"; f.Q.value = 0.9; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(4200, t + dur*0.55); f.frequency.exponentialRampToValueAtTime(1500, t + dur);
  v.gain.value = (g||0.07) * FX().vol * EFX; src.connect(f).connect(v).connect(c.destination); src.start(t); }
function buzz(p){ if (FX().haptic && navigator.vibrate) try { navigator.vibrate(p); } catch(e){} }
/* warm, soft note: a sine with a faint octave above (like a small bell heard through paper) */
function note(f, t0, dur, g, f2){ tone(f, t0, dur, "sine", g, f2); tone(f*2, t0, dur*0.6, "sine", (g||0.05)*0.18, f2 && f2*2); }
/* notes of the theme's key, C mixolydian (C D E F G A B♭) */
const NT = {G3:196, Bb3:233.08, C4:261.63, D4:293.66, E4:329.63, F4:349.23, G4:392, A4:440, Bb4:466.16, C5:523.25, D5:587.33, E5:659.26, F5:698.46, G5:783.99, A5:880, Bb5:932.33, C6:1046.5, D6:1174.66};
const BEAT = 0.632; /* the theme's pulse, ~95 BPM */
const SFX = {
  tap:   () => { if (!tapNote()) note(NT.G5, 0, 0.11, 0.03, NT.C5); },                       /* the next note of our tune; without the file, a soft G falling to C */
  page:  () => { flip(0, 0.32, 0.07); rustle(0.30, 0.08, 0.035); buzz(6); },                /* a page turning: swish, then the leaf settles */
  xp:    () => { note(NT.G5, 0, 0.18, 0.045); note(NT.C6, BEAT/4, 0.34, 0.04); buzz([10,40,14]); },  /* Sitara twinkles: G rising to high C */
  intro: () => { rustle(0, 0.45, 0.06); [NT.C4,NT.G4,NT.C5,NT.D5].forEach((f,i)=>note(f, 0.5+i*BEAT/2, 1.4, 0.04)); }, /* the book opens: C–G–C–D */
  level: () => { [NT.C5,NT.E5,NT.G5,NT.Bb5,NT.C6].forEach((f,i)=>note(f, i*BEAT/4, 0.9, 0.045)); buzz([20,60,20,60,40]); },
  ok:    () => { [NT.C5,NT.E5,NT.G5].forEach((f,i)=>note(f, i*0.06, 0.16+i*0.06, 0.04)); buzz(12); },  /* C–E–G, a small yes */
  no:    () => { note(NT.Bb4, 0, 0.16, 0.04); note(NT.G4, 0.11, 0.3, 0.035); buzz([30,50,30]); }       /* B♭ falling to G: gentle, not a buzzer */
};
/* ---- the tune's own notes: a small sound sprite (audio/kqd-sfx.mp3, decoded once on the first tap).
   SPRITE mirrors audio/kqd-sfx.json: taps = short note grains in melody order, phrases = soft melodic lines in melody order (seconds in the file). ---- */
const SPRITE = {"taps":[[0.3,0.38],[0.98,0.34],[1.62,0.36],[2.28,0.4],[2.98,0.36],[3.64,0.36],[4.3,0.36],[4.96,0.42]],"phrases":[[5.68,1.475],[7.455,1.76],[9.515,1.466],[11.281,1.608]]};
let sprBuf = null, sprLoad = null, tapIx = 0, phrIx = 0, phrNow = null, tapWait = 0, lastTurn = 0;
function loadSprite(){ if (sprLoad || !SPRITE.taps.length) return sprLoad; const c = ac(); if (!c) return null;
  const src = KQ_AUD.sfx;
  const bytes = src.startsWith("data:") ? Promise.resolve().then(() => { const b = atob(src.slice(src.indexOf(",")+1)), u = new Uint8Array(b.length); for (let i=0;i<b.length;i++) u[i] = b.charCodeAt(i); return u.buffer; })
    : fetch(src).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
  sprLoad = bytes.then(ab => new Promise((ok, no) => { const pr = c.decodeAudioData(ab, ok, no); if (pr && pr.then) pr.then(ok, no); }))
    .then(b => { sprBuf = b; return b; }, () => { sprLoad = null; return null; }); /* failed: the synth tap stays, and the next tap tries again */
  return sprLoad; }
/* play [start,dur] of the sprite; returns {src, g} */
function grain(seg, gain, fadeIn){ const c = ac(); if (!c || c.state !== "running" || !sprBuf || !seg) return null;
  const src = c.createBufferSource(), g = c.createGain(), t = c.currentTime + 0.005, peak = gain * FX().vol;
  src.buffer = sprBuf; src.playbackRate.value = 1 + (Math.random()*0.02 - 0.01);
  if (fadeIn) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + fadeIn); } else g.gain.setValueAtTime(peak, t);
  src.connect(g).connect(c.destination); src.start(t, seg[0], seg[1]); return {src, g}; }
function fadeGrain(n, s){ const c = AC; if (!n || !c) return; const t = c.currentTime;
  try { n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(Math.max(0.0001, n.g.gain.value), t); n.g.gain.linearRampToValueAtTime(0.0001, t + s); n.src.stop(t + s + 0.02); } catch(e){} }
/* every tap plays the next note of the tune (the whole melody, one tap at a time); false = not ready, use the synth tap */
function tapNote(){ if (!sprBuf) { loadSprite(); return false; } const c = ac(); if (!c || c.state !== "running") return false;
  const n = grain(SPRITE.taps[tapIx % SPRITE.taps.length], 0.35, 0); /* the sprite sits ~5 dB under the clips: this is ≈0.22 of a -20 LUFS note */ if (!n) return false; tapIx = (tapIx + 1) % SPRITE.taps.length; return true; }
/* a page turns: the next soft phrase of the tune plays under the paper sound; only one phrase at a time */
function stopPhrase(s){ if (phrNow) { fadeGrain(phrNow, s == null ? 0.15 : s); phrNow = null; } }
function pagePhrase(){ stopPhrase(0.15);
  if (!FX().sound || !FX().melody || document.hidden || $("#intro").classList.contains("on") || (AUD.theme && !AUD.theme.paused)) return;
  if (!sprBuf) { loadSprite(); return; }
  const n = grain(SPRITE.phrases[phrIx % SPRITE.phrases.length], 0.4, 0.1); /* ≈0.25 at -20 LUFS: low, under the paper sound */ if (!n) return;
  phrIx = (phrIx + 1) % SPRITE.phrases.length; phrNow = n; n.src.onended = () => { if (phrNow === n) phrNow = null; }; }
/* the tap sound waits a moment, so a tap that turns a page gets the page sound and its phrase, never a note on top */
function tapSound(){ clearTimeout(tapWait); tapWait = setTimeout(() => { if (Date.now() - lastTurn > 80) sfx("tap"); }, 40); }
/* ---- the signature tune. Files load only when they are needed; the single offline file carries the opening, sound logo and level-up only. ---- */
const KQ_AUD = {open:"audio/kqd-opening.mp3", mark:"audio/kqd-mark.mp3", level:"audio/kqd-levelup.mp3", close:"audio/kqd-close.mp3", theme:"audio/kqd-theme.mp3", sfx:"audio/kqd-sfx.mp3"};
const SINGLE_FILE = KQ_AUD.open.startsWith("data:"); /* build_offline.py turned the paths into data: URIs */
const AUD = {};
const mVol = () => Math.min(1, FX().vol * 0.75); /* the files are mastered at -20 LUFS; the default volume (0.5) plays them at about 0.38: soft, under the voice of the page */
function clip(k){ if (SINGLE_FILE && !KQ_AUD[k].startsWith("data:")) return null;
  let a = AUD[k]; if (a) return a;
  try { a = AUD[k] = new Audio(); a.preload = "auto"; a.dataset.clip = k; } catch(e) { return null; }
  const src = KQ_AUD[k];
  /* the openings are held in memory as a blob, so "tap for sound" can start the tune mid-way on any server (even one without byte ranges) */
  a._ready = ((k === "open" || k === "mark") && /^https?:$/.test(location.protocol) && window.fetch && window.URL && URL.createObjectURL)
    ? fetch(src).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { a.src = URL.createObjectURL(b); }, () => { a.src = src; })
    : Promise.resolve(a.src = src);
  return a; }
function fadeAudio(a, ms){ if (!a) return; clearInterval(a._f); if (a.paused) return; const v0 = a.volume, t0 = performance.now();
  a._f = setInterval(() => { const k = Math.min(1, (performance.now()-t0)/ms); try { a.volume = Math.max(0, v0*(1-k)); } catch(e){}
    if (k >= 1) { clearInterval(a._f); a.pause(); } }, 30); }
/* resolves with the element once it really plays; rejects (err.name "NotAllowedError" = the browser wants a tap first).
   play() is called in the same tick when the file is ready, so a tap still counts as the user's permission (Safari). */
function playClip(k, at){ const a = clip(k); if (!a || document.hidden) return Promise.reject(new Error("off"));
  const go = () => { if (document.hidden) throw new Error("off");
    if (k !== "theme") stopClip("theme", 300); stopPhrase(0.2);
    clearInterval(a._f); try { a.volume = mVol(k); } catch(e){}
    if (at != null) { try { a.currentTime = at; } catch(e){} if (a.readyState < 1) a.addEventListener("loadedmetadata", () => { if (Math.abs(a.currentTime - at) > 0.05) try { a.currentTime = at; } catch(e){} }, {once:true}); }
    const pr = a.play(); return (pr && pr.then) ? pr.then(() => a) : a; };
  return a.getAttribute("src") ? (async () => go())() : a._ready.then(go); }
function stopClip(k, ms){ const a = AUD[k]; if (a && !a.paused) { if (ms) fadeAudio(a, ms); else a.pause(); } }
function chime(k){ if (FX().sound) playClip(k, 0).catch(() => {}); }
const themeLbl = () => (AUD.theme && !AUD.theme.paused) ? "■ " + Lh("Stop our theme","हमारी धुन रोकें") : "♪ " + Lh("Play our theme","हमारी धुन सुनें");
const themeBtn = () => SINGLE_FILE ? "" : `<button class="btn sm" type="button" data-kqtheme aria-pressed="${!!(AUD.theme && !AUD.theme.paused)}">${themeLbl()}</button>`;
function themeSync(){ $$("[data-kqtheme]").forEach(b => { b.textContent = themeLbl(); b.setAttribute("aria-pressed", !!(AUD.theme && !AUD.theme.paused)); }); }
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-kqtheme]"); if (!b) return; e.preventDefault();
  if (AUD.theme && !AUD.theme.paused) { stopClip("theme", 300); setTimeout(themeSync, 340); return; }
  playClip("theme", 0).then(a => { a.onended = a.onpause = themeSync; themeSync(); }, () => {}); });
let introStop = null;
document.addEventListener("visibilitychange", () => { if (!document.hidden) return; /* never play music in a hidden tab */
  if (introStop) introStop(); Object.keys(AUD).forEach(k => stopClip(k)); stopPhrase(0.05); clearTimeout(tapWait); themeSync(); });
/* a page of the book turning: a paper leaf lifts from the right edge and swings over the spine (left) */
function pageTurn(v){
  if (REDUCED) return;
  v.classList.remove("turn"); void v.offsetWidth; v.classList.add("turn");
  const r = v.getBoundingClientRect(), top = Math.max(r.top, 0), h = Math.min(innerHeight, r.bottom) - top;
  if (h < 80) return;
  $$(".kq-leaf").forEach(x => x.remove());
  const leaf = document.createElement("div"); leaf.className = "kq-leaf"; leaf.setAttribute("aria-hidden", "true");
  Object.assign(leaf.style, {left: r.left + "px", top: top + "px", width: r.width + "px", height: h + "px"});
  leaf.innerHTML = '<i class="kq-leaf-face"></i><i class="kq-leaf-shade"></i>';
  document.body.append(leaf);
  setTimeout(() => leaf.remove(), 760);
}
function sfx(k){ try { SFX[k] && SFX[k](); } catch(e){} }
/* browsers only allow sound after the first tap or key: unlock then */
["pointerdown","keydown"].forEach(ev => document.addEventListener(ev, () => { if (FX().sound) { ac(); loadSprite(); } }, {once:true, passive:true}));
const REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const OPENINGS = [
 ["Call me Ishmael.","Herman Melville, Moby-Dick (1851)"],
 ["It was the best of times, it was the worst of times…","Charles Dickens, A Tale of Two Cities (1859)"],
 ["Marley was dead: to begin with.","Charles Dickens, A Christmas Carol (1843)"],
 ["All happy families are alike; each unhappy family is unhappy in its own way.","Leo Tolstoy, Anna Karenina (1878)"],
 ["It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.","Jane Austen, Pride and Prejudice (1813)"],
 ["As Gregor Samsa awoke one morning from uneasy dreams he found himself transformed in his bed into a gigantic insect.","Franz Kafka, The Metamorphosis (1915)"],
 ["Mrs Dalloway said she would buy the flowers herself.","Virginia Woolf, Mrs Dalloway (1925)"],
 ["रमज़ान के पूरे तीस रोज़ों के बाद ईद आयी है।","प्रेमचंद, ईदगाह"],
 ["हल्कू ने आकर स्त्री से कहा — सहना आया है। लाओ, जो रुपये रखे हैं, उसे दे दूँ।","प्रेमचंद, पूस की रात"],
 ["किसी ज़माने में…","हर क़िस्सागो, हर ज़माने में"],
 ["Once upon a time…","Every storyteller, everywhere"]
];
const tod = () => { const h = new Date().getHours(); return h>=5&&h<8 ? "tod-dawn" : h>=8&&h<17 ? "tod-day" : h>=17&&h<19 ? "tod-dusk" : "tod-night"; };
function emblemNow(cls){ return KK.emblem({stars: Math.min(KK.emblemStars, 2 + (S.streak.count||0)), cls}); }
/* The opening is cued by the signature tune (a calm piece, ~92 BPM, key C). Cue times are seconds of music:
   kqd-opening.mp3 (first ever opening, and once a week, 6.41 s): the first hit 0.12 (the picture rises), ~95 BPM slowing after the lift, no drums: the stars follow
   the main beats (onsets 0.80 … 5.53), the gold light the clearest accents (0.12 hit, 1.27, 2.22, 3.35 lift); the music lifts at 3.35 (name, subtitle), fades from 5.6. kqd-mark.mp3 (2.84 s sound logo for other sessions) = the opening's first 2.84 s, same times.
   kqd-levelup.mp3 = 3.32–5.52 s of the opening (its lift): times there are the opening's minus 3.32.
   beats: each beat lights the next star and makes the lit ones twinkle. flash: a soft gold light over the nib (≥0.6 s apart: gentle, never a strobe).
   While the music plays, the clock IS the music's currentTime, so a slow phone never drifts; with sound off or blocked the same cues run on a timer. */
const CUTS = {
  full:  {clip:"open",  book:0, arrive:0.12, nib:1.27, name:3.35, sub:3.68, typeEnd:5.0, close:5.53, fade:0.75,
          beats:[0.80,1.27,1.91,2.55,3.35,3.68,4.19,4.82,5.53], flash:[0.12,1.27,2.22,3.35]},
  short: {clip:"mark",  book:0, arrive:0.12, nib:1.27, name:0.80, sub:1.59, typeEnd:2.0, close:2.26, fade:0.55,
          beats:[0.31,0.80,1.27,1.91,2.22], flash:[0.12,1.27]},
  level: {clip:"level", book:0, arrive:0.03, nib:0.35, name:0.19, sub:0.86, typeEnd:1.6, close:2.2, fade:0.5,
          beats:[0.19,0.86,1.48,1.92], flash:[0.03,1.25]}
};
function introClock(){ let mode = "timer", base = 0, bw = performance.now(), a = null, last = -1, lw = 0;
  const c = { now(){ const w = performance.now();
      if (mode === "audio") { const t = a.currentTime;
        if (t !== last) { last = t; lw = w; } if (!a.paused && !a.ended && w - lw < 700) return t;
        mode = "timer"; base = t; bw = w; } /* the music stalled or stopped: carry on with timers */
      return base + (w - bw)/1000; },
    follow(el){ const t = c.now(); a = el; if (t - a.currentTime > 0.25) try { a.currentTime = t; } catch(e){} mode = "audio"; last = -1; lw = performance.now(); } };
  return c; }
function showIntro(opt){
  opt = opt || {};
  const cut = opt.levelUp ? CUTS.level : (opt.cut || CUTS.full);
  const musicOn = (opt.levelUp ? FX().sound : FX().music) && !document.hidden;
  if (REDUCED && !opt.force) { if (musicOn) playClip(cut.clip, 0).catch(() => {}); return; } /* no animation; the tune may still play */
  const el = $("#intro"), tok = el._tok = {};
  const once = opt.line || (IH ? "किसी ज़माने में…" : "Once upon a time…");
  el.innerHTML = `<div class="box">${emblemNow("intro")}<div class="kq-name">Kagaz Qalam Dawaat</div>
    <div class="kq-sub"${IH?' lang="hi"':""}>${IH?"काग़ज़ · क़लम · दवात":"WRITING TECHNIQUES PLATFORM"}</div>
    ${opt.levelUp?`<div class="lvl-up">${esc(opt.levelUp)}</div>`:""}<div class="kq-once"></div></div><button type="button" class="kq-snd" hidden>♪ ${IH?"आवाज़ के लिए टैप करें":"Tap for sound"}</button><div class="kq-skip">${IH?"छोड़ने के लिए टैप करें":"tap to skip"}</div>`;
  $(".kq-emblem", el).insertAdjacentHTML("beforeend", '<i class="kq-ink"></i><i class="kq-flash"></i>');
  el.className = "on wait";
  const a = musicOn ? clip(cut.clip) : null; /* made now, so the file loads while the picture decodes */
  const o = $(".kq-once", el), hint = $(".kq-snd", el), stars = $$(".kq-sp", el);
  const cues = [[cut.book,"p-book"],[cut.arrive,"p-arrive"],[cut.nib,"p-nib"],[cut.name,"p-name"],[cut.sub,"p-sub"]].map(([t,c]) => [t, () => el.classList.add(c)]);
  /* stars on the beat: each beat lights the next star(s) (all of them by the last beat) and the stars already lit twinkle with it */
  const per = Math.max(1, Math.ceil(stars.length / cut.beats.length)); let lit = 0;
  cut.beats.forEach((t, i) => cues.push([t, () => { el.dataset.beat = i + 1;
    stars.slice(0, lit).forEach(s => { s.dataset.tw = (+s.dataset.tw || 0) + 1; if (!REDUCED && s.animate) s.animate([{opacity:.9, transform:"scale(1)"},{opacity:1, transform:"scale(2.1)", offset:.3},{opacity:.9, transform:"scale(1)"}], {duration:420, easing:"ease-out"}); });
    stars.slice(lit, lit + per).forEach(s => s.classList.add("on")); lit = Math.min(stars.length, lit + per); }]));
  /* soft gold light over the nib on the strongest notes (~260 ms each) */
  cut.flash.forEach(t => cues.push([t, () => { if (el.classList.contains("fl")) { el.classList.remove("fl"); void el.offsetWidth; } el.classList.add("fl"); el.dataset.flash = (+el.dataset.flash || 0) + 1;
    clearTimeout(el._fl); el._fl = setTimeout(() => el.classList.remove("fl"), 280); }]));
  cues.push([cut.close, () => close(false)]); cues.sort((x, y) => x[0] - y[0]);
  el.style.setProperty("--out", (cut.fade || 0.5) + "s");
  const cps = Math.min(0.045, (cut.typeEnd - cut.sub)/Math.max(1, once.length));
  let clk = null, raf = 0, done = false, started = false, playing = false;
  const close = skipped => { if (done) return; done = true; introStop = null; cancelAnimationFrame(raf); clearTimeout(el._w); clearTimeout(el._cap);
    if (a && playing) { if (skipped) fadeAudio(a, 300); } else if (a) a.pause(); /* a natural end: the tune fades out by itself as the app appears */
    el.dataset.ended = clk ? clk.now().toFixed(2) : "0";
    if (skipped) el.style.setProperty("--out", ".5s"); el.classList.add("out"); el.onclick = null; document.removeEventListener("keydown", onKey);
    setTimeout(() => { if (el._tok !== tok) return; el.className = ""; el.innerHTML = ""; el.removeAttribute("data-beat"); el.removeAttribute("data-flash"); const f = afterIntro; afterIntro = null; if (f) f(); }, (skipped ? 0.5 : (cut.fade || 0.5))*1000); };
  const onKey = () => close(true);
  el.onclick = () => close(true); document.addEventListener("keydown", onKey, {once:true}); introStop = () => close(true);
  const tick = () => { if (done) return; const t = clk.now();
    while (cues.length && cues[0][0] <= t) { cues.shift()[1](); if (done) return; }
    if (t >= cut.sub) { const k = Math.min(once.length, Math.floor((t - cut.sub)/cps) + 1); if (o.textContent.length !== k) o.textContent = once.slice(0, k); }
    raf = requestAnimationFrame(tick); };
  const music = at => playClip(cut.clip, at).then(x => { if (done) { x.pause(); return; } playing = true; hint.hidden = true; if (!clk) clk = introClock(); clk.follow(x); run(); });
  /* the story starts on the music's first frame (or at once when there is no music, or after 0.6 s if the file is slow to arrive) */
  const run = () => { if (ticking || done) return; ticking = true; el.classList.remove("wait"); clk = clk || introClock();
    el._cap = setTimeout(() => close(false), (cut.close + 3)*1000); tick(); }; /* safety net if frames stop */
  let ticking = false;
  /* hold the story until the picture has arrived, so the rise is never played on an empty frame (slow first visits) */
  const start = () => { if (started || done || el._tok !== tok) return; started = true;
    if (!a) return run();
    setTimeout(run, 600);
    music(0).catch(err => { if (done) return; run();
      if (err && err.name === "NotAllowedError") { /* the browser wants a tap before any sound: offer it, never wait for it */
        hint.hidden = false; hint.onclick = e => { e.stopPropagation(); hint.hidden = true; ac(); music(clk.now()).catch(() => {}); }; }
      else if (opt.levelUp) sfx("level"); }); };
  const img = $(".kq-emblem img", el);
  if (img && !img.complete && img.decode) img.decode().then(start, start); else start();
  el._w = setTimeout(start, 2500);
}
let afterIntro = null;
let lastPt = null, lastDrop = 0, lastScroll = 0;
function inkDrop(x, y){
  if (REDUCED) return;
  const d = document.createElement("i"); d.className = "kq-drop"; d.style.left = x+"px"; d.style.top = y+"px";
  const r = document.createElement("i"); r.className = "kq-ripple"; r.style.left = x+"px"; r.style.top = (y+6)+"px";
  document.body.append(d, r); setTimeout(()=>{ d.remove(); r.remove(); }, 900);
  const ic = $(".brand .kq-icon"); if (ic) ic.animate([{transform:"none"},{transform:"translateY(3px) rotate(-6deg)"},{transform:"none"}], {duration:420, easing:"ease-out"});
  $$(".kq-emblem:not(.play)").forEach(e => { e.classList.remove("dip"); void e.getBoundingClientRect(); e.classList.add("dip"); });
}
document.addEventListener("pointerdown", e => {
  lastPt = [e.clientX, e.clientY];
  if (!e.target.closest("a,button,.card.click,summary,label,input[type=checkbox],.opt")) return;
  const now = Date.now(); if (now - lastDrop < 140) return; lastDrop = now; buzz(8); inkDrop(e.clientX, e.clientY);
}, {passive:true});
const TAPPY = "a,button,.card.click,summary,label,input[type=checkbox],.opt";
/* the note plays on click (also from the keyboard), after the element's own handler: a link or button that turns the page gets the page sound instead */
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest(TAPPY); if (!t || $("#intro").classList.contains("on")) return;
  const a = t.closest("a[href]"), h = a && a.getAttribute("href");
  if (h && h.startsWith("#") && !a.target) { const b = (h.replace(/^#\/?/,"").split("?")[0] || "home"); if (b !== go._last) return; }
  if ((route().split("?")[0]) !== go._last) return; /* the handler already moved to another page */
  tapSound(); /* a label and its checkbox both send a click: the short wait in tapSound keeps it to one note */
});
function spark(){
  if (REDUCED) return;
  const tgt = [$("#topXp"), $("#sideLvl")].find(t => t && t.offsetParent !== null && t.getBoundingClientRect().width); if (!tgt) return;
  const b = tgt.getBoundingClientRect(), from = lastPt || [innerWidth/2, innerHeight/2];
  const s = document.createElement("i"); s.className = "kq-spark"; document.body.append(s);
  const tx = b.left + b.width/2, ty = b.top + b.height/2, mx = (from[0]+tx)/2, my = Math.min(from[1], ty) - 80;
  s.animate([{left:from[0]+"px",top:from[1]+"px",transform:"scale(1)"},{left:mx+"px",top:my+"px",transform:"scale(1.6)"},{left:tx+"px",top:ty+"px",transform:"scale(.4)",opacity:.3}], {duration:800, easing:"cubic-bezier(.3,.1,.3,1)"}).onfinish = () => s.remove();
  setTimeout(() => $$(".kq-emblem:not(.play)").forEach(e => { e.classList.remove("flash"); void e.getBoundingClientRect(); e.classList.add("flash"); }), 650);
}
function openingScroll(){
  const now = Date.now(); if (REDUCED || now - lastScroll < 150000 || $("#modal").classList.contains("on")) return; lastScroll = now;
  const pool = HI ? OPENINGS : OPENINGS.filter(o => !/[\u0900-\u097F]/.test(o[0]));
  const [q, by] = pool[Math.floor(Math.random()*pool.length)];
  const el = document.createElement("div"); el.className = "kq-scroll";
  el.innerHTML = `<small>${HI?"आज की पहली पंक्ति":"A first line to open your day"}</small><q>${esc(q)}</q><span class="by">${esc(by)}</span>`;
  document.body.append(el); setTimeout(()=>el.remove(), 4300);
}
function onXP(before){
  sfx("xp"); spark();
  const after = level().cur;
  if (after[0] !== before[0]) setTimeout(() => showIntro({force:true, levelUp:`${before[1].split(" ")[0]} → ${after[1]}`, line: HI?"आपकी कहानी का नया अध्याय…":"A new chapter of your story…"}), 900);
  else setTimeout(openingScroll, 900);
}



/* ---------------- levelled, in-depth modules ---------------- */
const LVK = ["b","a","p"];
const lvName = k => `${KK.levelsMeta[k].i} ${KK.levelsMeta[k][HI?"hi":"en"]}`;
const L2 = a => (a && (HI ? (a[1] || a[0]) : a[0])) || "";
function lvDone(id, k){ const t=T[id], d=S.done[id]||[]; const ix=t.mods.map((m,i)=>m.lv===k?i:-1).filter(i=>i>=0); return [ix.filter(i=>d.includes(i)).length, ix.length]; }
function curLevel(id){ const s=sessionStorage.getItem("kq.lv."+id); if (s && LVK.includes(s)) return s; if (S.lvPick && S.lvPick[id]) { const [a,b]=lvDone(id,S.lvPick[id]); if (a<b) return S.lvPick[id]; }
  for (const k of LVK){ const [a,b]=lvDone(id,k); if (a<b) return k; } return "b"; }
const XK = {in:["🪔",HI?"भारत":"India","india"], gl:["🌍",HI?"विश्व":"Global","global"], lo:["🏘️",HI?"आपके आसपास":"Near you","local"]};
/* Language lens: per-track card + a small client-side analyser for the Writing Desk */
function lensCard(id){
  const P=(KK.lens||{})[id]; if(!P) return ""; const H=HI, pts=H?P[1]:P[0];
  return `<details class="card psychcard" style="margin-top:10px;border-color:#7aa2ff"><summary style="cursor:pointer"><b>🔤 ${H?"भाषा-दृष्टि: इस विधा में भाषा कैसे काम करती है":"Language lens: how language works in this form"}</b> <span class="tiny muted">${H?"भाषाविज्ञान पर आधारित":"linguistics-based"}</span></summary>
  <ul class="small" style="margin:8px 0 6px;padding-left:1.1em">${pts.map(p=>`<li style="margin:4px 0">${esc(p)}</li>`).join("")}</ul>
  ${id==="lang"?`<a class="btn sm" href="#/desk">${H?"राइटिंग डेस्क खोलें →":"Open the Writing Desk →"}</a>`:`<a class="btn sm" href="#/track/lang">${H?"भाषा-दृष्टि ट्रैक खोलें →":"Open the Language Lens track →"}</a>`}</details>`;
}
const LENS_FMT = {prose:[25,"Prose / story","गद्य / कहानी",230],dialogue:[12,"Screen dialogue","पर्दे के संवाद",150],audio:[16,"Radio / audio / voice-over","रेडियो / ऑडियो / वॉयस-ओवर",150],reel:[12,"Reel / short caption","रील / शॉर्ट कैप्शन",150],ad:[10,"Ad / copy","विज्ञापन / कॉपी",150],standup:[15,"Stand-up bit","स्टैंड-अप बिट",150],poetry:[12,"Poetry / lyrics","कविता / गीत",120]};
function lensPanel(){
  const H=HI;
  return `<div class="card"><h3>🔤 ${H?"भाषा-दृष्टि जाँच":"Language Lens check"}</h3>
   <p class="tiny muted">${H?"अपने ड्राफ़्ट की भाषा जाँचें: वाक्य की लंबाई, वाक्यों के अंत, दोहराए शब्द, नकार, हिंदी–अंग्रेज़ी मिश्रण और घिसे वाक्यांश। सब कुछ इसी डिवाइस पर होता है।":"Check your draft's language: sentence length, sentence endings, repeated words, negations, Hindi–English mix and stock phrases. Runs on this device only."}</p>
   <label class="tiny" for="lensFmt">${H?"रूप":"Format"}</label><select id="lensFmt">${Object.entries(LENS_FMT).map(([k,v])=>`<option value="${k}" ${k==="prose"?"selected":""}>${H?v[2]:v[1]}</option>`).join("")}</select>
   <button class="btn sm" id="lensGo" style="margin-top:8px">${H?"जाँचें":"Analyse my draft"}</button>
   <div id="lensOut" class="small" style="margin-top:8px"></div>
   <a class="tiny" href="#/track/lang">${H?"भाषा-दृष्टि ट्रैक में सीखें →":"Learn why in the Language Lens track →"}</a></div>`;
}
/* ---- Grammar check (Grammar Lens track): high-precision slips + word-origin meter. Runs on this device only. ---- */
function grammarPanel(){
  if (!KK.grammarData) return "";
  return `<div class="card"><h3>✒️ ${Lh("Grammar check","व्याकरण जाँच")}</h3>
   <p class="tiny muted">${Lh("Finds common slips in Hindi and English (आंख → आँख, 'revert back', 'discuss about'…) and shows where your Hindi words come from: tatsam, tadbhav, Urdu-Persian or English. Suggestions, not orders — a writer may break a rule on purpose.","हिंदी और अंग्रेज़ी की आम ग़लतियाँ ढूँढता है (आंख → आँख, 'revert back', 'discuss about'…) और दिखाता है कि आपके हिंदी शब्द कहाँ से आए: तत्सम, तद्भव, उर्दू-फ़ारसी या अंग्रेज़ी। ये सुझाव हैं, हुक्म नहीं — लेखक जान-बूझकर भी नियम तोड़ सकता है।")}</p>
   <button class="btn sm" id="gramGo" type="button">${Lh("Check grammar","व्याकरण जाँचें")}</button>
   <div id="gramOut" class="small" style="margin-top:8px" aria-live="polite"></div>
   <a class="tiny" href="#/track/grammar">${Lh("Learn why in the Grammar Lens track →","व्याकरण-दृष्टि ट्रैक में सीखें →")}</a></div>`;
}
let GORIG = null;
function grammarCheck(text){
  const G = KK.grammarData; if (!G) return "";
  if (!text.trim()) return `<span class="muted">${Lh("Write or paste something first.","पहले कुछ लिखें या चिपकाएँ।")}</span>`;
  const hits = [];
  const run = (rules, lang) => (rules||[]).forEach(r => { let re; try { re = new RegExp(r.find, r.flags || "g"); } catch(e){ return; }
    const seen = new Set(); let m, n = 0;
    while ((m = re.exec(text)) && n < 3) { if (m[0] === "" ) { re.lastIndex++; continue; } const w = m[0].trim(); if (!seen.has(w)) { seen.add(w); n++; } if (!re.global) break; }
    if (seen.size) hits.push({lang, found:[...seen], fix:r.fix, why:(r.why||[])[HI?1:0] || (r.why||[])[0] || "", style:!!r.style}); });
  run(G.hiErrors, "hi"); run(G.enErrors, "en");
  /* rules that share one explanation (e.g. all chandrabindu words) become one item */
  const grp = []; hits.forEach(h => { const g = grp.find(x => x.why && x.why === h.why && x.lang === h.lang); const pair = h.found.map(f => `${esc(f)} → <b style="color:var(--accent)">${esc(String(h.fix).replace(/…$/,""))}</b>`).join(", ");
    if (g) g.pairs.push(pair); else grp.push({lang:h.lang, why:h.why, style:h.style, pairs:[pair]}); });
  /* word-origin meter (Devanagari words only) */
  if (!GORIG) { GORIG = {}; (G.origins||[]).forEach(o => { if (o[0]&&o[0]!=="—") GORIG[o[0]] = ["tatsam", o]; if (o[1]&&o[1]!=="—") GORIG[o[1]] = ["tadbhav", o]; (o[2]||"").split("/").forEach(u => { u=u.trim(); if (u && u!=="—") GORIG[u] = ["urdu", o]; }); }); }
  const words = text.match(/[\u0900-\u097F]+/g) || [], cnt = {tatsam:0, tadbhav:0, urdu:0}, heavy = new Map();
  words.forEach(w => { const g = GORIG[w]; if (g) { cnt[g[0]]++; if (g[0]==="tatsam") { const alt = [g[1][1], g[1][2]].filter(x => x && x!=="—").join(" / "); if (alt) heavy.set(w, alt); } } });
  const en = (text.match(/[A-Za-z]{2,}/g)||[]).length, known = cnt.tatsam + cnt.tadbhav + cnt.urdu;
  const pct = k => known ? Math.round(100*cnt[k]/known) : 0;
  let html = "";
  html += grp.length ? `<b>${Lh(`${grp.length} thing${grp.length>1?"s":""} to look at`,`${grp.length} बातों पर नज़र डालें`)}</b><ul style="margin:6px 0 10px;padding-left:18px">${grp.map(h=>`<li style="margin-bottom:6px"><span class="chip">${h.lang==="hi"?"हिंदी":"English"}</span> ${h.pairs.join(" · ")}${h.style?` <span class="tiny muted">(${Lh("style note","शैली की बात")})</span>`:""}<div class="tiny muted">${esc(h.why)}</div></li>`).join("")}</ul>`
    : `<p>✅ ${Lh("No common slips found. Read it aloud once more — your ear is the best checker.","कोई आम ग़लती नहीं मिली। एक बार ज़ोर से पढ़ें — आपका कान सबसे अच्छा जाँचने वाला है।")}</p>`;
  if (words.length) {
    html += `<b>${Lh("Where your Hindi words come from","आपके हिंदी शब्द कहाँ से आए")}</b> <span class="tiny muted">(${Lh(`${known} of ${words.length} words recognised`,`${words.length} में से ${known} शब्द पहचाने गए`)}${en?Lh(`, plus ${en} English words`,`, साथ में ${en} अंग्रेज़ी शब्द`):""})</span>`;
    if (known && known < 8) html += `<p class="tiny muted">${Lh("Too few words recognised to show a fair mix yet — write a few more lines in Hindi.","अभी इतने कम शब्द पहचाने गए कि सही मिश्रण नहीं दिखा सकते — हिंदी में कुछ और पंक्तियाँ लिखें।")}</p>`;
    if (known >= 8) html += `<div style="display:flex;height:12px;border-radius:6px;overflow:hidden;margin:6px 0" aria-hidden="true"><i style="width:${pct("tatsam")}%;background:#b98a2f"></i><i style="width:${pct("tadbhav")}%;background:#3f8f7a"></i><i style="width:${pct("urdu")}%;background:#5b7bd5"></i></div>
      <div class="tiny">🟫 ${Lh("tatsam (Sanskrit, formal)","तत्सम (संस्कृत से, औपचारिक)")} ${pct("tatsam")}% · 🟩 ${Lh("everyday Hindi (mostly tadbhav)","रोज़मर्रा की हिंदी (ज़्यादातर तद्भव)")} ${pct("tadbhav")}% · 🟦 ${Lh("Urdu-Persian","उर्दू-फ़ारसी")} ${pct("urdu")}%</div>`;
    if (heavy.size) html += `<p class="tiny" style="margin-top:6px">${Lh("Formal (tatsam) words, with their tadbhav forms and Urdu-Persian words of the same meaning. Pick whichever suits your character and voice:","औपचारिक (तत्सम) शब्द, उनके तद्भव रूप और उसी अर्थ के उर्दू-फ़ारसी शब्द। जो आपके किरदार और आवाज़ पर जँचे, वही चुनें:")} ${[...heavy].slice(0,12).map(([a,b])=>`${esc(a)} → ${esc(b)}`).join(" · ")}</p>`;
  }
  return html;
}
function lensAnalyse(text, fmt){
  const H=HI, F=LENS_FMT[fmt]||LENS_FMT.prose, max=F[0];
  let t=(text||"").trim(); if (fmt==="dialogue") t=t.split("\n").filter(l=>!/^\s*(INT|EXT|INT\/EXT|I\/E)[\s.]/.test(l) && !/^\s*[A-Z][A-Z0-9 .'()-]{1,30}\s*$/.test(l) && !/^\s*\(.*\)\s*$/.test(l)).join("\n").trim();
  if(!t) return `<p class="muted">${H?"पहले डेस्क पर कुछ लिखें।":"Write something on the desk first."}</p>`;
  const words=t.match(/[\p{L}\p{M}\p{N}'’-]+/gu)||[];
  const sents=t.split(/(?<=[.!?।॥])\s+|\n{2,}|\n(?=[A-Z\u0900-\u097F"'(])/u).map(x=>x.trim()).filter(x=>/[\p{L}]/u.test(x));
  const wc=x=>(x.match(/[\p{L}\p{M}\p{N}'’-]+/gu)||[]).length;
  const lens=sents.map(wc), avg=lens.length?(lens.reduce((a,b)=>a+b,0)/lens.length):0, longN=lens.filter(n=>n>max).length;
  const longest=sents[lens.indexOf(Math.max(...lens))]||"";
  const dev=words.filter(w=>/[\u0900-\u097F]/.test(w)).length, lat=words.filter(w=>/[A-Za-z]/.test(w)).length;
  const STOP=new Set("the a an and or but of to in on at for with is are was were be been it this that he she they i you we my your his her their as by from not no so if then than there here have has had do did will would can could just very also है हैं था थे थी और का के की को में से पर ने भी तो कि यह वह एक नहीं ही हो कर रहा रही रहे गया गई लिए साथ जो अब मैं तुम आप हम वो ये".split(" "));
  const freq={}; words.forEach(w=>{const k=w.toLowerCase(); if(k.length>2&&!STOP.has(k)) freq[k]=(freq[k]||0)+1;});
  const reps=Object.entries(freq).filter(([,n])=>n>=3).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const neg=(t.match(/(?<![\p{L}\p{M}])(no|not|never|don't|doesn't|didn't|won't|can't|nothing|without|नहीं|मत|ना|न|बिना)(?![\p{L}\p{M}])/giu)||[]).length;
  const STOCK=["delve","tapestry","fast-paced world","unlock","showcase","underscore","testament to","elevate","seamless","leverage","in today's","navigate the","realm","embark","a journey of","game-changer","bustling","vibrant tapestry"];
  const stock=STOCK.filter(p=>t.toLowerCase().includes(p));
  const NOTPP=new Set("often seven eleven even open garden heaven kitchen children chicken women men ten then when hidden golden wooden sudden listen happen dozen token oxygen citizen screen green queen seen keen between red bed need speed indeed hundred shed weed seed feed breed greed sacred naked wicked kindred".split(" "));
  const passive=(t.match(/\b(was|were|is|are|been|being|be)\s+(\w+(ed|en)\b|\w+\s+by\b)/gi)||[]).filter(m=>{const w=m.split(/\s+/)[1].toLowerCase(); return !NOTPP.has(w);}).length;
  const ends=sents.slice(0,12).map(x=>{const w=x.match(/[\p{L}\p{M}\p{N}'’-]+/gu)||[]; return w[w.length-1]||"";});
  const mins=(words.length/F[3]);
  const li=(ok,msg)=>`<li style="margin:5px 0">${ok?"✅":"💡"} ${msg}</li>`;
  let out=`<ul style="padding-left:1em;margin:0">`;
  out+=li(true, H?`${words.length} शब्द · ${sents.length} वाक्य · बोलने/पढ़ने में ~${mins<1?Math.round(mins*60)+" सेकंड":mins.toFixed(1)+" मिनट"} (अनुमान)`:`${words.length} words · ${sents.length} sentences · ~${mins<1?Math.round(mins*60)+" sec":mins.toFixed(1)+" min"} to read/speak (approx.)`);
  out+=li(longN===0, H?`औसत वाक्य ${avg.toFixed(1)} शब्द। इस रूप के लिए ${max} शब्द से लंबे वाक्य: ${longN}.${longN?` सबसे लंबा: “${esc(longest.slice(0,80))}${longest.length>80?"…":""}”`:""}`:`Average sentence ${avg.toFixed(1)} words. Sentences over ${max} words for this format: ${longN}.${longN?` Longest: “${esc(longest.slice(0,80))}${longest.length>80?"…":""}”`:""}`);
  out+=li(true, (H?"वाक्यों के आख़िरी शब्द (अंत पर ज़ोर — क्या ये वही शब्द हैं जो याद रहने चाहिए?): ":`Sentence-final words${sents.length>12?" (first 12 sentences)":""} (end-focus — are these the words you want remembered?): `)+`<b>${ends.map(esc).join(" · ")}</b>`);
  out+=li(!reps.length, reps.length?(H?"बार-बार आए शब्द: ":"Repeated words: ")+reps.map(([w,n])=>`${esc(w)} ×${n}`).join(", ")+(H?" — जानबूझकर दोहराव (समानता) अच्छा है; अनजाने में हो तो बदलें।":" — deliberate repetition (parallelism) is fine; vary it if accidental."):(H?"कोई शब्द बहुत ज़्यादा नहीं दोहराया गया।":"No word is overused."));
  if(dev&&lat) out+=li(true, H?`हिंदी–अंग्रेज़ी मिश्रण: देवनागरी ${Math.round(dev*100/(dev+lat))}%, रोमन ${Math.round(lat*100/(dev+lat))}%. क्या हर बदलाव की वजह है? (मॉड्यूल 9)`:`Hindi–English mix: Devanagari ${Math.round(dev*100/(dev+lat))}%, Roman ${Math.round(lat*100/(dev+lat))}%. Is every switch motivated? (module 9)`);
  out+=li(neg<=2, H?`नकार: ${neg}. ${neg>2?"विज्ञापन और हुक में नकार पाठक के मन में वही तस्वीर बो सकता है जिससे बचना है (मॉड्यूल 12)।":""}`:`Negations: ${neg}. ${neg>2?"In ads and hooks, negations can plant the very picture you want to avoid (module 12).":""}`);
  if(lat>dev) out+=li(passive<=2, H?`संभावित कर्मवाच्य (अंग्रेज़ी): ${passive}. देखें कि कर्ता छिप तो नहीं रहा (मॉड्यूल 11)।`:`Possible passives (English): ${passive}. Check you aren't hiding who acts (module 11).`);
  out+=li(!stock.length, stock.length?(H?"घिसे/आम वाक्यांश मिले: ":"Stock phrases found: ")+stock.map(esc).join(", ")+(H?" — इन्हें ठोस ब्योरे से बदलें (मॉड्यूल 15)।":" — replace with specific detail (module 15)."):(H?"कोई आम घिसा वाक्यांश नहीं मिला।":"No common stock phrases found."));
  out+=`</ul><p class="tiny muted" style="margin:6px 0 0">${H?"यह सिर्फ़ एक सहायक जाँच है, नियम नहीं। अंग्रेज़ी पठनीयता स्कोर हिंदी पर ठीक काम नहीं करते, इसलिए यहाँ इस्तेमाल नहीं होते।":"A helper, not a rulebook. English readability scores don't work well for Hindi, so none are used here."}</p>`;
  return out;
}
function psychCard(id){
  const P=(KK.psych||{})[id]; if(!P) return ""; const H=HI, pts=H?P[1]:P[0];
  return `<details class="card psychcard" style="margin-top:14px;border-color:var(--gold,#F0A93B)"><summary style="cursor:pointer"><b>🧠 ${H?"पाठक मनोविज्ञान: इस विधा में जुड़ाव कैसे बनाएँ":"Reader psychology: how engagement works in this form"}</b> <span class="tiny muted">${H?"शोध पर आधारित":"research-based"}</span></summary>
  <ul class="small" style="margin:8px 0 6px;padding-left:1.1em">${pts.map(p=>`<li style="margin:4px 0">${esc(p)}</li>`).join("")}</ul>
  <a class="btn sm" href="#/guides?psych">${H?"पूरी मनोविज्ञान गाइड पढ़ें →":"Read the full psychology guide →"}</a></details>`;
}
function vModTrack(id){
  const t=T[id], M=t.mods, done=S.done[id]||[], lv=curLevel(id), H=HI;
  const meta = KK.levelsMeta[lv];
  const mins = M.filter(m=>m.lv===lv).reduce((a,m)=>a+m.m,0);
  return `
  <section class="thead" style="background:linear-gradient(120deg,${t.color},#0B1430 75%)"><div class="big">${ICO(t.id, t.icon)}</div>
    <div class="small" style="opacity:.85">${H?"लर्निंग ट्रैक · 3 स्तर":"LEARNING TRACK · 3 LEVELS"}</div><h1>${esc(t.name)}</h1><p style="max-width:640px;margin:.3em 0 0">${esc(t.tag)}</p>
    <div class="row" style="margin-top:14px"><div class="bar" style="width:220px;background:rgba(255,255,255,.25)"><i style="width:${trackPct(id)}%;background:#fff"></i></div><span class="small">${done.length}/${M.length} ${H?"मॉड्यूल":"modules"}</span>
    <a class="btn sm" style="margin-left:auto" href="#/tests?${id}">${H?"ट्रैक क्विज़ दें":"Take the track quiz"}</a></div>
  </section>
  <div class="lvtabs">${LVK.map(k=>{const [a,b]=lvDone(id,k); return `<button data-lv="${k}" class="${k===lv?"on":""}"><span class="lvi">${lvI(k)}</span><b>${KK.levelsMeta[k][H?"hi":"en"]}</b><span class="tiny">${a}/${b} ${H?"पूरे":"done"}</span><i style="width:${b?Math.round(a/b*100):0}%"></i></button>`;}).join("")}</div>
  <div class="card lvintro"><div><b>${lvNameI(lv)}</b> · <span class="small">${esc(meta.sub[H?"hi":"en"])}</span><div class="tiny muted">${M.filter(m=>m.lv===lv).length} ${H?"मॉड्यूल":"modules"} · ~${Math.round(mins/6)/10} ${H?"घंटे":"hours"} · ${H?"हर मॉड्यूल: सीखें → उदाहरण → सुधारें → लिखें → जाँचें → क्विज़ → और पढ़ें":"each module: learn → examples → fix it → write → self-check → quiz → go deeper"}</div></div>
   <button class="btn sm" id="lvcheck">🧭 ${H?"कहाँ से शुरू करूँ? 1 मिनट की जाँच":"Where should I start? 1-minute check"}</button></div>
  ${psychCard(id)}
  ${lensCard(id)}
  ${M.map((m,i)=>m.lv!==lv?"":modCard(id,m,i,done.includes(i))).join("")}`;
}
/* "Go deeper" labels in Hindi: in-app links take the Hindi name of the page they open; outside links keep the work's title and get Hindi notes */
const REF_TAGS = {"in this app":"इसी ऐप में","this app":"इसी ऐप में","free":"मुफ़्त","free, Hindi":"मुफ़्त, हिंदी","Hindi, free":"हिंदी, मुफ़्त","Hindi":"हिंदी","search":"खोज","overview":"परिचय","overview, search":"परिचय, खोज",
 "watch, availability varies":"देखें, उपलब्धता बदलती रहती है","search free copies":"मुफ़्त प्रतियाँ खोजें","free web app":"मुफ़्त वेब ऐप","read online":"ऑनलाइन पढ़ें","listen":"सुनें","read & listen":"पढ़ें और सुनें","official":"आधिकारिक","official page":"आधिकारिक पेज",
 "book":"किताब","guide":"गाइड","clips":"क्लिप","search for legal streaming":"क़ानूनी स्ट्रीमिंग खोजें","free resources":"मुफ़्त सामग्री","free articles":"मुफ़्त लेख","free translations":"मुफ़्त अनुवाद","free in many countries":"कई देशों में मुफ़्त",
 "read, English/Urdu":"पढ़ें, अंग्रेज़ी/उर्दू","recordings and text":"रिकॉर्डिंग और पाठ","membership fee":"सदस्यता शुल्क","online workshop":"ऑनलाइन वर्कशॉप","newsletters":"न्यूज़लेटर","publishing in India":"भारत में प्रकाशन","app listing":"ऐप का पेज","official PDF, 2025":"आधिकारिक PDF, 2025","PDF":"PDF","YouTube":"YouTube"};
function refLabel(r){
  const L = r[0]; if (!HI) return L;
  if (r[2].startsWith("#")) {
    const [rt, q] = r[2].replace(/^#\/?/,"").split("?"), tr = rt.startsWith("track/") && T[rt.slice(6)];
    const nav = NAV.flatMap(g => g[1]).find(x => x[0] === rt), gd = rt === "guides" && q && GUIDES().find(g => g.id === q);
    const name = tr ? tr.name : gd ? tx(gd).t : nav ? UIT(nav[2]) : null;
    if (name && /[\u0900-\u097F]/.test(name)) { const det = (L.split(/:\s*/)[1]||"").replace(/\s*\((in )?this app\)\s*$/,""), dh = det && UIT(det); return name + (dh && dh !== det ? ": " + dh : ""); }
  }
  return L.replace(/\s*\(([^()]*)\)\s*$/, (m, t) => REF_TAGS[t] ? ` (${REF_TAGS[t]})` : m).replace(/ — check availability$/, " — उपलब्धता देखें");
}
function t_modPos(id,i){ const M=T[id].mods, lv=M[i].lv, same=M.map((m,j)=>[m,j]).filter(([m])=>m.lv===lv); return (same.findIndex(([,j])=>j===i)+1)+"/"+same.length; }
function modCard(id,m,i,isDone){
  const H=HI, k=id+":"+i, swap=fixSwap(id,i,m), qp=qPerm(id,i,m), qo=H?m.q[3]:m.q[2];
  const opts = swap ? [[m.f[2],m.f[3],1],[m.f[0],m.f[1],0]] : [[m.f[0],m.f[1],0],[m.f[2],m.f[3],1]];
  const ck = (L2([m.c[0],m.c[1]])||[]);
  const ref = r => { const int=r[2].startsWith("#"); return `<li><span class="chip ${r[1]}">${r[1]==="free"?(H?"मुफ़्त":"Free"):(H?"सशुल्क":"Paid")}</span> <a href="${esc(r[2])}" ${int?"":'target="_blank" rel="noopener"'}>${esc(refLabel(r))}${int?"&nbsp;→":"&nbsp;↗"}</a></li>`; };
  return `<details class="lesson mod ${isDone?"done":""}" data-i="${i}">
   <summary><span class="num">${isDone?"✓":t_modPos(id,i).split("/")[0]}</span><div><span class="lvbadge lv-${m.lv}">${lvI(m.lv)} ${KK.levelsMeta[m.lv][H?"hi":"en"]} · ${H?"मॉड्यूल":"Module"} ${t_modPos(id,i)}</span><b>${esc(L2(m.t))}</b><div class="tiny muted">⏱ ${m.m} ${H?"मिनट":"min"} · ${esc(L2(m.w).slice(0,96))}…</div></div></summary>
   <div class="body">
    <p class="mwhy">🎯 ${esc(L2(m.w))}</p>
    <h4 class="mh">📘 ${H?"सीखें — हर क़दम के साथ असली रचना से उदाहरण":"Learn — each step with an example from a real work"}</h4><ol class="msteps">${L2(m.l).map((s,j)=>{const e=((KK.stepEx||{})[id]||[])[i]; const x=e&&e[j]; return `<li>${esc(s)}${x?`<div class="stepex"><span class="sxw">🎬 ${esc(H&&x[3]?x[3]:x[0])}</span>${esc(H?x[2]:x[1])}</div>`:""}</li>`;}).join("")}</ol>
    <h4 class="mh">👀 ${H?"उदाहरण देखें":"See it in action"}</h4>
    <div class="mex">${m.x.map(e=>{const K=XK[e[0]]; return `<div class="mexc ${K[2]}"><span class="chip ${K[2]}">${K[0]} ${K[1]}</span><b>${esc(H&&e[4]?e[4]:e[1])}</b><p>${esc(H?e[3]:e[2])}</p></div>`;}).join("")}</div>
    <h4 class="mh">🔧 ${H?"सुधारें: कौन-सा बेहतर है?":"Fix it: which version is stronger?"}</h4>
    <div class="mfix" data-fix="${k}">${opts.map((o,j)=>`<button class="mfo" data-good="${o[2]}"><span class="tiny">${j?"B":"A"}</span>${esc(H?o[1]:o[0])}</button>`).join("")}<p class="mfwhy" hidden>💡 ${esc(H?m.f[5]:m.f[4])}</p></div>
    <h4 class="mh">✏️ ${H?"ख़ुद लिखें":"Try it"}</h4><p class="small">${esc(L2(m.y))}</p>
    <textarea data-ex="${k}" class="write" placeholder="${H?"यहाँ लिखें — इसी डिवाइस पर अपने-आप सेव होता है।":"Write here — saved automatically on this device."}">${esc(S.ex[k]||"")}</textarea>
    <div class="tiny muted" data-wc="${k}"></div>
    <h4 class="mh">✅ ${H?"ख़ुद जाँचें":"Self-check"}</h4>
    <div class="mck">${ck.map((c,j)=>`<label><input type="checkbox" data-ck="ck:${k}:${j}" ${S.ticks["ck:"+k+":"+j]?"checked":""}> ${esc(c)}</label>`).join("")}</div>
    <h4 class="mh">🧠 ${H?"झटपट जाँच":"Quick check"}</h4>
    <div class="mq" data-mq="${k}"><p class="small"><b>${esc(H?m.q[1]:m.q[0])}</b></p>${qp.map(j=>`<button class="opt" data-qa="${j===m.q[4]?1:0}" data-oi="${j}">${esc(qo[j])}</button>`).join("")}</div>
    <h4 class="mh">📚 ${H?"और गहराई में":"Go deeper"}</h4><ul class="mref">${m.r.map(ref).join("")}</ul>
    <div class="row between" style="margin-top:12px"><span class="tiny muted">${H?"पूरा करने पर +20 XP":"+20 XP when complete"}</span>
     <button class="btn ${isDone?"":"pri"}" data-done="${i}">${isDone?(H?"पूरा ✓":"Completed ✓"):(H?"पूरा करें (+20 XP)":"Mark complete (+20 XP)")}</button></div>
    <p class="fbmod"><a class="tap" href="#/feedback" data-fbfrom="#/track/${id}?m=${i}">💬 ${H?"यहाँ कुछ ग़लत या उलझा हुआ लगा? हमें बताइए":"Something wrong or confusing here? Tell us"}</a></p>
   </div></details>`;
}
function modAfter(id){
  $$("[data-lv]").forEach(b => b.onclick = () => { sessionStorage.setItem("kq.lv."+id, b.dataset.lv); if (/[?&]m=/.test(location.hash)) history.replaceState(null, "", "#/track/"+id); go(); }); /* drop ?m= or it would pull the old level back */
  $$(".mfix").forEach(box => $$(".mfo", box).forEach(b => b.onclick = () => {
    if (box.classList.contains("answered")) return; box.classList.add("answered");
    $$(".mfo", box).forEach(x => x.classList.add(x.dataset.good==="1"?"good":"weak"));
    $(".mfwhy", box).hidden = false;
    S.ticks["fixa:"+box.dataset.fix]=b.dataset.good; save();
    const k="fix:"+box.dataset.fix; if (b.dataset.good==="1" && !S.ticks[k]) { S.ticks[k]=true; addXP(5, HI?"सही चुना":"Spotted the stronger version"); } else if (b.dataset.good!=="1") toast(HI?"दूसरा वाला ज़्यादा मज़बूत है — कारण पढ़ें":"The other one is stronger — read why"); }));
  $$("[data-ck]").forEach(c => c.onchange = () => { S.ticks[c.dataset.ck] = c.checked; save(); });
  $$(".mq").forEach(box => $$(".opt", box).forEach(b => b.onclick = () => {
    if (box.classList.contains("answered")) return; box.classList.add("answered");
    $$(".opt", box).forEach(x => { if (x.dataset.qa==="1") x.classList.add("right"); });
    S.ticks["mqa:"+box.dataset.mq]=+b.dataset.oi; save(); /* the option's own index (older saves stored the same, from the unshuffled order) */
    sfx(b.dataset.qa==="1" ? "ok" : "no");
    if (b.dataset.qa==="1") { const k="mq:"+box.dataset.mq; if (!S.ticks[k]) { S.ticks[k]=true; addXP(5, HI?"सही जवाब":"Correct answer"); } }
    else { b.classList.add("wrong"); toast(HI?"ठीक है — सही जवाब हरे रंग में है":"Not quite — the right answer is in green"); } }));
  const lc = $("#lvcheck"); if (lc) lc.onclick = () => placement(id);
  // show answers given earlier
  $$(".mfix").forEach(box => { const a=S.ticks["fixa:"+box.dataset.fix]; if (a==null) return; box.classList.add("answered");
    $$(".mfo", box).forEach(x => x.classList.add(x.dataset.good==="1"?"good":"weak")); $(".mfwhy", box).hidden=false; });
  $$(".mq").forEach(box => { const a=S.ticks["mqa:"+box.dataset.mq]; if (a==null) return; box.classList.add("answered");
    $$(".opt", box).forEach(x => { if (x.dataset.qa==="1") x.classList.add("right"); else if (+x.dataset.oi===+a) x.classList.add("wrong"); }); });
}
const PLQ = [
 ["I have finished at least one complete piece in this form (a story, script or episode).","मैंने इस विधा में कम-से-कम एक रचना पूरी की है (कहानी, पटकथा या एपिसोड)।"],
 ["I can explain structure terms like inciting incident, midpoint or climax.","मैं प्रेरक घटना, मध्य-बिंदु या चरम जैसे ढाँचे के शब्द समझा सकता/सकती हूँ।"],
 ["I have revised a draft using feedback from other readers.","मैंने दूसरे पाठकों के फ़ीडबैक से ड्राफ़्ट सुधारा है।"],
 ["I have submitted, pitched or published my writing somewhere.","मैंने अपना लेखन कहीं भेजा, पिच या प्रकाशित किया है।"],
 ["I want to earn from this form within the next year.","मैं अगले एक साल में इस विधा से कमाना चाहता/चाहती हूँ।"]];
function placement(id){
  modal(`<h2 style="margin-top:0">🧭 ${HI?"आपका स्तर":"Find your level"}</h2><p class="small muted">${HI?"जो सच हो उस पर निशान लगाएँ। कोई भी स्तर कभी भी खोल सकते हैं।":"Tick what is true for you. You can open any level at any time."}</p>
   <div class="mck">${PLQ.map((q,i)=>`<label><input type="checkbox" data-pl="${i}"> ${esc(HI?q[1]:q[0])}</label>`).join("")}</div>
   <button class="btn pri" id="plgo" style="margin-top:12px">${HI?"मेरा स्तर बताएँ":"Show my level"}</button><p id="plout" class="small"></p>`);
  $("#plgo").onclick = () => { const v=$$("[data-pl]").map(c=>c.checked);
    const n = v.slice(0,4).filter(Boolean).length; const k = n>=3 ? "p" : n>=1 && (v[0]||v[1]) ? "a" : "b";
    S.lvPick = S.lvPick||{}; S.lvPick[id]=k; save(); sessionStorage.setItem("kq.lv."+id, k);
    $("#plout").innerHTML = `${HI?"सुझाया स्तर":"Suggested level"}: <b>${lvNameI(k)}</b>. ${k==="b"?(HI?"बुनियाद पक्की करें — फिर आगे बढ़ना आसान होगा।":"Build strong basics first — everything after gets easier."):k==="a"?(HI?"आप बुनियाद जानते हैं; अब पूरा ड्राफ़्ट और गहरा शिल्प।":"You know the basics; now go deeper and finish a full draft."):(HI?"अब संशोधन, सुरक्षा, पिच और कमाई पर ध्यान दें।":"Focus on revision, protection, pitching and earning.")}${v[4]&&k==="b"?(HI?" कमाई के लिए 'प्रोफ़ेशनल' स्तर भी देखें।":" Since you want to earn, also skim the Professional level."):""}`;
    $("#plout").insertAdjacentHTML("beforeend", `<br><button class="btn pri sm" id="plok" style="margin-top:10px">${HI?"इस स्तर पर जाएँ":"Go to this level"} →</button>`);
    $("#plok").onclick = () => modalClose(go); };
}

/* ---------------- fonts: writing & reading ---------------- */
const FONTS = [
 ["lora","Lora","'Lora',Georgia,serif","Prose · novels","गद्य · उपन्यास"],
 ["cormorant","Cormorant Garamond","'Cormorant Garamond',Georgia,serif","Elegant · poetry","सुरुचिपूर्ण · कविता"],
 ["courier","Courier Prime","'Courier Prime','Courier New',monospace","Screenplay standard","पटकथा का मानक"],
 ["atkinson","Atkinson Hyperlegible","'Atkinson Hyperlegible',system-ui,sans-serif","Easiest to read","पढ़ने में सबसे आसान"],
 ["tiro","Tiro Devanagari Hindi","'Tiro Devanagari Hindi','Lora',serif","हिन्दी · किताबी"],
 ["hind","Hind","'Hind',system-ui,sans-serif","हिन्दी · साफ़"],
 ["mukta","Mukta","'Mukta',system-ui,sans-serif","हिन्दी · आधुनिक"],
 ["kalam","Kalam","'Kalam',cursive","Handwriting · हस्तलिपि"],
 ["nastaliq","Noto Nastaliq Urdu","'Noto Nastaliq Urdu',serif","اردو نستعلیق"],
 ["amiri","Amiri","'Amiri',serif","العربية"],
 ["system","System","system-ui,-apple-system,'Segoe UI',Roboto,sans-serif","Your device font","आपके डिवाइस का फ़ॉन्ट"]
];
const FONT = id => (FONTS.find(f=>f[0]===id)||FONTS[0]);
const RTL_FONTS = ["nastaliq","amiri"];
function ensureFont(){ if (!S.font || !S.font.desk) S.font = {desk:{prose: HI?"tiro":"lora", screen:"courier", standup: HI?"mukta":"atkinson"}, size:18, lh:1.7, read:"default", wrap: HI?"tiro":"lora"}; }
ensureFont();
function applyFonts(){
  const r = document.documentElement.style, f = S.font;
  r.setProperty("--wsize", f.size+"px"); r.setProperty("--wlh", f.lh);
  r.setProperty("--wfont", FONT(f.wrap||"lora")[2]);
  if (f.read && f.read!=="default") { r.setProperty("--sans", FONT(f.read)[2]); r.setProperty("--serif", FONT(f.read)[2]); }
  else { r.removeProperty("--sans"); r.removeProperty("--serif"); }
}
applyFonts();
const fnote = f => HI && f[4] ? f[4] : f[3];
const fontOptions = sel => FONTS.map(f=>`<option value="${f[0]}" ${f[0]===sel?"selected":""}>${esc(f[1])} — ${esc(fnote(f))}</option>`).join("");

/* ---------------- Arabic storytelling ---------------- */
const AT = o => (o && (o[S.lang]||o.en)) || "";
VIEWS.arabic = () => { const A = KK.arabic;
  const badge = c => c ? `<span class="pill ${c==="free"?"free":""}">${c==="free"?(HI?"मुफ़्त":"Free"):c==="paid"?(HI?"सशुल्क":"Paid"):esc(c)}</span>` : "";
  return `<section class="thead arab"><div class="big">🌙</div><h1>${HI?"अरबी क़िस्सागोई और लेखन":"Arabic Storytelling & Writing"}</h1>
   <p class="ar" lang="ar" dir="rtl">الحكاية · ألف ليلة وليلة · الحكواتي</p><p style="max-width:780px;margin:.3em 0 0">${esc(AT(A.intro))}</p></section>
  <div class="tabs" style="margin:12px 0">${[["atl","⏳",HI?"इतिहास":"History"],["afo","🪶",HI?"रूप":"Forms"],["ape","👤",HI?"प्रसिद्ध नाम":"Famous names"],["awo","📖",HI?"पढ़ें और देखें":"Read & watch"],["aar","🎨",HI?"कला":"Art"],["are","🔗",HI?"संदर्भ":"References"]].map(([id,i,t])=>`<a class="btn sm" href="javascript:void 0" data-jump="${id}">${i} ${t}</a>`).join("")}</div>
  <h2 id="atl">⏳ ${HI?"समय-रेखा: अतीत से आज तक":"Timeline: past to present"}</h2>
  <div class="tl">${A.timeline.map(t=>{const x=AT(t); return `<div class="tli"><div class="era" style="margin:0;font-size:1rem">${esc(HI&&t.dh||t.d)}</div><div class="card" style="padding:12px 14px"><b>${esc(x[0])}</b><p class="small" style="margin:.2em 0 0">${esc(x[1])}</p></div></div>`;}).join("")}</div>
  <h2 id="afo">🪶 ${HI?"अरबी कथा और लेखन के रूप":"Forms of Arabic storytelling & writing"}</h2>
  <div class="grid auto">${A.forms.map(f=>`<div class="card"><h3>${esc(HI&&f.nh||f.n)}</h3><p class="small" style="margin:0">${esc(AT(f))}</p></div>`).join("")}</div>
  <h2 id="ape">👤 ${HI?"प्रसिद्ध क़िस्सागो और लेखक":"Famous storytellers & writers"}</h2>
  <div class="grid auto">${A.people.map(p=>`<div class="card"><h3 style="margin-bottom:0">${esc(HI&&p.nh||p.n)}</h3><div class="tiny muted">${esc(HI&&p.yh||p.y)}</div><p class="small" style="margin:.4em 0 0">${esc(AT(p))}</p></div>`).join("")}</div>
  <h2 id="awo">📖 ${HI?"प्रसिद्ध कृतियाँ: कहाँ पढ़ें और देखें":"Famous works: where to read & watch"}</h2>
  <div class="grid auto">${A.works.map(w=>`<div class="card"><div class="row between"><span class="tiny muted">${esc(HI&&w.fh||w.f)}</span>${badge(w.c)}</div><h3 style="margin:4px 0">${esc(w.n)}</h3><p class="small" style="margin:0 0 6px">${esc(AT(w))}</p>${(()=>{const u=w.u||(/film|tv|series/i.test(w.f)?"https://www.justwatch.com/in/search?q=":"https://openlibrary.org/search?q=")+encodeURIComponent(w.n.split(" · ")[0].replace(/\s*\(.*\)$/,"")); return `<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener">${w.u?(HI?"खोलें ↗":"Open ↗"):(HI?"कहाँ मिलेगा ↗":"Find it ↗")}</a>`;})()}</div>`).join("")}</div>
  <h2 id="aar">🎨 ${HI?"कला: सुलेख, लघुचित्र और प्रदर्शन":"Art: calligraphy, miniatures & performance"}</h2>
  <div class="grid auto">${A.art.map(a=>`<div class="card"><h3>${esc(a.n)}</h3><p class="small">${esc(AT(a))}</p><a class="btn sm" href="${esc(a.u)}" target="_blank" rel="noopener">${HI?"देखें ↗":"View ↗"}</a></div>`).join("")}</div>
  <h2 id="are">🔗 ${HI?"संदर्भ, पुस्तकें और व्याख्यान":"References, books & lectures"}</h2>
  <div class="card"><table>${A.refs.map(r=>`<tr><td><b>${esc(r.n)}</b><div class="tiny muted">${esc(AT(r))}</div></td><td>${badge(r.c)}</td><td><a href="${esc(r.u)}" target="_blank" rel="noopener">${HI?"लिंक":"Link"} ↗</a></td></tr>`).join("")}</table></div>
  <p class="tiny muted">${HI?"कई कड़ियाँ खोज-पृष्ठ खोलती हैं ताकि आप उपलब्ध अनुवाद चुन सकें। उपलब्धता देश के हिसाब से बदलती है।":"Many links open a search page so you can pick an available translation. Availability changes by country."}</p>`;
};
AFTER.arabic = () => $$("[data-jump]").forEach(b => b.onclick = () => { const t=document.getElementById(b.dataset.jump); if (t) t.scrollIntoView({behavior:REDUCED?"auto":"smooth"}); });

/* ---------------- Qalam Saathi: built-in offline guide ---------------- */
let QS = KK.saathi || null; /* data-saathi.js loads just after the first page (see boot) */
const QS_STOP = ["who","which","where","when","why","should","much","many","would","could","want","need","tell","please","you","your","कौन","कब","क्यों","कहाँ","the","and","how","what","is","are","a","an","to","in","of","for","me","my","do","does","i","can","it","this","about","kya","hai","kaise","है","का","की","के","में","कैसे","क्या","करें","करूँ","करूं","मैं","मुझे","मेरा","मेरी","को","से","और","यह","हैं"];
const QS_ALIAS = {"प्रेमचंद":"premchand","ग़ालिब":"ghalib","गालिब":"ghalib","मंटो":"manto","टैगोर":"tagore","गुलज़ार":"gulzar","गुलजार":"gulzar","शेक्सपियर":"shakespeare","इस्मत":"ismat","फ़ैज़":"faiz","फैज":"faiz","कबीर":"kabir","निराला":"nirala","रेणु":"renu","महफ़ूज़":"mahfouz","नजीब":"naguib","रूमी":"rumi","हाफ़िज़":"hafez","तोल्स्तोय":"tolstoy","चेख़व":"chekhov","चेखव":"chekhov","सत्यजीत":"satyajit","पटकथा":"screenplay","स्क्रिप्ट":"script","फ़िल्म":"film","फिल्म":"film","कहानी":"story","उपन्यास":"novel","कविता":"poetry","ग़ज़ल":"ghazal","गजल":"ghazal","गीत":"lyrics","कॉमेडी":"comedy","डॉक्यूमेंट्री":"documentary","वृत्तचित्र":"documentary","अरबी":"arabic","नाटक":"play","रंगमंच":"theatre","शोध":"research","पत्रकारिता":"journalism","कॉपीराइट":"copyright","कमाई":"earn","विज्ञापन":"copywriting","ब्लॉग":"blog","मसाला":"masala","शोले":"sholay","लगान":"lagaan","kahani":"story","kahaani":"story","kavita":"poetry","kavitayen":"poetry","shayari":"poetry","शायरी":"poetry","gazal":"ghazal","upanyas":"novel","upanyaas":"novel","likhu":"write","likhna":"write","likhun":"write","लिखूँ":"write","लिखूं":"write","लिखना":"write","paisa":"money","paise":"money","kamai":"earn","kamana":"earn","पैसे":"money","फ़ीस":"fee","फीस":"fee","रेट":"rate","कितना":"rate","kitna":"rate","natak":"play","geet":"lyrics","patkatha":"screenplay","reel":"reels","रील":"reels","रील्स":"reels","radio":"radio","रेडियो":"radio","podcast":"podcast","पॉडकास्ट":"podcast","कॉपीराइटिंग":"copywriting","भाषाविज्ञान":"linguistics","बच्चन":"bachchan","अज्ञेय":"agyeya","दिनकर":"dinkar","महादेवी":"mahadevi","अमृता":"amrita","प्रीतम":"pritam","भीष्म":"bhisham","साहनी":"sahni","कमलेश्वर":"kamleshwar","मोहन":"mohan","राकेश":"rakesh","निर्मल":"nirmal","सोबती":"sobti","साहिर":"sahir","जावेद":"javed","सलीम":"salim","मुक्तिबोध":"muktibodh","धूमिल":"dhoomil","दुष्यंत":"dushyant","परसाई":"parsai","शरद":"sharad","बुकोव्स्की":"bukowski","काफ़्का":"kafka","काफ्का":"kafka","मार्केज़":"marquez","मुराकामी":"murakami","ओरहान":"orhan","इक़बाल":"iqbal","इकबाल":"iqbal","मीर":"mir","बंकिम":"bankim","शरतचंद्र":"sarat","रस्किन":"ruskin","नारायण":"narayan","अरुंधति":"arundhati","विक्रम":"vikram","सेठ":"seth","रश्दी":"rushdie","चेतन":"chetan","अमीश":"amish","देवकी":"devaki","बालमणि":"balamani","सुब्रमण्य":"subramania","भारती":"bharati","महाश्वेता":"mahasweta","इस्मत":"ismat","कृष्ण":"krishan","चंदर":"chander","अमृतलाल":"amritlal","नागर":"nagar","यशपाल":"yashpal","उपेंद्रनाथ":"upendranath","अश्क":"ashk","फणीश्वरनाथ":"phanishwar","हरिशंकर":"harishankar"};
afterLoad(["data-saathi.js"], () => { QS = KK.saathi; if (QS && QS.alias) Object.assign(QS_ALIAS, QS.alias); FALIAS = null; _qsDF = null; }); /* 86 spelling variants from data-saathi.js; search folds nukta, chandrabindu and half letters itself */
function qsNorm(s){ return (s||"").toLowerCase().replace(/[?!.,'"()।:;]/g," ").split(/\s+/).filter(w=>w.length>1 && !QS_STOP.includes(w)).flatMap(w=>QS_ALIAS[w]?[w,QS_ALIAS[w]]:[w]); }
function qsSearch(q){
  const ws = qsNorm(q); if (!ws.length) return [];
  const hit = s => { s=(s||"").toLowerCase(); return ws.reduce((a,w)=>a+(s.includes(w)?1:0),0); };
  const C = [];
  KK.tracks.forEach(t => t.lessons.forEach((l,i) => C.push([hit(l.t+" "+(l.core||"")), "track/"+t.id, `${t.icon} ${l.t}`])));
  KK.forms.forEach(f => C.push([hit(f.en.n+" "+(f.hi&&f.hi.n||"")+" "+f.en.what)*1.2, "forms", `🖋️ ${tx(f).n}`]));
  KK.guides.forEach(g => C.push([hit(g.en.t+" "+(g.hi&&g.hi.t||"")+" "+g.en.d)*1.3, "guides?"+g.id, `${g.i} ${tx(g).t}`]));
  KK.methods.forEach(m => C.push([hit(m.n+" "+m.o+" "+m.k), "methods", `🧭 ${m.n}`]));
  KK.writers.forEach(w => C.push([hit(w.n+" "+w.g+" "+(w.nh||""))*1.5, "writers?q="+encodeURIComponent(w.n), `🌏 ${HI?(w.nh||w.n):w.n} (${HI?(w.gh||w.g):w.g})`]));
  KK.read.forEach(r => C.push([hit(r.n+" "+r.by+" "+r.f), "readroom", `📖 ${r.n} — ${r.by}`]));
  KK.genres.forEach(g => C.push([hit(g.n+" "+g.in+" "+g.gl), "genres", `🎭 ${g.n}`]));
  KK.talks.forEach(t => C.push([hit(t.n+" "+t.en), "talks", `🎙️ ${t.n}`]));
  if (KK.arabic) { KK.arabic.people.forEach(p => C.push([hit(p.n+" arabic arab अरबी")*1.3, "arabic", `🌙 ${p.n}`])); KK.arabic.works.forEach(w => C.push([hit(w.n+" "+w.f+" arabic अरबी"), "arabic", `🌙 ${w.n}`])); }
  Object.keys(KK.structures).forEach(n => C.push([hit(n+" structure beat"), "beats", `🧩 ${n}`]));
  return C.filter(c=>c[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,6);
}
let _qsDF=null;
function qsDF(){ if (_qsDF) return _qsDF; _qsDF={}; QS.intents.forEach(it => new Set(it.k.toLowerCase().split(/\s+/)).forEach(k => _qsDF[k]=(_qsDF[k]||0)+1)); return _qsDF; }
function qsAnswer(q, noSearch){
  const ws = qsNorm(q);
  if (/path|route|रास्ता|राह|रोडमैप|roadmap/i.test(q)) return {paths:true};
  if (/^\s*(hi+|hello+|hey+|hii+|namaste|namaskar|salaam|salam|good (morning|afternoon|evening)|नमस्ते|नमस्कार|हैलो|हेलो|हाय|सलाम|प्रणाम)\b[\s!.?🙏]*$/i.test(q) || /^\s*(नमस्ते|नमस्कार|हैलो|हेलो|हाय|सलाम|प्रणाम)/.test(q))
    return {text: HI ? `नमस्ते${S.name?", "+S.name:""}! 🙏 हैलो! आज क्या लिखना चाहेंगे? किसी विधा का नाम लिखें (जैसे कविता, रील, उपन्यास) या पूछें "मेरे लिए रास्ता बनाओ"।` : `Hello${S.name?", "+S.name:""}! Namaste 🙏 What would you like to write today? Name a form (poetry, reels, a novel…) or ask me to "make me a path".`};
  let best=null, bs=0;
  const MONEYQ = /(how much|charge|pricing|price|rate card|\brates?\b|\bfees?\b|quote|invoice|kitna|paisa|पैसा|पैसे|फ़ीस|फीस|रेट|कितना|दाम)/i.test(q);
  const DF = qsDF(); const trk = KK.tracks.filter(t => ws.includes(t.id) || ws.some(w=>w.length>3 && t.name.toLowerCase().split(/\W+/).includes(w))).map(t=>"track/"+t.id);
  QS.intents.forEach(it => { const ks = it.k.toLowerCase().split(/\s+/); let s=0;
    if (trk.length && (it.go||[]).some(g=>trk.includes(g[0]))) s+=3;
    if (MONEYQ && (it.go||[]).some(g=>g[0]==="money")) s+=3;
    ws.forEach(w => { if (ks.includes(w)) s+= (DF[w]||0)<=2 ? 3 : 2; else if (w.length>3 && ks.some(k=>k.length>3 && (k.startsWith(w)||w.startsWith(k)))) s+=1; }); if (s>bs) { bs=s; best=it; } });
  if (best && bs>=2) return {text:AT(best), go:best.go};
  if (noSearch) return {needSearch:true}; /* the search below covers every page: qsReply loads all content first */
  const r = qsSearch(q);
  return r.length ? {text:AT(QS.fallback), go:r.map(x=>[x[1],x[2],x[2]])} : {text:AT(QS.none)};
}
function qsMsg(who, html){ const b=$("#qsLog"); b.insertAdjacentHTML("beforeend", `<div class="qsm ${who}">${html}</div>`); b.scrollTop = b.scrollHeight; }
const qsLinks = go => go&&go.length ? `<div class="qsgo">${go.map(g=>`<a href="#/${g[0]}" data-qsgo>${esc(HI?(g[2]||g[1]):g[1])} →</a>`).join("")}</div>` : "";
function qsReply(q){
  qsMsg("me", esc(q));
  let a = qsAnswer(q, true);
  if (a.needSearch) { const miss = ALLDATA().filter(f => !isLoaded(f));
    if (miss.length) { qsMsg("bot", `<span class="kq-ld qswait"><i></i>${Lh("Looking through every page…","हर पेज में ढूँढ रहा हूँ…")}</span>`);
      need(miss).catch(() => {}).then(() => { $$("#qsLog .qswait").forEach(x => { x.parentNode.hidden = true; x.parentNode.className = ""; }); qsShow(qsAnswer(q)); }); return; }
    a = qsAnswer(q); }
  qsShow(a);
}
function qsShow(a){
  setTimeout(() => {
    if (a.paths) qsMsg("bot", `${HI?"आप क्या लिखना चाहते हैं? एक चुनें, मैं आपको क़दम-दर-क़दम रास्ता दूँगा।":"What do you want to write? Pick one and I'll give you a step-by-step path."}<div class="qsgo">${QS.paths.map(p=>`<button data-qspath="${p.id}">${esc(AT(p))}</button>`).join("")}</div>`);
    else qsMsg("bot", esc(a.text).replace(/\n/g,"<br>") + qsLinks(a.go));
  }, REDUCED?0:260);
}
function qsPath(id){ const p = QS.paths.find(x=>x.id===id); if (!p) return;
  qsMsg("me", esc(AT(p)));
  qsMsg("bot", `<b>${HI?"आपका रास्ता":"Your path"}: ${esc(AT(p))}</b><ol class="qsol">${p.steps.map(s=>`<li><a href="#/${s[0]}" data-qsgo>${esc(HI?s[2]:s[1])}</a></li>`).join("")}</ol><span class="tiny">${HI?"सुझाव: इसे 'मेरी योजना' में लक्ष्य बनाकर रोज़ के काम पाएँ।":"Tip: set this as your goal in My Plan to get daily tasks."}</span>`);
}
function saathiInit(){
  if (!QS || $("#qsBtn")) return;
  document.body.insertAdjacentHTML("beforeend", `
  <button id="qsBtn" class="${S.qsSeen?"":"pulse"}" aria-label="Qalam Saathi guide"><span class="qsi">🪶</span><span class="qst">${HI?"क़लम साथी":"Qalam Saathi"}</span></button>
  <div id="qsPanel" role="dialog" aria-label="Qalam Saathi">
   <div class="qshead"><div><b>🪶 ${HI?"क़लम साथी":"Qalam Saathi"}</b><div class="tiny">${HI?"ऐप का अंतर्निहित गाइड · ऑफ़लाइन चलता है":"Built-in app guide · works offline"}</div></div><button id="qsX" aria-label="Close">✕</button></div>
   <div id="qsLog"></div>
   <div class="qschips">${(QS.chips[S.lang]||QS.chips.en).map(c=>`<button data-qschip>${esc(c)}</button>`).join("")}</div>
   <form id="qsForm"><input id="qsIn" type="text" autocomplete="off" placeholder="${HI?"कुछ भी पूछें… जैसे 'कॉपीराइट', 'पटकथा', 'प्रेमचंद'":"Ask anything… e.g. 'copyright', 'screenplay', 'Premchand'"}"><button class="btn pri sm">${HI?"पूछें":"Ask"}</button></form>
  </div>`);
  const P=$("#qsPanel"), B=$("#qsBtn");
  const open = () => { P.classList.add("on"); B.classList.remove("pulse"); if (!S.qsSeen) { S.qsSeen=true; save(); }
    if (!$("#qsLog").children.length) { qsMsg("bot", esc(AT(QS.hello))); if (S.compass) { const c=S.compass, ty=CQ.types[c.type]; qsMsg("bot", Lh(`${S.name?esc(S.name)+", y":"Y"}our Writer Compass says you're <b>${esc(ty[1])}</b> ${ty[0]}. A good next step: <a href="#/track/${c.tracks[0]}">${esc(T[c.tracks[0]].name)}</a>.`,`${S.name?esc(S.name)+", आ":"आ"}पका क़लम-कम्पास कहता है कि आप <b>${esc(ty[2])}</b> ${ty[0]} हैं। अगला अच्छा क़दम: <a href="#/track/${c.tracks[0]}">${esc(T[c.tracks[0]].name)}</a>।`)); } } setTimeout(()=>$("#qsIn").focus({preventScroll:true}), 50); };
  /* phone keyboard open: fit the panel to the part of the screen above it (visualViewport), and give the chat the chips' room */
  const vv = window.visualViewport;
  const fit = () => { if (!vv) return; const kb = P.classList.contains("on") && innerWidth <= 700 && vv.height < innerHeight - 100;
    P.classList.toggle("kb", kb);
    if (kb) { P.style.top = Math.round(vv.offsetTop + 8) + "px"; P.style.bottom = "auto"; P.style.height = Math.max(180, Math.round(vv.height - 16)) + "px"; }
    else { P.style.top = P.style.bottom = P.style.height = ""; } };
  if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }
  $("#qsIn").addEventListener("focus", () => setTimeout(fit, 300)); $("#qsIn").addEventListener("blur", () => setTimeout(fit, 300));
  window.qsFit = fit;
  B.onclick = () => P.classList.contains("on") ? (P.classList.remove("on"), fit()) : open();
  $("#qsX").onclick = () => { P.classList.remove("on"); fit(); };
  $("#qsForm").onsubmit = e => { e.preventDefault(); const v=$("#qsIn").value.trim(); if (!v) return; $("#qsIn").value=""; qsReply(v); };
  P.addEventListener("click", e => {
    const c = e.target.closest("[data-qschip]"); if (c) return qsReply(c.textContent);
    const p = e.target.closest("[data-qspath]"); if (p) return qsPath(p.dataset.qspath);
    if (e.target.closest("[data-qsgo]") && innerWidth < 700) P.classList.remove("on");
  });
  window.qsOpen = open;
}

/* ---------------- daily spark: motivational lines (data-quotes.js) ---------------- */
const SP = (KK.inspire || []).filter(q => q && q.t);
function dayLine(i){
  if (!SP.length) { const q = KK.quotes[((i%KK.quotes.length)+KK.quotes.length)%KK.quotes.length]; return {main:QT(q), sub:"", by:q[1], w:"", why:"", u:"", idea:false, o:"en"}; }
  const q = SP[((i % SP.length) + SP.length) % SP.length];
  const own = HI ? (q.o==="hi" || q.o==="ur") : q.o==="en";
  const latin = /^(en|de|es|fr|it|pt)$/.test(q.o); /* Hindi readers get the Hindi translation as the main line, the original below it */
  const main = (HI && latin) ? (q.hi || q.t) : q.t;
  const sub = own ? "" : (HI ? (latin ? q.t : q.hi) : q.en) || "";
  return {main, sub, by:q.by, w:q.w||"", why:(q.why||[])[HI?1:0]||"", u:q.u||"", idea:q.v==="idea", o:q.o, rtl:/^(ur|ar|fa)$/.test(q.o) && main===q.t};
}
const LANGN = {hi:["Hindi","हिन्दी"],ur:["Urdu","उर्दू"],en:["English","अंग्रेज़ी"],bn:["Bengali","बांग्ला"],ta:["Tamil","तमिल"],fa:["Persian","फ़ारसी"],zh:["Chinese","चीनी"],ja:["Japanese","जापानी"],es:["Spanish","स्पेनिश"],fr:["French","फ़्रेंच"],it:["Italian","इतालवी"],pt:["Portuguese","पुर्तगाली"],ar:["Arabic","अरबी"],de:["German","जर्मन"]};
function sparkHTML(s, full){
  const ln = LANGN[s.o] ? LANGN[s.o][HI?1:0] : "";
  return `<p class="quote"${s.rtl?' dir="rtl" style="text-align:right"':""}>“${esc(s.main)}”</p>
   ${s.sub?`<p class="small muted" style="margin:-4px 0 6px">${esc(s.sub)}${ln?` <span class="tiny">(${Lh("from","मूल")} ${esc(ln)})</span>`:""}</p>`:""}
   <div class="small muted">— ${esc(s.by)}${s.w&&s.w!==s.by?`, <i>${esc(s.w)}</i>`:""}${s.idea?` · <span class="tiny">${Lh("the poem's idea in our words","कविता का भाव, हमारे शब्दों में")}</span>`:""}</div>
   ${s.why?`<p class="small" style="margin:8px 0 0">💡 ${esc(s.why)}</p>`:""}
   ${full && s.u?`<a class="tiny" href="${esc(s.u)}" target="_blank" rel="noopener">${Lh("Read the full work ↗","पूरी रचना पढ़ें ↗")}</a>`:""}`;
}
VIEWS.sparks = () => `<h1>${ICO("sparks","✨")} ${Lh("Daily Sparks","रोज़ की चिंगारी")}</h1>
  <p class="muted">${Lh("Short lines from Hindi and Urdu poetry, Indian cinema, other Indian languages and world literature — one a day on your Home page, to keep you writing. Each one is credited, with what a writer can take from it.","हिन्दी-उर्दू कविता, भारतीय सिनेमा, दूसरी भारतीय भाषाओं और विश्व साहित्य की छोटी पंक्तियाँ — रोज़ एक, आपके होम पेज पर, ताकि आप लिखते रहें। हर पंक्ति के साथ लेखक का नाम और उससे मिलने वाली सीख।")}</p>
  <p class="tiny muted">${Lh("Translations are our own and kept short. Follow the links to read the full works by the poets and writers.","अनुवाद हमारे अपने और छोटे हैं। पूरी रचनाएँ पढ़ने के लिए लिंक खोलिए।")}</p>
  <div class="grid auto" style="margin-top:12px">${SP.map((_,i)=>`<div class="card${i===((dayIndex()%SP.length)+SP.length)%SP.length?" wk":""}">${i===((dayIndex()%SP.length)+SP.length)%SP.length?`<div class="tiny muted">${Lh("TODAY","आज")}</div>`:""}${sparkHTML(dayLine(i), true)}</div>`).join("")}</div>`;

/* ---------------- Writer Compass (first-visit questions → path & goals) ---------------- */
const CQ = KK.compass;
let CP = null; // in-progress answers {i, a:{why:[],what:[],stage,time,lang}}
const cName = t => HI ? CQ.types[t][2] : CQ.types[t][1];
function compassResult(a){
  const what = a.what && a.what.length ? a.what : ["unsure"];
  const mapW = {film:"screen",micro:"screen",reels:"creator",copy:"earn",doc:"voice",poetry:"heart",audio:"memory",essay:"heart",standup:"voice",story:"story",unsure:"fun"};
  const why = (a.why && a.why.length) ? a.why : [mapW[what[0]] || "story"];
  const type = why[0], mix = why[1] || null;
  const optT = o => (CQ.q[1].o.find(x=>x[0]===o)||[])[4] || [];
  let tracks = [];
  what.forEach(w => optT(w).forEach(t => { if (T[t] && !tracks.includes(t)) tracks.push(t); }));
  CQ.types[type][5].forEach(t => { if (T[t] && !tracks.includes(t)) tracks.push(t); });
  tracks = tracks.slice(0, 4);
  const st = CQ.q[2].o.find(x=>x[0]===a.stage) || CQ.q[2].o[0];
  const tm = CQ.q[3].o.find(x=>x[0]===a.time) || CQ.q[3].o[1];
  const goals = CQ.goals[type].map((g,k) => ({t:g[HI?1:0], when:0, where:k===2?1:0, min:tm[4][1], done:false}));
  return {why, what, stage:st[0], lv:st[4], time:tm[0], days:tm[4][0], minutes:tm[4][1], lang:a.lang||(HI?"hi":"en"), type, mix, tracks, goals,
    line:"", at:today()};
}
VIEWS.compass = () => {
  if (S.compass && !CP) return compassCard();
  if (!CP) CP = {i:0, a:{why:[], what:[]}};
  const q = CQ.q[CP.i], sel = CP.a[q.id], isSel = v => Array.isArray(sel) ? sel.includes(v) : sel===v;
  return `<div class="cmp">
   ${CP.i===0?`<p class="small" style="margin:0 0 4px">${S.name?`${HI?"नमस्ते":"Namaste"}, ${esc(S.name)} 🙏`:`${HI?"नमस्ते":"Namaste"} 🙏`}</p>
   <h1 style="margin-top:0">${ICO("compass","🧭")} ${Lh("Your Writer Compass","आपका क़लम-कम्पास")}</h1>
   <p class="muted">${Lh("Five small questions, about a minute. There are no wrong answers — your reasons are what make your writing yours. You can change everything later.","पाँच छोटे सवाल, लगभग एक मिनट। कोई ग़लत जवाब नहीं — आपकी वजहें ही आपके लेखन को आपका बनाती हैं। बाद में सब कुछ बदल सकते हैं।")}</p>`:`<h2 style="margin-top:0">🧭 ${Lh("Writer Compass","क़लम-कम्पास")}</h2>`}
   <div class="cmp-dots" aria-label="${Lh(`Question ${CP.i+1} of ${CQ.q.length}`,`सवाल ${CP.i+1} / ${CQ.q.length}`)}">${CQ.q.map((_,k)=>`<i class="${k<CP.i?"done":k===CP.i?"on":""}"></i>`).join("")}<span class="tiny muted">${CP.i+1}/${CQ.q.length}</span></div>
   <div class="card" style="margin-top:12px"><h2 style="margin:0 0 4px">${esc(q[HI?"hi":"en"])}</h2><p class="small muted" style="margin:0 0 12px">${esc(q.sub[HI?1:0])}</p>
    <div class="cmp-opts" role="${q.multi>1?"group":"radiogroup"}">${q.o.map(o=>`<button class="cmp-o${isSel(o[0])?" on":""}" data-co="${o[0]}" aria-pressed="${isSel(o[0])}"><span class="ci">${o[1]}</span><span>${esc(HI?o[3]:o[2])}</span></button>`).join("")}</div>
    <div class="row between" style="margin-top:16px"><button class="btn ghost" id="cback" ${CP.i?"":"disabled"}>← ${Lh("Back","पीछे")}</button>
     <div class="row"><button class="btn ghost" id="cskip">${Lh("Skip for now","अभी छोड़ें")}</button><button class="btn pri" id="cnext">${CP.i===CQ.q.length-1?Lh("Show my path ✨","मेरी राह दिखाएँ ✨"):Lh("Next →","आगे →")}</button></div></div>
   </div></div>`;
};
AFTER.compass = () => {
  if (!CP) return AFTER.compassCard();
  const q = CQ.q[CP.i];
  $$("[data-co]").forEach(b => b.onclick = () => { const v = b.dataset.co;
    if (q.multi > 1) { let arr = CP.a[q.id] || []; arr = arr.includes(v) ? arr.filter(x=>x!==v) : arr.concat(v);
      if (v==="unsure") arr = arr.includes("unsure") ? ["unsure"] : arr; else arr = arr.filter(x=>x!=="unsure");
      if (arr.length > q.multi) { arr = arr.slice(-q.multi); } CP.a[q.id] = arr; }
    else { CP.a[q.id] = v; setTimeout(() => { if (CP && CP.i < CQ.q.length-1 && CQ.q[CP.i]===q) { CP.i++; go(); } }, 220); }
    $$("[data-co]").forEach(x => { const on = Array.isArray(CP.a[q.id]) ? CP.a[q.id].includes(x.dataset.co) : CP.a[q.id]===x.dataset.co; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); });
  $("#cback").onclick = () => { if (CP.i) { CP.i--; go(); } };
  $("#cskip").onclick = () => { CP = null; S.compassSkip = today(); save(); location.hash = "#/home"; };
  $("#cnext").onclick = () => { if (CP.i < CQ.q.length-1) { CP.i++; go(); return; }
    const first = !S.compass; const old = S.compass;
    S.compass = compassResult(CP.a); if (old && old.line) S.compass.line = old.line; CP = null; save();
    if (first) addXP(30, "Writer Compass done"); go(); setTimeout(() => chime("close"), first ? 700 : 0); };
};
function compassCard(){
  const c = S.compass, ty = CQ.types[c.type], mx = c.mix && CQ.types[c.mix];
  const lvN = lvI(c.lv)+" "+{b:Lh("Beginner","शुरुआती"),a:Lh("Advanced","उन्नत"),p:Lh("Professional","पेशेवर")}[c.lv];
  const opt = (arr, v) => arr.map((x,k)=>`<option value="${k}" ${+v===k?"selected":""}>${esc(x[HI?1:0])}</option>`).join("");
  return `<h1>${ICO("compass","🧭")} ${Lh("Your Writer Compass","आपका क़लम-कम्पास")}</h1>
  <div class="card cmp-res"><div class="row" style="gap:14px;align-items:center"><span style="font-size:3rem">${ty[0]}</span>
   <div><div class="tiny muted">${Lh("YOU ARE","आप हैं")}</div><h2 style="margin:0">${esc(ty[1])} · ${esc(ty[2])}</h2>
   <div class="small muted">${esc(HI?ty[4]:ty[3]+" — "+ty[6])}</div>
   ${mx?`<div class="small" style="margin-top:4px">${Lh("with a touch of","साथ में थोड़ा-सा")} ${mx[0]} <b>${esc(cName(c.mix))}</b></div>`:""}</div></div>
   <label for="cline" style="margin-top:14px">${Lh("Why writing matters to me (in my own words)","लिखना मेरे लिए क्यों ज़रूरी है (मेरे अपने शब्दों में)")}</label>
   <input type="text" id="cline" value="${esc(c.line)}" placeholder="${Lh("e.g. So my daughter knows her grandmother's stories","जैसे: ताकि मेरी बेटी अपनी दादी की कहानियाँ जाने")}">
   <p class="tiny muted" style="margin:4px 0 0">${Lh("This line will greet you on your Home page — on hard days, it's your reason to keep going.","यह पंक्ति आपके होम पेज पर दिखेगी — मुश्किल दिनों में यही आपको आगे बढ़ाएगी।")}</p></div>
  ${c.why.includes("heart")?`<div class="card" style="margin-top:12px;border-left:4px solid var(--accent)"><p class="small" style="margin:0">🤍 ${esc(CQ.heal[HI?1:0])}</p></div>`:""}
  <div class="section-title"><h2>${Lh("Your starting path","आपकी शुरुआती राह")}</h2><span class="muted small">${lvN} · ${c.days}×${c.minutes} ${Lh("min a week","मिनट / हफ़्ता")}</span></div>
  <div class="grid auto">${c.tracks.map((t,k)=>`<a class="card click" href="#/track/${t}" data-ct="${t}" style="text-decoration:none;color:inherit"><div class="row between"><span class="kq-cardico">${ICO(t, T[t].icon)}</span>${k===0?`<span class="chip">${Lh("Start here","यहाँ से शुरू")}</span>`:""}</div><h3 style="margin:6px 0 2px">${esc(T[t].name)}</h3><p class="small muted" style="margin:0">${esc(T[t].tag||"")}</p><div class="tiny muted" style="margin-top:6px">${lvN}</div></a>`).join("")}</div>
  <div class="section-title"><h2>${Lh("My 3 goals","मेरे 3 लक्ष्य")}</h2><span class="muted small">${Lh("Edit them — they're yours.","इन्हें बदलिए — ये आपके हैं।")}</span></div>
  <div class="grid" style="gap:10px">${c.goals.map((g,k)=>`<div class="card"><div class="row" style="gap:8px;align-items:center"><input type="checkbox" data-gd="${k}" ${g.done?"checked":""} aria-label="${Lh("Done","पूरा")}"><input type="text" data-gt="${k}" value="${esc(g.t)}" style="flex:1;margin:0"></div>
    <div class="small cmp-if">${Lh("If it's","जब")} <select data-gw="${k}">${opt(CQ.when,g.when)}</select> ${Lh("I'll write","तब मैं")} <select data-gm="${k}">${[10,15,20,30,45,60,90].map(m=>`<option ${+g.min===m?"selected":""}>${m}</option>`).join("")}</select> ${Lh("minutes","मिनट लिखूँगा/लिखूँगी,")} <select data-gp="${k}">${opt(CQ.where,g.where)}</select>.</div></div>`).join("")}</div>
  <p class="tiny muted">${Lh("Why the “if… then” line? Studies of “implementation intentions” find that deciding when and where you'll act makes people much more likely to follow through.","“जब… तब” वाली पंक्ति क्यों? “इम्प्लीमेंटेशन इंटेंशन” पर हुए शोध बताते हैं कि कब और कहाँ काम करेंगे, यह पहले से तय कर लेने से काम पूरा होने की संभावना काफ़ी बढ़ जाती है।")}</p>
  ${c.lang==="ur"?`<p class="small">🖋️ ${Lh("Tip: in the Writing Desk choose the Noto Nastaliq Urdu font — the page turns right-to-left.","सुझाव: लेखन मेज़ में Noto Nastaliq Urdu फ़ॉन्ट चुनिए — पन्ना दाएँ से बाएँ हो जाएगा।")}</p>`:""}
  ${c.lang==="hi"&&!HI?`<p class="small">🇮🇳 <button class="btn sm" id="chi">ऐप हिन्दी में देखें</button></p>`:""}
  <div class="row" style="margin-top:16px"><button class="btn pri" id="cplan">🗓️ ${Lh(S.plan?"Update my plan from this":"Make my plan from this","इससे मेरी योजना बनाएँ")}</button><a class="btn" href="#/track/${c.tracks[0]}" data-ct="${c.tracks[0]}">▶ ${Lh("Start my first module","पहला मॉड्यूल शुरू करें")}</a>
   ${navigator.share?`<button class="btn ghost" id="cshare">📤 ${Lh("Share","शेयर करें")}</button>`:""}<button class="btn ghost" id="cagain">↺ ${Lh("Retake","फिर से दें")}</button></div>
  <p class="tiny muted" style="margin-top:10px">🔒 ${Lh("Your answers stay on this device. Nothing is sent anywhere.","आपके जवाब इसी डिवाइस पर रहते हैं। कुछ भी कहीं नहीं भेजा जाता।")}</p>`;
}
AFTER.compassCard = () => {
  const c = S.compass;
  $("#cline").oninput = e => { c.line = e.target.value; save(); };
  $$("[data-gt]").forEach(i => i.oninput = () => { c.goals[+i.dataset.gt].t = i.value; save(); });
  $$("[data-gw]").forEach(i => i.onchange = () => { c.goals[+i.dataset.gw].when = +i.value; save(); });
  $$("[data-gp]").forEach(i => i.onchange = () => { c.goals[+i.dataset.gp].where = +i.value; save(); });
  $$("[data-gm]").forEach(i => i.onchange = () => { c.goals[+i.dataset.gm].min = +i.value; save(); });
  $$("[data-gd]").forEach(i => i.onchange = () => goalTick(+i.dataset.gd, i.checked));
  $$("[data-ct]").forEach(a => a.addEventListener("click", () => sessionStorage.setItem("kq.lv."+a.dataset.ct, c.lv)));
  $("#cplan").onclick = () => { S.planFromCompass = true; save(); location.hash = "#/planner"; };
  $("#cagain").onclick = () => { CP = {i:0, a:{why:c.why.slice(), what:c.what.slice(), stage:c.stage, time:c.time, lang:c.lang}}; go(); };
  const sh = $("#cshare"); if (sh) sh.onclick = () => { const ty = CQ.types[c.type];
    navigator.share({title:"Kagaz Qalam Dawaat", text:Lh(`I'm a ${ty[1]} (${ty[3]}) ${ty[0]} on Kagaz Qalam Dawaat. My first goal: ${c.goals[0].t}`,`काग़ज़ क़लम दवात पर मैं हूँ ${ty[2]} ${ty[0]}। मेरा पहला लक्ष्य: ${c.goals[0].t}`), url:location.origin+location.pathname}).catch(()=>{}); };
  const hb = $("#chi"); if (hb) hb.onclick = () => setLang("hi");
};
function goalTick(k, on){ const c = S.compass; c.goals[k].done = on; save();
  if (on && !S.ticks["xp:goal:"+c.at+":"+k]) { S.ticks["xp:goal:"+c.at+":"+k] = 1; addXP(40, "Goal reached"); } else renderSide(); }
function compassHome(){
  const c = S.compass;
  if (!c) return `<div class="card wk cmp-cta" style="margin-top:16px"><div class="row between" style="gap:12px;flex-wrap:wrap"><div><div class="muted small">${Lh("NEW HERE?","नए हैं?")}</div>
    <h3 style="margin:4px 0">${ICO("compass","🧭")} ${Lh("Find your writing path in about a minute","लगभग एक मिनट में अपनी लेखन-राह खोजिए")}</h3>
    <p class="small muted" style="margin:0">${Lh("Five easy questions about why and what you want to write. You'll get a starting path and three goals you can change anytime.","आप क्यों और क्या लिखना चाहते हैं, इस पर पाँच आसान सवाल। आपको शुरुआती राह और तीन लक्ष्य मिलेंगे, जिन्हें कभी भी बदल सकते हैं।")}</p></div>
    <a class="btn pri" href="#/compass">${Lh("Start my Writer Compass →","मेरा क़लम-कम्पास शुरू करें →")}</a></div></div>`;
  const ty = CQ.types[c.type];
  return `<div class="card cmp-home" style="margin-top:16px"><div class="row between" style="flex-wrap:wrap;gap:8px"><div class="muted small">${ty[0]} ${Lh("MY WRITER COMPASS","मेरा क़लम-कम्पास")} · ${esc(cName(c.type))}</div><a class="tiny" href="#/compass">${Lh("Edit","बदलें")} →</a></div>
   ${c.line?`<p class="quote" style="margin:6px 0">“${esc(c.line)}”</p>`:`<p class="small muted" style="margin:6px 0">${Lh("Add a line on why writing matters to you →","लिखना आपके लिए क्यों ज़रूरी है, एक पंक्ति जोड़िए →")} <a href="#/compass">${Lh("here","यहाँ")}</a></p>`}
   <div class="grid" style="gap:4px">${c.goals.map((g,k)=>`<label class="small" style="display:flex;gap:8px;align-items:center;margin:0;color:var(--ink)"><input type="checkbox" data-hgd="${k}" ${g.done?"checked":""}> <span style="${g.done?"text-decoration:line-through;opacity:.6":""}">${esc(g.t)}</span></label>`).join("")}</div></div>`;
}

/* ---------------- daily reminders: notifications + calendar ---------------- */
const NOTIF_OK = typeof Notification !== "undefined" && "serviceWorker" in navigator;
function prefsToSW(){ if (!("caches" in window)) return Promise.resolve();
  const n = S.notif || {}; return caches.open("kqd-prefs").then(c => c.put("prefs", new Response(JSON.stringify({on:!!n.on, lang:S.lang, name:S.name||"", hour:n.hour||8, last:n.last||""}), {headers:{"Content-Type":"application/json"}}))).catch(()=>{}); }
async function notifOn(){
  if (!NOTIF_OK) return toast(Lh("This browser can't show notifications — use the calendar reminder instead.","यह ब्राउज़र सूचनाएँ नहीं दिखा सकता — इसकी जगह कैलेंडर रिमाइंडर लगाइए।"));
  let p = Notification.permission; if (p === "default") p = await Notification.requestPermission();
  if (p !== "granted") { toast(Lh("Notifications are blocked. You can allow them in your browser's site settings.","सूचनाएँ बंद हैं। ब्राउज़र की साइट सेटिंग में इन्हें चालू कर सकते हैं।")); return; }
  S.notif = Object.assign({hour:8}, S.notif||{}, {on:true}); save(); await prefsToSW();
  let mode = "open";
  try { const reg = await navigator.serviceWorker.ready;
    if (reg.periodicSync) { const st = await navigator.permissions.query({name:"periodic-background-sync"}).catch(()=>({state:"denied"}));
      if (st.state === "granted") { await reg.periodicSync.register("kqd-daily", {minInterval: 24*60*60*1000}); mode = "bg"; } }
    const s = dayLine(dayIndex());
    await reg.showNotification(Lh("✍️ Today's spark","✍️ आज की चिंगारी"), {body:`“${s.main}” — ${s.by}`, icon:"img/kqd-icon-192.png", badge:"img/icon-64.png", tag:"kqd-daily"});
  } catch(e) {}
  S.notif.mode = mode; save(); go();
  toast(mode==="bg" ? Lh("Daily spark is on","रोज़ की चिंगारी चालू है") : Lh("On — you'll get it when you open the app each day","चालू — रोज़ ऐप खोलने पर मिलेगी"));
}
function notifOff(){ S.notif = Object.assign(S.notif||{}, {on:false}); save(); prefsToSW();
  navigator.serviceWorker && navigator.serviceWorker.ready.then(r => r.periodicSync && r.periodicSync.unregister("kqd-daily")).catch(()=>{}); go(); }
function sparkICS(){
  const n = S.notif || {}, h = String(n.hour||8).padStart(2,"0");
  const st = new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
  const ev = Array.from({length:60}, (_,k) => { const d = addDays(new Date(), k+1), ds = ymd(d).replace(/-/g,""), s = dayLine(dayIndex()+k+1);
    const body = `“${s.main}” — ${s.by}${s.sub?`\n(${s.sub})`:""}${s.why?`\n\n${s.why}`:""}\n\n${Lh("Open Kagaz Qalam Dawaat and write for 10 minutes.","काग़ज़ क़लम दवात खोलिए और 10 मिनट लिखिए।")}`;
    return ["BEGIN:VEVENT",`UID:kqd-spark-${ds}`,`DTSTAMP:${st}`,`DTSTART:${ds}T${h}0000`,"DURATION:PT15M",`SUMMARY:${escI(Lh("✍️ 10 minutes of writing","✍️ 10 मिनट लेखन"))}`,`DESCRIPTION:${escI(body)}`,
      "BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${escI(cutC(`✍️ “${s.main}” — ${s.by}`,200))}`,"TRIGGER:PT0M","END:VALARM","END:VEVENT"]; });
  download("kagaz-qalam-dawaat-daily-spark.ics", icsDoc("Daily spark", ev, ["X-WR-CALNAME:Kagaz Qalam Dawaat"]), "text/calendar");
}
function notifCard(){
  const n = S.notif || {}, perm = NOTIF_OK ? Notification.permission : "na";
  const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent), standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  return `<div class="card"><h3>🔔 ${Lh("Daily spark & reminder","रोज़ की चिंगारी और रिमाइंडर")}</h3>
   <p class="small muted">${Lh("A short line from a poet or writer, and a nudge to write for 10 minutes.","किसी कवि या लेखक की एक छोटी पंक्ति, और 10 मिनट लिखने की याद।")}</p>
   <label for="nhour">${Lh("Preferred time","पसंदीदा समय")}</label><select id="nhour">${[6,7,8,9,12,17,19,21,22].map(x=>`<option value="${x}" ${(n.hour||8)===x?"selected":""}>${String(x).padStart(2,"0")}:00</option>`).join("")}</select>
   <h4 style="margin:14px 0 4px">${Lh("1 · Calendar reminder (works on every phone, offline)","1 · कैलेंडर रिमाइंडर (हर फ़ोन पर, बिना इंटरनेट)")}</h4>
   <p class="tiny muted" style="margin:0 0 6px">${Lh("Adds 60 daily events at your time, each with a different spark. Open the file and add it to Google Calendar, Apple Calendar or Outlook.","आपके समय पर 60 दिन के रोज़ाना इवेंट, हर दिन नई चिंगारी के साथ। फ़ाइल खोलकर Google, Apple या Outlook कैलेंडर में जोड़िए।")}</p>
   <button class="btn sm pri" id="nics">📅 ${Lh("Download 60-day reminder (.ics)","60 दिन का रिमाइंडर डाउनलोड करें (.ics)")}</button>
   <h4 style="margin:14px 0 4px">${Lh("2 · App notification","2 · ऐप सूचना")}</h4>
   ${n.on && perm==="granted" ? `<p class="small">✅ ${n.mode==="bg"?Lh("On. Your phone's browser decides the exact time, about once a day.","चालू। ठीक समय आपका ब्राउज़र तय करता है, लगभग दिन में एक बार।"):Lh("On. This browser can't wake the app in the background, so the spark shows when you open the app.","चालू। यह ब्राउज़र ऐप को पीछे से नहीं जगा सकता, इसलिए चिंगारी ऐप खोलने पर दिखेगी।")}</p><button class="btn sm" id="noff">${Lh("Turn off","बंद करें")}</button>`
     : `<button class="btn sm" id="non">🔔 ${Lh("Turn on daily spark","रोज़ की चिंगारी चालू करें")}</button>`}
   <p class="tiny muted" style="margin:8px 0 0">${iOS&&!standalone?Lh("On iPhone, notifications work only after you add this app to your Home Screen (Share → Add to Home Screen, iOS 16.4+), and even then only from a server. Use the calendar reminder for now.","iPhone पर सूचनाएँ तभी चलती हैं जब ऐप होम स्क्रीन पर जोड़ा जाए (शेयर → Add to Home Screen, iOS 16.4+), और तब भी सर्वर से। अभी कैलेंडर रिमाइंडर इस्तेमाल करें।"):Lh("Background daily notifications work best on Android Chrome with the app installed. Everywhere else, the calendar reminder is the reliable choice.","पीछे से रोज़ाना सूचना Android Chrome पर ऐप इंस्टॉल करने पर सबसे अच्छी चलती है। बाक़ी जगह कैलेंडर रिमाइंडर सबसे भरोसेमंद है।")}</p>
  </div>`;
}
function notifWire(){
  const h = $("#nhour"); if (!h) return;
  h.onchange = () => { S.notif = Object.assign(S.notif||{}, {hour:+h.value}); save(); prefsToSW(); };
  $("#nics").onclick = sparkICS;
  const on = $("#non"); if (on) on.onclick = notifOn;
  const off = $("#noff"); if (off) off.onclick = notifOff;
}

/* ---------------- Top 100 most-translated writers (data-top100.js) ---------------- */
let TP = {l:"india", q:"", g:"", free:false};
/* "Hindi (Sadhukkadi / old Hindi)" → Hindi; "Hindi-Urdu (Hindustani), Punjabi" → Hindi-Urdu, Punjabi; "Arabic / English" → Arabic, English */
const langParts = w => (w.lang||"").replace(/\s*\([^)]*\)/g, "").split(/\s*(?:[\/,;]| and )\s*/).map(x => x.trim()).filter(Boolean);
const TOPL = () => (KK.top100 && KK.top100[TP.l]) || [];
VIEWS.top100 = () => {
  const pq = new URLSearchParams(location.hash.split("?")[1]||""); if (pq.get("l")) TP.l = pq.get("l")==="world" ? "world" : "india";
  const langs = [...new Set(TOPL().flatMap(langParts))].sort();
  const n = l => ((KK.top100||{})[l]||[]).length;
  return `<h1>${ICO("top100","🌐")} ${Lh("Top 100 Translated Writers","सबसे ज़्यादा अनूदित 100 लेखक")}</h1>
  <p class="muted">${Lh("Writers whose work has travelled into the most languages — 100 from India's many languages and 100 from the rest of the world. Each one comes with their key works, why they matter to you as a writer, and where to read them, free and legal links first.","वे लेखक जिनकी रचनाएँ सबसे ज़्यादा भाषाओं में पहुँचीं — भारत की अनेक भाषाओं से 100 और बाक़ी दुनिया से 100। हर लेखक के साथ उनकी ख़ास रचनाएँ, लेखक के तौर पर आपके लिए उनकी सीख, और उन्हें कहाँ पढ़ें — पहले मुफ़्त और क़ानूनी लिंक।")}</p>
  <div class="tabs" id="tpl" style="margin-top:12px"><button data-l="india" class="${TP.l==="india"?"on":""}">🪔 ${Lh("India","भारत")} (${n("india")})</button><button data-l="world" class="${TP.l==="world"?"on":""}">🌍 ${Lh("World","दुनिया")} (${n("world")})</button></div>
  <div class="card" style="margin:12px 0"><div class="grid g3">
   <div><label for="tpq">${Lh("Search","खोजें")}</label><input type="search" id="tpq" value="${esc(TP.q)}" placeholder="${Lh("Name, work, language…","नाम, रचना, भाषा…")}"></div>
   <div><label for="tpg">${Lh("Language","भाषा")}</label><select id="tpg"><option value="">${Lh("All languages","सभी भाषाएँ")}</option>${langs.map(g=>`<option value="${esc(g)}" ${TP.g===g?"selected":""}>${esc(GH(g))}</option>`).join("")}</select></div>
   <div><label>&nbsp;</label><label class="small" style="cursor:pointer;color:var(--ink);margin:6px 0 0"><input type="checkbox" id="tpf" ${TP.free?"checked":""}> ${Lh("Only writers with a free read","सिर्फ़ जिनकी रचना मुफ़्त पढ़ सकें")}</label></div>
  </div></div>
  <div class="small muted" id="tpc"></div><div class="grid auto" id="tpr" style="margin-top:8px"></div>
  <p class="tiny muted" style="margin-top:14px">${Lh("How we ranked: no single list counts translations reliably, so each writer was scored on how many languages their work is translated into (publishers, national academies, UNESCO's Index Translationum, which stops around 2010), major prizes, and lasting readership. “Source checked” means a reliable source gives at least that many languages — the real total is often higher, especially for classics; “estimate” means no source gives a count. Links go to legal sources only.","हमने क्रम कैसे तय किया: अनुवादों की गिनती का कोई एक भरोसेमंद स्रोत नहीं है, इसलिए हर लेखक को इन बातों पर आँका गया — उनकी रचनाएँ कितनी भाषाओं में अनूदित हुईं (प्रकाशक, राष्ट्रीय अकादमियाँ, यूनेस्को का इंडेक्स ट्रांसलेशनम, जो लगभग 2010 तक का है), बड़े पुरस्कार, और लंबे समय तक पाठकों में लोकप्रियता। “स्रोत से जाँचा” का मतलब है कि किसी भरोसेमंद स्रोत में कम से कम इतनी भाषाएँ दर्ज हैं — असली गिनती अक्सर ज़्यादा होती है, ख़ासकर पुराने क्लासिक्स की; “अनुमान” का मतलब है कि किसी स्रोत में गिनती नहीं मिली। लिंक सिर्फ़ क़ानूनी स्रोतों के हैं।")}</p>`;
};
AFTER.top100 = () => {
  const run = () => { TP.q = $("#tpq").value; TP.g = $("#tpg").value; TP.free = $("#tpf").checked;
    const res = TOPL().filter(w => (!TP.g || langParts(w).includes(TP.g)) && (!TP.free || (w.read||[]).some(r=>r[2]==="free"))
      && srch([w.n,w.nh,w.lang,w.region,(w.f||[]).join(" "),(w.w||[]).map(x=>x[0]).join(" "),w.hon].join(" "), TP.q));
    $("#tpc").textContent = Lh(`${res.length} writers`, `${res.length} लेखक`);
    $("#tpr").innerHTML = res.map(w => {
      const free = (w.read||[]).filter(r=>r[2]==="free"), paid = (w.read||[]).filter(r=>r[2]!=="free");
      const tr = T[w.mod];
      return `<div class="card"><div class="row between"><span class="chip ${TP.l==="india"?"india":"global"}">#${w.rank} · ${esc(HI ? (w.lang||"").replace(/\s*\(also English\)/," (अंग्रेज़ी में भी)").split("/").map(x=>{const m=x.trim().match(/^(.*?)(\s*\(.*\))?$/); return GH(m[1])+(m[2]||"");}).join("/") : w.lang)}</span><span class="tiny muted">${esc(HI&&w.yHi||w.y||"")}</span></div>
       <h3 style="margin:8px 0 0">${esc(HI ? (w.nh||w.n) : w.n)}</h3><div class="tiny muted">${esc(HI ? w.n : (w.nh||""))}${w.region?` · ${esc(HI&&w.regionHi||w.region)}`:""}</div>
       ${w.tr?`<div class="small" style="margin:6px 0 2px">🌐 ${w.v==="src"?Lh(`Translated into at least <b>${esc(w.tr)}</b> languages <span class="tiny muted">(source checked)</span>`,`कम से कम <b>${esc(w.tr)}</b> भाषाओं में अनूदित <span class="tiny muted">(स्रोत से जाँचा)</span>`):Lh(`Translated into about <b>${esc(w.tr)}</b> languages <span class="tiny muted">(estimate)</span>`,`लगभग <b>${esc(w.tr)}</b> भाषाओं में अनूदित <span class="tiny muted">(अनुमान)</span>`)}</div>`:""}
       ${w.hon?`<div class="tiny muted">🏅 ${esc(HI&&w.honHi||w.hon)}</div>`:""}
       <div class="small" style="margin:6px 0"><b>${Lh("Read","पढ़ें")}:</b> ${(w.w||[]).map(x=>`<i>${esc(x[0])}</i>${x[1]?` (${esc(x[1])})`:""}`).join(", ")}</div>
       ${w.why?`<p class="small" style="margin:6px 0">💡 ${esc(w.why[HI?1:0]||w.why[0])}</p>`:""}
       <div class="row" style="gap:6px;margin-top:6px">${free.map(r=>`<a class="btn sm pri" href="${esc(r[1])}" target="_blank" rel="noopener">📖 ${esc(HI&&r[3]||r[0])} ↗</a>`).join("")}${paid.map(r=>`<a class="btn sm" href="${esc(r[1])}" target="_blank" rel="noopener">🛒 ${esc(HI&&r[3]||r[0])} ↗</a>`).join("")}</div>
       <div class="row" style="gap:6px;margin-top:8px">${tr?`<a class="btn sm ghost" href="#/track/${w.mod}">${ICO(w.mod, tr.icon)} ${Lh("Learn this craft","यह हुनर सीखें")} →</a>`:""}${w.wid!=null&&KK.writers[w.wid]?`<a class="btn sm ghost" href="#/writers?q=${encodeURIComponent(KK.writers[w.wid].n)}">👤 ${Lh("Life story","जीवन-कथा")} →</a>`:""}</div></div>`;
    }).join("") || `<div class="empty">${Lh("No match.","कुछ नहीं मिला।")}</div>`;
  };
  $("#tpq").addEventListener("input", run); $("#tpg").onchange = run; $("#tpf").onchange = run;
  $$("#tpl button").forEach(b => b.onclick = () => { TP.l = b.dataset.l; TP.g = ""; history.replaceState(null, "", "#/top100?l="+TP.l); go(); });
  run();
};

/* ---------------- install the app (home-screen PWA) ----------------
   Android / desktop Chrome and Edge: the browser's own prompt (beforeinstallprompt), kept for our "Install the app" button.
   iPhone / iPad (no prompt): a short illustrated steps box (Share → Add to Home Screen → Add); in Chrome/Firefox on iPhone: "open in Safari first".
   Other Android browsers without the prompt (Samsung Internet, Firefox): menu → "Add to Home screen / Install app". */
const UAS = navigator.userAgent || "";
const IOS = /iPad|iPhone|iPod/.test(UAS) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const IOS_OTHER = IOS && /CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|YaBrowser|DuckDuckGo/.test(UAS);
const ANDR = /Android/.test(UAS);
const isInstalled = () => { try { return matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true; } catch(e) { return false; } };
let BIP = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); BIP = e; if (S.installedAt) { delete S.installedAt; save(); } instRefresh(); });
addEventListener("appinstalled", () => { BIP = null; S.installedAt = today(); save(); instRefresh();
  toast(Lh("Thank you for installing! 🙏 Open Kagaz Qalam Dawaat from your home screen anytime.","ऐप इंस्टॉल करने के लिए शुक्रिया! 🙏 अब होम स्क्रीन से कभी भी काग़ज़ क़लम दवात खोलें।")); });
const instDone = () => isInstalled() || (!!S.installedAt && !BIP);
/* the Home card: not in the file, not once installed, not before the welcome box is done, at most one session a day, never again after 5 "Not now" */
function instCardOK(){ const I = S.inst || {};
  if (FBFILE || instDone() || !(BIP || IOS || ANDR) || (FRESH && !S.welcomed) || (I.n||0) >= 5 || I.no === today()) return false;
  let mine = false; try { mine = sessionStorage.getItem("kq.instS") === today(); } catch(e) {}
  return mine || I.seen !== today(); }
function instCard(){ if (!instCardOK()) return "";
  S.inst = Object.assign({}, S.inst, {seen: today()}); save(); try { sessionStorage.setItem("kq.instS", today()); } catch(e) {}
  return `<div class="card kq-inst" id="instCard"><div class="row between" style="gap:10px;flex-wrap:wrap"><div style="flex:1 1 220px"><b>📲 ${Lh("Install the app","ऐप इंस्टॉल करें")}</b>
   <p class="small muted" style="margin:4px 0 0">${Lh("Add Kagaz Qalam Dawaat to your home screen: it opens in one tap, full screen, even without internet.","काग़ज़ क़लम दवात को होम स्क्रीन पर जोड़ें: एक टैप में, पूरी स्क्रीन पर खुलेगा, बिना इंटरनेट के भी।")}</p></div>
   <div class="row" style="gap:6px"><button class="btn sm pri" type="button" data-inst>${Lh("Install the app","ऐप इंस्टॉल करें")}</button><button class="btn sm ghost" type="button" data-instno>${Lh("Not now","अभी नहीं")}</button></div></div></div>`; }
function instBtn(){
  if (FBFILE) return `<p class="small muted">${Lh("This is the offline file. To install the app, open kagaz-qalam-dawaat.netlify.app in your phone's browser.","यह ऑफ़लाइन फ़ाइल है। ऐप इंस्टॉल करने के लिए फ़ोन के ब्राउज़र में kagaz-qalam-dawaat.netlify.app खोलें।")}</p>`;
  if (instDone()) return `<p class="small">✅ ${Lh("Installed on this device. Open it from your home screen.","इस डिवाइस पर इंस्टॉल है। होम स्क्रीन से खोलें।")}</p>`;
  return `<button class="btn pri" type="button" id="instBtn" data-inst>📲 ${Lh("Install the app","ऐप इंस्टॉल करें")}</button>`; }
function instRefresh(){ const c = $("#instCard"); if (c && (instDone() || !instCardOK())) c.remove();
  const sl = $("#instSlot"); if (sl && !sl.firstChild && route() === "home") sl.innerHTML = instCard();
  const m = $("#minst"); if (m) m.innerHTML = instBtn();
  const t = $("#tinst"); if (t) t.innerHTML = instDone() || FBFILE ? "" : `<button class="btn sm" type="button" data-inst>📲 ${Lh("Install the app","ऐप इंस्टॉल करें")}</button>`; }
function installNow(){
  if (instDone()) return toast(Lh("The app is already installed on this device. ✓","ऐप इस डिवाइस पर पहले से इंस्टॉल है। ✓"));
  if (BIP) { const e = BIP; BIP = null;
    try { e.prompt(); } catch(x) { installSteps(); return; }
    Promise.resolve(e.userChoice).then(c => { if (c && c.outcome === "accepted") { S.installedAt = today(); save(); }
      else toast(Lh("No problem. You can install it later from Settings.","कोई बात नहीं। बाद में सेटिंग्स से इंस्टॉल कर सकते हैं।")); instRefresh(); }, () => {});
    return; }
  installSteps(); }
const ISVG = {
  share: `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8 9H6.5A1.5 1.5 0 0 0 5 10.5v9A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 17.5 9H16M12 3v12M8.5 6.5 12 3l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  add: `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="5.5" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="18.5" r="1.8" fill="currentColor"/></svg>`,
  home: `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4.5V15h-5v5.5H5a1 1 0 0 1-1-1Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  ok: `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`};
const istep = (n, ic, txt, pill) => `<li class="istep"><span class="isn">${n}</span><span class="isi">${ISVG[ic]}</span><span class="ist">${txt}${pill?`<span class="ispill">${pill}</span>`:""}</span></li>`;
function installSteps(){
  const ios = `<h4>${Lh("On iPhone or iPad (Safari)","iPhone या iPad पर (Safari)")}</h4><ol class="isteps">
    ${istep(1, "share", Lh("Tap the <b>Share</b> button (a square with an arrow ↑) at the bottom of the screen. On iPad it is at the top.","स्क्रीन के नीचे <b>शेयर</b> बटन (तीर ↑ वाला चौकोर) दबाएँ। iPad पर यह ऊपर होता है।"))}
    ${istep(2, "add", Lh("Scroll down the list and tap:","सूची में नीचे जाकर यह दबाएँ:"), "Add to Home Screen")}
    ${istep(3, "ok", Lh("Tap <b>Add</b> (top right). The app's icon appears on your home screen.","ऊपर दाईं ओर <b>Add</b> दबाएँ। ऐप का आइकन होम स्क्रीन पर आ जाएगा।"), "Add")}</ol>`;
  const iosOther = `<p class="iwarn">🧭 ${Lh("You are in another browser. On iPhone, apps can be added to the home screen from <b>Safari</b>: open this link in Safari first, then follow the steps.","आप किसी दूसरे ब्राउज़र में हैं। iPhone पर ऐप <b>Safari</b> से होम स्क्रीन पर जुड़ता है: पहले यह लिंक Safari में खोलें, फिर ये क़दम अपनाएँ।")}
    <span class="row" style="gap:6px;margin-top:8px"><button class="btn sm" type="button" id="iCopy">📋 ${Lh("Copy the link","लिंक कॉपी करें")}</button></span></p>`;
  const andr = `<h4>${Lh("On Android (Chrome, Samsung Internet, Firefox…)","Android पर (Chrome, Samsung Internet, Firefox…)")}</h4><ol class="isteps">
    ${istep(1, "menu", Lh("Tap the browser's <b>menu</b>: ⋮ at the top right (in Samsung Internet: ≡ at the bottom).","ब्राउज़र का <b>मेन्यू</b> दबाएँ: ऊपर दाईं ओर ⋮ (Samsung Internet में नीचे ≡)।"))}
    ${istep(2, "home", Lh("Tap one of these (the name depends on the browser):","इनमें से एक दबाएँ (नाम ब्राउज़र के हिसाब से अलग होता है):"), "Add to Home screen · Install app")}
    ${istep(3, "ok", Lh("Confirm with <b>Install</b> or <b>Add</b>.","<b>Install</b> या <b>Add</b> दबाकर पक्का करें।"))}</ol>`;
  const desk = `<h4>${Lh("On a computer (Chrome or Edge)","कंप्यूटर पर (Chrome या Edge)")}</h4><p class="small">${Lh("Click the install icon at the right end of the address bar, or open the browser menu and choose “Install Kagaz Qalam Dawaat”.","एड्रेस बार के दाएँ सिरे पर इंस्टॉल वाला आइकन दबाएँ, या ब्राउज़र मेन्यू में “Install Kagaz Qalam Dawaat” चुनें।")}</p>`;
  const first = IOS ? (IOS_OTHER ? iosOther : "") + ios : ANDR ? andr : desk;
  const rest = IOS ? andr + desk : ANDR ? ios + desk : ios + andr;
  modal(`<div id="isteps"><h3 style="margin-top:0">📲 ${Lh("Add the app to your home screen","ऐप को होम स्क्रीन पर जोड़ें")}</h3>
   <p class="small muted">${Lh("It then opens like any other app, full screen, and works without internet.","फिर यह बाक़ी ऐप की तरह पूरी स्क्रीन पर खुलेगा और बिना इंटरनेट के चलेगा।")}</p>
   ${first}<details class="iother"><summary>${Lh("Other phones and computers","दूसरे फ़ोन और कंप्यूटर")}</summary>${rest}</details></div>`);
  const cp = $("#iCopy"); if (cp) cp.onclick = () => { const u = location.origin + location.pathname;
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast(Lh("Link copied. Now open Safari and paste it.","लिंक कॉपी हो गया। अब Safari खोलकर पेस्ट करें।")), () => toast(u)); };
}
document.addEventListener("click", e => { const t = e.target.closest ? e.target : null; if (!t) return;
  if (t.closest("[data-inst]")) { e.preventDefault(); installNow(); }
  else if (t.closest("[data-instno]")) { e.preventDefault(); const I = S.inst = Object.assign({}, S.inst); I.no = today(); I.n = (I.n||0) + 1; save(); const c = $("#instCard"); if (c) c.remove(); }
  else if (t.closest("[data-share]")) { e.preventDefault(); shareProgress(); } });

/* ---------------- "Share my progress": a picture made on this phone (works offline) ----------------
   It shows ONLY: first name (optional), tester code, level, XP, streak, modules done per started track with their level, Writer Compass type.
   Never the Writing Desk, exercise answers, beat boards, plan notes, sprints or backup data: shareData() is the only thing the picture and text read. */
function shareData(){
  const lv = level().cur, first = String(S.name || "").trim().split(/\s+/)[0].slice(0, 24);
  const tracks = KK.tracks.map(t => { const d = (S.done[t.id] || []).filter(i => typeof i === "number" && t.lessons[i]); if (!d.length) return null;
    const lvs = t.mods ? d.map(i => (t.mods[i] || {}).lv) : []; const top = ["p","a","b"].find(l => lvs.includes(l)) || "b";
    return {name: String(t.name), done: d.length, of: t.lessons.length, lv: KK.levelsMeta[top][HI ? "hi" : "en"]}; }).filter(Boolean);
  return {first, code: (S.trial && S.trial.code) || "", level: String(lv[1]), xp: S.xp || 0, streak: (S.streak && S.streak.count) || 0,
    modules: tracks.reduce((a, t) => a + t.done, 0), tracks, compass: S.compass && CQ.types[S.compass.type] ? cName(S.compass.type) : ""};
}
function shareText(d, withName){
  const who = withName && d.first;
  return [Lh(`${who ? d.first + "'s" : "My"} progress on Kagaz Qalam Dawaat ✍️`, `काग़ज़ क़लम दवात पर ${who ? d.first + " की" : "मेरी"} प्रगति ✍️`),
    `${d.level} · ${d.xp} XP · ${Lh(`${d.streak}-day streak`, `लगातार ${d.streak} दिन`)} · ${Lh(`${d.modules} module${d.modules === 1 ? "" : "s"} done`, `${d.modules} मॉड्यूल पूरे`)}`,
    ...d.tracks.map(t => `• ${t.name}: ${t.done}/${t.of} (${t.lv})`),
    d.compass ? Lh(`Writer Compass: ${d.compass}`, `क़लम-कम्पास: ${d.compass}`) : "",
    d.code ? Lh(`Tester ${d.code}`, `टेस्टर ${d.code}`) : "",
    "kagaz-qalam-dawaat.netlify.app"].filter(Boolean).join("\n"); }
const shImg = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
async function shFonts(fams){ if (!document.fonts || !document.fonts.load) return;
  const w = Promise.all(fams.map(f => document.fonts.load(f, "Kagaz क़लम 0123").catch(() => {}))).then(() => document.fonts.ready);
  await Promise.race([w, new Promise(r => setTimeout(r, 2500))]); }
async function drawShare(d, withName, logo){
  const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
  const SER = HI ? '"Tiro Devanagari Hindi","Noto Serif Devanagari",serif' : '"Cormorant Garamond",Georgia,"Times New Roman",serif';
  const SAN = 'Mukta,Hind,"Noto Sans Devanagari","Noto Sans",system-ui,sans-serif';
  await shFonts([`700 40px Mukta`, `400 40px Mukta`, HI ? `400 40px "Tiro Devanagari Hindi"` : `700 40px "Cormorant Garamond"`, `400 40px "Tiro Devanagari Hindi"`]);
  const CREAM = "#F4E6C3", MUTE = "#A9B2C8", GOLD = "#D4AF37";
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  const gold = (y0, y1) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#F6DC8C"); g.addColorStop(.55, "#D4AF37"); g.addColorStop(1, "#9C7A2B"); return g; };
  const fit = (t, max, size, weight, fam) => { t = String(t); let s = size; x.font = `${weight} ${s}px ${fam}`;
    while (x.measureText(t).width > max && s > size * .62) { s -= 2; x.font = `${weight} ${s}px ${fam}`; }
    if (x.measureText(t).width > max) { while (t.length > 1 && x.measureText(t + "…").width > max) t = t.slice(0, -1); t += "…"; } return t; };
  const txt = (t, X, Y, size, weight, fam, fill, align = "center", max = W - 200) => { t = fit(t, max, size, weight, fam); x.fillStyle = fill; x.textAlign = align; x.fillText(t, X, Y); };
  /* night sky */
  let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0B1430"); g.addColorStop(.55, "#13214C"); g.addColorStop(1, "#0B1430"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  g = x.createRadialGradient(W/2, 190, 20, W/2, 190, 520); g.addColorStop(0, "rgba(246,220,140,.20)"); g.addColorStop(1, "rgba(246,220,140,0)"); x.fillStyle = g; x.fillRect(0, 0, W, 760);
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 46; i++) { const sx = 60 + rnd() * (W - 120), sy = 60 + rnd() * (H - 140), r = .8 + rnd() * 2.2; x.globalAlpha = .25 + rnd() * .5; x.fillStyle = "#F6DC8C"; x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fill(); }
  x.globalAlpha = 1; x.lineWidth = 3; x.strokeStyle = "rgba(212,175,55,.7)"; rr(34, 34, W - 68, H - 68, 36); x.stroke();
  x.lineWidth = 1.2; x.strokeStyle = "rgba(212,175,55,.35)"; rr(48, 48, W - 96, H - 96, 28); x.stroke();
  /* the user's logo */
  const cy = 190, R = 112;
  if (logo) { x.save(); x.beginPath(); x.arc(W/2, cy, R, 0, 7); x.clip(); const s = Math.max(2*R / logo.width, 2*R / logo.height);
    x.drawImage(logo, W/2 - logo.width*s/2, cy - logo.height*s/2, logo.width*s, logo.height*s); x.restore(); }
  else { x.fillStyle = "#16244A"; x.beginPath(); x.arc(W/2, cy, R, 0, 7); x.fill(); }
  x.lineWidth = 5; x.strokeStyle = gold(cy - R, cy + R); x.beginPath(); x.arc(W/2, cy, R + 4, 0, 7); x.stroke();
  /* name of the app */
  if (HI) { txt("काग़ज़ क़लम दवात", W/2, 382, 66, 400, SER, gold(330, 390)); txt("Kagaz Qalam Dawaat", W/2, 432, 34, 600, SAN, MUTE); }
  else { txt("Kagaz Qalam Dawaat", W/2, 380, 76, 700, SER, gold(320, 390)); txt("काग़ज़ क़लम दवात", W/2, 432, 36, 400, '"Tiro Devanagari Hindi",serif', MUTE); }
  x.strokeStyle = "rgba(212,175,55,.55)"; x.lineWidth = 2; x.beginPath(); x.moveTo(W/2 - 170, 468); x.lineTo(W/2 - 22, 468); x.moveTo(W/2 + 22, 468); x.lineTo(W/2 + 170, 468); x.stroke();
  x.fillStyle = GOLD; x.save(); x.translate(W/2, 468); x.rotate(Math.PI/4); x.fillRect(-8, -8, 16, 16); x.restore();
  let y = 548;
  txt(withName && d.first ? Lh(`${d.first}'s writing journey`, `${d.first} की लेखन-यात्रा`) : Lh("My writing journey", "मेरी लेखन-यात्रा"), W/2, y, 50, 600, SAN, CREAM);
  if (d.code) { y += 34; x.font = `700 30px ${SAN}`; const t = Lh(`Tester ${d.code} · 2-week trial`, `टेस्टर ${d.code} · 2 हफ़्ते का ट्रायल`), tw = x.measureText(t).width + 48;
    x.fillStyle = "rgba(212,175,55,.16)"; rr(W/2 - tw/2, y, tw, 52, 26); x.fill(); x.strokeStyle = "rgba(212,175,55,.6)"; x.lineWidth = 2; x.stroke(); txt(t, W/2, y + 37, 30, 700, SAN, "#F6DC8C"); y += 52; }
  y += 74; txt(Lh("LEVEL", "लेवल"), W/2, y, 28, 700, SAN, MUTE); y += 66; txt(d.level, W/2, y, 64, 700, SER, gold(y - 60, y + 6));
  /* three numbers */
  y += 40; const bw = 280, gap = 30, bx = (W - 3*bw - 2*gap) / 2;
  [[d.xp, "XP", "XP"], [d.streak, "day streak", "लगातार दिन"], [d.modules, d.modules === 1 ? "module done" : "modules done", "मॉड्यूल पूरे"]].forEach(([n, en, hi], i) => { const X = bx + i*(bw + gap);
    x.fillStyle = "rgba(22,36,74,.92)"; rr(X, y, bw, 150, 24); x.fill(); x.strokeStyle = "rgba(212,175,55,.45)"; x.lineWidth = 2; x.stroke();
    txt(String(n), X + bw/2, y + 82, 66, 700, SAN, "#F6DC8C", "center", bw - 30); txt(Lh(en, hi), X + bw/2, y + 126, 28, 400, SAN, CREAM, "center", bw - 30); });
  y += 150;
  if (d.compass) { y += 62; txt(Lh(`Writer Compass: ${d.compass}`, `क़लम-कम्पास: ${d.compass}`), W/2, y, 36, 600, SAN, CREAM); }
  /* tracks started (most done first) */
  const tr = d.tracks.slice().sort((a, b) => b.done / b.of - a.done / a.of), room = Math.max(1, Math.floor((1222 - (y + 56)) / 64)), show = tr.slice(0, tr.length > room ? room - 1 : room);
  if (tr.length) { y += 64; txt(Lh("TRACKS", "ट्रैक"), 130, y, 26, 700, SAN, MUTE, "left");
    show.forEach(t => { y += 64; txt(t.name, 130, y, 34, 600, SAN, CREAM, "left", 500); txt(`${t.done}/${t.of} · ${t.lv}`, W - 130, y, 30, 400, SAN, "#F6DC8C", "right", 300);
      x.fillStyle = "rgba(255,255,255,.12)"; rr(130, y + 14, W - 260, 8, 4); x.fill(); x.fillStyle = gold(y, y + 22); rr(130, y + 14, Math.max(8, (W - 260) * t.done / t.of), 8, 4); x.fill(); });
    if (tr.length > show.length) { y += 56; txt(Lh(`+ ${tr.length - show.length} more`, `+ ${tr.length - show.length} और`), 130, y, 28, 400, SAN, MUTE, "left"); } }
  else { y += 80; txt(Lh("Just getting started: the first module is waiting.", "अभी शुरुआत है: पहला मॉड्यूल इंतज़ार कर रहा है।"), W/2, y, 34, 400, SAN, CREAM); }
  txt(Lh("Learn to write anything that moves people", "ऐसा लिखना सीखें जो दिल छू ले"), W/2, H - 112, 30, 400, SAN, MUTE);
  txt("kagaz-qalam-dawaat.netlify.app", W/2, H - 70, 32, 700, SAN, GOLD);
  return cv;
}
const toBlob = cv => new Promise((ok, no) => { try { cv.toBlob(b => b ? ok(b) : no(new Error("no image")), "image/png"); } catch(e) { no(e); } });
async function shareImage(d, withName){
  const logo = await shImg("img/logo-emblem.jpg");
  try { return await toBlob(await drawShare(d, withName, logo)); }
  catch(e) { return toBlob(await drawShare(d, withName, null)); } /* a picture the browser won't let us read back (file://): draw it without the logo */
}
function dlBlob(name, blob){ const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
function shareProgress(){
  const d = shareData(); let withName = !!d.first, blob = null, url = "";
  modal(`<div id="shbox"><h3 style="margin-top:0">📤 ${Lh("Share my progress","मेरी प्रगति साझा करें")}</h3>
   <p class="small muted">${Lh("A picture of your level, XP, streak and tracks. It never shows your writing or your answers.","आपके लेवल, XP, लगातार दिनों और ट्रैक की तस्वीर। इसमें आपका लेखन या आपके जवाब कभी नहीं होते।")}</p>
   ${d.first ? `<label class="shname"><input type="checkbox" id="shName" checked> ${Lh(`Show my first name (${esc(d.first)})`, `मेरा पहला नाम दिखाएँ (${esc(d.first)})`)}</label>` : ""}
   <div class="shprev" id="shPrev"><p class="kq-ld"><i></i>${Lh("Making your picture…","तस्वीर बन रही है…")}</p></div>
   <div class="row shbtns"><button class="btn pri" type="button" id="shGo" disabled>📤 ${Lh("Share","शेयर करें")}</button><button class="btn" type="button" id="shDl" disabled>⬇️ ${Lh("Download","डाउनलोड करें")}</button><button class="btn ghost" type="button" id="shTxt">📋 ${Lh("Copy as text","टेक्स्ट कॉपी करें")}</button></div>
   <div id="shStat" class="tiny muted" role="status" aria-live="polite"></div></div>`);
  const name = "kagaz-qalam-dawaat-progress.png", stat = $("#shStat");
  const fileOK = f => { try { return !!(navigator.canShare && navigator.canShare({files:[f]})); } catch(e) { return false; } };
  const render = async () => { const go1 = $("#shGo"), dl = $("#shDl"); if (!go1) return; go1.disabled = dl.disabled = true;
    try { blob = await shareImage(d, withName); } catch(e) { blob = null; }
    const pv = $("#shPrev"); if (!pv) return;
    if (!blob) { pv.innerHTML = `<p class="small">${Lh("Sorry, this browser could not make the picture. You can still copy your progress as text.","माफ़ कीजिए, यह ब्राउज़र तस्वीर नहीं बना सका। आप अपनी प्रगति टेक्स्ट में कॉपी कर सकते हैं।")}</p>`; return; }
    if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
    pv.innerHTML = `<img id="shImg" src="${url}" width="1080" height="1350" alt="${esc(Lh("Your progress picture: ", "आपकी प्रगति की तस्वीर: ") + shareText(d, withName).replace(/\n/g, " · "))}">`;
    const can = fileOK(new File([blob], name, {type:"image/png"})); go1.style.display = can ? "" : "none"; dl.disabled = false; go1.disabled = !can; dl.classList.toggle("pri", !can); };
  const nm = $("#shName"); if (nm) nm.onchange = () => { withName = nm.checked; render(); };
  $("#shGo").onclick = () => { if (!blob) return; const f = new File([blob], name, {type:"image/png"});
    navigator.share({files:[f], title:"Kagaz Qalam Dawaat", text:shareText(d, withName)}).catch(e => { if (e && e.name !== "AbortError") { dlBlob(name, blob); stat.textContent = Lh("Saved to your downloads instead.","इसकी जगह डाउनलोड में सेव कर दी।"); } }); };
  $("#shDl").onclick = () => { if (!blob) return; dlBlob(name, blob); stat.textContent = Lh("Saved to your downloads.","डाउनलोड में सेव हो गई।"); };
  $("#shTxt").onclick = () => { const t = shareText(d, withName);
    (navigator.clipboard && window.isSecureContext !== false ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { stat.textContent = Lh("Copied. Paste it in WhatsApp or anywhere.","कॉपी हो गया। WhatsApp या कहीं भी पेस्ट करें।"); },
      () => { stat.innerHTML = `<textarea readonly rows="6" id="shTxtBox" style="width:100%">${esc(t)}</textarea>`; const b = $("#shTxtBox"); b.focus(); b.select(); }); };
  render();
}
const shareBtn = (cls = "btn sm ghost") => `<button class="${cls}" type="button" data-share>📤 ${Lh("Share my progress","मेरी प्रगति साझा करें")}</button>`;

/* ---------------- Tester trial (#/trial, 14 days; text in data-trial.js, loaded on this page only) ----------------
   A personal link #/trial?code=P07 sets S.trial = {code, start}. Daily check-in → Netlify form "trial-checkin"; from day 12 the final survey →
   "trial-survey". Both use the feedback page's sender and offline queue (kq.fbq, entries carry their form name). Nothing written in the app is sent. */
const TRN = 14, tcodeOK = c => /^P\d{2}$/.test(c) && c !== "P00";
const trialDay = () => !S.trial || !S.trial.start ? 0 : Math.max(1, Math.round((parse(today()) - parse(S.trial.start)) / 864e5) + 1);
const TX = k => L2(KK.trial.extra[k]);
function trialAsk(code){
  modal(`<h3 style="margin-top:0">🧪 ${Lh("Change your tester code?","टेस्टर कोड बदलें?")}</h3>
   <p>${Lh(`This phone already uses tester code <b>${esc(S.trial.code)}</b>. The code you gave is <b>${esc(code)}</b>. Use ${esc(code)} from now on? Your trial days and answers on this phone stay as they are.`,
     `यह फ़ोन पहले से टेस्टर कोड <b>${esc(S.trial.code)}</b> इस्तेमाल करता है। आपने कोड <b>${esc(code)}</b> दिया है। क्या अब से ${esc(code)} इस्तेमाल करें? इस फ़ोन पर आपके ट्रायल के दिन और जवाब वैसे ही रहेंगे।`)}</p>
   <button class="btn pri" type="button" id="tcYes">${Lh(`Yes, use ${esc(code)}`, `हाँ, ${esc(code)} इस्तेमाल करें`)}</button>`, Lh(`No, keep ${esc(S.trial.code)}`, `नहीं, ${esc(S.trial.code)} रखें`));
  $("#tcYes").onclick = () => { S.trial.code = code; saveNow(); toast(Lh(`Tester code: ${code}`, `टेस्टर कोड: ${code}`)); modalClose(() => go()); }; }
/* "new" | "same" | "ask" (a different code: we ask first) | false (not a valid code) */
function trialSetCode(raw){ const code = String(raw || "").trim().toUpperCase(); if (!tcodeOK(code)) return false;
  if (!S.trial) { S.trial = {code, start: today()}; saveNow(); renderNav(); return "new"; }
  if (S.trial.code === code) return "same"; trialAsk(code); return "ask"; }
const tcodeBad = () => Lh("That code doesn't look right. A tester code is P and two digits, like P07.","यह कोड सही नहीं लगता। टेस्टर कोड P और दो अंकों का होता है, जैसे P07।");
function trialLink(){ const q = new URLSearchParams(location.hash.split("?")[1] || ""); if (!q.has("code")) return;
  try { history.replaceState(history.state, "", "#/trial"); } catch(e) {}
  const r = trialSetCode(q.get("code"));
  if (r === false) setTimeout(() => toast(tcodeBad()), 50); else if (r === "new") setTimeout(() => toast(Lh(`Welcome, tester ${S.trial.code}! 🙏`, `स्वागत है, टेस्टर ${S.trial.code}! 🙏`)), 50); }
const chipsHTML = (name, opts, type = "radio", cur) => `<div class="fbchips" role="${type === "radio" ? "radiogroup" : "group"}">${opts.map(([v, lab, aria]) => {
  const on = Array.isArray(cur) ? cur.includes(v) : cur != null && String(cur) === String(v);
  return `<label class="fbc${on?" on":""}"${aria?` title="${esc(aria)}"`:""}><input type="${type}" name="${name}" value="${esc(v)}"${on?" checked":""}${aria?` aria-label="${esc(aria)}"`:""}>${lab}</label>`; }).join("")}</div>`;
const TMOOD = [["😞","Bad","बुरा"],["😕","Not great","ठीक नहीं"],["😐","Okay","ठीक"],["🙂","Good","अच्छा"],["😍","Great","बहुत बढ़िया"]];
const tprivacy = () => `<p class="tiny muted tpriv">🔒 ${Lh("We never send your writing. Like most websites, our host Netlify also records your IP address and browser type with each message.","हम आपका लेखन कभी नहीं भेजते। ज़्यादातर वेबसाइटों की तरह, हमारी होस्टिंग सेवा Netlify हर संदेश के साथ आपका IP पता और ब्राउज़र की जानकारी भी दर्ज करती है।")}</p>`;
const tfileNote = () => FBFILE ? `<p class="fbfile small">📄 ${Lh("You are using the offline file, which cannot send answers by itself. Copy your answers and send them to the person who runs the trial, or open the online app: kagaz-qalam-dawaat.netlify.app","आप ऑफ़लाइन फ़ाइल चला रहे हैं, जो ख़ुद जवाब नहीं भेज सकती। अपने जवाब कॉपी करके ट्रायल चलाने वाले व्यक्ति को भेजें, या ऑनलाइन ऐप खोलें: kagaz-qalam-dawaat.netlify.app")}</p>` : "";
const tbtns = (id, label) => `<div class="row fbbtns">${FBFILE ? "" : `<button class="btn pri" type="submit" id="${id}Send">📨 ${label}</button>`}<button class="btn ${FBFILE?"pri":"ghost"}" type="button" id="${id}Copy">📋 ${Lh("Copy my answers","मेरे जवाब कॉपी करें")}</button></div><div class="fbstat" id="${id}Stat" role="status" aria-live="polite"></div>`;
function trialPendingNote(){ const n = fbQ().filter(x => /^trial-/.test(x.form || "")).length, el = $("#trq"); if (!el) return; el.hidden = !n;
  el.textContent = n ? Lh(`⏳ ${n} answer${n>1?"s are":" is"} saved on this device and will be sent when you are online.`, `⏳ ${n} जवाब इसी डिवाइस पर रखे हैं, इंटरनेट आते ही भेज दिए जाएँगे।`) : ""; }
function trialIntro(){ return `<div class="card tcard"><p>${Lh("Thank you for helping us test Kagaz Qalam Dawaat for two weeks! Each day there is one small task (10–20 minutes) and a one-minute check-in. On the last days, a five-minute survey.","दो हफ़्ते तक काग़ज़ क़लम दवात को परखने में मदद के लिए शुक्रिया! हर दिन एक छोटा काम (10–20 मिनट) और एक मिनट का हाल-चाल। आख़िरी दिनों में पाँच मिनट का सर्वे।")}</p>
  <p class="small muted">${Lh("Your personal link fills in your tester code by itself. If you have a code (like P07), you can also type it here.","आपका निजी लिंक टेस्टर कोड ख़ुद भर देता है। अगर आपके पास कोड है (जैसे P07), तो यहाँ भी लिख सकते हैं।")}</p>
  <label for="tcode">${Lh("Tester code","टेस्टर कोड")}</label><div class="row" style="gap:8px;flex-wrap:nowrap"><input type="text" id="tcode" maxlength="3" autocomplete="off" autocapitalize="characters" placeholder="P07" style="max-width:140px;min-height:44px">
  <button class="btn pri" type="button" id="tcodeGo">${Lh("Start the trial","ट्रायल शुरू करें")}</button></div><p class="fberr small" id="tcodeErr" role="alert"></p></div>`; }
function trialConsent(){ const li = (en, hi) => `<li>${Lh(en, hi)}</li>`;
  return `<div class="card tcard tconsent" id="tconsent"><h2 style="margin-top:0">${Lh("Before you start","शुरू करने से पहले")}</h2><ul>
   ${li("This is a test of the app, not a test of you. There are no wrong answers.","यह ऐप की परख है, आपकी नहीं। कोई जवाब ग़लत नहीं होता।")}
   ${li("Your writing stays on your phone. We never see it.","आपका लेखन आपके फ़ोन पर ही रहता है। हम उसे कभी नहीं देखते।")}
   ${li("We store your answers under your tester code, not your name, for 90 days.","हम आपके जवाब आपके नाम से नहीं, टेस्टर कोड से, 90 दिन तक रखते हैं।")}
   ${li("You can stop at any time, without giving a reason.","आप कभी भी, बिना वजह बताए, रुक सकते हैं।")}
   ${li("Please don't write about painful personal events just for this test.","कृपया सिर्फ़ इस टेस्ट के लिए अपनी दुखद निजी घटनाओं के बारे में न लिखें।")}
   ${li("If anything upsets you, Tele-MANAS is free and open 24x7: call 14416.","अगर कुछ भी आपको परेशान करे, तो Tele-MANAS मुफ़्त है और 24x7 खुला है: 14416 पर फ़ोन करें।")}
   ${li("Taking part is voluntary. Any thank-you gift does not depend on positive feedback: honest answers help us most.","हिस्सा लेना आपकी मर्ज़ी है। कोई भी धन्यवाद-उपहार अच्छी राय पर निर्भर नहीं है: सच्चे जवाब ही सबसे ज़्यादा मदद करते हैं।")}
   ${li("This trial is for adults only (18 or older).","यह ट्रायल सिर्फ़ वयस्कों के लिए है (18 साल या उससे ज़्यादा)।")}</ul>
   <div class="row" style="gap:8px"><button class="btn pri" type="button" id="tagree">✅ ${Lh("I agree (I am 18 or older)","मैं सहमत हूँ (मेरी उम्र 18 या ज़्यादा है)")}</button><a class="btn ghost" href="#/home">${Lh("Not now","अभी नहीं")}</a></div></div>`; }
function trialDots(N){ const T0 = S.trial; return `<div class="tdots" role="list" aria-label="${Lh("14 days","14 दिन")}">${Array.from({length:TRN}, (_, i) => { const n = i + 1;
  const st = (T0.done||{})[n] || (T0.ci||{})[n] ? "done" : n === N ? "now" : n < N ? "miss" : "";
  const lab = `${Lh("Day","दिन")} ${n}${st==="done"?Lh(": done",": पूरा"):st==="now"?Lh(": today",": आज"):""}`;
  return `<span role="listitem" class="tdot ${st}" title="${lab}" aria-label="${lab}">${n}</span>`; }).join("")}</div>`; }
function trialCheckin(n){ const c = (S.trial.ci || {})[n], E = KK.trial.checkin;
  return `<form class="card fbf tform" id="tci" novalidate><h2 style="margin-top:0">📝 ${Lh("Daily check-in (1 minute)","आज का हाल-चाल (1 मिनट)")}</h2>
   ${c ? `<p class="small tsent">✅ ${c.st === "sent" ? Lh("You sent today's check-in. You can change your answers and send again.","आपने आज का हाल-चाल भेज दिया है। चाहें तो जवाब बदलकर फिर भेज सकते हैं।") : Lh("Today's check-in is saved on this device and will be sent when you are online. You can still change it.","आज का हाल-चाल इसी डिवाइस पर रखा है, इंटरनेट आते ही भेज दिया जाएगा। आप अब भी इसे बदल सकते हैं।")}</p>` : ""}
   <fieldset id="tciO"><legend>${TX("opened")} <span class="fbreq">*</span></legend>${chipsHTML("tco", [["yes", Lh("Yes","हाँ")], ["no", Lh("No","नहीं")]], "radio", c && c.opened)}</fieldset>
   <fieldset><legend>${TX("minutes")}</legend>${chipsHTML("tcm", E.minutes.map(m => [m[0], Lh(m[1], m[2])]), "radio", c && c.minutes)}</fieldset>
   <fieldset><legend>${TX("did")}</legend>${chipsHTML("tcd", E.did.map(m => [m[0], Lh(m[1], m[2])]), "checkbox", c ? c.did : [])}</fieldset>
   <label for="tcx">${TX("confusing")}</label><textarea id="tcx" rows="3" maxlength="600" placeholder="${Lh("For example: I couldn't find the quiz in Module 2.","जैसे: मॉड्यूल 2 में क्विज़ नहीं मिला।")}">${esc(c ? c.confusing : "")}</textarea>
   <p class="tiny muted">${Lh("Please don't paste your own writing here.","कृपया यहाँ अपना लेखन न डालें।")}</p>
   <fieldset><legend>${TX("mood")}</legend>${chipsHTML("tcmo", TMOOD.map((m, i) => [String(i+1), `<span aria-hidden="true">${m[0]}</span>`, `${i+1}/5 · ${Lh(m[1], m[2])}`]), "radio", c && c.mood)}</fieldset>
   <p class="fberr small" id="tciErr" role="alert"></p>
   ${tfileNote()}${tbtns("tci", Lh("Send check-in","हाल-चाल भेजें"))}${tprivacy()}</form>`; }
function trialSurvey(N){
  if (N < 12) return `<div class="card tcard tlock" id="tsLock"><h2 style="margin-top:0">🔒 ${Lh("Final survey","आख़िरी सर्वे")}</h2><p class="small muted">${Lh(`The five-minute final survey opens on day 12 (in ${12 - N} day${12 - N > 1 ? "s" : ""}).`, `पाँच मिनट का आख़िरी सर्वे 12वें दिन खुलेगा (${12 - N} दिन बाद)।`)}</p></div>`;
  if (S.trial.survey) return `<div class="card tcard tsent" id="tsDone"><h2 style="margin-top:0">🙏 ${Lh("Survey sent — thank you!","सर्वे भेज दिया — शुक्रिया!")}</h2><p class="small">${S.trial.survey === "queued" ? Lh("It is saved on this device and will be sent when you are online.","यह इसी डिवाइस पर रखा है, इंटरनेट आते ही भेज दिया जाएगा।") : Lh("Your answers will help us make the app better for every writer.","आपके जवाब से हम ऐप को हर लेखक के लिए बेहतर बनाएँगे।")}</p></div>`;
  const E = KK.trial.extra, sc = E.scale, five = (name, i0) => chipsHTML(name, [1,2,3,4,5].map(v => [String(v), String(v), `${v} · ${L2(sc[v-1])}`]));
  const scaleKey = `<p class="tiny muted tkey">1 = ${L2(sc[0])} · 5 = ${L2(sc[4])}</p>`;
  return `<form class="card fbf tform" id="tsv" novalidate><h2 style="margin-top:0">🏁 ${Lh("Final survey (about 5 minutes)","आख़िरी सर्वे (लगभग 5 मिनट)")}</h2>
   <p class="small muted">${Lh("How much do you agree with each sentence? Go with your first feeling.","हर वाक्य से आप कितना सहमत हैं? जो पहले मन में आए, वही चुनें।")}</p>${scaleKey}
   ${KK.trial.sus.map((s, i) => `<fieldset class="tq" data-req="sus${i+1}"><legend>${i+1}. ${esc(L2(s))} <span class="fbreq">*</span></legend>${five("sus" + (i+1))}</fieldset>`).join("")}
   <fieldset class="tq" data-req="feels_like_me"><legend>${esc(TX("feels_like_me"))} <span class="fbreq">*</span></legend>${five("feels_like_me")}</fieldset>
   <label class="fbinc tenonly"><input type="checkbox" id="tsEn"> ${esc(TX("english_only"))}</label>
   <fieldset class="tq thi" data-req="hindi_clear"><legend>${esc(TX("hindi_clear"))} <span class="fbreq">*</span></legend>${five("hindi_clear")}</fieldset>
   <fieldset class="tq thi" data-req="hindi_natural"><legend>${esc(TX("hindi_natural"))} <span class="fbreq">*</span></legend>${five("hindi_natural")}</fieldset>
   <div class="tq" data-req="most_useful"><label for="tsU">${esc(TX("most_useful"))} <span class="fbreq">*</span></label><textarea id="tsU" rows="2" maxlength="600"></textarea></div>
   <div class="tq" data-req="most_confusing"><label for="tsC">${esc(TX("most_confusing"))} <span class="fbreq">*</span></label><textarea id="tsC" rows="2" maxlength="600"></textarea></div>
   <label for="tsW">${esc(TX("wrong_fact"))}</label><textarea id="tsW" rows="2" maxlength="600"></textarea>
   <fieldset class="tq" data-req="recommend"><legend>${esc(TX("recommend"))} <span class="fbreq">*</span></legend>${chipsHTML("recommend", Array.from({length:11}, (_, v) => [String(v), String(v), `${v}/10`]))}</fieldset>
   <fieldset><legend>${esc(TX("pay"))}</legend>${chipsHTML("tsp", KK.trial.pay.map(p => [p[0], Lh(p[1], p[2])]), "checkbox")}</fieldset>
   <label for="tsP">${esc(TX("price"))}</label><input type="text" id="tsP" maxlength="200" placeholder="${Lh("For example: ₹99 a month for workshops","जैसे: वर्कशॉप के लिए ₹99 महीना")}">
   <p class="tiny muted">${Lh("Please don't paste your own writing here.","कृपया यहाँ अपना लेखन न डालें।")}</p>
   <p class="fberr small" id="tsvErr" role="alert"></p>
   ${tfileNote()}${tbtns("tsv", Lh("Send survey","सर्वे भेजें"))}${tprivacy()}</form>`; }
VIEWS.trial = () => {
  trialLink();
  const h = `<h1>${ICO("trial","🧪")} ${Lh("Tester trial","टेस्टर ट्रायल")}</h1>`;
  if (!S.trial) return h + trialIntro();
  if (!S.trial.consent) return h + `<p class="small muted">${Lh(`Tester code ${esc(S.trial.code)}`, `टेस्टर कोड ${esc(S.trial.code)}`)}</p>` + trialConsent();
  const N = trialDay(), fin = N > TRN, n = Math.min(N, TRN), task = KK.trial.days[n - 1], done = !!(S.trial.done || {})[n];
  return h + `<div class="card tcard thead2"><div class="row between" style="gap:8px;flex-wrap:wrap"><div>
     <div class="tday">${fin ? Lh("Trial finished — thank you! 🙏","ट्रायल पूरा हुआ — शुक्रिया! 🙏") : Lh(`Day ${n} of ${TRN}`, `${TRN} में से दिन ${n}`)}</div>
     <span class="chip">${Lh("Tester","टेस्टर")} ${esc(S.trial.code)}</span></div>${shareBtn()}</div>${trialDots(fin ? TRN + 1 : n)}</div>
   ${fin ? `<div class="card tcard"><p>${Lh("You have finished the 14 days. Thank you for your time and your honest answers! If you haven't sent the final survey yet, it is below.","आपने 14 दिन पूरे कर लिए। अपने समय और सच्चे जवाबों के लिए शुक्रिया! अगर आख़िरी सर्वे अभी नहीं भेजा है, तो वह नीचे है।")}</p></div>`
     : `<div class="card tcard ttask" id="ttask"><div class="muted small">${Lh("TODAY'S TASK","आज का काम")} · ${Lh(`about ${task[2]} minutes`, `लगभग ${task[2]} मिनट`)}</div>
     <p class="ttxt">${esc(L2(task))}</p>
     <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn ${done?"":"pri"}" type="button" id="tdone" aria-pressed="${done}">${done ? "✅ " + Lh("Done!","हो गया!") : "☐ " + Lh("Mark today's task done","आज का काम पूरा हुआ")}</button>
     ${n === 1 ? `<span id="tinst">${instDone() || FBFILE ? "" : `<button class="btn sm" type="button" data-inst>📲 ${Lh("Install the app","ऐप इंस्टॉल करें")}</button>`}</span><a class="btn sm ghost" href="#/compass">🧭 ${Lh("Writer Compass","क़लम-कम्पास")}</a>` : ""}
     ${n === 8 || n === 14 ? shareBtn("btn sm") : ""}</div></div>
     ${trialCheckin(n)}`}
   ${trialSurvey(N)}
   <p class="tiny muted fbq" id="trq" hidden></p>
   <p class="tiny muted">${Lh("Something broken or confusing at any time? ","कभी भी कुछ टूटा या उलझा लगे? ")}<a href="#/feedback">${Lh("Send feedback","अपनी राय भेजें")}</a></p>`; };
/* the details every trial answer carries (no name, no writing) */
const tmeta = () => ({code: S.trial.code, lang: S.lang, device: fbDevice(), "app-version": FBVER});
function trialSend(form, fields, stat, btn, onDone){
  const en = {id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), t: Date.now(), form, f: fields}; en.f.fid = en.id;
  const lbl = btn ? btn.innerHTML : ""; if (btn) { btn.disabled = true; btn.textContent = Lh("Sending…","भेजा जा रहा है…"); }
  const fin = ok => { if (btn) { btn.disabled = false; btn.innerHTML = lbl; } onDone(ok); trialPendingNote(); };
  const queue = () => { /* an older unsent copy of the same day's check-in is replaced, not sent twice */
    fbQset(fbQ().filter(x => x.id !== en.id && !(form === "trial-checkin" && x.form === form && x.f.code === fields.code && x.f.day === fields.day)).concat(en)); fin(false); };
  if (navigator.onLine === false) { queue(); return; }
  fbPost(en.f, form).then(() => { fin(true); fbFlush(); }, queue); }
function tcopy(text){ (navigator.clipboard && window.isSecureContext !== false ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast(Lh("Copied","कॉपी हो गया")), () => {
  modal(`<h3>${Lh("Copy your answers","अपने जवाब कॉपी करें")}</h3><textarea readonly rows="10" id="tcopytxt">${esc(text)}</textarea>`); const t = $("#tcopytxt"); if (t) { t.focus(); t.select(); } }); }
AFTER.trial = () => {
  trialPendingNote(); fbFlush();
  const marks = f => $$(".fbc input", f).forEach(i => i.addEventListener("change", () => $$(".fbc", f).forEach(l => l.classList.toggle("on", l.querySelector("input").checked))));
  const val = (f, name) => { const r = $(`input[name="${name}"]:checked`, f); return r ? r.value : ""; };
  const vals = (f, name) => $$(`input[name="${name}"]:checked`, f).map(i => i.value);
  const go1 = $("#tcodeGo"); if (go1) { const inp = $("#tcode"), err = $("#tcodeErr");
    const start = () => { const r = trialSetCode(inp.value); if (r === false) { err.textContent = tcodeBad(); inp.setAttribute("aria-invalid", "true"); inp.focus(); return; } go(); };
    go1.onclick = start; inp.addEventListener("keydown", e => { if (e.key === "Enter") start(); }); }
  const ag = $("#tagree"); if (ag) ag.onclick = () => { S.trial.consent = today(); saveNow(); toast(Lh("Thank you! Your trial has started. 🙏","शुक्रिया! आपका ट्रायल शुरू हो गया। 🙏")); go(); };
  const N = trialDay(), n = Math.min(N, TRN);
  const td = $("#tdone"); if (td) td.onclick = () => { const D = S.trial.done = S.trial.done || {}; if (D[n]) delete D[n]; else { D[n] = 1; if (!S.ticks["xp:trial-task:" + n]) { S.ticks["xp:trial-task:" + n] = 1; addXP(5, Lh("Trial task done","ट्रायल का काम पूरा")); } } save(); go(true); };
  /* daily check-in */
  const ci = $("#tci"); if (ci) { marks(ci);
    const fields = () => { const did = vals(ci, "tcd"); return Object.assign(tmeta(), {day: String(n), opened: val(ci, "tco"), minutes: val(ci, "tcm"), did: did.join(","), confusing: $("#tcx").value.trim().slice(0, 600), mood: val(ci, "tcmo")}); };
    const ok = () => { if (val(ci, "tco")) { $("#tciErr").textContent = ""; return true; } $("#tciErr").textContent = Lh("Please answer the first question.","कृपया पहले सवाल का जवाब दें।"); $("#tciO").scrollIntoView({block:"center"}); return false; };
    const text = () => { const f = fields(); return [`Kagaz Qalam Dawaat — trial check-in`, `Code: ${f.code} · Day ${f.day}`, `Opened: ${f.opened || "-"} · Minutes: ${f.minutes || "-"}`, `Used: ${f.did || "-"}`, `Confusing: ${f.confusing || "-"}`, `Mood: ${f.mood || "-"}/5`, `Language: ${f.lang} · Device: ${f.device} · Version: ${f["app-version"]}`].join("\n"); };
    $("#tciCopy").onclick = () => { if (ok()) tcopy(text()); };
    ci.addEventListener("submit", e => { e.preventDefault(); if (FBFILE || !S.trial.consent || !ok()) return; const f = fields(), st = $("#tciStat");
      S.trial.ci = S.trial.ci || {}; S.trial.ci[n] = {opened: f.opened, minutes: f.minutes, did: f.did ? f.did.split(",") : [], confusing: f.confusing, mood: f.mood, st: "queued"}; save();
      trialSend("trial-checkin", f, st, $("#tciSend"), sent => { if (sent) S.trial.ci[n].st = "sent"; save();
        if (!S.ticks["xp:trial-ci:" + n]) { S.ticks["xp:trial-ci:" + n] = 1; addXP(5, Lh("Daily check-in","आज का हाल-चाल")); }
        go(true); const s2 = $("#tciStat"); if (s2) { s2.className = "fbstat " + (sent ? "good" : "wait"); s2.innerHTML = sent ? `<b>${Lh("Thank you! 🙏","शुक्रिया! 🙏")}</b> ${Lh("Today's check-in has reached us.","आज का हाल-चाल हम तक पहुँच गया।")}` : `<b>${Lh("Saved on this device.","इसी डिवाइस पर रख लिया।")}</b> ${Lh("It will be sent automatically when you are online.","इंटरनेट आते ही यह अपने-आप भेज दिया जाएगा।")}`; } }); }); }
  /* final survey */
  const sv = $("#tsv"); if (sv) { marks(sv);
    const en = $("#tsEn"), hiq = () => $$(".thi", sv);
    en.onchange = () => hiq().forEach(fs => { fs.disabled = en.checked; fs.classList.toggle("off", en.checked); });
    const fields = () => { const f = tmeta(); KK.trial.sus.forEach((_, i) => f["sus" + (i+1)] = val(sv, "sus" + (i+1)));
      return Object.assign(f, {feels_like_me: val(sv, "feels_like_me"), hindi_clear: en.checked ? "english-only" : val(sv, "hindi_clear"), hindi_natural: en.checked ? "english-only" : val(sv, "hindi_natural"),
        most_useful: $("#tsU").value.trim().slice(0, 600), most_confusing: $("#tsC").value.trim().slice(0, 600), wrong_fact: $("#tsW").value.trim().slice(0, 600),
        recommend: val(sv, "recommend"), pay: vals(sv, "tsp").join(","), price: $("#tsP").value.trim().slice(0, 200)}); };
    const ok = () => { const f = fields(); let first = null;
      $$(".tq", sv).forEach(q => { const miss = !f[q.dataset.req]; q.classList.toggle("tmiss", miss); if (miss && !first) first = q; });
      $("#tsvErr").textContent = first ? Lh("Please answer the questions marked in red.","कृपया लाल निशान वाले सवालों के जवाब दें।") : "";
      if (first) first.scrollIntoView({block:"center"}); return !first; };
    $("#tsvCopy").onclick = () => { if (!ok()) return; const f = fields(); tcopy(["Kagaz Qalam Dawaat — trial survey", ...Object.entries(f).map(([k, v]) => `${k}: ${v || "-"}`)].join("\n")); };
    sv.addEventListener("submit", e => { e.preventDefault(); if (FBFILE || !S.trial.consent || !ok()) return;
      trialSend("trial-survey", fields(), $("#tsvStat"), $("#tsvSend"), sent => { S.trial.survey = sent ? "sent" : "queued"; save();
        if (!S.ticks["xp:trial-survey"]) { S.ticks["xp:trial-survey"] = 1; addXP(30, Lh("Final survey — thank you!","आख़िरी सर्वे — शुक्रिया!")); } go(true); }); }); }
};
/* the Home card for testers */
function trialHome(){ if (!S.trial) return ""; const N = trialDay(), fin = N > TRN;
  return `<a class="card click thome" href="#/trial" style="text-decoration:none;color:inherit;display:block;margin-top:16px"><div class="row between" style="gap:8px;flex-wrap:wrap"><b>🧪 ${Lh("Tester trial","टेस्टर ट्रायल")} · ${fin ? Lh("finished, thank you!","पूरा हुआ, शुक्रिया!") : Lh(`Day ${N} of ${TRN}`, `${TRN} में से दिन ${N}`)}</b><span class="small">${!S.trial.consent ? Lh("Start →","शुरू करें →") : (S.trial.ci||{})[N] ? "✅ " + Lh("Checked in today","आज का हाल-चाल हो गया") : Lh("Today's task and check-in →","आज का काम और हाल-चाल →")}</span></div></a>`; }
/* Settings: install, tester code, share */
function meExtra(){ return `<div class="card" id="minstc"><h3>📲 ${Lh("Install the app","ऐप इंस्टॉल करें")}</h3><p class="small muted">${Lh("Opens from your home screen in one tap, full screen, and works without internet.","होम स्क्रीन से एक टैप में, पूरी स्क्रीन पर खुलता है और बिना इंटरनेट के चलता है।")}</p><div id="minst">${instBtn()}</div></div>
  <div class="card"><h3>📤 ${Lh("Share my progress","मेरी प्रगति साझा करें")}</h3><p class="small muted">${Lh("A picture of your level, XP, streak and tracks for WhatsApp or Instagram. Never your writing.","WhatsApp या Instagram के लिए आपके लेवल, XP, लगातार दिनों और ट्रैक की तस्वीर। आपका लेखन कभी नहीं।")}</p>${shareBtn("btn sm")}</div>
  <div class="card" id="mtrial"><h3>🧪 ${Lh("Tester code","टेस्टर कोड")}</h3><p class="small muted">${Lh("Only for people testing the app. Your personal link fills it in by itself.","सिर्फ़ ऐप परखने वालों के लिए। आपका निजी लिंक इसे ख़ुद भर देता है।")}</p>
   <label for="mtcode" class="sr-only">${Lh("Tester code","टेस्टर कोड")}</label><div class="row" style="gap:8px;flex-wrap:nowrap"><input type="text" id="mtcode" maxlength="3" autocomplete="off" autocapitalize="characters" placeholder="P07" value="${esc(S.trial ? S.trial.code : "")}" style="max-width:120px;min-height:44px"><button class="btn sm" type="button" id="mtcodeGo">${Lh("Save code","कोड सेव करें")}</button>${S.trial ? `<a class="btn sm ghost" href="#/trial">${Lh("Open the trial →","ट्रायल खोलें →")}</a>` : ""}</div><p class="small" id="mtcodeSt" role="status"></p></div>`; }
function meExtraWire(){ const b = $("#mtcodeGo"); if (!b) return; const inp = $("#mtcode"), st = $("#mtcodeSt");
  const save1 = () => { const r = trialSetCode(inp.value); st.className = "small" + (r === false ? " fberr" : "");
    st.textContent = r === false ? tcodeBad() : r === "ask" ? "" : Lh(`Saved: tester ${S.trial.code}.`, `सेव हो गया: टेस्टर ${S.trial.code}।`); if (r === "new") setTimeout(() => go(), 900); };
  b.onclick = save1; inp.addEventListener("keydown", e => { if (e.key === "Enter") save1(); }); }

/* ---------------- boot ---------------- */
if (history.state && history.state.kqModal) try { history.replaceState(null, ""); } catch(e) {} /* a reload while a pop-up was open: no pop-up now, so no step to take back */
$("#brandIcon").outerHTML = KK.iconOf(S.mark || "a");
runHooks(); /* the single offline file: every file is already here, so prepare it all now */
go(); translate(document.body);
need(["data-saathi.js"]).then(saathiInit, () => {}); /* Qalam Saathi joins a moment after the first page */
let introShown = false;
/* the full opening (6 s, with the whole first phrase of the theme) on a first visit and once a week; other sessions get the 2.3 s sound logo */
try { if (!sessionStorage.getItem("kq.intro")) { sessionStorage.setItem("kq.intro","1"); introShown = !REDUCED;
  const full = !(Date.now() - (+localStorage.getItem("kq.fullOpen") || 0) < 7*864e5);
  if (full && !REDUCED) localStorage.setItem("kq.fullOpen", String(Date.now()));
  showIntro({cut: full ? CUTS.full : CUTS.short}); } } catch(e) {}
/* first visit: choose language and name */
function welcome(){
  const hiGuess = /^hi\b/i.test(navigator.language||"") || HI;
  let lang = hiGuess ? "hi" : "en";
  const W = l => l === "hi" ? {h:"🪶 स्वागत है", p:"काग़ज़ क़लम दवात में आपका स्वागत है। हर लेखक की शुरुआत एक कोरे काग़ज़ और एक वजह से होती है — हमें ख़ुशी है कि आप यहाँ हैं। अपनी रफ़्तार से सीखिए, अपनी भाषा में लिखिए।", lang:"भाषा", name:"आपका नाम (वैकल्पिक)", ph:"जैसे सीमा", plan:"मेरी लेखन-राह खोजें →", go:"बस घूमकर देखूँ", inst:"सुझाव: ऐप को होम स्क्रीन पर जोड़ लें (सेटिंग्स → ऐप इंस्टॉल करें), फिर यह एक टैप में खुलेगा।"}
                           : {h:"🪶 Welcome", p:"Welcome to Kagaz Qalam Dawaat. Every writer begins with a blank page and a reason — we're glad you're here. Learn at your own pace, write in your own language.", lang:"Language", name:"Your name (optional)", ph:"e.g. Seema", plan:"Find my writing path →", go:"Just explore", inst:"Tip: add the app to your home screen (Settings → Install the app) so it opens in one tap."};
  const draw = () => { const t = W(lang), nm = $("#wname") ? $("#wname").value : S.name;
    return `<div id="wbox" lang="${lang}" data-notr><div class="wl"><h2 style="margin-top:0">${t.h}</h2><p class="small">${t.p}</p>${isInstalled() || FBFILE ? "" : `<p class="tiny muted wtip">📲 ${t.inst}</p>`}</div>
     <div class="wr"><label>${t.lang} · ${lang==="hi"?"Language":"भाषा"}</label><div class="row"><button class="btn ${lang==="en"?"pri":""}" data-wl="en">English</button><button class="btn ${lang==="hi"?"pri":""}" data-wl="hi">हिन्दी</button></div>
     <label for="wname" style="margin-top:12px">${t.name}</label><input type="text" id="wname" value="${esc(nm)}" placeholder="${t.ph}">
     <div class="row" style="margin-top:14px"><button class="btn pri" id="wplan">${t.plan}</button><button class="btn" id="wgo">${t.go}</button></div></div></div>`; };
  const closeL = () => lang === "hi" ? "बंद करें" : "Close";
  modal(draw(), closeL());
  const wire = () => {
    $$("[data-wl]").forEach(b => b.onclick = () => { lang = b.dataset.wl; $("#wbox").outerHTML = draw(); const c = $("#modalBody [data-close]"); if (c) c.textContent = closeL(); wire(); });
    const done = dest => { S.name = $("#wname").value.trim() || S.name; S.welcomed = true;
      modalClose(() => { if (dest) location.hash = dest; if (lang !== S.lang) { if (swFirst) try { sessionStorage.setItem("kq.offNote", "1"); } catch(e) {} setLang(lang); } else { saveNow(); go(); } }); };
    $("#wplan").onclick = () => done("#/compass"); $("#wgo").onclick = () => done(""); };
  wire();
}
if (FRESH && !S.welcomed) { if (introShown && $("#intro").classList.contains("on")) afterIntro = welcome; else setTimeout(welcome, 300); }
$("#skip").onclick = e => { e.preventDefault(); const v=$("#view"); v.focus(); v.scrollIntoView(); };
let swFirst = false, offShown = false;
const offReady = () => { if (offShown) return; offShown = true; toast(Lh("✓ Ready offline — the app now works without internet.","✓ ऑफ़लाइन तैयार — अब ऐप बिना इंटरनेट के चलेगा।")); };
/* for tests and the curious: the loader's state */
const KQ = window.KQ = {lazy: !INLINE && !!IDX, warmed: false, need, loaded: isLoaded, search: q => need(ALLDATA()).then(() => qsSearch(q)),
  shareData, shareText, shareImage, shareSrc: [shareData, shareText, drawShare, shareImage].map(String).join("\n"), trialDay, installState: () => ({bip: !!BIP, installed: instDone(), ios: IOS, iosOther: IOS_OTHER, android: ANDR})};
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  const firstInstall = swFirst = !navigator.serviceWorker.controller;
  /* the welcome box reloads the page when the language changes: say "ready offline" again, now in the chosen language */
  let pend = false; try { pend = sessionStorage.getItem("kq.offNote") === "1"; sessionStorage.removeItem("kq.offNote"); } catch(e) {}
  let saving = 0;
  /* the worker says so when every file of the app is in its cache (it answers at once when that is already true) */
  navigator.serviceWorker.addEventListener("message", e => { const d = e.data || {};
    if (d.kqd === "warm-done") { KQ.warmed = true; clearTimeout(saving); if (firstInstall || pend) offReady(); } });
  navigator.serviceWorker.register("sw.js").catch(()=>{});
  /* once the first page is on screen and the phone is quiet, the worker caches everything else in small low-priority batches,
     so every page (fonts, pictures, music too) works offline later; the first visit itself only downloads what it shows */
  const warm = () => navigator.serviceWorker.ready.then(reg => { if (reg.active) reg.active.postMessage({kqd:"warm"});
    if (firstInstall) saving = setTimeout(() => { if (!KQ.warmed) toast(Lh("Saving the app for offline use… keep this page open for a moment (Wi-Fi is best).","ऐप ऑफ़लाइन इस्तेमाल के लिए सेव हो रहा है… पेज थोड़ी देर खुला रखें (Wi-Fi सबसे अच्छा)।")); }, 2500); }).catch(()=>{});
  const idle = () => setTimeout(() => (window.requestIdleCallback || (f => f()))(warm, {timeout: 3000}), 1500);
  if (document.readyState === "complete") idle(); else addEventListener("load", idle, {once: true});
}
})();
