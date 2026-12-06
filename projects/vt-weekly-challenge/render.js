// Usage: node render.js [--frames t1,t2,...] [--out dir]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const FPS = 30, DUR = 32.0;
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.addInitScript(t => { window.TIMING = t; }, JSON.parse(fs.readFileSync(path.join(__dirname, 'timing.json'), 'utf8')));
  await page.goto('file://' + path.resolve(__dirname, 'scene.html'));
  const fontsOk = await page.evaluate(() => window.ready);
  if (!fontsOk.every(Boolean)) { console.error('fonts not loaded', fontsOk); process.exit(2); }
  const out = opt('--out') || 'build/frames'; fs.mkdirSync(out, { recursive: true });
  const list = opt('--frames') ? opt('--frames').split(',').map(Number) : null;
  const times = list || Array.from({ length: Math.round(DUR * FPS) }, (_, i) => i / FPS);
  for (let i = 0; i < times.length; i++) {
    await page.evaluate(t => window.render(t), times[i]);
    const name = list ? `t${times[i].toFixed(2)}.jpg` : `f${String(i).padStart(5, '0')}.jpg`;
    await page.screenshot({ path: path.join(out, name), type: 'jpeg', quality: 93 });
    if (!list && i % 150 === 0) console.log('frame', i, '/', times.length);
  }
  await browser.close();
})();
