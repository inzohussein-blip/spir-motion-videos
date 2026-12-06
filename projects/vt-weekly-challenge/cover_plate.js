// Renders the cover plate: the full prize ladder (end of scene 3) without title, caption or logo,
// card moved down so the cover hook sits above it. Output: img/cover-plate.jpg
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.addInitScript(t => { window.TIMING = t; }, JSON.parse(fs.readFileSync(path.join(__dirname, 'timing.json'), 'utf8')));
  await p.goto('file://' + path.join(__dirname, 'scene.html')); await p.evaluate(() => window.ready);
  await p.evaluate(() => { window.render(18.7);
    for (const s of ['.title', '#cap', '#logo', '#rule']) document.querySelectorAll(s).forEach(e => e.style.visibility = 'hidden');
    const c = document.getElementById('c3'); c.style.transform = 'translateY(200px)'; });
  await p.screenshot({ path: path.join(__dirname, 'img/cover-plate.jpg'), type: 'jpeg', quality: 95 }); await b.close();
})();
