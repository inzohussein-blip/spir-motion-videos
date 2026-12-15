// Cover plate: the hook scene's pile of screens (no headline, no thread), from the video itself.
// Output: img/cover-plate.jpg
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.addInitScript(t => { window.TIMING = t; }, JSON.parse(fs.readFileSync(path.join(__dirname, 'timing.json'), 'utf8')));
  await p.goto('file://' + path.join(__dirname, 'scene.html')); await p.evaluate(() => window.ready);
  await p.evaluate(() => { window.render(4.1);
    for (const s of ['#s1a', '#s1b', '#s1c', '#thread']) document.querySelector(s).style.visibility = 'hidden';
    document.getElementById('screens').style.transform = 'translateY(140px)'; });
  await p.screenshot({ path: path.join(__dirname, 'img/cover-plate.jpg'), type: 'jpeg', quality: 95 }); await b.close();
})();
