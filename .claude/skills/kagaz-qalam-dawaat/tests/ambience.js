// Writing ambience: the loop on the Writing Desk and the sprint card (serve kathakaar/ on :8765 first).
const APP = process.env.APP_DIR || require("path").resolve(__dirname, "../../../../kathakaar") + "/";
const SHOTS = process.env.SHOTS || require("os").tmpdir() + "/kqd-shots/"; require("fs").mkdirSync(SHOTS, {recursive: true});
const {chromium} = require("playwright");
const U = "http://localhost:8765/";
let fails = 0; const ok = (c, m, x) => { console.log((c ? "PASS " : "FAIL ") + m, x === undefined ? "" : JSON.stringify(x)); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({args: ["--autoplay-policy=no-user-gesture-required"]});
  for (const lang of ["en", "hi"]) {
    const c = await b.newContext({viewport: {width: 1280, height: 860}}); const p = await c.newPage(); const errs = [];
    p.on("pageerror", e => errs.push(e.message));
    await p.addInitScript(lang => {
      sessionStorage.setItem("kq.intro", "1");
      if (!localStorage.getItem("kathakaar.v1")) localStorage.setItem("kathakaar.v1", JSON.stringify({lang, name: "Asha", welcomed: true}));
      window.__src = []; const S0 = AudioBufferSourceNode.prototype.start, P0 = AudioBufferSourceNode.prototype.stop;
      AudioBufferSourceNode.prototype.start = function (w, off) { if (this.loop) window.__src.push({loop: this.loop, ls: this.loopStart, le: this.loopEnd, dur: this.buffer && this.buffer.duration, off, on: true}); this.__i = window.__src.length - 1; return S0.apply(this, arguments); };
      AudioBufferSourceNode.prototype.stop = function () { if (this.__i != null && window.__src[this.__i]) window.__src[this.__i].on = false; return P0.apply(this, arguments); };
    }, lang);
    await p.goto(U + "#/desk"); await p.waitForSelector("[data-kqamb]");
    const lbl0 = await p.textContent("[data-kqamb]");
    ok(lang === "hi" ? /लिखते समय/.test(lbl0) : /Writing ambience/.test(lbl0), lang + " desk shows the ambience button", lbl0);
    ok((await p.evaluate(() => window.__src.length)) === 0, lang + " nothing plays before the writer asks");
    await p.click("[data-kqamb]");
    await p.waitForFunction(() => window.__src.some(x => x.on), null, {timeout: 15000});
    const src = await p.evaluate(() => window.__src.filter(x => x.on)[0]);
    ok(src.loop && Math.abs(src.ls - 0.75) < 1e-3 && Math.abs(src.le - src.ls - 55.8139) < 1e-3, lang + " loops the 55.8 s window inside the margins", src);
    ok(src.dur > src.le, lang + " the decoded file covers the loop end", src.dur);
    ok((await p.getAttribute("[data-kqamb]", "aria-pressed")) === "true", lang + " button shows it is playing");
    await p.screenshot({path: SHOTS + `ambience-desk-${lang}.png`});
    await p.fill("[data-kqambv]", "0.3"); await p.dispatchEvent("[data-kqambv]", "input");
    await p.waitForTimeout(400);
    const vol = await p.evaluate(() => (JSON.parse(localStorage.getItem("kathakaar.v1")).fx || {}).ambVol);
    ok(vol === 0.3, lang + " ambience volume stored", vol);
    await p.evaluate(() => location.hash = "#/home"); await p.waitForTimeout(1300);
    ok((await p.evaluate(() => window.__src.filter(x => x.on).length)) === 0, lang + " leaving the writing pages stops it");
    await p.evaluate(() => location.hash = "#/tests"); await p.waitForSelector("#sgo");
    await p.waitForFunction(() => window.__src.some(x => x.on), null, {timeout: 5000}).catch(() => {});
    ok((await p.evaluate(() => window.__src.filter(x => x.on).length)) === 1, lang + " back on a writing page (sprints) it resumes, because the writer left it on");
    ok(!!(await p.$("#sgo ~ * [data-kqamb], .card [data-kqamb]")), lang + " sprint card has the button");
    await p.click(".card [data-kqamb]"); await p.waitForTimeout(1200);
    ok((await p.evaluate(() => window.__src.filter(x => x.on).length)) === 0, lang + " stop button stops it");
    const fx = await p.evaluate(() => JSON.parse(localStorage.getItem("kathakaar.v1")).fx);
    ok(fx.amb === false, lang + " stop is remembered", fx.amb);
    await p.click(".card [data-kqamb]"); await p.waitForTimeout(300); await p.click(".card [data-kqamb]"); await p.waitForTimeout(1100); // on, off
    await p.click("#sgo"); await p.waitForTimeout(500);
    ok((await p.evaluate(() => window.__src.filter(x => x.on).length)) === 0, lang + " a sprint does not start it when the writer turned it off");
    await p.click("#sgo"); // finish
    ok(errs.length === 0, lang + " no page errors", errs);
    await c.close();
  }
  // the single offline file hides it (the loop is not embedded)
  const c = await b.newContext(); const p = await c.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem("kq.intro", "1"); localStorage.setItem("kathakaar.v1", JSON.stringify({lang: "en", name: "Asha", welcomed: true})); });
  await p.goto("file://" + APP + "KagazQalamDawaat-offline.html#/desk"); await p.waitForSelector("#dtext");
  ok(!(await p.$("[data-kqamb]")), "offline file hides the ambience button");
  ok(errs.length === 0, "offline file no errors", errs);
  await b.close();
  console.log(fails + " fail"); console.log("ERRORS", fails ? ["see FAIL lines"] : []);
})();
