// Zero Job Update motion engine: builds scenes from a JSON spec and draws any time t deterministically.
// Uses your logo when spec.logo (or brand/logo.png) is set; otherwise a neutral placeholder mark.
let LOGO_SRC = null;
let LID = 0;
const LOGO = (s = 64) => (LID++, LOGO_SRC) ? `<img src="${LOGO_SRC}" style="height:${s}px;width:auto;display:block">` : `<svg width="${s*0.83}" height="${s}" viewBox="200 130 680 820">  <defs>    <linearGradient id="zg${LID}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#A9C2FF"/></linearGradient>    <mask id="zm${LID}"><rect x="0" y="0" width="1080" height="1080" fill="#fff"/><circle cx="708" cy="283" r="101" fill="#000"/></mask>  </defs>  <path mask="url(#zm${LID})" fill="url(#zg${LID})" fill-rule="evenodd" d="M540 147a320 393 0 1 0 0.01 0ZM540 261a204 279 0 1 1 -0.01 0Z"/>  <circle cx="708" cy="283" r="67" fill="#FF7A1A"/>  <rect x="482" y="438" width="116" height="90" rx="28" fill="none" stroke="#FFFFFF" stroke-width="30"/>  <rect x="398" y="502" width="284" height="187" rx="30" fill="#FFFFFF"/>  <rect x="508" y="567" width="64" height="44" rx="12" fill="#2F6BFF"/></svg>`;

const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// *saffron*  _mint_  ~coral~  [[marker]]
const rich = s => esc(s).replace(/&lt;(\/?)b&gt;/g, "<$1b>").replace(/\*(.+?)\*/g, '<span class="hl">$1</span>').replace(/_(.+?)_/g, '<span class="mt">$1</span>')
  .replace(/~(.+?)~/g, '<span class="cr">$1</span>').replace(/\[\[(.+?)\]\]/g, '<span class="mark">$1</span>');
const A = (a, d, extra = "") => `data-a="${a}" data-d="${d}" ${extra}`;

// headline split into words that rise one by one (keeps rich markup per word)
function words(text, d0, step = 0.07, cls = "") {
  const out = []; let i = 0, open = null;
  const M = { "*": "hl", "_": "mt", "~": "cr" };
  for (const line of String(text).split("\n")) {
    for (let w of line.split(" ").filter(Boolean)) {
      if (!open && M[w[0]]) { open = w[0]; w = w.slice(1); }
      const c = open; let post = "";
      if (open) {
        const k = w.lastIndexOf(open);
        if (k >= 0 && /^[^A-Za-z0-9]*$/.test(w.slice(k + 1))) { post = w.slice(k + 1); w = w.slice(0, k); open = null; }
      }
      const inner = c ? `<span class="${M[c]}">${esc(w)}</span>${esc(post)}` : rich(w);
      out.push(`<span class="w ${cls}" ${A("rise", (d0 + i++ * step).toFixed(2))}>${inner}</span>`);
    }
    out.push("<br>");
  }
  out.pop(); return out.join("");
}

