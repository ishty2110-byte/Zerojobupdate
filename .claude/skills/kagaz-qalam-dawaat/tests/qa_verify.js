const APP=process.env.APP_DIR||require("path").resolve(__dirname,"../../../../kathakaar")+"/"; const SHOTS=process.env.SHOTS||require("os").tmpdir()+"/kqd-shots/"; require("fs").mkdirSync(SHOTS,{recursive:true});
// Re-run the QA findings against the local build (http://localhost:8765)
const {chromium} = require('playwright');
const U = 'http://localhost:8765/';
const R = [];
const ok = (name, cond, extra) => R.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  [' + extra + ']' : ''}`);
async function ctx(b, state, opts) {
  const c = await b.newContext(opts || {viewport: {width: 1366, height: 900}});
  await c.addInitScript(st => { sessionStorage.setItem('kq.intro', '1'); if (st && !sessionStorage.getItem('qa.init')) { localStorage.setItem('kathakaar.v1', JSON.stringify(st)); sessionStorage.setItem('qa.init','1'); } }, state || null);
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.errs = errs; return [c, p];
}
(async () => {
  const b = await chromium.launch();
  const base = {name: 'Asha', welcomed: true, lang: 'en', themeV: 2, theme: 'dark', modV: 1};
  // 1 reset
  { const [c, p] = await ctx(b, {...base, xp: 55});
    await p.goto(U + '#/me'); p.on('dialog', d => d.accept()); await p.click('#mreset'); await p.waitForTimeout(400);
    await p.goto(U + '#/desk'); await p.waitForTimeout(300);
    ok('reset all: no error, desk works', p.errs.length === 0 && await p.$('#dtext'), p.errs.join('|')); await c.close(); }
  // 4 xp once on works
  { const [c, p] = await ctx(b, {...base, xp: 0});
    await p.goto(U + '#/works'); const cb = p.locator('[data-w]').first();
    await cb.check(); await p.waitForTimeout(200); await cb.uncheck(); await p.waitForTimeout(200); await cb.check(); await p.waitForTimeout(400);
    const xp = await p.evaluate(() => JSON.parse(localStorage.getItem('kathakaar.v1')).xp); ok('works tick XP once', xp === 15, 'xp=' + xp); await c.close(); }
  // 6 planner non-monday start
  { const [c, p] = await ctx(b, {...base, plan: {name: 'A', goal: 'g', tracks: ['story'], start: '2026-12-26', weeks: 4, days: 6, minutes: 45}});
    await p.goto(U + '#/weekly'); await p.waitForTimeout(300);
    const first = await p.evaluate(() => document.querySelector('.day').innerText); ok('plan starts on start day with Learn', /26 Dec/.test(first) && /Learn/.test(first), first.slice(0, 80).replace(/\n/g,' ')); await c.close(); }
  // 7 bad import
  { const [c, p] = await ctx(b, {...base, xp: 40});
    await p.goto(U + '#/me'); const fs = require('fs'); fs.writeFileSync(SHOTS+'bad.json', '{"xp":"lots","done":5}');
    await p.setInputFiles('#mimp', SHOTS+'bad.json'); await p.waitForTimeout(500);
    await p.reload(); await p.waitForTimeout(300); const xp = await p.evaluate(() => JSON.parse(localStorage.getItem('kathakaar.v1')).xp); ok('bad backup rejected, data kept', xp === 40, 'xp=' + xp); await c.close(); }
  // 5 track header refresh
  { const [c, p] = await ctx(b, {...base});
    await p.goto(U + '#/track/story'); await p.click('details.mod summary'); await p.click('[data-done="0"]'); await p.waitForTimeout(300);
    const t = await p.textContent('.lvtabs [data-lv="b"] .tiny'); ok('level tab count updates', /^1\/5/.test(t), t); await c.close(); }
  // 16 deep link
  { const [c, p] = await ctx(b, {...base});
    await p.goto(U + '#/track/story?m=7'); await p.waitForTimeout(400);
    const open = await p.evaluate(() => { const d = document.querySelector('details.lesson[data-i="7"]'); return d && d.open; }); ok('deep link opens module 8', open); await c.close(); }
  // 17 bad track
  { const [c, p] = await ctx(b, {...base}); await p.goto(U + '#/track/nope'); await p.waitForTimeout(300); ok('bad track id: no error', p.errs.length === 0, p.errs.join('|')); await c.close(); }
  // 12 answers restored
  { const [c, p] = await ctx(b, {...base});
    await p.goto(U + '#/track/story'); await p.click('details.mod summary'); await p.locator('.mq .opt').first().click(); await p.waitForTimeout(400);
    await p.reload(); await p.waitForTimeout(300); await p.click('details.mod summary');
    const ans = await p.evaluate(() => document.querySelector('.mq').classList.contains('answered')); ok('quick-check answer shown after reload', ans); await c.close(); }
  // print colours in dark theme
  { const [c, p] = await ctx(b, {...base, plan: {name: 'A', goal: 'g', tracks: ['story'], start: '2026-12-28', weeks: 4, days: 6, minutes: 45}});
    await p.goto(U + '#/planner'); await p.evaluate(() => { window.print = () => {}; }); await p.click('#pprint'); await p.waitForTimeout(400);
    await p.emulateMedia({media: 'print'}); const bg = await p.evaluate(() => getComputedStyle(document.body).backgroundColor + ' / ' + getComputedStyle(document.querySelector('#print .pp-head h1')).color);
    ok('dark theme prints white', bg.startsWith('rgb(255, 255, 255)'), bg); await c.close(); }
  // Saathi button clickable + answers
  { const [c, p] = await ctx(b, {...base});
    await p.goto(U + '#/home'); await p.click('#qsBtn'); const on = await p.evaluate(() => document.querySelector('#qsPanel').classList.contains('on'));
    const ask = async q => { await p.fill('#qsIn', q); await p.press('#qsIn', 'Enter'); await p.waitForTimeout(300); return p.evaluate(() => { const m = [...document.querySelectorAll('.qsm.bot')]; return m[m.length - 1].innerText; }); };
    let a1 = '', a2 = '', a3 = '';
    try { a1 = await ask('who is Premchand'); a2 = await ask('how much should I charge for a script'); a3 = await ask('how do I start a novel'); } catch (e) { a1 = 'ERR ' + e.message.slice(0, 80); }
    ok('Saathi opens', on);
    ok('Saathi: who is Premchand', /premchand/i.test(a1) && !/built-in guide/i.test(a1), a1.slice(0, 90).replace(/\n/g, ' '));
    ok('Saathi: charge for a script -> money', /money/i.test(a2), a2.slice(0, 90).replace(/\n/g, ' '));
    ok('Saathi: start a novel -> novel', /novel/i.test(a3), a3.slice(0, 90).replace(/\n/g, ' '));
    await p.keyboard.press('Escape'); const off = await p.evaluate(() => !document.querySelector('#qsPanel').classList.contains('on')); ok('Esc closes Saathi', off); await c.close(); }
  // Hindi search
  { const [c, p] = await ctx(b, {...base, lang: 'hi'});
    await p.goto(U + '#/writers'); await p.fill('#wq', 'प्रेमचंद'); await p.waitForTimeout(300);
    const n = await p.locator('#wres .card, #wres > *').count(); ok('Hindi search finds Premchand', n > 0, 'n=' + n);
    await p.goto(U + '#/methods'); await p.fill('#mq', 'kishotenketsu'); await p.waitForTimeout(300);
    const m = await p.locator('#mres .card').count(); ok('diacritic-free search', m > 0, 'n=' + m); await c.close(); }
  // Hindi planner/weekly/beats strings
  { const [c, p] = await ctx(b, {...base, lang: 'hi', plan: {name: 'सीमा', goal: 'g', tracks: ['story'], start: '2026-12-28', weeks: 4, days: 6, minutes: 45}});
    await p.goto(U + '#/weekly'); await p.waitForTimeout(300); const w = await p.innerText('#view');
    ok('Hindi weekly has no WEEK/Learn:', !/WEEK|Learn:|Study:|TODAY/.test(w), (w.match(/WEEK|Learn:|Study:/) || [''])[0]);
    await p.goto(U + '#/beats'); await p.waitForTimeout(300); const bt = await p.innerText('.beats');
    ok('Hindi beat labels', /शुरुआत|प्रेरक/.test(bt) && !/Inciting/.test(bt));
    await p.goto(U + '#/tests'); await p.waitForTimeout(200); ok('no page errors in Hindi', p.errs.length === 0, p.errs.join('|')); await c.close(); }
  // Lens Hindi negations + passive
  { const [c, p] = await ctx(b, {...base});
    await p.goto(U + '#/desk'); const run = async t => { await p.fill('#dtext', t); await p.click('#lensGo'); await p.waitForTimeout(150); return p.innerHTML('#lensOut'); };
    const r = [await run('मत जाओ। ना कहो। बिना बोले। नहीं।'), await run('It is often said. He was seven. The cake was eaten by the dog.')];
    ok('Lens counts 4 Hindi negations', /4/.test((r[0].match(/[^<>]*(negation|नकार)[^<>]*/i) || [''])[0]) || /\b4\b[^<]*neg/i.test(r[0]), (r[0].match(/[^>]*neg[^<]*/i) || [''])[0].slice(0, 80));
    ok('Lens passive: 1 (not often/seven)', /1 passive|passive[^<]*\b1\b|Passive[^<]*: 1/i.test(r[1]), (r[1].match(/[^>]*assive[^<]*/) || [''])[0].slice(0, 90)); await c.close(); }
  // fresh visit: welcome modal
  { const c = await b.newContext({viewport: {width: 412, height: 860}, locale: 'hi-IN'}); await c.addInitScript(() => sessionStorage.setItem('kq.intro', '1'));
    const p = await c.newPage(); await p.goto(U); await p.waitForTimeout(900);
    const t = await p.evaluate(() => document.querySelector('#modal').classList.contains('on') && document.querySelector('#modalBody').innerText);
    ok('welcome modal on first visit', t && /Language/.test(t), (t || '').slice(0, 40)); await c.close(); }
  // mobile: menu closes on scrim, Saathi tap target
  { const [c, p] = await ctx(b, {...base}, {viewport: {width: 412, height: 860}, hasTouch: true, isMobile: true});
    await p.goto(U + '#/home'); await p.click('#menuBtn'); await p.waitForTimeout(300); await p.mouse.click(390, 500); await p.waitForTimeout(300);
    const open = await p.evaluate(() => document.querySelector('#side').classList.contains('open')); ok('mobile menu closes on backdrop tap', !open);
    const bx = await p.locator('#qsBtn').boundingBox(); ok('Saathi button above badge zone (bottom>=64px)', 860 - (bx.y + bx.height) >= 60, JSON.stringify(bx)); await c.close(); }
  console.log(R.join('\n')); console.log(R.filter(x => x.startsWith('FAIL')).length + ' fail / ' + R.length);
  await b.close();
})();
