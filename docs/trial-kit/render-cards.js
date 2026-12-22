// Renders task-card.html → task-card-en.pdf, task-card-hi.pdf (A4) and task-card-en.png, task-card-hi.png (1080x1080).
// Usage: node docs/trial-kit/render-cards.js            (blank link slot)
//        node docs/trial-kit/render-cards.js P07        (personal copies: task-card-P07-en.pdf …)
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const code = (process.argv[2] || '').replace(/[^A-Za-z0-9]/g, '');
  const dir = __dirname;
  const url = (q) => 'file://' + path.join(dir, 'task-card.html') + '?' + q + (code ? '&code=' + code : '');
  const tag = code ? '-' + code : '';
  const browser = await chromium.launch();
  for (const lang of ['en', 'hi']) {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
    await page.goto(url('lang=' + lang + '&fmt=a4'));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForLoadState('networkidle');
    await page.pdf({ path: path.join(dir, `task-card${tag}-${lang}.pdf`), format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    await page.goto(url('lang=' + lang + '&fmt=square'));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: path.join(dir, `task-card${tag}-${lang}.png`), clip: { x: 0, y: 0, width: 1080, height: 1080 } });
    await page.close();
  }
  await browser.close();
  console.log('done' + (code ? ' for ' + code : ''));
})();