const T = {
  hook: s => `
    <div class="ghost" ${A("ghost", 0)}>${LOGO(980)}</div>
    ${s.kicker ? `<div class="kicker ${s.kc || ""}" ${A("pop", 0.05)}>${esc(s.kicker)}</div>` : ""}
    ${s.big ? `<div class="big" ${A("slam", 0.25, 'data-sfx="impact"')}><span>${esc(s.big)}</span><i class="bigshine" ${A("shine", 0.6, 'data-dur="0.9"')}></i></div>` : ""}
    <div class="h1 ${s.big ? "after-big" : ""}">${words(s.title, s.big ? 0.75 : 0.2, 0.08)}</div>
    <div class="uline" ${A("draw", 0.7)}></div>
    ${s.sub ? `<div class="sub" ${A("up", 0.9)}>${rich(s.sub)}</div>` : ""}`,

  title: s => `
    ${s.kicker ? `<div class="kicker ${s.kc || ""}" ${A("pop", 0.05)}>${esc(s.kicker)}</div>` : ""}
    <div class="h2">${words(s.title, 0.15, 0.07)}</div>
    ${s.sub ? `<div class="sub" ${A("up", 0.7)}>${rich(s.sub)}</div>` : ""}`,

  job: s => `
    <div class="jobtop"><div class="num" ${A("left", 0)}>${String(s.n).padStart(2, "0")}<small>/${String(s.of).padStart(2, "0")}</small></div>
      ${s.status ? `<div class="status ${s.warn ? "warn" : ""}" ${A("pop", 0.35)}>${esc(s.status)}</div>` : ""}</div>
    <div class="card" ${A("up", 0.1)}>
      <div class="company" ${A("left", 0.3)}>${rich(s.company)}</div>
      <div class="role" ${A("left", 0.45)}>${rich(s.role)}</div>
      <div class="chips">${(s.chips || []).map((c, i) => `<div class="chip ${i === 0 ? "money" : ""}" ${A("pop", (0.7 + i * 0.12).toFixed(2))}>${rich(c)}</div>`).join("")}</div>
      <div class="jd">${(s.jd || []).map((j, i) => `<div ${A("left", (1.15 + i * 0.18).toFixed(2))}>${rich(j)}</div>`).join("")}</div>
      <div class="apply" ${A("up", 1.8)}><div class="ic">↗</div><div><small>Apply / HR contact</small>${rich(s.apply)}</div></div>
    </div>`,

  // easy-job card: emoji, title, salary (counts up), who / where / how rows, ease meter
  gig: s => `
    <div class="jobtop"><div class="num" ${A("left", 0)}>${String(s.n).padStart(2, "0")}<small>/${String(s.of).padStart(2, "0")}</small></div>
      <div class="ease" ${A("pop", 0.3)}><b>${esc(s.easeLabel || "EASY LEVEL")}</b>${[1, 2, 3, 4, 5].map(k =>
        `<i class="${k <= (s.ease || 4) ? "on" : ""}" ${A("pop", (0.45 + k * 0.08).toFixed(2), k <= (s.ease || 4) ? 'data-sfx="blip"' : 'data-sfx="none"')}></i>`).join("")}</div></div>
    <div class="card gig" ${A("up", 0.1)}>
      <i class="shine" ${A("shine", 1.0, 'data-dur="1.1"')}></i>
      <div class="gtop"><div class="gicon" ${A("spin", 0.25)}>${s.icon || "💼"}</div>
        <div><div class="gt" ${A("left", 0.35)}>${rich(s.title)}</div>
        ${s.tag ? `<div class="gtag" ${A("pop", 0.6)}>${rich(s.tag)}</div>` : ""}</div></div>
      <div class="money" ${A("pop", 0.75)}><span class="rs">₹</span><span ${A("count", 0.8, `data-to="${s.pay[0]}"`)}>0</span>k–<span ${A("count", 0.95, `data-to="${s.pay[1]}"`)}>0</span>k<small>${esc(s.payNote || "/month · approx")}</small></div>
      <div class="rows">${(s.rows || []).map((r, i) => `<div class="row" ${A("left", (1.25 + i * 0.2).toFixed(2))}><span class="ri">${r[0]}</span><div><small>${esc(r[1])}</small>${rich(r[2])}</div></div>`).join("")}</div>
    </div>`,

  // "Part 2 next" teaser: locked cards + follow ask
  next: s => `
    ${s.kicker ? `<div class="kicker ${s.kc || ""}" ${A("pop", 0.05)}>${esc(s.kicker)}</div>` : ""}
    <div class="h2">${words(s.title, 0.12, 0.06)}</div>
    <div class="locked">${s.items.map((it, i) => `<div class="lk" ${A("pop", (0.6 + i * 0.14).toFixed(2))}><span class="n">${it.n}</span><span class="t">${rich(it.t)}</span><span class="lock">${it.icon || "🔒"}</span></div>`).join("")}</div>
    ${s.sub ? `<div class="pillcta" ${A("up", 0.9 + s.items.length * 0.14, 'data-sfx="ding"')}>${rich(s.sub)}</div>` : ""}`,

  stats: s => `
    ${s.kicker ? `<div class="kicker ${s.kc || ""}" ${A("pop", 0.05)}>${esc(s.kicker)}</div>` : ""}
    <div class="h2">${words(s.title, 0.12, 0.06)}</div>
    <div class="stats">${s.items.map((it, i) => `<div class="stat ${i % 2 ? "alt" : ""}" ${A("pop", (0.6 + i * 0.15).toFixed(2))}>
      <div class="v">${it.count != null ? `<span ${A("count", (0.7 + i * 0.15).toFixed(2), `data-to="${it.count}" data-dec="${it.dec || 0}"`)}>0</span>` : ""}${rich(it.v || "")}</div>
      <div class="l">${rich(it.l)}</div></div>`).join("")}</div>`,

  list: s => `
    ${s.kicker ? `<div class="kicker ${s.kc || ""}" ${A("pop", 0.05)}>${esc(s.kicker)}</div>` : ""}
    <div class="h2">${words(s.title, 0.12, 0.06)}</div>
    <div class="list">${s.items.map((it, i) => `<div class="li" ${A("left", (0.6 + i * 0.22).toFixed(2))}>
      <div class="n">${it.icon || i + 1}</div><div class="t">${rich(it.t)}${it.d ? `<small>${rich(it.d)}</small>` : ""}</div></div>`).join("")}</div>`,

  steps: s => `
    ${s.kicker ? `<div class="kicker ${s.kc || ""}" ${A("pop", 0.05)}>${esc(s.kicker)}</div>` : ""}
    <div class="h2">${words(s.title, 0.12, 0.06)}</div>
    <div class="steps"><div class="rail" ${A("drawy", 0.5, 'data-dur="1.6"')}></div>
      ${s.items.map((it, i) => `<div class="step" ${A("left", (0.6 + i * 0.35).toFixed(2))}><div class="t">${rich(it.t)}</div>${it.d ? `<div class="d">${rich(it.d)}</div>` : ""}</div>`).join("")}</div>`,

  skills: s => `
    ${s.kicker ? `<div class="kicker ${s.kc || ""}" ${A("pop", 0.05)}>${esc(s.kicker)}</div>` : ""}
    <div class="h2">${words(s.title, 0.12, 0.06)}</div>
    <div class="skills">${s.items.map((it, i) => `<div class="skill" ${A("pop", (0.6 + i * 0.12).toFixed(2))}>${rich(it)}</div>`).join("")}</div>
    ${s.sub ? `<div class="sub" ${A("up", 0.8 + s.items.length * 0.12)}>${rich(s.sub)}</div>` : ""}`,

  companies: s => `
    ${s.kicker ? `<div class="kicker ${s.kc || ""}" ${A("pop", 0.05)}>${esc(s.kicker)}</div>` : ""}
    <div class="h2">${words(s.title, 0.12, 0.06)}</div>
    <div class="grid2">${s.items.map((it, i) => `<div class="co" ${A("pop", (0.55 + i * 0.16).toFixed(2))}>
      <div class="nm">${rich(it.name)}</div><div class="in">${rich(it.ind)}</div>${it.what ? `<div class="wh">${rich(it.what)}</div>` : ""}</div>`).join("")}</div>`,

  skillmap: s => `
    ${s.kicker ? `<div class="kicker ${s.kc || ""}" ${A("pop", 0.05)}>${esc(s.kicker)}</div>` : ""}
    <div class="h2">${words(s.title, 0.12, 0.06)}</div>
    <div class="map">${s.items.map((it, i) => `<div class="mrow" ${A("left", (0.6 + i * 0.25).toFixed(2))}>
      <div class="k">${rich(it.k)}</div><div class="ar">→</div><div class="v">${rich(it.v)}</div></div>`).join("")}</div>`,

  cta: s => `
    <div class="cta-logo" ${A("spin", 0)}>${LOGO(170)}</div>
    <div class="h2 cta-h">${words(s.title || "Follow *Zero Job Update*", 0.3, 0.07)}</div>
    <div class="svc">${[["DAILY", "MNC Job Updates"], ["PREP", "Interview Prep"], ["1:1", "Career Consulting"], ["ATS", "Resume Service"]]
      .map((x, i) => `<div ${A("pop", (0.8 + i * 0.12).toFixed(2))}><i>${x[0]}</i>${x[1]}</div>`).join("")}</div>
    <div class="dm" ${A("up", 1.5, 'data-sfx="ding"')}>${rich(s.dm || 'DM "RESUME" for resume help')}</div>
    <div class="warnbar" ${A("fade", 1.9)}>⚠ Real jobs never ask for money. Always apply on official sites.</div>`,
};

// ---------- timeline ----------
const ease = {
  out: p => 1 - Math.pow(1 - p, 3),
  back: p => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); },
  inout: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
let SCENES = [], TOTAL = 0, EXIT = 0.35, CAPS = [], CUES = [];

function init(spec) {
  LOGO_SRC = spec.logo || null;
  const stage = document.getElementById("stage");
  let t = 0;
  SCENES = spec.scenes.map((s, i) => {
    const el = document.createElement("div");
    el.className = "scene"; el.innerHTML = T[s.type](s); stage.appendChild(el);
    const sc = { el, start: t, dur: s.dur, last: i === spec.scenes.length - 1,
      items: [...el.querySelectorAll("[data-a]")].map(n => ({ n, a: n.dataset.a, d: +n.dataset.d, dur: +(n.dataset.dur || 0.6),
        to: +(n.dataset.to || 0), dec: +(n.dataset.dec || 0) })) };
    t += s.dur; return sc;
  });
  TOTAL = t;
  document.getElementById("brand").innerHTML = `${LOGO(66)}<div class="wm">ZERO <span>JOB UPDATE</span></div>`;
  const st = document.getElementById("stars"); let h = "";
  for (let i = 0; i < 70; i++) { const x = (i * 397) % 1080, y = (i * 733) % 1920; h += `<i class="star" style="left:${x}px;top:${y}px"></i>`; }
  st.innerHTML = h;
  document.getElementById("datepill").innerHTML = spec.pill || "";
  document.getElementById("datepill").style.display = spec.pill ? "" : "none";
  CAPS = (spec.caps || []).map(c => {
    const el = document.createElement("div"); el.className = "cap";
    el.innerHTML = c.words.map(w => `<span>${esc(w.w)}</span>`).join(" ");
    document.getElementById("caps").appendChild(el);
    return { ...c, el, spans: [...el.children] };
  });
  document.body.classList.toggle("hascaps", CAPS.length > 0);
  CUES = buildCues(spec);
  document.getElementById("foot").innerHTML = spec.foot || "";
  document.getElementById("prog").innerHTML = spec.scenes.map(() => "<i><u></u></i>").join("");
  const pal = spec.palette || ["#2F6BFF", "#A9C2FF", "#FF7A1A"];
  const B = [["b1", 1100, pal[0], .55], ["b2", 900, pal[1], .16], ["b3", 800, pal[2], .20]];
  for (const [id, size, col, op] of B) {
    const b = document.getElementById(id);
    b.style.width = b.style.height = size + "px";
    b.style.background = `radial-gradient(circle at center, ${col} 0%, transparent 68%)`;
    b.style.opacity = op;
  }
  return TOTAL;
}

// sound-effect cues, read back by render.mjs -> cues.json -> studio.py mixes them
const SFX = { pop: "pop", spin: "swish", slam: "impact", count: "tick", draw: "swipe" };
function buildCues(spec) {
  const c = [];
  SCENES.forEach((s, i) => {
    if (i > 0) c.push({ t: s.start - 0.22, s: "whoosh" });
    for (const it of s.items) {
      const k = it.n.dataset.sfx || SFX[it.a];
      if (k && k !== "none") c.push({ t: s.start + it.d, s: k });
    }
  });
  c.sort((a, b) => a.t - b.t);
  const out = []; let last = {};
  for (const x of c) { // thin out: same sound at most every 0.14s, max 1 pop per 0.09s overall
    if (x.t < 0 || (last[x.s] != null && x.t - last[x.s] < 0.14)) continue;
    last[x.s] = x.t; out.push({ t: +x.t.toFixed(3), s: x.s });
  }
  return out;
}

function render(t) {
  // background: slow drifting light, grid and rings
  const k = t * 0.25;
  const pos = [[-250 + 160 * Math.sin(k * .9), -200 + 220 * Math.cos(k * .7)], [520 + 140 * Math.cos(k * .8), 700 + 260 * Math.sin(k * .6)],
               [-200 + 200 * Math.sin(k * .5 + 2), 1250 + 180 * Math.cos(k * .9 + 1)]];
  ["b1", "b2", "b3"].forEach((id, i) => document.getElementById(id).style.transform = `translate(${pos[i][0]}px,${pos[i][1]}px)`);
  document.getElementById("grid").style.transform = `translate(${(t * 12) % 90}px, ${(t * 18) % 90}px)`;
  document.getElementById("ring").style.transform = `rotate(${t * 6}deg)`;
  document.getElementById("ring2").style.transform = `rotate(${-t * 3}deg) scale(${1 + .04 * Math.sin(t)})`;
  const oa = t * 0.5; document.getElementById("orbit").style.transform = `translate(${980 + 420 * Math.cos(oa)}px, ${1500 + 520 * Math.sin(oa)}px)`;
  document.querySelectorAll(".star").forEach((e, i) => e.style.opacity = 0.25 + 0.6 * Math.abs(Math.sin(t * 0.9 + i * 1.7)));
  // orange diagonal wipe between scenes (brand motif)
  let wx = -1400;
  for (const s of SCENES) { if (s.last) continue; const e = s.start + s.dur, d = t - (e - 0.22);
    if (d >= 0 && d <= 0.44) { wx = -900 + (d / 0.44) * 2700; } }
  document.getElementById("wipe").style.transform = `translateX(${wx}px) skewX(-14deg)`;
  // camera punch on impacts
  let sh = 0;
  for (const c of CUES) if (c.s === "impact" && t >= c.t && t < c.t + 0.6) { const q = t - c.t; sh = Math.exp(-q * 9) * Math.sin(q * 70); }
  document.getElementById("stage").style.transform = sh ? `translate(${sh * 14}px, ${sh * -10}px) scale(${1 + Math.abs(sh) * 0.025})` : "";
  // karaoke captions
  for (const c of CAPS) {
    const on = t >= c.a && t < c.b; c.el.style.display = on ? "block" : "none";
    if (!on) continue;
    const p = ease.back(clamp((t - c.a) / 0.22));
    c.el.style.transform = `translateX(-50%) scale(${0.7 + 0.3 * p})`; c.el.style.opacity = clamp((t - c.a) / 0.08);
    c.words.forEach((w, i) => c.spans[i].className = t >= w.a && t < w.b ? "on" : (t >= w.b ? "said" : ""));
  }
  // chrome intro
  const ci = ease.out(clamp(t / 0.6));
  document.getElementById("chrome").style.opacity = ci;
  // progress bar per scene
  document.querySelectorAll("#prog u").forEach((u, i) => {
    const s = SCENES[i]; u.style.transform = `scaleX(${clamp((t - s.start) / s.dur)})`;
  });
  for (const s of SCENES) {
    const lt = t - s.start;
    const on = lt >= 0 && lt < s.dur + (s.last ? 1 : 0);
    s.el.style.display = on ? "flex" : "none";
    if (!on) continue;
    const out = s.last ? 0 : ease.inout(clamp((lt - (s.dur - EXIT)) / EXIT));
    const inn = ease.out(clamp(lt / 0.5));
    s.el.style.opacity = 1 - out;
    s.el.style.transform = `translateY(${-70 * out}px) scale(${(1 - .03 * out) * (1.06 - .06 * inn)})`;
    s.el.style.filter = out > 0 ? `blur(${out * 8}px)` : "none";
    for (const it of s.items) {
      const raw = clamp((lt - it.d) / it.dur);
      const p = ease.out(raw), n = it.n.style;
      switch (it.a) {
        case "rise": n.opacity = p; n.transform = `translateY(${(1 - p) * 90}px) rotate(${(1 - p) * 4}deg)`; break;
        case "up": n.opacity = p; n.transform = `translateY(${(1 - p) * 60}px)`; break;
        case "left": n.opacity = p; n.transform = `translateX(${(1 - p) * -80}px)`; break;
        case "fade": n.opacity = p; break;
        case "ghost": n.opacity = 0.16 * p; n.transform = `translate(${(1 - p) * 120}px, ${(1 - p) * 80}px) rotate(${-8 + lt * 2}deg) scale(${0.85 + 0.15 * p + lt * 0.01})`; break;
        case "pop": { const b = ease.back(raw); n.opacity = clamp(raw * 2); n.transform = `scale(${0.6 + 0.4 * b})`; break; }
        case "slam": { n.opacity = clamp(raw * 4); const b = raw < 1 ? 2.4 - 1.4 * ease.out(clamp(raw * 1.6)) : 1; n.transform = `scale(${b}) rotate(${(1 - p) * -6}deg)`; break; }
        case "shine": n.transform = `translateX(${-600 + 2200 * ease.inout(raw)}px) skewX(-20deg)`; n.opacity = raw > 0 && raw < 1 ? 1 : 0; break;
        case "draw": n.transform = `scaleX(${ease.inout(raw)})`; break;
        case "drawy": n.transform = `scaleY(${ease.inout(raw)})`; break;
        case "spin": { const b = ease.back(raw); n.opacity = clamp(raw * 2); n.transform = `rotate(${(1 - p) * -180}deg) scale(${0.4 + 0.6 * b})`; break; }
        case "count": { const q = ease.out(clamp((lt - it.d) / 1.4)); const val = (it.to * q).toFixed(it.dec); it.n.textContent = (it.to >= 1900 && it.to <= 2100) ? val : val.replace(/\B(?=(\d{3})+(?!\d))/g, ","); break; }
      }
    }
  }
}
window.ZJU = { init, render, cues: () => CUES };
